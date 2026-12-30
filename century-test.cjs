// Unions, taxes, banks, power, branches, slavery and abolition, the story and the other nineteen governments.
const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx;
vm.runInContext(`
function check(ok,msg){if(!ok)throw Error(msg)}
const to=y=>{S.day=(y-1800)*360;S.mo=(y-1800)*12};
/* taxes wait for their year, then for the votes */
newWorld(19);active=true;for(const k in offices)S.civic.staff[k]=true;me.cash=9000;check(/1861/.test(legalOrder('income')),'no income tax in 1850');to(1862);legalOrder('income');check(S.civic.draft?.k==='income','drafted');S.mo+=5;me.approval=5;me.stab=5;S.labor.d=0;legalOrder('income');check(!S.civic.laws.income&&S.civic.roll&&!S.civic.roll.pass&&S.civic.wait.income>S.mo,'voted down');
S.mo+=13;me.approval=96;me.stab=96;S.labor.d=60;legalOrder('income');S.mo+=5;S.civic.lobby=50;legalOrder('income');check(S.civic.laws.income&&incomeTax(me)>0,'voted in');const low=incomeTax(me);setRate('income',3);check(incomeTax(me)>low*2,'rates');
check(/1894/.test(lawGate('business')),'business tax date');newWorld(0);check(!/Reaches/.test(lawGate('income')),'British income tax already law');check(/1920/.test(lawGate('business')),'British company tax');
/* banks need millionaires */
newWorld(0);for(const k in offices)S.civic.staff[k]=true;me.cash=9000;S.influence.houses.forEach(h=>h.wealth=.6);me.mills=1;check(/10 millionaires/.test(lawGate('bank')),'too poor for a bank');me.mills=20;me.steel=me.rail=1;S.influence.houses.forEach(h=>h.wealth=4);check(rich(me)>=10&&!lawGate('bank'),'subscribers');check(/central bank first/.test(lawGate('reserve')),'order of banks');S.civic.laws.bank=1851;me.grid=me.cars=me.generator=1;me.mills=40;check(rich(me)>=25&&!lawGate('reserve'),'reserve subscribers');check(borrow(200)&&S.bank.loan===200&&interest()>0,'credit');check(creditLimit()>0&&/not lend/.test(borrow(1e6)),'limit');
/* unions strike, win laws and swing votes */
newWorld(0);me.mills=12;S.labor.sec=[50,50,50,50,50];S.labor.d=50;S.labor.mood=20;S.civic.draft={k:'hours',due:0};const pro=votes()[0].support;S.labor.d=0;check(pro>votes()[0].support+12,'union votes');delete S.civic.draft;S.labor.d=50;to(1870);S.labor.dem={k:'child',sec:0,due:S.mo};laborTurn();check(S.labor.strike?.sec==='all','general strike');const idle=budget(me).net;labor('force');check(S.civic.laws.child&&!S.labor.strike&&budget(me).net>idle,'law forced');
/* power */
newWorld(0);me.cash=9e4;me.iron=120;me.mills=10;check(/1882/.test(plantGate(me,'coal')),'too early');to(1884);check(/Needs/.test(plantGate(me,'coal')),'needs the technology');me.station=1;const site=sim.own(me.i)[2];check(/begun/.test(raisePlant(me,'coal',site)),'station begun');check(current(me).supply===0,'not yet');S.mo+=7;check(current(me).supply===20&&ageIncome(me)>0,'on line');
/* branches */
check(/1917/.test(branchGate(me,'tankc')),'tank corps date');check(/established/.test(raiseBranch(me,'mar'))&&me.br.mar===1884,'marines');check(branchName(S.N[19],'mar')==='Marine Corps','names');
/* slavery: a market with a price, and four roads out */
newWorld(19);me.cash=900;const p0=me.sl.res,cash0=me.cash;market('buy');check(me.sl.st===10&&me.cash<cash0&&me.sl.res>p0,'market');market('sell');check(me.sl.st===0&&me.sl.sold===20,'sale');market('ransom');check(me.sl.freed===10,'ransom');me.sl.trade=0;check(/banned/.test(market('buy')),'ban');check(bondage(me)>0,'output');
S.civic.war={ids:[sim.own(me.i)[1].id],army:9,last:-1};const army=me.army;proclaim();check(me.emancipated&&me.army===army+5&&S.civic.war.army<9&&bondage(me)===0&&me.sl.free,'proclamation');me.cash=900;for(const k of ['land','school','vote'])rebuild(k);to(1885);const rebuilt=freedom(me);me.sl.free={y:1862,how:'x'};check(rebuilt>freedom(me)&&rebuilt>yieldOf[19],'free labor overtakes');
newWorld(6);me.cash=200;S.civic.laws.gradual=1871;enact('gradual');const held0=me.sl.p;for(let i=0;i<120;i++)bondTurn(me);check(me.sl.p<held0*.75,'free birth law works slowly');newWorld(5);me.cash=300;enact('buyout');check(me.emancipated&&S.bank.loan>0,'compensation on bonds');
/* every letter reads cleanly for every power */
let read=0;for(let i=0;i<20;i++){newWorld(i);S.labor.dem={k:'child',sec:1,due:S.mo+5};S.bank.year=1873;S.age.camp={name:'War',a:(i+1)%20,b:(i+2)%20,A:[(i+1)%20],B:[(i+2)%20]};for(const id in tales){const v=letterView({id,p:{n:(i+3)%20}}),t=v.h+v.b+v.who+v.role+v.a.map(a=>a.l+a.s).join();check(v.h&&v.b&&v.a.length&&!/undefined|NaN|null|\\[object/.test(t),id+' '+t);check(plate(v.pic).length>900,'picture '+v.pic);read++}}
/* a full century, answering at random, stays sound */
for(const [i,seed] of [[19,'Iron Dawn'],[4,'Atlas 12']]){newWorld(i,seed);const q=new D.Rng('answers'+i);for(let m=0;m<1230&&!S.over;m++){S.events=[];if(S.arrived)arrival(false);if(S.age.queue.length){const v=letterView(S.age.queue[0]),ok=v.a.map((a,j)=>a.off?-1:j).filter(j=>j>=0);if(ok.length)answer(q.pick(ok))}if(me.cash>150){industryAI(me);ministry(me)}ageAI(me);if(S.civic.war){S.tax=1;negotiateRevolt()}if(me.stab<45&&me.cash>40)buy(me,11);advance();check(S.N.every(n=>[n.cash,n.stab,n.approval,n.army,n.iron,n.coal,n.grain].every(Number.isFinite)),'numbers '+sim.date());check(me.cash<4e5,'no runaway treasury')}
 const snap=JSON.stringify(sim.save());resume(JSON.parse(snap));check(S.age&&S.labor&&S.bank,'save');console.log(S.N[i].name,'reached',sim.year(),S.over||'','· chapter',S.age.ch+1,'·',S.age.log.length,'entries ·',Math.round(snap.length/1024)+' KB')}
console.log('Century passed ·',read,'letters read');
`,c);
