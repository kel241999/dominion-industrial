// The battle rules without a picture: every year, land and sea, plus orders, reserves, saves and defense.
const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx;
vm.runInContext(`
function check(ok,msg){if(!ok)throw Error(msg)}
const F=D.Front;let wins=[0,0],n=0;
for(const year of [1850,1863,1890,1905,1916,1944])for(const sea of [false,true])for(let k=0;k<3;k++){
 Object.assign(drillPlan,{year,terr:sea?'':['plains','hills','forest'][k],foe:3,sea});choice=0;practice();pauseField();field.auto=1;const T=[...new Set([...field.units.map(u=>u.t),...field.res.flat()])];
 let t=0;for(;t<9400&&!field.done;t++){fieldStep(1/30);F.drain();if(t%600===0)check(field.units.every(u=>[u.x,u.y,u.hp,u.sup].every(Number.isFinite)),'numbers '+year)}
 check(field.done,'ends '+year+(sea?' sea':''));wins[field.won?0:1]++;n++;
 if(year<1900)check(!T.some(t=>['gun2','how','tk1','tk2','tk3','car'].includes(t)),'no modern arms before 1900');if(year===1944&&!sea)check(T.some(t=>['tk2','tk3'].includes(t)),'armor in 1944');
 paintField();leaveField();
}
check(wins[0]>n*.2&&wins[1]>n*.2,'both sides can win '+wins);
/* no artillery of the new century, no tanks, until they are researched and paid for */
newWorld(0);S.day=360*118;S.mo=1416;for(const k of ['rifles','minie','breech','repeat','bolt','rapid'])me[k]=1;
let kit=F.kit(me,1918);check(!kit.qf&&kit.gun!==2&&!kit.tank,'locked');me.qf=1;me.tank=1;me.armored=1;kit=F.kit(me,1918);const roster=JSON.stringify(kit);check(/gun2|qf|tk1|tank/.test(roster),'unlocked '+roster);
/* a campaign battle is saved, restored and settled */
newWorld(0);active=true;me.army=20;me.fleet=5;me.cash=500;me.grain=60;const foe=S.N[sim.neigh(0).find(i=>i>=0)],goal=mostWanted(me,foe);war(me,foe);selected=goal.id;fight();pauseField();
for(let j=0;j<200;j++)fieldStep(1/30);const u=field.units.find(u=>!u.s&&u.hp>0);field.sel=[u.id];F.order(field,[u.id],{k:'move',x:260,y:500});check(u.ord&&u.ord.k==='move','order');stance('Hold');check(field.stance[0]==='Hold','stance');
save();const t=field.t,units=field.units.length;loadGame();check(field&&field.paused&&field.v===2&&field.units.length===units&&Math.abs(field.t-t)<.01,'restore');finishField(true);leaveField();check(S.R[goal.id].owner===me.i&&!S.field,'province taken');
/* an attack on home soil can be commanded */
const mine=sim.own(me.i)[1],owner=foe.i;S.N[owner].army=12;S.arrived={a:owner,b:me.i,k:'march',id:mine.id,plan:0,def:true};arrival(true);check(field.def&&field.att===1,'defense');finishField(true);leaveField();check(mine.owner===me.i,'held');
S.arrived={a:owner,b:me.i,k:'march',id:mine.id,plan:0,def:true};arrival(true);finishField(false);leaveField();check(mine.owner===owner,'lost');
/* a battle saved by the first edition gives its expedition back instead of breaking the save */
S.field={drill:false,civil:false,units:[],kit:[{iron:1},{}]};save();loadGame();check(!field,'old battle dropped');
console.log('Battles passed ·',n,'drills, wins',wins.join('/'),'· arms by date, orders, save, attack and defense');
`,c);
