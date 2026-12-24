// うまれガチャ：内蔵の台本を動かすしくみ（AIは使わない）
// 出来事の1行： 年齢 場面 条件…|見出し|本文|行動|結果|効果|行動|結果|効果…
//   行動の末尾 ?体 ?知 ?魅 ?幸 ?運 は、その能力しだいで結果が「成功//失敗」に分かれる
//   効果 h体力 p幸福 i知力 c魅力 sストレス m円 f友人 l恋 k子 j就職 r退職 u:進路 a:実績 t:品/種類 x:糸を結ぶ y:糸を切る 友3=親密度 n:年/続柄=ふえる人の年と関係
//   {友}{相}{子}{孫}{兄弟}{母}{父}{祖}{糸}{新} は実際の登場人物、[a;b;c] はどれか1つ
const TALES = [], BITS = [], LEADS = [], NEWS = [], TAILS = {}, LOCAL = {}, ACTS = [], CHAT = [], POSTS = [], REPLIES = [], TITLES = [], TRADE = {};
const CK = { 体: "h", 幸: "p", 知: "i", 魅: "c", ス: "s" }, num = s => { let m = /^(-?)([\d.]+)(?:(万|億)(\d+)?)?$/.exec(s); if (!m) throw new Error("数がわからない: " + s); return (m[1] ? -1 : 1) * Math.round(m[2] * ({ 万: 1e4, 億: 1e8 }[m[3]] || 1) + +(m[4] || 0)); };
function fxOf(src) {
  const o = {}; for (const t of (src || '').trim().split(/\s+/)) { if (!t) continue; let m;
    if (m = /^([hpics])(-?\d+)$/.exec(t)) o[m[1]] = +m[2]; else if (m = /^m(-?[\d.]+(?:[万億]\d*)?)$/.exec(t)) o.m = num(m[1]);
    else if (m = /^([lkjrf])(-?\d*)$/.exec(t)) o[m[1]] = +(m[2] || 1); else if (m = /^(友|相|子|孫|兄弟|母|父|祖|糸|皆|親)(-?\d+)$/.exec(t)) (o.A ??= []).push([m[1], +m[2]]);
    else if (m = /^t:(.+)\/(.+)$/.exec(t)) o.t = [m[1], m[2]]; else if (m = /^([xy]):(.+)$/.exec(t)) (o[m[1]] ??= []).push(m[2]); else if (m = /^([uaJ]):(.+)$/.exec(t)) o[m[1]] = m[2]; else if (m = /^n:(\d+)\/(.+)$/.exec(t)) o.n = [+m[1], m[2]];
    else throw new Error('効果がわからない: ' + t); }
  return o;
}
let SEC = 'まいにち'; // いま書いている分野（図鑑の分け方）
const span = s => { const m = /^(\d*)-(\d*)$/.exec(s); return m ? [+(m[1] || 0), +(m[2] || 9999)] : null; };
// 条件をあらかじめ判定用の関数に直す
function condOf(tok, e) {
  let m; const inv = tok[0] === '!'; if (inv) { const f = condOf(tok.slice(1), {}); return (s, X) => !f(s, X); }
  if (/^[^:]+\//.test(tok)) { const fs = tok.split('/').map(t => condOf(t, e)); return (s, X) => fs.some(f => f(s, X)); }
  if (m = /^年(\d*-\d*)$/.exec(tok)) { const [a, b] = span(m[1]); return (s, X) => X.y >= a && X.y <= b; }
  if (m = /^(子|孫)(\d*-\d*)$/.exec(tok)) { const r = span(m[2]), k = m[1]; (e.kr ??= {})[k] = r; return (s, X) => X[k].some(p => X.y - p.b >= r[0] && X.y - p.b <= r[1]); }
  if (m = /^子(\d)$/.exec(tok)) return (s, X) => X.子.length === +m[1];
  if (m = /^(体|幸|知|魅|ス)(<?)(\d+)$/.exec(tok)) return (s) => m[2] ? s.st[CK[m[1]]] < +m[3] : s.st[CK[m[1]]] >= +m[3];
  if (m = /^金(<?)(-?[\d.]+[万億]?)$/.exec(tok)) { const v = num(m[2]); return s => m[1] ? s.yen < v : s.yen >= v; }
  if (m = /^代(\d+)$/.exec(tok)) return s => (s.gen || 1) >= +m[1];
  if (m = /^績:(.+)$/.exec(tok)) return s => s.ach.includes(m[1]); if (m = /^品:(.+)$/.exec(tok)) return s => s.bag.some(b => b[1] === m[1]); if (m = /^経:(.+)$/.exec(tok)) return s => (s.jobs || []).includes(m[1]);
  if (m = /^勤(\d+)$/.exec(tok)) return (s, X) => X.a - (s.fl.ja ?? X.a) >= +m[1];
  if (m = /^糸:([^+]+)(?:\+(\d+))?$/.exec(tok)) { e.th = m[1]; const w = +(m[2] || 0); return (s, X) => { const h = s.th?.[m[1]]; return !!h && X.a - h.a >= w && (!h.n || !X.dead.has(h.n)); }; }
  if (m = /^(土地|県|才|家|族|職|性|兄弟数):(.+)$/.exec(tok)) { const L = m[2].split('/'), k = m[1]; return s => k === '土地' ? L.includes(REGION(s.pref)) : k === '県' ? L.some(x => s.pref.startsWith(x)) : k === '才' ? L.some(t => s.tal.includes(t)) : k === '家' ? L.includes(s.wealth) : k === '族' ? L.some(x => s.fam.includes(x)) : k === '性' ? s.sex === L[0] : s.fl.job && !s.fl.ret && L.includes(jobCat(s)); }
  if (m = /^節:(.+)$/.exec(tok)) { e.ms = m[1]; return s => !(s.tp?.['節' + m[1]]) && ({ 進路: !s.fl.u, 就職: !s.fl.job && s.age >= 12 * ({ univ: 22, voc: 20 }[s.fl.u] || 18), 退職: s.fl.job && !s.fl.ret }[m[1]] ?? true); }
  const S = { 独: (s, X) => !X.相, 恋: (s, X) => X.相 && !s.fl.wed, 婚: (s, X) => X.相 && s.fl.wed, 職: s => s.fl.job && !s.fl.ret, 退: s => s.fl.ret, 無職: s => !s.fl.job, 大人: s => s.co === 'r', 大学: s => s.fl.u === 'univ', 専門: s => s.fl.u === 'voc', 子無: (s, X) => !X.子.length, 親: (s, X) => X.母 || X.父, 都会: s => /東京|大阪|神奈川|愛知|埼玉|千葉|福岡|京都|兵庫/.test(s.pref), 雪国: s => /北海道|青森|秋田|山形|新潟|富山|石川|福井|長野|岩手/.test(s.pref), 実家: s => /実家/.test(s.lb.home || '実家') }[tok]; if (S) return (s, X) => !!S(s, X);
  if (/^(友|相|子|孫|兄弟|母|父|祖)$/.test(tok)) return (s, X) => Array.isArray(X[tok]) ? X[tok].length > 0 : !!X[tok];
  throw new Error('条件がわからない: ' + tok);
}
function taleLine(line, o = {}) {
  const F = line.split('|').map(s => s.trim()), m = /^(\d+)-(\d+) (\w+)(?: (.*))?$/.exec(F[0]); if (!m) throw new Error('書式: ' + line.slice(0, 60));
  const e = { lo: +m[1], hi: +m[2], sc: m[3], t: F[1], b: F[2], w: o.w || 1, k: hash((o.id || '') + F[1] + F[2].slice(0, 14)).toString(36), g: o.g, cap: o.cap, s: o.s || SEC, ad: o.ad }, cs = (m[4] || '').split(' ').filter(Boolean), txt = F.slice(1).join('');
  for (const k of ['友', '相', '子', '孫', '兄弟', '母', '父', '祖']) if (txt.includes(`{${k}}`) && !cs.some(c => c === k || c.split('/').includes(k) || (k === '相' && /恋|婚/.test(c)) || (/^[子孫]/.test(k) && c.startsWith(k) && /\d/.test(c)))) cs.push(k);
  const R = F.slice(3); if (R.length > 1) { if (R.length % 3) throw new Error(`欄の数(${F.length}): ` + line.slice(0, 60)); e.ch = [];
    for (let i = 0; i < R.length; i += 3) { const q = /^(.*?)(?:\?(体|知|魅|幸|運))?$/.exec(R[i]), [ra, rb] = R[i + 1].split('//'), [fa, fb] = R[i + 2].split('//'); if (!!q[2] !== (rb != null)) throw new Error('成否の書き方: ' + line.slice(0, 60)); e.ch.push([q[1], ra, fxOf(fa), q[2], rb, q[2] ? fxOf(fb) : null]); }
    const all = e.ch.flatMap(c => [c[2], c[5] || {}]), has = f => all.some(f); if (has(x => x.l === 1) && !cs.includes('独')) cs.push('独'); if (has(x => x.l === 2 || x.l === -1) && !cs.includes('恋')) cs.push('恋'); if (has(x => x.k) && !cs.includes('婚')) cs.push('婚'); e.step = has(x => x.l === 1 || x.l === 2 || x.k); e.kid = has(x => x.k); e.ret = has(x => x.r); }
  else e.fx = fxOf(R[0]);
  e.c = cs.map(c => condOf(c, e)); e.sp = cs.some(c => /^(県|才|家|族|職:|代|糸|年)/.test(c)); e.txt = txt; return e;
}
const lines = src => src.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//'));
const tale = (src, o) => { for (const l of lines(src)) { const e = taleLine(l, o); (e.ch ? TALES : BITS).push(e); } };
// 表と型：表の1行ごとに、型の{1}{2}…を差しかえた出来事をつくる
function table(rows, tpl, o = {}) { const R = lines(rows).map(r => r.split('|').map(s => s.trim())); lines(tpl).forEach((l, j) => { for (const r of R) { const e = taleLine(l.replace(/\{(\d)\}/g, (_, n) => { if (r[n - 1] == null) throw new Error('表の列が足りない: ' + r[0]); return r[n - 1]; }), { ...o, id: r[0], g: (o.g || hash(tpl).toString(36)) + j, w: (o.w || 2.5) / R.length ** .6 }); (e.ch ? TALES : BITS).push(e); } }); return R; }

// 自由に書いた行動への反応の表： きっかけ#場面#成否の能力#年齢#成功#効果#そこそこ#効果#失敗#効果 （;; で言いまわしを分ける）
function act(src, o = {}) { const v = s => s.split(';;'); for (const l of lines(src)) { const [k, sc, by, lo, ...r] = l.split('#'); if (r.length !== 6) throw new Error('行動の表の欄: ' + l.slice(0, 40)); ACTS.push({ k: new RegExp(k), sc, by, lo: +lo || 0, r: [[v(r[0]), fxOf(r[1])], [v(r[2]), fxOf(r[3])], [v(r[4]), fxOf(r[5])]], ...o }); } }
const jobCat = s => { const j = JOBS.find(j => j[0] === s.fl.job); return j ? JOBCAT[j[1]] : (s.jobs || []).at(-1); };
// いまの登場人物を役ごとに分ける
function castOf(sv, months = sv.age, gone = []) {
  const y = sv.by + Math.floor((sv.bm - 1 + months) / 12), dead = new Set(sv.pp.filter(p => p.d).map(p => p.n).concat(gone)), L = sv.pp.filter(p => !dead.has(p.n) && p.b <= y), one = r => L.find(p => r.test(p.r));
  const mate = L.find(p => /^(配偶者|夫|妻)/.test(p.r)) || (sv.fl.lov && L.find(p => p.n === sv.fl.lov)) || null;
  return { a: Math.floor(months / 12), y, dead, 相: mate, 子: L.filter(p => KID.test(p.r)), 孫: L.filter(p => /^孫/.test(p.r)), 兄弟: L.filter(p => /兄|姉|弟|妹|ふたご/.test(p.r) && p.fm), 母: one(/^(実の)?母/), 父: one(/^(実の)?父/), 祖: L.filter(p => /^祖/.test(p.r)), 友: L.filter(p => !p.fm && p !== mate && !/恋人|先生/.test(p.r) && Math.abs(p.b - sv.by) < 25) };
}
// 大人コースの出来事(ad)は、そのコースの人生で、22歳以上のときだけ
const grown = (p, X) => !!p && X.y - p.b >= 20;
const fits = (e, sv, X) => (!e.ad || (sv.co === 'r' && X.a >= 22 && (!X.相 || grown(X.相, X)) && (!e.txt.includes('{友}') || X.友.some(p => grown(p, X))))) && X.a >= e.lo && X.a <= e.hi && !sv.done.includes(e.k) && !(e.cap && (sv.tp?.[e.g] || 0) >= e.cap) && !(e.kid && (X.子.length > 4 || X.a > 50)) && !(e.ret && (!sv.fl.job || sv.fl.ret)) && e.c.every(f => f(sv, X));
const nameOf = p => p.n.split(/[ 　]/).pop();
const SHOPS = '食堂 喫茶店 文具店 金物屋 和菓子屋 パン屋 古本屋 時計屋 花屋 豆腐屋 自転車屋 写真館'.split(' ');
// 役を決め、文章の{ }と[ ; ]をうめる
function filler(e, sv, X, pk, mk) {
  const C = {}, L = LOCAL[sv.pref] || {}, inAge = (k, p) => { const r = e.kr?.[k]; return !r || (X.y - p.b >= r[0] && X.y - p.b <= r[1]); };
  const get = k => { if (k in C) return C[k]; let v; if (k === '新' || k === '新姓') { const p = C.nw ??= mk(sv); v = k === '新' ? nameOf(p) : p.n.split(' ')[0]; }
    else if (k === '糸') { v = sv.th?.[e.th]?.n; C.who糸 = v && sv.pp.find(p => p.n === v); v = v ? v.split(' ').pop() : 'あの人'; }
    else if (k === '友') { const p = C.who友 = pk((e.ad ? X.友.filter(p => grown(p, X)) : [...X.友]).sort((a, b) => b.a - a.a).slice(0, 6)); v = p ? nameOf(p) : 'となりの席の子'; }
    else if (k === '相') { C.who相 = X.相; v = X.相 ? nameOf(X.相) : 'あの人'; } else if (k === '子' || k === '孫' || k === '兄弟' || k === '祖') { const p = C['who' + k] = pk(X[k].filter(p => inAge(k, p))); v = !p ? '家族' : k === '祖' || k === '兄弟' ? p.r + (k === '祖' ? '' : 'の' + nameOf(p)) : nameOf(p); }
    else if (k === '母' || k === '父') { C['who' + k] = X[k]; v = k; } else if (k === '県') v = sv.pref; else if (k === '県名') v = sv.pref.replace(/[都府県]$/, ''); else if (k === '町') v = sv.town; else if (k === '名') v = sv.gn; else if (k === '姓') v = sv.sn; else if (k === '年') v = X.y; else if (k === '歳') v = X.a;
    else if (k === '友2') v = X.友[0] ? nameOf(X.友.at(-1)) : 'あの子'; else if (k === '師') v = pk(SURNAME); else if (k === '店') v = pk(SHOPS); else if (k === '仕事') v = sv.fl.job || '仕事'; else if (TRADE[jobCat(sv)]?.[k]) v = pk(TRADE[jobCat(sv)][k]); else if (L[k]) v = pk(L[k]); else if (k === '場' || k === '客' || k === '具' || k === '技') v = { 場: '職場', 客: 'お客さん', 具: '道具', 技: '仕事' }[k]; else throw new Error('差しこみがわからない: ' + k); return C[k] = v; };
  const f = t => t.replace(/\[([^\]]*;[^\]]*)\]/g, (_, s) => pk(s.split(';'))).replace(/\{([^}]+)\}/g, (_, k) => get(k)); f.C = C; f.get = get; return f;
}
// もとからある台本（DECK）も同じ形にそろえる。キーは d＋番号（前の版の記録とつながる）
const GATE = { '桜と大きなかばん': '入学', '袖の長い制服': '中学', '進路の面談': '進路', '会社の説明会': '就職', '最後の出勤日': '退職' };
DECK.forEach((d, i) => {
  const e = { lo: d[0], hi: d[1], sc: d[2], t: d[3], b: d[4], w: 1, k: 'd' + i, s: /:/.test(d[6] || '') ? '土地と家' : 'まいにち', txt: '', ch: d[5].map(c => [c[0], c[1], c[2]]) }, [k, v] = (d[6] || '').split(':'), has = f => e.ch.some(c => f(c[2]));
  const cs = !d[6] ? [] : [{ single: '独', partner: '恋', married: '婚', work: '職', 土地: '土地:' + v, 才能: '才:' + v, 家計: '家:' + v, 代: '代' + v, 子: '子' + v }[k].replaceAll('|', '/')]; if (k === 'married') cs.push('子無'); if (k === '子') cs.push('婚'); if (GATE[d[3]]) cs.push('節:' + GATE[d[3]]);
  e.step = has(x => x.l === 1 || x.l === 2 || x.k); e.kid = has(x => x.k); e.ret = has(x => x.r); if (has(x => x.l === 1) && !cs.includes('独')) cs.push('独'); e.sp = /:/.test(d[6] || ''); e.c = cs.map(c => condOf(c, e)); TALES.push(e);
});
