module.exports=async({mk,over,errs,T})=>{const ok=(c,l)=>{console.log(c?'OK  ':'NG  ',l);if(!c)errs.push('NG '+l)};
let p=await mk(390,800,'ai');await p.waitForTimeout(1200);await p.screenshot({path:T+'/1title.png'});await over(p,'title');
await p.click('#spin');await p.waitForSelector('#bGo',{timeout:6000});await p.waitForTimeout(400);await p.screenshot({path:T+'/2birth.png'});
await p.click('#bGo');await p.waitForTimeout(600);await p.screenshot({path:T+'/3play.png'});await over(p,'play');
ok(await p.locator('#choices button').count()===3,'最初の選択肢が3つ');
await p.click('#choices button >> nth=0');await p.fill('#say','となりの犬に<b>あいさつ</b>する');await p.click('#add');await p.fill('#say','歌う');
await p.click('#run');ok((await p.textContent('#run'))==='書くのを止める','執筆中は止めるボタン');
await p.waitForFunction(()=>document.querySelector('#run').textContent==='この計画で進む');
let s=await p.evaluate(()=>{const s=__ug.G.sv;return{age:s.age,yen:s.yen,pp:s.pp.map(x=>x.n),bag:s.bag,ch:s.ch,c:s.st.c,turn:s.turn,mem:s.mem,plan:s.story.at(-1).p,ach:s.ach,sns:s.sns.length}});console.log(JSON.stringify(s));
ok(s.age===24&&s.yen===5000&&s.pp.includes('青木 蓮')&&s.bag[0][0]==='虫かご'&&s.ch[0]==='虫とり'&&s.plan.length===3,'AIの結果が反映される');
ok(await p.locator('#cards script, #cards b').count()===0,'物語のHTMLは文字として表示');
await p.screenshot({path:T+'/4turn.png'});
const pr=await p.evaluate(()=>__prompts[0]);console.log(pr.slice(pr.indexOf('--- 状況')));ok(!/undefined|\{n\}|NaN/.test(pr),'指示文に欠けがない');
await p.evaluate(()=>{__fail='rate_limited'});await p.click('#choices button >> nth=1');await p.click('#run');await p.waitForSelector('[data-do=retry]');ok(await p.evaluate(()=>__ug.G.sv.age===24&&__ug.G.plan.length===1),'失敗しても年齢と計画が残る');await p.screenshot({path:T+'/5err.png'});
const r0=await p.evaluate(()=>JSON.stringify(__ug.G.sv.roll));await p.click('[data-do=local]');await p.waitForFunction(()=>__ug.G.sv.turn===2);ok(true,'失敗後に台本で進める');
await p.fill('#say','走る');await p.click('#run');await p.waitForTimeout(80);await p.click('#run');await p.waitForTimeout(300);ok((await p.textContent('#notice')).includes('止めました')&&await p.evaluate(()=>__ug.G.plan[0]==='走る'),'中断できる');
await p.fill('#say','もう死にたい');await p.click('#run');ok((await p.textContent('#notice')).includes('0120-279-338')&&await p.evaluate(()=>__ug.G.sv.turn===2),'つらい言葉では進まず相談先を表示');await p.fill('#say','');await p.evaluate(()=>{__ug.G.plan=[]});
for(let i=0;i<4;i++){await p.click('#run');await p.waitForFunction(n=>__ug.G.sv.turn>=n&&!__ug.G.busy,3+i)}
for(const t of['people','money','sns','log']){await p.click(`#tabs [data-t=${t}]`);await p.waitForTimeout(200);await p.screenshot({path:`${T}/6${t}.png`});await over(p,t)}
await p.click('#tabs [data-t=people]');await p.locator('[data-p]').first().click();await p.fill('#ct','ただいま');await p.click('#cf .go');await p.waitForTimeout(400);ok(await p.locator('#log img').count()===0&&(await p.textContent('#log')).includes('おかえり'),'会話の返事を文字として表示');await p.screenshot({path:T+'/7chat.png'});await p.click('[data-close]');
await p.waitForTimeout(500);let d=await p.evaluate(()=>Object.keys(__docs));console.log(d);ok(d.some(k=>k.includes('/s-'))&&d.some(k=>k.endsWith('/meta')),'クラウドに保存');
await p.click('#mMenu');await p.click('#ffGo');await p.waitForSelector('[data-do=end]',{timeout:9000});await p.click('[data-do=end]');await p.waitForSelector('#eAgain');await p.waitForTimeout(300);await p.screenshot({path:T+'/8end.png',fullPage:true});await over(p,'end');ok(await p.locator('#end .sum p b').count()===0,'講評のHTMLは文字として表示');
await p.click('#eRank');await p.fill('#nick','テスト<i>');await p.click('#nickGo');await p.waitForTimeout(300);ok(await p.evaluate(()=>!!__docs['ranking/u1']),'ランキングに登録');
await p.click('#eTop');await p.waitForTimeout(400);await p.click('[data-r=s]');await p.waitForTimeout(300);ok((await p.textContent('#rank')).includes('テスト<i>'),'みんなのランキング表示');await p.locator('.shelf').scrollIntoViewIfNeeded();await p.screenshot({path:T+'/9shelf.png',fullPage:true});
await p.reload();await p.waitForTimeout(600);ok(await p.locator('.save').count()===1,'再読み込み後も残る');await p.click('.del');await p.click('#delGo');await p.waitForTimeout(300);ok(await p.locator('.save').count()===0,'削除できる');
};