// 画面つきの試験の土台：手元のサーバーと、模擬の claude（AI・保存）を用意する
// 使いかた： node tests/t.js ./ui1.js 8124
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..'),T=path.join(__dirname,'out');fs.mkdirSync(T,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(D,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(+process.argv[3]||8123);
const mock=()=>{ // 模擬の claude
  const docs=window.__docs={};const col=p=>({onSnapshot(n){setTimeout(()=>n({docs:Object.entries(docs).filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>({id:k.split('/').pop(),data:()=>v})),metadata:{fromCache:false}}),50);return()=>{}},doc:i=>doc(p+'/'+i),orderBy(){return this},limit(){return this},async get(){return{docs:Object.entries(docs).filter(([k])=>k.startsWith(p+'/')).map(([k,v])=>({data:()=>v}))}}});
  const doc=p=>({async set(v){docs[p]=JSON.parse(JSON.stringify(v))},async delete(){delete docs[p]}});
  window.__prompts=[];window.__fail=null;
  const sample=async(p,o={})=>{window.__prompts.push(p);if(window.__fail){const c=window.__fail;window.__fail=null;throw{code:c}}
    let t;if(p.includes('"題"'))t='```json\n{"題":"雨の日の自転車","店番のことば":"あなたは<b>よく</b>歩きました。","学歴":"高校卒","仕事":"自転車屋","資産":"120万円","人間関係":"妻と二人の子","思い出":["6歳、桜","20歳、旅"],"加点":4}\n```';
    else if(p.includes('"発言"'))t='{"発言":[{"名前":"母","本文":"おかえり<img src=x onerror=alert(1)>"}],"親密度":[]}';
    else t='## [school] 朝の校門\n校門の前で靴ひもを結んだ。<script>x</script>\n\n## [festival] 夏の音\n太鼓が鳴った。\n\n## [night] 帰り道\n月が出ていた。\n===\n```json\n{"能力":{"体力":3,"幸福":5,"知力":2,"魅力":40,"ストレス":-2},"所属":"小学1年生","住まい":"実家","恋愛":"なし","お金":[{"内容":"お年玉","円":"5,000"}],"人物":[{"名前":"青木 蓮","関係":"友人","年齢":6,"性別":"男","親密度":10,"気分":"ごきげん","メモ":"虫が好き"}],"持ち物追加":[{"名前":"虫かご","種類":"道具"}],"持ち物削除":[],"投稿":[{"名前":"青木 蓮","本文":"カブトムシいた","いいね":3}],"実績":["top"],"次の行動":["虫とり","勉強する","泳ぐ"],"要約":"元気に育った。"}\n```';
    for(let i=20;i<t.length;i+=60){if(o.signal?.aborted)throw{code:'aborted'};o.onText?.({text:t.slice(0,i)});await new Promise(r=>setTimeout(r,25))}return{text:t}};
  window.claude={use:async n=>({sample,db:{collection:col,doc},user:{id:async()=>'u1'}})[n]||null};
};
(async()=>{const b=await chromium.launch();const errs=[];
// 台本では「選ぶとすぐ進む」が初期設定。tap=true のときだけ初期設定のまま試し、ほかは「選んでから進む」に切りかえる
const mk=async(w,h,m,scheme='light',tap=false)=>{const c=await b.newContext({viewport:{width:w,height:h},colorScheme:scheme});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(String(e.stack).slice(0,400)));p.on('console',x=>x.type()==='error'&&!/ERR_|Failed to load/.test(x.text())&&errs.push(x.text().slice(0,300)));if(m)await p.addInitScript(mock);if(m==='ai')await p.addInitScript(()=>localStorage.setItem('ug:mode2','"ai"'));if(!tap)await p.addInitScript(()=>localStorage.setItem('ug:tap','false'));await p.goto('http://localhost:'+(+process.argv[3]||8123)+'/');await p.waitForTimeout(700);return p};
const over=async(p,l)=>{const o=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(o[0]>o[1])errs.push('横はみ出し '+l+' '+o)};
module.exports={mk,over,errs,T,b};
await require(process.argv[2])({mk,over,errs,T,b});console.log('errors:',errs);await b.close();srv.close();if(errs.length)process.exitCode=1})().catch(e=>{console.error(e);process.exit(1)});
