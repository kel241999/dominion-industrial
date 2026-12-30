const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v){if(!v)throw Error('works assertion')}
begin();openView('Research');check(!buy(me,10));
me.lab.teams=4;me.engine=1;me.steam=me.rapid=me.rifles=me.steel=1;
me.research=2000;me.cash=20000;
me.site=canalSite(me).id;
for(const k of ["canal","rail","wire","phone","mg","cars"]){
 const i=advances.findIndex(a=>a[0]===k),a=advances[i];
 S.day=360*(a[2]-1800);S.mo=S.day/30;me.iron=120;
 let money=me.cash,pts=me.research;
 check(develop(me,i)&&me.research===pts-a[3]);
 me.cash=0;check(!develop(me,i));me.cash=money;
 check(develop(me,i)&&me.cash===money-a[4]&&!develop(me,i));
 save();loadGame();openView('Research');
 S.mo+=durations[k]-1;finishWorks(me);check(!me[k]);
 let before=tolls(me);S.mo++;finishWorks(me);check(me[k]&&!develop(me,i));
 if(k==='canal')check(tolls(me)===before+24&&S.routes[me.site].canal);
 console.log(k,'passed')
}
`,c)
