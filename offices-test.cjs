const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v,label){if(!v)throw Error(label)}
choice=19;begin();openView('Cabinet');
check(me.leader.nm==='John Adams'&&me.office.vice==='Thomas Jefferson','opening');
let t=sim.tie(19,4,true);t.bond=33;S.mo=14;officeTurn(me);
check(me.office.due===62&&me.office.session===38&&sim.bond(19,4)===33,'renewal');
S.mo=53;seekTerm(true);save();loadGame();S.mo=62;officeTurn(me);
check(me.leader.nm!=='John Adams'&&sim.bond(19,4)===0,'handover');
newWorld(6);check(me.office.title==='Queen','Portugal');S.mo=194;officeTurn(me);check(me.office.title==='King'&&me.leader.nm==='John VI','succession');
newWorld(0);for(let m=1;m<=450;m++){S.mo=m;officeTurn(me)}
check(me.office.title==='Queen'&&me.leader.nm==='Victoria','Victoria');
let old=JSON.parse(JSON.stringify(sim.save()));for(const n of old.N){delete n.office;n.leader=null}resume(old);
check(me.leader.nm==='Victoria','legacy save');console.log('Elections, terms, trust, succession, legacy saves passed')
`,c)
