// A Dominion world belongs to nobody else: invented names, no script, letters that wait, and a leader who keeps what was won.
const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx;
vm.runInContext(`
{
const check=(x,m)=>{if(!x)throw Error(m)};
const real=/\\b(United Kingdom|Britain|British|France|French|Prussia|Russian?|Spain|Spanish|Portug|Sweden|Danish|Denmark|Haiti|Ottoman|Persia|Maratha|Qing|China|Chinese|Japan|Korea|Joseon|Siam|Asante|Morocc|America|United States|London|Paris|Washington|Victoria|Napoleon|Lincoln|Confedera(?!t(e|ion) of)|Negro|Uncle Tom)/;
const text=()=>[panel.innerHTML,hud.innerHTML].join(' ').replace(/<[^>]+>/g,' ');
let stops={},wars=0,ends=[],names=new Set();
for(const [k,s] of [['own1',3],['own2',7],['Harbor',0],['Atlas 77',12],['Kestrel',19]]){
 newWorld(s,k,false,{world:'own',hard:1});active=true;
 check(made()&&S.N.every(n=>n.name&&n.adj&&n.fl&&n.folk.length===6),'a country is missing something');
 check(new Set(S.N.map(n=>n.name)).size===20,'two countries share a name');
 S.N.forEach(n=>{names.add(n.name);check(!real.test(n.name+' '+n.city+' '+n.leader.nm+' '+n.office.heir),'a real name: '+n.name+' '+n.leader.nm);check(flagArt(n.fl).includes('<path'),'no flag');check(portrait(n).length>40,'no portrait');check(hardship(n)>=1&&hardship(n)<=5,'hardship')});
 check(S.R.every(r=>r.nm),'a province without a name');check(S.wars.length===0,'the world opens at war');
 check(S.N.filter(n=>n.sl).length===5,'bondage');
 for(const v of ['Cabinet','Treasury','Labor','Laws','Industry','Military','World','Research','Nation','Influence','Culture','Routes','Works','Orbit','Freedom','Power','Gazette']){view=v;render();const m=text().match(real);check(!m,v+' mentions '+m)}
 const first=S.mo;let d=0;
 while(S.mo<first+12*45&&d<20000){d++;const q=S.age.queue.length;S.age.stop='';dayStep();if(S.arrived){stops.war=(stops.war||0)+1;if(S.arrived.def)defended();delete S.arrived}
  if(S.age.stop){stops[S.age.stop]=(stops[S.age.stop]||0)+1;check(S.age.stop!=='Chapter','a chapter took the screen')}
  if(S.over||!me.alive)break;
  for(const l of S.age.queue){const v=letterView(l),m=[v.h,v.b,v.who,v.f||''].join(' ').match(real);check(!m,'a letter mentions '+m+': '+v.h);check(!tales[l.id].t,'a dated letter arrived: '+l.id)}
  if(S.age.queue.length>3)answer(0)}
 wars+=S.wars.length;ends.push(sim.year()+' '+sim.own(me.i).length+'p');const l=S.log.join(' ').match(real);check(!l,'the log mentions '+l);
 const j=JSON.stringify(sim.save());const nm=me.name,fl=JSON.stringify(me.fl);resume(JSON.parse(j));check(made()&&me.name===nm&&JSON.stringify(me.fl)===fl,'a save forgot its world')
}
check(names.size>30,'the same countries every time');
/* good government is not dragged back to the middle */
newWorld(0,'own9',false,{world:'own',hard:1});me.approval=88;me.stab=92;ageTurn();check(me.approval>=87&&me.stab>=91,'success was taxed: '+me.approval+' '+me.stab);
/* the real powers are still here */
newWorld(0,'Iron Dawn');check(!made()&&me.name==='United Kingdom'&&S.N[19].name==='United States','history is gone');
console.log('Own worlds passed · '+names.size+' country names · stops '+JSON.stringify(stops)+' · '+ends.join(', '));
}`,c);
