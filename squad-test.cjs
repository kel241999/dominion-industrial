const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
function check(ok,msg){if(!ok)throw Error(msg)}
begin();openView('Research');me.research=1000;me.cash=5000;me.iron=1000;
check(!develop(me,10),'time gate');check(develop(me,3)&&!me.shell,'blueprint');check(develop(me,3)&&me.shell,'commission');check(!develop(me,3),'double buy');
S.day=360*90;me.school=1;me.steam=1;me.rail=1;
for(let i=0;i<advances.length;i++){me.cash=10000;me.research=1000;develop(me,i);develop(me,i);S.mo+=30;finishWorks(me);check(me[advances[i][0]],'technology '+i)}
selected=S.N[1].cap;fight();pauseField();for(let j=0;j<100;j++)fieldStep(.05);paintField();save();loadGame();check(field.paused&&field.kit[0].iron,'restore');finishField(false);leaveField();exitGame();
practice();pauseField();for(let j=0;j<100;j++)fieldStep(.05);paintField();
check(field.units.length===12,'detachments');check(field.units.filter(u=>u.team).every(u=>u.size>=4&&u.size<=6),'team size');
for(let side of [0,1])check(D.sum(field.units.filter(u=>u.side===side).map(u=>u.size))===36,'strength conservation');
for(let j=0;j<1900&&!field.done;j++)fieldStep(.05);
check(field.done,'land finish');leaveField();practice(true);pauseField();for(let j=0;j<1900&&!field.done;j++)fieldStep(.05);check(field.done,'naval finish');
console.log('Technology, squad conservation, restore and both drills passed')
`,c)
