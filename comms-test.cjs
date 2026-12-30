const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v){if(!v)throw Error('communication assertion')}
begin();let peer=S.N[4];selected=peer.cap;
me.wire=1;openView('Province');relation('rapport');
check(S.mail[0].due===1&&S.mail[0].channel==='Telegraph');
S.mo=1;deliver();check(S.mail[0].reply);S.mo=S.mail[0].due;deliver();
check(sim.bond(0,4)===12);
me.phone=peer.phone=peer.wire=1;
relation('rapport');check(sim.bond(0,4)===24&&!S.mail.length);
save();loadGame();selected=S.N[4].cap;relation('war');check(!sim.war(0,4));
S.mo++;relation('war');check(sim.war(0,4));depart(true);check(S.mail[0].due>S.mo);
console.log('Telegraph, direct call, cooldown, declaration and army travel passed')
`,c)
