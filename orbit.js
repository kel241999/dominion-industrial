/* ==== orbit.js ==== The observatory. The globe, the Moon and the planets come from DOMINION's orbit desks, set back a hundred and fifty years:
   a brass orrery first, then photographs, then rockets, and for a country with enough scientists and friends, the Moon. */
/* ---------- instruments ---------- */
const scopes=[null,
 ['Observatory',1850,180,2,'A brass refractor under a turning dome. Opens the Moon and the planets.','',0,0],
 ['Mountain observatory',1888,1400,4,'Glass plates exposed all night, above the weather.','photo',1,0],
 ['Great reflector',1917,8000,8,'A mirror a hundred inches across. Opens the Milky Way, and what lies outside it.','generator',3,1],
 ['Radio telescope',1937,14000,10,'A dish that listens. Works by day, and in the rain.','tubes',4,1]];
/* what there was to find, and when somebody found it */
const finds={
 helium:['A new element in the Sun',1868,1,'A yellow line in sunlight that matches nothing on Earth. They name it for the Sun: helium.'],
 phobos:['Two moons of Mars',1877,1,'Small, dark and quick. The nearer one rises in the west.'],
 amalthea:['A fifth moon of Jupiter',1892,2,'The first new one since Galileo, and the last ever found by eye.'],
 ruler:['A ruler for the stars',1912,2,'Henrietta Leavitt compares glass plates and sees that slow blinking stars are the bright ones. Now distance can be measured.'],
 light:['Starlight bends',1919,2,'At an eclipse, stars beside the Sun stand out of place, by the amount Einstein’s sum said they would.'],
 nebula:['Another galaxy',1924,3,'The cloud in Andromeda is not a cloud. It is a city of stars, and there are many.'],
 expand:['Everything is leaving',1929,3,'The farther off a galaxy is, the faster it goes. Run that backward and it was all once in one place.'],
 ninth:['A ninth planet',1930,2,'A speck that moved between one plate and the next. It needs a name.'],
 hiss:['A hiss from the Milky Way',1932,3,'An engineer hunting static finds that some of it comes from the stars.'],
 echo:['An echo off the Moon',1946,4,'A pulse of radar goes up and comes back two and a half seconds later. We have touched it.']};
/* six steps from a sum on paper to a footprint. teams, scientists, partners */
const rocketry=[null,
 ['The rocket equation',1903,900,24,1,0,0,'','A provincial schoolteacher’s sum. It says how much fuel it takes to leave, and that leaving is possible.'],
 ['A rocket that burns liquid',1926,5200,24,3,1,0,'oilwell','It flies for two and a half seconds and lands in a cabbage field. That is enough.'],
 ['A rocket that touches space',1942,15000,30,5,2,1,'tubes','Fifty miles up, where the sky goes black at noon. It can carry a warhead or a thermometer.'],
 ['A new moon of our own',1957,26000,30,6,3,1,'tubes grid','A metal ball with four whiskers, saying beep to the whole world.'],
 ['A machine on the Moon',1959,30000,24,7,4,2,'','Unmanned, and meant to crash. It carries our flag in small steel pieces.'],
 ['People on the Moon',1969,50000,36,8,5,2,'','Two of them walk. One stays above and keeps the lamp lit.']];
