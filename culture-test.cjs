const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v,m){if(!v)throw Error(m)}
begin();me.cash=500;me.research=100;me.school=1;
let i=advances.findIndex(a=>a[0]==='photo');
check(!develop(me,i),'date');S.day=39*360;check(develop(me,i)&&develop(me,i),'studio');
openView('Culture');bookShow(2);let plain=attendance(2).visitors;portraits();portraits();bookShow(3);check(me.cash===270&&attendance(2,true).visitors>plain,'fees');
let cash=me.cash,net=budget(me).net;advance();check(me.cash===cash+net,'monthly');
save();loadGame();let gross=S.culture.show.gross+attendance(2,true).income;advance();
check(!S.culture.show&&S.culture.report.endsWith('£'+Math.abs(gross-50)),'report');
S.day=55*360;selected=S.N[1].cap;photograph();check(surveyed(selected),'survey');
fight();check(field.units[0].power>C(.65+(me.army+sim.allies(me.i).length*2)*.027,.7,2.3),'field bonus');leaveField();S.mo+=12;check(!surveyed(selected),'expiry');console.log('Photography, booking, receipts, save, report and field bonus passed')
`,c)
