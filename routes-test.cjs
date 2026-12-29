const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v){if(!v)throw Error('trade assertion')}
begin();me.cash=500;me.grain=40;
for(const sea of [false,true]){
 openView('Routes');
 let t=S.routes.find(x=>!x.known&&x.sea===sea&&!sim.war(me.i,x.owner)&&!sim.P(me.i,x.owner).al);
 console.log('target',t);
 routeOrder(t.id,'survey');S.mo=S.voyages[0].due;routesTurn();check(t.known);
 sim.op(t.owner,me.i,90);routeOrder(t.id,'offer',35);S.mo=S.voyages[0].due;routesTurn();check(t.until>S.mo);
 S.mo=t.until;let original=S.R[t.a].owner;
 routeOrder(t.id,'raid');S.mo=S.voyages[0].due;routesTurn();arrival(true);check(field.sea===sea);save();loadGame();finishField(true);leaveField();check(S.routes[t.id].owner===me.i&&S.R[t.a].owner===original);
}
console.log('trade passed')
`,c)
