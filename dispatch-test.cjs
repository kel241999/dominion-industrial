const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v){if(!v)throw Error('dispatch assertion')}
begin();let b=S.N[1];selected=b.cap;openView('Province');let money=me.cash;depart(true);check(!field&&S.mail.length===1&&me.cash===money-12);save();loadGame();let eta=S.mail[0].due;
while(S.mo<eta){S.mo++;S.day+=30;deliver()}
check(S.arrived);render();arrival(true);finishField(true);leaveField();check(!S.arrived&&me.cash===money-12);
let n=S.N[4];selected=n.cap;openView('Province');relation('rapport');check(!sim.bond(0,4));S.mo=S.mail[0].due;deliver();check(S.mail[0].reply&&!sim.bond(0,4));S.mo=S.mail[0].due;deliver();check(sim.bond(0,4)===12);console.log('Dispatch timing, payment, travel save and return letter passed');
`,c)
