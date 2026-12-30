/* the day clock, the loosened script, the works and the saves */
const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx;
vm.runInContext(`
function check(v,label){if(!v)throw Error(label)}
const quiet=()=>{S.age.queue=[];S.events=[];S.age.stop='';S.age.card=0};
newWorld(0,'Iron Dawn');S.rules={history:'living',rivals:'living',hard:1};quiet();
/* one day is one day, and the month closes on the last of them */
check(sim.date()==='1 Jan 1850','start '+sim.date());dayStep();check(sim.date()==='2 Jan 1850','a day');
for(let i=0;i<30;i++){quiet();dayStep()}check(sim.date()==='1 Feb 1850','January has 31 days: '+sim.date());
for(let i=0;i<28;i++){quiet();dayStep()}check(sim.date()==='1 Mar 1850','February has 28: '+sim.date());
S.mo=624;S.day=624*30;S.dom=0;S.paid=S.learned=0;for(let i=0;i<31+29;i++){quiet();dayStep()}check(sim.date()==='1 Mar 1852','a leap year: '+sim.date());
check(calendar(600*30).w===2,'1 January 1850 was a Tuesday');
/* pay arrives daily and adds up */
newWorld(0,'Iron Dawn');S.rules={history:'living',rivals:'living',hard:1};quiet();const net=budget(me).net,c0=me.cash;for(let i=0;i<15;i++){quiet();dayStep()}const half=me.cash-c0;check(half>0&&half<net+100,'half a month pays about half: '+half+' of '+net);
/* mail lands on its own day */
const b=S.N[3];sendOrder(me,b,'gift');const m=S.mail.find(d=>d.a===me.i);check(m&&m.at>nowD(),'posted');let days=0;while(S.mail.includes(m)&&days<400){quiet();dayStep();days++}check(days>0&&days<120,'delivered after '+days+' days');
/* no single script: every letter offers an answer outside it */
quiet();tell('fair');check(ownWays.length>=6,'own ways');const s0=me.stab;answer('o1');check(!S.age.queue.length&&S.age.ownWay===1,'our own way');
/* all eighty turning points can be opened and answered by their power, every way */
let n=0;for(const id in events100){const e=events100[id];for(let k=0;k<e.x.length;k++){newWorld(e.n?e.n[0]:0,'Iron Dawn');S.rules={history:'real'};quiet();S.mo=Math.round((e.t-1800)*12);S.day=S.mo*30;me.cash=90000;S.age.queue=[{id,p:{},mo:S.mo}];const v=letterView(S.age.queue[0]);check(v.h&&v.b&&v.f&&v.a.length>=3,id+' text');check(!/undefined|NaN/.test(JSON.stringify(v)),id+' words');answer(k);check(Number.isFinite(me.cash+me.stab+me.approval+me.research)&&sim.own(me.i).every(r=>Number.isFinite(r.pop)),id+' numbers');n++}}
/* governments, names, ambitions */
newWorld(9,'Iron Dawn');quiet();proclaimRegime(me,'fed','decree');check(regimeOf(me)==='fed','a federation');
/* great works */
me.cash=90000;S.mo=720;S.day=S.mo*30;me.steam=1;const cap=S.R[me.cap];check(!workGate(me,'sewers',cap),'sewers '+workGate(me,'sewers',cap));raiseWork(me,'sewers',cap);check(me.site.sewers,'begun');S.mo+=60;S.day=S.mo*30;finishGreat(me);check(me.built.sewers,'finished');
for(const k in works){const w=works[k];for(const t of w[4].split(' '))check(!t||advances.some(a=>a[0]===t)||projects.some(a=>a[0]===t),k+' needs '+t)}
for(const a of advances)for(const d of techMeta[a[0]]?.deps||[])check(!d||advances.some(x=>x[0]===d)||['steam','aid','press','loom'].includes(d)||projects.some(x=>x[0]===d),a[0]+' needs '+d);
/* saves: slots keep, old rules survive */
keep(KEYS.slot(2),{at:1,data:sim.save()});const was=me.name;newWorld(4);openSlot(2);check(me.name===was,'slot');
console.log('Clock, '+n+' answers to '+Object.keys(events100).length+' letters, '+Object.keys(works).length+' works, governments and slots passed');
`,c);
