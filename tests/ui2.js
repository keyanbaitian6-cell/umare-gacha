module.exports=async({mk,over,errs,T})=>{const ok=(c,l)=>{console.log(c?'OK  ':'NG  ',l);if(!c)errs.push('NG '+l)};
// 広い画面＋台本のみ＋暗い表示
let q=await mk(1280,820,false,'dark');await q.screenshot({path:T+'/a_wide.png'});await over(q,'wide');await q.click('#spin');await q.waitForSelector('#bGo',{timeout:6000});await q.click('#bGo');await q.waitForTimeout(500);await q.click('#choices button');await q.click('#run');await q.waitForTimeout(700);await q.screenshot({path:T+'/b_wideplay.png'});await over(q,'wideplay');ok(await q.evaluate(()=>__ug.G.sv.turn===1),'AIなしで進む');
let n=await mk(360,640,false);await over(n,'360');await n.click('#spin');await n.waitForSelector('#bGo',{timeout:6000});await n.click('#bGo');await n.waitForTimeout(400);await over(n,'360play');};
