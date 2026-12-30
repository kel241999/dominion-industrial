const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
begin();openView('World');
let free=S.R.filter(r=>r.owner===-1);console.log(free.length,'frontiers');
selected=free.find(r=>claimRoute(me,r)?.land).id;openView('Province');
let army=me.army,cash=me.cash;
settle(me,S.R[selected]);settle(me,S.R[selected]);
if(me.cash!==cash-20||me.army!==army-1)throw Error('cost');
save();loadGame();let q=S.claims[0];S.mo=q.due;frontierTurn();
if(S.R[q.id].owner!==me.i||me.army!==army)throw Error('claim');
console.log('claim passed')
openView("Cabinet");if(!panel.innerHTML.includes("Abolish slavery"))throw Error("law");let before=me.stab;abolish(me);abolish(me);save();loadGame();if(me.stab!==before-4||!me.emancipated||lawPanel(S.N[9]))throw Error("abolition");console.log("abolition passed")
`,c)
