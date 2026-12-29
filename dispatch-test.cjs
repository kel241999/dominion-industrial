const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v){if(!v)throw Error('dispatch assertion')}
begin();let b=S.N[1];selected=b.cap;openView('Province');let money=me.cash;depart(true);check(!field&&S.mail.length===1&&me.cash===money-12);save();loadGame();let eta=S.mail[0].due;
while(S.mo<eta){S.mo++;S.day+=30;deliver()}
check(S.arrived);render();arrival(true);finishField(true);leaveField();check(!S.arrived&&me.cash===money-12);
let n=S.N[4];selected=n.cap;openView('Province');relation('rapport');check(!sim.bond(0,4));S.mo=S.mail[0].due;deliver();check(S.mail[0].reply&&!sim.bond(0,4));S.mo=S.mail[0].due;deliver();check(sim.bond(0,4)===12);console.log('Dispatch timing, payment, travel save and return letter passed');
`,c)
