const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v,label){if(!v)throw Error(label)}
choice=19;begin();me.cash=1500;openView('Laws');
check(panel.innerHTML.includes('Senate')&&panel.innerHTML.includes('House of Representatives'),'Congress');
legalOrder('charter','Representative');check(!S.civic.draft,'staff');
hireOffice('jurist');legalOrder('charter','Representative');check(S.civic.draft,'draft');
S.mo+=12;legalOrder('charter');check(!S.civic.laws.charter,'need delegate');
hireOffice('delegate');legalOrder('charter');check(!S.civic.laws.charter,'support');
for(let i=0;i<3;i++){S.mo++;compromise()}
let money=me.cash;me.cash=0;legalOrder('charter');check(!S.civic.laws.charter,'cost');
me.cash=money;save();loadGame();legalOrder('charter');check(S.civic.laws.charter,'ratified');
S.tax=3;for(let i=0;i<35&&!S.civic.war;i++){S.mo++;civicTurn()}
check(S.civic.war,'revolt');openView('Laws');civilBattle();check(field.civil,'battle');save();loadGame();finishField(false);leaveField();check(S.civic.war,'resistance');
S.tax=2;negotiateRevolt();check(!S.civic.war,'peace');console.log('Congress, appointments, charter, roll call, revolt, save and peace passed')
for(const [i,label] of [[0,'House of Lords'],[1,'Sénat conservateur'],[7,'Burghers'],[4,'Council of state']]){
 newWorld(i);openView('Laws');check(panel.innerHTML.includes(label),label)
}
me.cash=800;me.grain=90;S.civic.legal=100;civicTurn();
let fights=0;
while(S.civic.war&&fights++<12){S.mo++;civilBattle();finishField(true);leaveField()}
check(!S.civic.war&&fights>0,'military victory');console.log('Institutions and military victory passed')
`,c)
