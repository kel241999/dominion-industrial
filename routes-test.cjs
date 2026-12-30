const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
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
