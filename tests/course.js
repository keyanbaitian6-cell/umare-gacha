// 大人コース：年齢確認、22歳未満の制限、自由入力の見はり、AIへの指示、途中の切りかえ
module.exports=async({mk,over,errs,T})=>{const ok=(c,l)=>{console.log(c?'OK  ':'NG  ',l);if(!c)errs.push('NG '+l)};
const p=await mk(390,844,'ai');ok(await p.getAttribute('#course [data-co=n]','aria-pressed')==='true','はじめはふつうコース');
ok(!(await p.textContent('#zukan')).includes('大人コース'),'年齢確認の前は図鑑に出ない');
await p.click('#course [data-co=r]');ok((await p.textContent('#dlg')).includes('18歳以上'),'年齢を確かめる');await p.screenshot({path:T+'/r1.png'});await p.click('[data-close]');ok(await p.getAttribute('#course [data-co=r]','aria-pressed')==='false','やめるとふつうのまま');
await p.click('#course [data-co=r]');await p.click('#adGo');ok(await p.getAttribute('#course [data-co=r]','aria-pressed')==='true','確認すると選べる');ok((await p.textContent('#zukan')).includes('大人コース'),'図鑑に分野が出る');await over(p,'title');await p.screenshot({path:T+'/r2.png'});
await p.click('#spin');await p.click('#bGo');await p.waitForTimeout(300);ok(await p.evaluate(()=>__ug.G.sv.co)==='r','大人コースの人生');ok((await p.textContent('#labels')).includes('22歳から'),'22歳からと表示');
const say=async t=>{await p.evaluate(()=>{__ug.G.plan=[]});await p.fill('#say',t);await p.click('#run');await p.waitForTimeout(200)};
await say('えっちなことをする');ok((await p.textContent('#notice')).includes('22歳')&&await p.evaluate(()=>__ug.G.sv.turn===0&&__prompts.length===0),'子どものうちは進まずAIにも送らない');
await p.evaluate(()=>{const s=__ug.G.sv;s.age=30*12;__ug.G.plan=[]});await say('痴漢をする');ok((await p.textContent('#notice')).includes('物語にしません')&&await p.evaluate(()=>__prompts.length===0),'同意のない行為はどのコースでも進まない');
await p.evaluate(()=>{__ug.G.plan=[]});await say('恋人と一夜をすごす');await p.waitForFunction(()=>__ug.G.sv.turn===1&&!__ug.G.busy);const a=await p.evaluate(()=>__prompts.at(-1));ok(a.includes('大人コース')&&a.includes('直接書かず')&&!a.includes('年齢を問わず性的'),'成人の大人コースだけAIへの指示が変わる');
await p.click('#tabs [data-t=log]');await p.click('#logCo [data-co=n]');await p.waitForTimeout(150);ok(await p.evaluate(()=>__ug.G.sv.co)==='n','途中でふつうへ戻せる');await over(p,'log');await p.screenshot({path:T+'/r3.png'});await p.click('#tabs [data-t=story]');
await say('風俗に行く');ok((await p.textContent('#notice')).includes('大人コース'),'ふつうコースでは進まない');await p.evaluate(()=>{__ug.G.plan=[]});await say('散歩する');await p.waitForFunction(()=>__ug.G.sv.turn===2&&!__ug.G.busy);ok((await p.evaluate(()=>__prompts.at(-1))).includes('年齢を問わず性的'),'ふつうコースの指示は元のまま');
// 台本の大人コースを画面で
const q=await mk(390,844,true,'dark');await q.evaluate(()=>{localStorage.setItem('ug:adult','1');localStorage.setItem('ug:course','"r"')});await q.reload();await q.waitForTimeout(500);await q.click('#spin');await q.click('#bGo');
await q.evaluate(()=>{const U=__ug,s=U.G.sv;s.age=34*12;s.fl.job='料理人';s.fl.ja=20;s.fl.u='work';const f=TALES.find(e=>e.t==='落ちていた紙袋'),[o,b]=U.castEvent(f,s,castOf(s));s.ev=o;s.ch=o.ch.map(c=>c[0]);s.story.at(-1).c=[[o.t,b,o.sc,'同窓会の返事を、まだ出していない。']];U.save(s)});await q.click('#mBack');await q.click('[data-open]');await q.waitForTimeout(400);await over(q,'大人');await q.screenshot({path:T+'/r4.png'});
await q.click('#choices button >> nth=1');await q.click('#run');await q.waitForFunction(()=>__ug.G.sv.turn===1);ok(await q.evaluate(()=>!!__ug.G.sv.th['紙袋']),'きわどい選択が、あとに続く糸を結ぶ');ok(await q.evaluate(()=>__prompts.length)===0,'台本の大人コースはAIを呼ばない')};
