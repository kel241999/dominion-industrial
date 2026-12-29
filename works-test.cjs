const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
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
