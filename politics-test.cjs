const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v,m){if(!v)throw Error(m)}
choice=19;begin();openView('Influence');let risk=threat(me);S.influence.guard=true;check(threat(me)===risk/4,'guard');
let cash=me.cash,score=incumbentScore(me);acceptPatron(0);acceptPatron(0);
check(me.cash===cash+150&&patronageCost()===9&&incumbentScore(me)>score,'finance');
let opposition=influence('disclosure');S.civic.laws.disclosure=1800;check(influence('disclosure')>opposition,'disclosure');
let due=me.office.due;sim.tie(19,4,true).bond=35;successionCrisis(me);
save();loadGame();check(me.leader.nm==='Thomas Jefferson'&&me.office.due===due&&!sim.bond(19,4),'succession');
let costs=0;for(S.mo=1;S.mo<=19;S.mo++)costs+=patronageCost(true)-4;check(costs===90,"18 payments");S.mo=18;check(patronageCost()===4,'contract expiry');
newWorld(6);successionCrisis(me);check(me.leader.nm==='John VI','queen');
console.log('Protection, patronage, disclosure, succession and saves passed')
`,c)
