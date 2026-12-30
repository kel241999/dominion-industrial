const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v,m){if(!v)throw Error(m)}
begin();me.cash=500;me.research=100;me.school=1;
let i=advances.findIndex(a=>a[0]==='photo');
check(!develop(me,i),'date');S.day=39*360;check(develop(me,i)&&develop(me,i),'studio');
openView('Culture');bookShow(2);let plain=attendance(2).visitors;portraits();portraits();bookShow(3);check(me.cash===270&&attendance(2,true).visitors>plain,'fees');
let cash=me.cash,net=budget(me).net;advance();check(me.cash===cash+net,'monthly');
save();loadGame();let gross=S.culture.show.gross+attendance(2,true).income;advance();
check(!S.culture.show&&S.culture.report.endsWith('£'+Math.abs(gross-50)),'report');
S.day=55*360;selected=S.N[1].cap;photograph();check(surveyed(selected),'survey');
fight();check(field.pow[0]>mettle(me,me.army+sim.allies(me.i).length*2)*1.1,'field bonus');leaveField();S.mo+=12;check(!surveyed(selected),'expiry');console.log('Photography, booking, receipts, save, report and field bonus passed')
`,c)
