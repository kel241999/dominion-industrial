const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
function check(v,label){if(!v)throw Error(label)}
check(start.innerHTML.includes('Gazette'),'newspaper');begin();
check(sim.year()===1850&&S.mo===600&&me.leader.nm==='Victoria'&&!S.wars.length,'date');
for(const view of ['Nation','Cabinet','Culture','World','Laws','Influence','Industry','Military','Gazette'])openView(view);
for(category of ['Industry','Land','Sea','Health','Air','Society','All'])openView('Research');
let [a,b]=S.R.filter(r=>r.community&&claimRoute(me,r));selected=a.id;openView('Province');
let population=a.pop;settle(me,a,'buy');check(a.owner===me.i&&a.pop===population,'treaty');
settle(me,b);S.mo=S.claims[0].due;frontierTurn();arrival(true);save();loadGame();check(field.frontier,'militia');finishField(true);leaveField();check(S.R[b.id].owner===me.i,'victory');
me.cash=90000;me.research=15000;me.iron=120;
let i=advances.findIndex(a=>a[0]==='quantum');S.day=360*160;me.grid=1;me.lab.teams=6;check(!develop(me,i),'specialist gate');
hiring(me,'stars');hiring(me,'stars');check(develop(me,i),'physics');
const rival=S.N[4];for(let n of [me,rival]){n.agency=1;n.lab.agents=4;n.army=50}
for(let j=0;j<4;j++){S.mo+=6;spy(me,rival)}
check(cold(me,rival),'cold war');openView('Nation');
let pop=sim.own(me.i)[0].pop;outbreak(me);check(sim.own(me.i)[0].pop<pop,'plague');
me.plane=me.line=1;S.mo=900;centuryMonth(me);check(me.lab.planes===3,'factory');
console.log('1850, press, health, science, intelligence, frontier victory and production passed');
me.cash=-60;institutionTurn();S.mo+=3;legalOrder('bank');check(S.civic.laws.bank&&me.cash===290,'sponsored bank');
me.cash=30000;me.mills=7;institutionTurn();check(S.trust,'trust');
hireOffice('jurist');hireOffice('judge');legalOrder('antitrust');S.mo+=9;S.civic.lobby=50;legalOrder('antitrust');check(S.civic.laws.antitrust&&!S.trust,'antitrust');
let intel=intelligence(me);me.space=me.sat=1;centuryMonth(me);check(intelligence(me)>intel&&S.spaceWinner===me.i,'space');
newWorld(19);check(me.leader.nm==='Zachary Taylor','US start');
for(let m=0;m<1392;m++){
 if(S.arrived)arrival(false);
 S.events=[];if(S.civic.war){S.tax=1;negotiateRevolt()}
 for(const foe of sim.live())if(foe!==me&&sim.war(me.i,foe.i))sendOrder(me,foe,"peace");
 if(me.cash>180&&me.mines<7)buy(me,1);
 if(me.cash>200&&me.mills<10)buy(me,0);
 if(me.cash>500&&me.army<45)buy(me,4);
 if(!me.emancipated)abolish(me);
 if(me.grain<20)buy(me,2);
 if(me.stab<40)buy(me,11);
 if(me.cash>2000&&me.mills<12)buy(me,0);
 if(me.cash>800&&me.army<60)buy(me,4);
 advance();if(S.over)throw Error(sim.date()+' '+S.over);
 check(S.N.every(n=>Number.isFinite(n.cash)&&Number.isFinite(n.research)),'numeric');
 if(m%120===0)resume(JSON.parse(JSON.stringify(sim.save())))
}
console.log('Long run',sim.year(),sim.live().length,'powers',S.N.filter(n=>n.agency).length,'intelligence services');
`,c)
