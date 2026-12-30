/* the observatory, the rockets, the Moon, and the rivals who want it too */
const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx;
vm.runInContext(`
function check(v,label){if(!v)throw Error(label)}
const quiet=()=>{S.age.queue=[];S.events=[];S.age.stop='';S.age.card=0},year=y=>{S.mo=(y-1800)*12;S.day=S.mo*30;S.dom=0;S.paid=S.learned=0};
choice=19;newWorld(19,'Iron Dawn');play();S.rules={history:'living',rivals:'living',hard:1};quiet();
/* domes in order, each with its needs */
me.cash=1e5;check(!scopeGate(me,1),'first dome');check(scopeGate(me,2),'not the second yet');const r0=researchRate(me);raiseScope(1);check(me.ob===1&&researchRate(me)>r0,'research');
/* the first to look finds it */
year(1869);for(const n of S.N){n.ob=0;if(n!==me)n.cash=0}me.ob=1;me.lab.teams=5;for(let i=0;i<200&&!sky().found.helium;i++){S.mo++;skyMonth()}check(sky().found.helium?.n===19,'helium');
/* a rocket needs scientists and friends */
year(1945);quiet();for(const k of ['steam','steel','rail','oilwell','tubes','generator','station','grid','photo'])me[k]=1;me.lab.teams=8;me.lab.stars=0;me.rk={s:4,p:0,f:0,al:[],fails:0,tests:0};me.sat=me.space=1;
check(/scientists/.test(stageGate(5))||/From/.test(stageGate(5)),'scientists: '+stageGate(5));me.lab.stars=5;check(/partners|From/.test(stageGate(5)),'partners: '+stageGate(5));
const A=S.N[0],B=S.N[1];A.lab.teams=B.lab.teams=4;A.lab.stars=B.lab.stars=2;check(/declines/.test(invite(0)),'a stranger declines');sim.op(0,19,60);sim.op(1,19,60);invite(0);invite(1);check(friends(me).length===2&&brains(me)===7,'two partners bring two more scientists '+brains(me));
check(!stageGate(5),'open: '+stageGate(5));const b0=budget(me).expense;fundRocket(2);check(budget(me).expense>b0,'it costs money every month');
for(let i=0;i<60&&!me.rk.rdy;i++){S.mo++;me.cash=1e6;skyMonth()}check(me.rk.rdy,'on the pad');const o0=odds6();testRocket();check(odds6()>o0,'tests help');
/* flights take days, and can fail without killing anyone */
let tries=0;while(me.rk.s<5&&tries++<12){me.rk.rdy=1;liftOff();check(me.rk.fl&&Math.abs(me.rk.fl.at-nowD()-1.8)<.01,'two days');S.dom+=2;skyDay();check(!me.rk.fl,'landed')}check(me.rk.s===5,'a machine on the Moon');
year(1950);check(!stageGate(6),'the last step: '+stageGate(6));fundRocket(2);me.approval=50;me.stab=50;me.cash=1000;const inc=budget(me).income;tries=0;while(!me.moon&&tries++<12){me.rk.rdy=1;me.rk.tests=4;liftOff();S.dom+=4;skyDay();S.dom=0}
check(me.moon?.first&&me.cash>=61000&&me.approval>=70&&budget(me).income>inc+500,'first on the Moon: pride and money '+me.cash+' '+me.approval);check(S.age.queue.some(q=>q.id==='moonfall'),'a letter');
const q=S.age.queue.findIndex(q=>q.id==='moonfall');S.age.queue=[S.age.queue[q]];letterView(S.age.queue[0]);answer(1);check(sim.P(19,0).al===1&&me.moon.flag==='all','partners become allies');
check(launchBird('weather')&&me.sats.some(x=>x.k==='weather'),'weather satellite');
/* every page draws */
for(skyTab of skyTabs){openView('Orbit');{const bad=panel.innerHTML.match(/.{40}(undefined|NaN).{20}/);check(panel.innerHTML.length>400&&!bad,skyTab+' '+(bad||panel.innerHTML.length))}}
me.ob=0;for(skyTab of skyTabs){openView('Orbit');check(!/undefined|NaN/.test(panel.innerHTML),skyTab+' shut')}
/* war ends a partnership, and old saves have none of this */
war(me,A);skyMonth();check(!me.rk.al.includes(0),'war');const old=JSON.parse(JSON.stringify(sim.save()));delete old.sky;for(const n of old.N){delete n.rk;delete n.ob;delete n.sats;delete n.moon}resume(old);quiet();for(let i=0;i<40;i++){quiet();dayStep()}openView('Orbit');
/* real sky */
newWorld(0);S.mo=(1944-1800)*12+5;S.dom=5;check(moonLit(lunation())>=97,'a full Moon on the sixth of June 1944');S.mo=(1846-1800)*12+8;S.dom=22;const nep=((wanderers[8][3]+360*skyDays()/365.25/wanderers[8][2])%360+360)%360;check(Math.abs(nep-329)<4,'Neptune where Galle found it '+nep);
/* rivals reach it too, in time */
newWorld(9,'Atlas 5');S.rules={history:'real',rivals:'real',hard:1};year(1956);for(const n of S.N){n.lab.teams=8;n.lab.stars=5;n.cash=1e5}let k=0;while(!sky().f6&&k++<240){S.mo++;S.day=S.mo*30;quiet();skyMonth()}check(sky().f4&&sky().f6,'rivals');console.log('Observatory, rockets, partners, the Moon and the sky passed · rivals '+sky().f4.y+' '+S.N[sky().f4.n].name+', '+sky().f6.y+' '+S.N[sky().f6.n].name);
`,c);