const birds={weather:['Weather satellite',5200,'Storms seen three days out. +5 grain and +£30 a month'],relay:['Relay satellite',7800,'A telephone call that crosses an ocean in one hop. +£140 a month'],camera:['Survey satellite',9400,'Every fort from above. +8% in battle, better intelligence']};
/* ---------- state ---------- */
const sky=()=>S.sky??={found:{}};
const rocket=n=>n.rk??={s:n.sat?4:n.space?3:0,p:0,f:1,al:[],fails:0,tests:0};
const friends=n=>(n.rk?.al||[]).map(i=>S.N[i]).filter(b=>b?.alive&&!sim.war(n.i,b.i)),brains=n=>n.lab.stars+Math.floor(friends(n).reduce((a,b)=>a+Math.max(1,b.lab.stars),0)/2);
const skyLead=()=>real()?0:open()?40:15,skyDate=k=>Math.round(rocketry[k][1]-(real()?0:[0,12,9,10,13,11,14][k]+(open()?18:0))-[0,.5,1,1.5,2,2,2.5][k]*friends(me).length*(real()?.5:1));
const eraCost=v=>Math.round(v*[.85,1,1.2][ruleOf('hard')]);
const inSpace=n=>Math.max(n.rk?.s||0,n.sat?4:n.space?3:0);
/* ---------- observatories ---------- */
function scopeGate(n,k){const q=scopes[k];if((n.ob||0)>=k)return'In use';if((n.ob||0)<k-1)return'After the '+scopes[k-1][0].toLowerCase();const at=q[1]-(n===me?skyLead():0);if(sim.year()<at)return'From '+at;if(q[5]&&!n[q[5]])return'Needs '+advances.find(a=>a[0]===q[5])[1].toLowerCase();if(n.lab.teams<q[6])return'Needs '+q[6]+' research teams';if(n.lab.stars<q[7])return'Needs an eminent scientist';return n.cash<eraCost(q[2])?'Needs £'+eraCost(q[2]):''}
function raiseScope(k){const g=scopeGate(me,k);if(g)return g;me.cash-=eraCost(scopes[k][2]);me.ob=k;me.approval=C(me.approval+3,0,100);S.culture.fame=C((S.culture.fame||0)+3,0,60);log(scopes[k][0]+' opens in '+me.city+'.');note('goal',scopes[k][0]+' opens');D.audio?.play?.('build');return scopes[k][0]+' opened'}
function findOut(n,k){const q=finds[k],s=sky();s.found[k]={n:n.i,y:sim.year()};n.research+=purse(50);n.approval=Math.min(100,n.approval+3);if(n===me){S.culture.fame=C((S.culture.fame||0)+6,0,60);note('goal','Found first · '+q[0]);D.audio?.play?.('goal');if(k==='ninth')tell('ninth')}log(n.name+' · '+q[0]+'. '+q[3]);S.age.wire=n.name+': '+q[0].toLowerCase()+'.'}
/* ---------- the program ---------- */
function stageGate(k){const q=rocketry[k],r=rocket(me);if(r.s>=k)return'Done';if(r.s<k-1)return'After · '+rocketry[k-1][0].toLowerCase();if(sim.year()<skyDate(k))return'From '+skyDate(k)+(real()?'':', sooner with research partners');for(const t of q[7].split(' '))if(t&&!me[t])return'Needs '+advances.find(a=>a[0]===t)[1].toLowerCase();if(me.lab.teams<q[4])return'Needs '+q[4]+' research teams, you have '+me.lab.teams;if(brains(me)<q[5])return'Needs '+q[5]+' scientists, you and your partners have '+brains(me);if(friends(me).length<q[6])return'Needs '+q[6]+' research partner'+(q[6]>1?'s':'');return''}
const ahead=k=>Math.max(0,rocketry[k][1]-sim.year()),stageCost=k=>eraCost(rocketry[k][2])*premium(ahead(k))*(1-.1*Math.min(4,friends(me).length));
const funding=[['Paused',0,0],['Steady',.6,.5],['Full',1,1],['Everything',1.6,2]];
function programCost(n=me){if(n!==me||!S.epoch)return 0;const r=n.rk;if(!r)return 0;let v=(n.sats||[]).filter(q=>q.at<=S.mo).length*15;const k=r.s+1;if(r.f&&!r.rdy&&!r.fl&&k<7&&r.on===k&&!stageGate(k))v+=Math.round(stageCost(k)/rocketry[k][3]*funding[r.f][2]);return v}
const pace6=k=>{const r=rocket(me);return 100/rocketry[k][3]*funding[r.f][1]*(.7+.1*brains(me))*(1+.15*friends(me).length)/Math.sqrt(premium(ahead(k)))};
const odds6=()=>{const r=rocket(me);return C(.5+.05*brains(me)+.05*friends(me).length+.1*r.tests+.07*r.fails,.3,.97)};
function fundRocket(f){const r=rocket(me),k=r.s+1,g=k<7?stageGate(k):'Nothing left to reach';if(f&&g&&g!=='Done')return g;if(f){const c=Math.round(stageCost(k)/rocketry[k][3]*funding[f][2]);if(me.cash<c*3)return'Keep three months of it in hand first. Needs £'+c*3}r.f=f;r.on=k;return f?'Funding · '+funding[f][0].toLowerCase():'The program rests'}
function testRocket(){const r=rocket(me),k=r.s+1,c=Math.round(stageCost(k)*.12);if(!r.rdy||r.fl||r.tests>=4)return'Nothing to test';if(me.cash<c)return'Needs £'+c;me.cash-=c;r.tests++;return'Another engine test. The odds improve'}
function invite(i){const b=S.N[i],r=rocket(me);if(r.al.includes(i)){r.al=r.al.filter(x=>x!==i);sim.op(i,me.i,-8);return b.name+' leaves the program'}if(r.al.length>=4)return'Four partners at most';if(sim.war(me.i,i))return'You are at war';if(b.lab.teams<2)return b.name+' has no laboratories to share';if(!sim.P(me.i,i).al&&sim.O(i,me.i)<25)return b.name+' declines. Relations must reach 25, or be an ally';const c=purse(60);if(me.cash<c)return'Needs £'+c;me.cash-=c;r.al.push(i);sim.op(i,me.i,8);b.research+=purse(40);log(b.name+' joins the research program.');return b.name+' joins the program'}
function liftOff(){
 const r=rocket(me),k=r.s+1;if(!r.rdy||r.fl)return'The rocket is not ready';r.rdy=0;const days=[0,0,0,0,1,2,4][k];r.fl={k,from:nowD(),at:nowD()+days*.9};/* calendar days are a hair shorter than thirtieths */D.audio?.play?.('launch');note('goal','Lift-off · '+rocketry[k][0]);log('Lift-off at '+me.city+'. '+rocketry[k][0]+'.');
 if(!days)return land6();if(typeof Atlas3!=='undefined')Atlas3?.liftoff?.();return days===1?'It clears the tower. By tomorrow we will know':'It clears the tower. '+days+' days to the Moon'}
