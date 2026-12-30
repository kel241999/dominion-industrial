const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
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
