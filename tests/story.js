// 台本を全件、いろいろな人生に通して、差しこみ漏れ・大人コースの年齢の決まり・出来事の種類の数を確かめる
module.exports=async({mk,errs})=>{const p=await mk(400,800,true);const r=await p.evaluate(async()=>{const U=__ug,{birth,rollTime,turnLocal,apply,nextEvent,yrs,store,castEvent,G}=U;await new Promise(r=>setTimeout(r,300));
const bad=[],B=/undefined|NaN|\[object|[{}]|\$\{|\/\//,see=(t,w)=>{if(B.test(t)&&bad.length<40)bad.push(w+' '+t.slice(0,140))},hit=new Set(),adHit=new Set(),lead=new Set();
const play=(co,goal)=>{const sv=birth(goal?{goal}:{});sv.co=co;const sc=[];const c0=nextEvent(sv);sv.story.push({a:0,y:sv.by,p:[],c:[c0]});let t=0;while(!sv.over&&t++<400){
  const e=sv.ev&&TALES.find(x=>x.k===sv.ev.k);if(e){hit.add(e.k);sc.push(e.t);if(e.ad){adHit.add(e.k);if(co!=='r')bad.push('ふつうコースに大人の出来事 '+e.t);if(yrs(sv)<22)bad.push('22歳未満に大人の出来事 '+e.t);
     const X=castOf(sv);if(X.相&&X.y-X.相.b<20)bad.push('相手が未成年 '+e.t);if(sv.ev.nw&&sv.ev.nw.age<20)bad.push('新しい相手が未成年 '+e.t+sv.ev.nw.age);if(sv.ev.w){const q=sv.pp.find(q=>q.n===sv.ev.w);if(q&&X.y-q.b<20)bad.push('相手が未成年 '+e.t)}}
     for(const c of sv.ev.ch){see(c[0],e.k);see(c[1],e.k);see(c[4]||'',e.k)}}
  const last=sv.story.at(-1).c[0];see(last.join(' '),'場面');if(last[3])lead.add(last[3]);
  const ro=rollTime(sv,0,false),plan=sv.ch.length?[sv.ch[Math.floor(Math.random()*sv.ch.length)]]:[];const o=turnLocal(sv,plan,ro);for(const c of o.cards)see(c.join(' '),'結果');for(const s of o.d.sns)see(s[1],'町の声');apply(sv,o,plan,ro)}return sc};
let n=0,turns=0,rep=0;const texts=new Set();for(let i=0;i<240;i++){const L=play(i%2?'r':'n');n++;turns+=L.length;rep+=L.length-new Set(L).size}
// 条件に当たらず出なかったものも、無理に具体化して文を確かめる
const mk2=()=>{const sv=birth({});sv.co='r';sv.age=45*12;for(const [r,x,d] of [['配偶者','女',1],['友人','男',0],['友人','女',1],['息子','男',20],['娘','女',22],['孫','男',44]])sv.pp.push({n:sv.sn+' '+r,r,x,b:sv.by+d,a:60,m:'',d:0,fm:/息子|娘|孫/.test(r)?1:0});sv.fl.wed=1;sv.fl.lov=sv.sn+' 配偶者';sv.fl.job='料理人';sv.th={};for(const e of TALES)if(e.th)sv.th[e.th]={a:30,n:'森 京子'};return sv};
let forced=0;for(const e of TALES)for(let i=0;i<3;i++){const sv=mk2();try{const [o,b]=castEvent(e,sv,castOf(sv));see(b,e.k+e.t);see(o.t,e.k);for(const c of o.ch){see(c[0],e.k+e.t);see(c[1],e.k+e.t);see(c[4]||'',e.k+e.t)}forced++}catch(x){bad.push(e.k+e.t+' '+x.message)}}
// 会話：全員・多くの言葉
const sv=mk2(),W=['元気？','ありがとう','ごはん食べた？','仕事つらい','結婚したい','会いたい','お金貸して','ばか','昔の話をして','あした遊ぼう','なにしてるの？','うん','学校どう？','病気になった','おやすみ'];let talk=0;const ts=new Set();for(const q of sv.pp)for(const w of W)for(let i=0;i<6;i++){const t=U.talkBack(sv,q,w,[]);if(!t)bad.push('返事なし '+q.r+w);see(t,'会話');talk++;ts.add(t)}
return{events:TALES.length,seenIn240:hit.size,adultSeen:adHit.size,adult:TALES.filter(e=>e.ad).length,leads:lead.size,perLife:Math.round(turns/n),repeatPerLife:+(rep/n).toFixed(2),forced,talkKinds:ts.size,prompts:__prompts.length,bad,nbad:bad.length}});console.log('結果',JSON.stringify(r));if(r.nbad)errs.push('台本の不正 '+r.nbad);if(r.prompts)errs.push('台本なのにAIを呼んだ')};