function land6(){/* what came of it */
 const r=me.rk,k=r.fl.k,ok=luck('fly'+k+r.fails+r.tests).chance(odds6());r.fl=null;
 if(!ok){r.p=62;r.fails++;me.approval=C(me.approval-3,0,100);const t=k===6?'The engine would not light for the landing. They came home the long way round, all three alive':k===5?'It missed. The Moon is smaller than it looks':'It rose the height of a church and came down on the pad. Nobody was hurt';log(t+'.');note('goal','A failure · '+rocketry[k][0]);return t}
 return reach(me,k)}
function reach(n,k){
 const s=sky(),r=rocket(n),first=!s['f'+k];r.s=Math.max(r.s,k);r.p=0;r.tests=0;r.on=0;if(first)s['f'+k]={n:n.i,y:sim.year()};
 if(k===3)n.space=n.space||1;if(k===4){n.space=n.sat=1;n.launched=true;if(S.spaceWinner==null)S.spaceWinner=n.i}
 const gain=[0,[2,0,2],[3,0,4],[4,2,6],[first?14:6,first?8:3,first?14:6],[first?10:4,first?5:2,first?12:4],[first?30:12,first?20:6,first?30:10]][k];
 n.approval=C(n.approval+gain[0],0,100);n.stab=C(n.stab+gain[1],1,100);n.research+=purse([0,40,60,90,120,120,400][k]);
 log(n.name+(first?' is first · ':' · ')+rocketry[k][0]+'.');
 if(n===me){S.culture.fame=C((S.culture.fame||0)+gain[2],0,60);note('goal',(first?'First in the world · ':'')+rocketry[k][0]);D.audio?.play?.('goal');
  const cash=k===4?(first?8000:2500):k===6?(first?60000:12000):0;n.cash+=cash;for(const b of friends(n)){sim.op(b.i,n.i,first?12:6);b.research+=purse(80);b.approval=Math.min(100,b.approval+4)}
  if(k===4)n.sats=[...(n.sats||[]),{k:'first',at:S.mo}];if(k===6){n.moon={y:sim.year(),first,site:s.site??0};tell('moonfall')}
  if(k===4)tell('beep');return rocketry[k][0]+(first?'. First in the world':'')}
 n.cash+=first?purse(300):purse(80);if(k===6)n.moon={y:sim.year(),first};S.age.wire=n.name+': '+rocketry[k][0].toLowerCase()+'.';
 if(first&&k>=4&&inSpace(me)<k){me.approval=C(me.approval-(k===6?6:4),0,100);tell('shock',{n:n.i,k})}
}
function launchBird(k){const c=eraCost(birds[k][1]);if(inSpace(me)<4)return'Put the first one up yourself';if((me.sats||[]).filter(q=>q.k===k).length>=2)return'Two of each at most';if(me.cash<c)return'Needs £'+c;me.cash-=c;me.sats=[...(me.sats||[]),{k,at:S.mo+6}];if(typeof Atlas3!=='undefined')Atlas3?.liftoff?.();D.audio?.play?.('launch');return birds[k][0]+' on the pad. Working in six months'}
const birdsUp=(n,k)=>(n.sats||[]).filter(q=>q.k===k&&q.at<=S.mo).length;
/* what it is all worth each month */
const skyMoney=n=>(n.moon?(n.moon.first?600:150):0)+(inSpace(n)>=4&&sky().f4?.n===n.i?60:0)+30*birdsUp(n,'weather')+140*birdsUp(n,'relay')+(n.ob?n.ob*4:0),skyMind=n=>[0,2,6,14,24][n.ob||0];
/* ---------- every month, for everyone ---------- */
function skyMonth(){
 const s=sky(),y=yearF(),L=sim.live();
 for(const n of L){if(n!==me){const k=(n.ob||0)+1;if(k<5&&n.cash>scopes[k][2]*2.2&&!scopeGate(n,k)&&luck('ob'+n.i+k).chance(aimOf(n)==='learning'?.05:.012)){n.cash-=scopes[k][2];n.ob=k;if(k>1)log(n.name+' opens a '+scopes[k][0].toLowerCase()+'.')}}if(birdsUp(n,'weather'))n.grain=C(n.grain+5*birdsUp(n,'weather'),0,120)}
 const early=real()?0:open()?14:6;for(const k in finds){const q=finds[k];if(s.found[k]||y<q[1]-early)continue;const late=y>q[1]+2?3:1;for(const n of L){if((n.ob||0)<q[2])continue;if(luck('find'+k+n.i).chance(Math.min(.3,(.003+.0008*n.lab.teams+.003*n.lab.stars+.002*(n.ob-q[2]))*late*(n===me?3:1)))){findOut(n,k);break}}}
 /* the rivals build rockets too */
 for(const n of L)if(n!==me&&y>1900){const r=rocket(n);r.s=Math.max(r.s,n.sat?4:n.space?3:0);const k=r.s+1;if(k>6)continue;const q=new D.Rng(S.seed+'rocket'+n.i+k),slip=real()?(k===4&&hid(n)===4||k===5&&hid(n)===4||k===6&&hid(n)===19?0:q.r(2,18)):q.r(open()?-14:-5,20)-(aimOf(n)==='learning'?4:0);if(y>=q.r(0,.9)+rocketry[k][1]+slip&&n.lab.teams>=Math.min(6,rocketry[k][4])&&n.cash>0)reach(n,k)}
 const r=me.rk;if(!r)return;r.al=r.al.filter(i=>{const ok=S.N[i].alive&&!sim.war(me.i,i);if(!ok)log(S.N[i].name+' leaves the research program.');return ok});
 {const c=programCost(me);if(c&&r.f&&me.cash<c*1.5&&budget(me).net<0){r.f=0;note('goal','The rocket program is paused for want of money');say('The rocket program is paused. The treasury cannot carry it.')}}
 const k=r.s+1;if(k<7&&r.f&&r.on===k&&!r.rdy&&!r.fl&&!stageGate(k)&&me.cash>-40){r.p=Math.min(100,r.p+pace6(k));if(r.p>=100){if(k===1){r.fl={k:1};r.fl=null;say(reach(me,1))}else{r.rdy=1;note('goal','On the pad · '+rocketry[k][0]);say('On the pad · '+rocketry[k][0]);S.age.stop=S.age.stop||'Orbit'}}}
}
function skyDay(){const r=me.rk;if(r?.fl&&r.fl.at<=nowD()){skyTab=r.fl.k>4?'Moon':'Earth';say(land6());S.age.stop=S.age.stop||'Orbit'}}
/* ---------- letters from the dome ---------- */
Object.assign(tales,{
 ninth:{by:3,pic:'night',h:'It needs a name',b:()=>'The plates are yours, so the naming is yours. An eleven-year-old in my class has asked for the honor and gives her reasons in ink: it is cold, it is dark, and it is the farthest from everybody. She says it should be named for someone who does not mind that.',f:'Clyde Tombaugh found Pluto in Arizona on 18 February 1930. Venetia Burney, eleven years old, of Oxford, suggested the name at breakfast.',hi:0,a:[['Let the schoolgirl name it · Pluto',()=>'+4 approval, +20 research',()=>{sky().name9='Pluto';E.ap(4);me.research+=20}],['Name it for our country',()=>'+6 stability, −3 relations with all',()=>{sky().name9=me.name;E.st(6);for(const b of sim.live())if(b!==me)sim.op(b.i,me.i,-3)}],['I will name it myself',()=>'Write it on the Planets page',()=>{sky().name9='Unnamed';skyTab='Planets';S.age.stop='Orbit'}]]},
 beep:{by:5,pic:'night',h:'It is overhead now',b:()=>'You can hear it on an ordinary wireless set. It crosses the whole sky in six minutes, and it says one thing. I built the part that says it. My mother called to ask whether it was cold up there, and I found I did not want to give her the real figure.',f:'The first artificial satellite went up on 4 October 1957 and sent radio pulses for three weeks.',hi:0,a:[['Let everyone listen',()=>'+6 relations with all, +3 approval',()=>{for(const b of sim.live())if(b!==me)sim.op(b.i,me.i,6);E.ap(3)}],['Tell no one what it can do',()=>'+10% at the next test, −4 relations with all',()=>{rocket(me).tests++;for(const b of sim.live())if(b!==me)sim.op(b.i,me.i,-4)}],['Put a schoolroom under it',()=>'£'+purse(60)+', +'+purse(90)+' research',()=>{me.cash-=purse(60);me.research+=purse(90)},()=>me.cash<purse(60)?'Needs £'+purse(60):'']]},
 moonfall:{by:0,pic:'night',h:'They are standing on it',b:()=>'Every shop in '+me.city+' has closed and nobody told them to. We watched through the window of a man who sells wireless sets, four hundred of us, and nobody spoke. They have the flag out. They are asking, very politely, what you would like them to do with it.',f:'Two Americans walked on the Moon on 20 July 1969, after eight years of work by about four hundred thousand people.',hi:-1,a:[['Plant our flag, alone',()=>'+10 approval, +8 stability, −6 relations with all',()=>{me.moon.flag='own';E.ap(10);E.st(8);for(const b of sim.live())if(b!==me)sim.op(b.i,me.i,-6)}],['Our partners’ flags beside it',()=>'Every partner becomes an ally, +£'+purse(700),()=>{me.moon.flag='all';for(const b of friends(me)){sim.P(me.i,b.i).al=1;sim.op(b.i,me.i,25)}me.cash+=purse(700)}],['No flag. Say it is for everyone',()=>'+22 relations with all, the world calms',()=>{me.moon.flag='none';for(const b of sim.live())if(b!==me)sim.op(b.i,me.i,22);worldHeat(-25)}]]},
 shock:{by:2,pic:'press',h:p=>p.k===6?'Somebody else’s footprints':p.k===5?'A foreign flag on the Moon':'A foreign star',b:(c,p)=>p.k===6?S.N[p.n].name+' has people on the Moon. I had the front page set in ten minutes and then I went outside and looked up like everyone else. It was a beautiful night. My readers would like to know why it was not us.':S.N[p.n].name+' has got there first. It is all anyone can talk about. The generals are frightened, the schoolchildren are thrilled, and I should like the government to be a little of both.',a:[['Money for science',()=>'£'+purse(120)+', +'+purse(200)+' research, +4 approval',()=>{me.cash-=purse(120);me.research+=purse(200);E.ap(4)},()=>me.cash<purse(120)?'Needs £'+purse(120):''],['Congratulate them',p=>'+15 relations with '+S.N[p.n].name,p=>{sim.op(p.n,me.i,15);worldHeat(-4)}],['Say it was never the point',()=>'−3 approval',()=>E.ap(-3)]]}
});
ambitions.dome=['Find something new in the sky','A light in the dome',()=>Object.values(sky().found).some(f=>f.n===me.i),1];ambitions.moon=['Be first on the Moon','The farthest shore',()=>me.moon?.first,8];
