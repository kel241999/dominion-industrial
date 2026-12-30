/* ==== front.js ==== The battle itself, 1850 to 1957: branches of service, period weapons, ground, morale, and two staffs that think.
   Rules only. front3.js draws it, battle.js connects it to the campaign. One field unit is about a quarter of a metre;
   the field is 520 across and 820 deep, your side at the bottom. */
(function(D){'use strict';
const C=D.clamp,W=520,H=820,G=20,GX=26,GY=41,hyp=Math.hypot,TAU=Math.PI*2,F=D.Front={W,H};
const wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI};
/* ---------- the tables ---------- */
/* what a weapon does to men, horsemen, gun crews, light armor, heavy armor, walls, ships */
const VS={small:[1,1.25,.9,.16,.02,.01,.02],mg:[1.2,1.55,1,.30,.04,.02,.03],shot:[1,1.2,1.25,1,.5,.9,1],he:[1.3,1.4,1.2,.85,.45,1.1,.9],ap:[.5,.5,.9,1.8,1.6,.7,1],melee:[1.25,.8,2.1,.08,.03,0,0],flame:[2,1.6,1.8,.5,.3,1.3,.2],tube:[.6,.6,.8,2.1,1.7,1,1],torp:[0,0,0,0,0,0,1]};
/* the long arm by tier: name, reach, seconds between volleys, harm */
const ARM=F.ARM=[['Muskets',108,6.6,15],['Rifle-muskets',142,6,16],['Breech-loading rifles',152,3.7,12],['Repeating rifles',138,2.4,9.4],['Bolt-action rifles',186,2.25,9.4],['Self-loading rifles',182,1.5,7.6]];
const T=F.T={
 inf:{n:'Infantry',b:'Infantry',hp:100,sp:19,cls:0,men:14,r:15,c:30,rifle:1},
 gren:{n:'Assault troops',b:'Infantry',hp:112,sp:22,cls:0,men:11,r:14,c:45,rifle:1,close:1.5},
 mar:{n:'Marines',b:'Marine Corps',hp:112,sp:22,cls:0,men:12,r:14,c:42,rifle:1,q:1.12,swim:1,close:1.3},
 para:{n:'Paratroopers',b:'Airborne',hp:105,sp:24,cls:0,men:10,r:13,c:55,rifle:1,q:1.2,close:1.3},
 cdo:{n:'Rangers',b:'Rangers',hp:112,sp:27,cls:0,men:8,r:12,c:60,rifle:1,q:1.35,close:1.7,sly:1},
 eng:{n:'Engineers',b:'Corps of Engineers',hp:95,sp:20,cls:0,men:9,r:13,c:38,rifle:1,q:.8,tools:1},
 med:{n:'Field hospital',b:'Medical Corps',hp:85,sp:21,cls:0,men:6,r:12,c:34,heal:64},
 cav:{n:'Cavalry',b:'Cavalry',hp:98,sp:58,cls:1,men:8,r:16,c:48,rg:16,rt:1.15,dm:19,ty:'melee'},
 gun0:{n:'Field battery',b:'Artillery',hp:78,sp:15,cls:2,men:5,r:14,c:55,rg:330,mn:34,rt:8,dm:27,spl:17,ty:'shot',sh:300,lay:1.6},
 gun1:{n:'Rifled battery',b:'Artillery',hp:82,sp:15,cls:2,men:5,r:14,c:60,rg:385,mn:36,rt:6.4,dm:30,spl:20,ty:'he',sh:360,lay:1.6},
 gun2:{n:'Quick-firing guns',b:'Artillery',hp:92,sp:15,cls:2,men:4,r:14,c:72,rg:440,mn:38,rt:3.4,dm:29,spl:23,ty:'he',sh:420,lay:1.5},
 how:{n:'Heavy howitzers',b:'Artillery',hp:90,sp:9,cls:2,men:5,r:16,c:98,rg:620,mn:130,rt:9,dm:66,spl:38,ty:'he',sh:240,arc:1,lay:2.4},
 rkt:{n:'Rocket artillery',b:'Artillery',hp:110,sp:30,cls:3,men:0,r:16,c:105,rg:560,mn:140,rt:17,dm:24,spl:28,ty:'he',sh:260,arc:1,salvo:9,lay:2},
 mor:{n:'Trench mortars',b:'Infantry',hp:78,sp:16,cls:0,men:3,r:10,c:44,rg:235,mn:44,rt:5,dm:26,spl:22,ty:'he',sh:120,arc:1,lay:1.2},
 gat:{n:'Gatling guns',b:'Artillery',hp:80,sp:15,cls:2,men:3,r:12,c:55,rg:172,rt:.42,dm:3.5,ty:'mg',lay:1.6,auto:1},
 max:{n:'Machine guns',b:'Machine Gun Corps',hp:84,sp:16,cls:0,men:3,r:11,c:58,rg:212,rt:.30,dm:3.5,ty:'mg',lay:1.1,auto:1},
 at:{n:'Anti-tank guns',b:'Artillery',hp:84,sp:15,cls:2,men:3,r:12,c:56,rg:255,rt:3.6,dm:46,spl:5,ty:'ap',sh:760,lay:1.2},
 aa:{n:'Anti-aircraft guns',b:'Artillery',hp:90,sp:13,cls:2,men:3,r:13,c:52,rg:250,rt:2.2,dm:14,spl:14,ty:'he',sh:600,lay:1.4,sky:1},
 car:{n:'Armored cars',b:'Cavalry',hp:125,sp:42,cls:3,men:0,r:13,c:62,rg:150,rt:.36,dm:2.9,ty:'mg',auto:1,veh:1},
 ft:{n:'Light tanks',b:'Tank Corps',hp:215,sp:16,cls:4,men:0,r:14,c:82,rg:150,rt:3,dm:20,spl:9,ty:'he',sh:420,co:3.4,veh:1},
 tk1:{n:'Landships',b:'Tank Corps',hp:330,sp:11,cls:4,men:0,r:18,c:105,rg:160,rt:3.4,dm:26,spl:12,ty:'he',sh:400,co:5,veh:1,crush:1},
 tk2:{n:'Medium tanks',b:'Tank Corps',hp:330,sp:32,cls:4,men:0,r:16,c:110,rg:225,rt:3.7,dm:44,spl:9,ty:'ap',sh:720,co:5,veh:1,crush:1},
 tk3:{n:'Heavy tanks',b:'Tank Corps',hp:520,sp:22,cls:4,men:0,r:18,c:160,rg:262,rt:4.8,dm:74,spl:12,ty:'ap',sh:800,co:5,veh:1,crush:1},
 s_frig:{n:'Steam frigate',b:'Navy',hp:170,sp:13,cls:6,r:24,c:60,rg:205,rt:6.2,dm:25,ty:'shot',sh:260,ship:1,turn:.20,side:1,salvo:4,draw:9},
 s_iron:{n:'Ironclad',b:'Navy',hp:265,sp:11,cls:6,r:24,c:85,rg:200,rt:6.4,dm:28,ty:'shot',sh:260,ship:1,turn:.16,side:1,salvo:3,coat:.62},
 s_mon:{n:'Turret monitor',b:'Navy',hp:240,sp:11,cls:6,r:21,c:85,rg:220,rt:5.6,dm:34,ty:'shot',sh:280,ship:1,turn:.24,salvo:2,coat:.60},
 s_pre:{n:'Battleship',b:'Navy',hp:430,sp:14,cls:6,r:32,c:120,rg:330,rt:5.4,dm:46,ty:'he',sh:360,ship:1,turn:.17,salvo:4,coat:.55},
 s_dread:{n:'Dreadnought',b:'Navy',hp:650,sp:16,cls:6,r:37,c:180,rg:420,rt:6,dm:78,ty:'he',sh:420,ship:1,turn:.17,salvo:6,coat:.48},
 s_dest:{n:'Destroyer',b:'Navy',hp:150,sp:30,cls:6,r:23,c:60,rg:200,rt:2.4,dm:13,ty:'he',sh:420,ship:1,turn:.55,salvo:1,torp:15,sonar:1},
 s_sub:{n:'Submarine',b:'Navy',hp:95,sp:15,cls:6,r:17,c:70,rg:60,rt:4,dm:8,ty:'he',sh:360,ship:1,turn:.4,salvo:1,torp:11,dive:1},
 s_cv:{n:'Aircraft carrier',b:'Navy',hp:400,sp:16,cls:6,r:40,c:190,rg:700,rt:9,dm:58,ty:'he',ship:1,turn:.13,salvo:1,wing:1,coat:.8},
 s_tp:{n:'Armed transport',b:'Navy',hp:130,sp:12,cls:6,r:24,c:35,rg:150,rt:5,dm:12,ty:'shot',sh:260,ship:1,turn:.2,salvo:1}
};
/* ---------- what an army has at a given date, if it paid for everything in time ---------- */
F.dated=y=>{const n={gun:4,horse:3,army:18,fleet:6,rifles:1,aid:1,lab:{armor:y>=1916?14:y>=1914?6:0,planes:y>=1914?10:0},br:{}},on=(k,a)=>{n[k]=y>=a?1:0};
  for(const[k,a]of[['minie',1852],['breech',1866],['repeat',1874],['bolt',1889],['semi',1941],['shell',1855],['rapid',1870],['qf',1900],['heavy',1909],['mortar',1915],['gatling',1863],['mg',1887],['armored',1912],['tank',1917],['medium',1939],['heavytank',1943],['attank',1920],['flak',1913],['smg',1919],['flame',1916],['rocketry',1941],['bazooka',1943],['airforce',1914],['fighter',1936],['bomber',1936],['jets',1947],['wire',1850],['phone',1892],['radio',1916],['armor',1861],['torpedo',1880],['battleship',1890],['dread',1906],['destroyer',1894],['sub',1906],['sonar',1918],['carrier',1922],['paddle',1850]])on(k,a);
  for(const[k,a]of[['eng',1850],['med',1850],['mar',1850],['signal',1860],['mgc',1888],['tankc',1917],['air',1914],['para',1940],['ranger',1941],['guard',1850]])if(y>=a)n.br[k]=a;return n};
/* a nation's tech turned into what its men carry */
F.kit=function(n,year){const b=n.br||{},L=n.lab||{},k={yr:year,per:year<1880?0:year<1914?1:year<1936?2:3,
  rifle:n.semi?5:n.bolt?4:n.repeat?3:n.breech?2:n.minie?1:0,gun:n.qf&&year>=1900?2:n.rapid?1:0,how:n.heavy?1:0,mor:n.mortar?1:0,mg:n.mg?2:n.gatling?1:0,at:n.attank?1:0,aa:n.flak?1:0,car:n.armored?1:0,tank:!n.tank?0:n.heavytank?3:n.medium?2:1,rkt:n.rocketry?1:0,smg:n.smg?1:0,flame:n.flame?1:0,tube:n.bazooka?1:0,
  air:n.airforce&&L.planes>0?n.jets?3:n.fighter?2:1:0,bomb:n.bomber&&L.planes>4?1:0,aid:!!n.aid,sig:n.radio?3:n.phone?2:n.wire?1:0,smoke:year>=1915,br:b,
  /* older names other parts of the game still read */guns:n.gun,horse:n.horse,iron:!!n.armor,wire:!!n.wire,phone:!!n.phone,radio:!!n.radio,shell:!!n.shell,rapid:!!n.rapid};if(b.signal)k.sig++;return k};
/* who turns up: the first of the list stand on the field, the rest wait in reserve */
F.muster=function(n,k,o={}){const L=[],add=(t,q)=>{for(let i=0;i<q;i++)L.push(t)},b=k.br,A=o.army??n.army,L2=n.lab||{};
  if(o.sea){const f=Math.max(1,o.fleet??n.fleet),big=n.dread?'s_dread':n.battleship?'s_pre':n.armor?(k.per?'s_pre':'s_iron'):'s_frig';const c=C(Math.round(1+f*.55),2,7);for(let i=0;i<c;i++)L.push(i===0?big:n.carrier&&i===1?'s_cv':n.destroyer&&i%2?'s_dest':n.sub&&i===4?'s_sub':n.armor&&!n.battleship&&i%2?'s_mon':i>4?(n.destroyer?'s_dest':'s_frig'):big);return L}
  const inf=C(Math.round(2.6+A*.17),3,9),guns=C(Math.round((n.gun||0)*.55+.4),0,4),cav=C(Math.round((n.horse||0)*.6),0,3),gt='gun'+k.gun;
  add('inf',Math.min(3,inf));if(guns)L.push(gt);if(cav&&k.per<2)L.push('cav');else if(k.car&&L2.armor>0)L.push('car');if(k.mg)L.push(k.mg>1?'max':'gat');if(b.med)L.push('med');if(k.tank&&L2.armor>1)L.push(k.tank>=2?'tk2':hid(n)===1||hid(n)===19?'ft':'tk1');if(b.eng)L.push('eng');
  add('inf',Math.max(0,Math.min(3,inf-3)));if(guns>1)L.push(k.how?'how':gt);if(b.mar)L.push('mar');if(cav>1)L.push(k.per<2?'cav':k.car?'car':'cav');if(k.mor)L.push('mor');if(k.tank&&L2.armor>5)L.push(k.tank>=3?'tk3':k.tank===2?'tk2':hid(n)===1||hid(n)===19?'ft':'tk1');if(k.at)L.push('at');if(b.mgc&&k.mg)L.push(k.mg>1?'max':'gat');if(k.smg||k.flame)L.push('gren');if(b.para)L.push('para');if(b.ranger)L.push('cdo');if(k.aa&&o.foeAir)L.push('aa');if(k.rkt)L.push('rkt');if(k.tank&&L2.armor>14)L.push('tk2'==='tk2'&&k.tank>=2?'tk2':'ft');
  add('inf',Math.max(0,inf-6));if(guns>2)L.push(gt);if(cav>2&&k.per<2)L.push('cav');return L};
/* ================= a battle ================= */
/* f is plain data and is saved with the campaign. Everything that can be grown again from its seed hangs on F.A */
const val=u=>T[u.t].c*(u.hp/u.mx),alive=u=>u.hp>0,dist=(a,b)=>hyp(a.x-b.x,a.y-b.y);
F.start=function(o){/* o: seed, terr, year, sky, coast, sea, sides[{name,i,n,power,army,fleet}], attacker */
  const f={v:2,seed:String(o.seed),terr:o.terr||'plains',year:o.year,coast:!!o.coast,city:!!o.city,sea:!!o.sea,sky:o.sky||'clear',att:o.attacker??0,units:[],proj:[],zones:[],t:0,tk:0,id:1,paused:true,done:'',stance:['Hold','Hold'],mor:[100,100],cp:[45,45],cd:[{},{}],lost:[0,0],key:{o:-1,v:0},broken:[],hurt:{},works:[],warn:[],nat:o.sides.map(s=>s.i),names:o.sides.map(s=>s.name),pow:o.sides.map(s=>s.power||1),kit:o.sides.map(s=>F.kit(s.n,o.year)),res:[[],[]],tot:[0,0],skin:o.sides.map(s=>D.ARMS?.skins?.(s.n,o.year)||null)};
  f.stance=[f.att===0?'Advance':'Hold',f.att===1?'Advance':'Hold'];
  F.open(f);for(const s of[0,1]){const S=o.sides[s],L=F.muster(S.n,f.kit[s],{sea:f.sea,army:S.army,fleet:S.fleet,foeAir:f.kit[1-s].air}),n=f.sea?4:7;if(S.fort&&!f.sea)L.splice(3,0,...Array(Math.min(2,Math.ceil(S.fort/2))).fill('inf'));f.res[s]=L.slice(n).slice(0,12);for(const t of L)f.tot[s]+=T[t].hp;post(f,s,L.slice(0,n));
    /* a fort means men already dug in */if(S.fort&&!f.sea)for(let i=0;i<Math.min(3,S.fort);i++)F.dig(f,s,130+i*130,s?250:570)}
  return f};
/* regrow the ground under a battle, also after loading */
F.open=function(f){const A=F.A={f,ev:[],flow:{},r:new D.Rng(f.seed+'/'+f.tk)};
  if(f.sea){A.g=null}else{const b=A.b=new D.Ground({seed:f.seed,terr:f.terr,year:f.year,coast:f.coast,city:f.city,sky:f.sky});A.g=b.g;f.key.x=b.key.x;f.key.y=b.key.y;A.houses=b.houses;for(const i of f.broken)if(b.houses[i]){b.houses[i][6]=0;b.set(b.houses[i][0],b.houses[i][1],8)}for(const i in f.hurt)if(b.houses[i])b.houses[i][6]=f.hurt[i];
    A.spots=[];for(let j=2;j<GY-2;j++)for(let i=1;i<GX-1;i++){const v=b.g[j*GX+i];if(v===1||v===2||v===4||v===8)A.spots.push({x:i*G+10,y:j*G+10,v})}}
  return A};
const emit=(k,o)=>{const A=F.A;if(A.ev.length<400)A.ev.push(Object.assign({k},o))};
F.drain=()=>{const e=F.A?F.A.ev:[];if(F.A)F.A.ev=[];return e};
const cell=(x,y)=>F.A.g?F.A.g[C(Math.floor(y/G),0,GY-1)*GX+C(Math.floor(x/G),0,GX-1)]:0,passable=(x,y,t)=>{if(!F.A.g)return true;const v=cell(x,y);return v!==7&&(v!==3||T[t]?.swim)};
function make(f,s,t,x,y,q=1){const B=T[t],k=f.kit[s],p=f.pow[s],u={id:f.id++,s,t,x,y,a:s?Math.PI/2:-Math.PI/2,ta:s?Math.PI/2:-Math.PI/2,hp:B.hp*q,mx:B.hp,mo:100,sup:0,cd:F.A.r.r(.4,2.2),sp:0,set:0,tg:0,ord:null,px:x,py:y,think:F.A.r.f(),born:f.t,kl:0};
  /* a stronger army is tougher and hits harder, each by the root of the difference */const z=Math.sqrt(p);u.mx*=z;u.hp*=z;u.q=z*(B.q||1);if(k.br.guard&&f.att!==s&&(t==='inf'))u.q*=1.08;if(B.dive)u.deep=1;f.units.push(u);return u}
function post(f,s,L){const front=s?210:610,back=s?96:724,base=f.sea?(s?120:700):0;let i=0,g=0,w=0;const spots=L.filter(t=>f.sea||!/^(gun|how|med|cav|car|rkt|mor|aa|at)/.test(t)),n=spots.length;
  for(const t of L){let x,y;if(f.sea){x=W*(i+1)/(L.length+1);y=base+(i%2?(s?-34:34):0);i++}else if(t==='cav'||t==='car'){x=w++%2?W-54:54;y=s?170:650}else if(/^(gun|how|med|rkt|mor|aa|at)/.test(t)){g++;x=90+((g*151+(s?60:0))%350);y=back}else{x=W*(i+.7)/(n+.4);y=front+((i%2)?(s?-26:26):0);i++}
    [x,y]=free(f,x,y,t);const u=make(f,s,t,x,y);if(f.sea)u.a=u.ta=s?Math.PI/2:-Math.PI/2}}
function free(f,x,y,t){for(let r=0;r<150;r+=9)for(let k=0;k<(r?9:1);k++){const a=k*.7+r,X=C(x+Math.cos(a)*r,18,W-18),Y=C(y+Math.sin(a)*r,16,H-16);if(passable(X,Y,t)&&!f.units.some(o=>o.hp>0&&hyp(o.x-X,o.y-Y)<(T[o.t].r+T[t].r)*.8))return[X,Y]}return[x,y]}
F.free=free;F.passable=passable;F.cell=cell;
/* ---------- cover ---------- */
const houseAt=(x,y)=>{const A=F.A;if(!A.houses)return-1;for(let i=0;i<A.houses.length;i++){const h=A.houses[i];if(h[6]>0&&Math.abs(h[0]-x)<17&&Math.abs(h[1]-y)<17)return i}return-1};
F.houseAt=houseAt;
const workAt=(f,x,y,s)=>f.works.find(w=>w.hp>0&&(s===undefined||w.s===s||w.s<0)&&segd(w,x,y)<14),segd=(w,x,y)=>{const dx=w.x1-w.x0,dy=w.y1-w.y0,t=C(((x-w.x0)*dx+(y-w.y0)*dy)/(dx*dx+dy*dy||1),0,1);return hyp(x-w.x0-dx*t,y-w.y0-dy*t)};
F.cover=function(f,u){/* how much of the harm gets through: 1 in the open */if(f.sea)return 1;const B=T[u.t];if(B.veh)return cell(u.x,u.y)===2?.9:1;let k=1;const v=cell(u.x,u.y);if(v===4&&houseAt(u.x,u.y)>=0)k=.42;else if(v===8)k=.55;else if(v===1)k=.66;else if(v===2)k=.82;if(workAt(f,u.x,u.y,u.s))k=Math.min(k,.40);if(u.dug>1)k=Math.min(k,.62);if(u.sp>6)k=Math.min(1,k+.18);return k};
F.coverName=function(f,u){const v=cell(u.x,u.y);return f.sea?'':workAt(f,u.x,u.y,u.s)?'Entrenched':v===4&&houseAt(u.x,u.y)>=0?'In buildings':v===8?'In rubble':v===1?'In woods':v===2?'High ground':u.dug>1?'Dug in':''};
F.dig=function(f,s,x,y){f.works.push({s,x0:C(x-34,14,W-14),x1:C(x+34,14,W-14),y0:y,y1:y,hp:100});if(f.works.length>22)f.works.shift();emit('dug',{x,y})};
/* ---------- finding the way ---------- */
const WT={foot:[1,1.2,1.15,99,1.05,.82,1.6,99,1.2],horse:[1,2.1,1.3,99,3,.72,2.2,99,2.1],wheel:[1,2.6,1.5,99,4,.62,2.6,99,2.4],track:[1,1.5,1.2,99,2,.8,2,99,1.3],swim:[1,1.2,1.15,1.7,1.05,.82,1.2,99,1.2]},gait=t=>T[t].swim?'swim':T[t].crush?'track':T[t].veh||T[t].cls===2||t==='rkt'?'wheel':t==='cav'?'horse':'foot';
function flow(x,y,k){const A=F.A,cx=C(Math.floor(x/G),0,GX-1),cy=C(Math.floor(y/G),0,GY-1),key=cy*GX+cx+k;if(A.flow[key])return A.flow[key];const d=new Float32Array(GX*GY).fill(1e9),q=[cy*GX+cx],w=WT[k];d[q[0]]=0;for(let h=0;h<q.length;h++){const u=q[h],ux=u%GX,uy=(u-ux)/GX;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const vx=ux+a,vy=uy+b;if(vx<0||vy<0||vx>=GX||vy>=GY)continue;const v=vy*GX+vx,c=w[A.g[v]];if(c>50)continue;if(a&&b&&(w[A.g[uy*GX+vx]]>50||w[A.g[vy*GX+ux]]>50))continue;const e=d[u]+c*(a&&b?1.41:1);if(e<d[v]-1e-4){d[v]=e;q.push(v)}}}const n=Object.keys(A.flow);if(n.length>150)A.flow={};return A.flow[key]=d}
function heading(u,x,y){/* the next few steps toward a place */const A=F.A;if(!A.g||hyp(x-u.x,y-u.y)<26)return[x,y];const d=flow(x,y,gait(u.t)),cx=C(Math.floor(u.x/G),0,GX-1),cy=C(Math.floor(u.y/G),0,GY-1);let bx=cx,by=cy;for(let i=0;i<2;i++){let m=d[by*GX+bx],nx=bx,ny=by;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const vx=bx+a,vy=by+b;if(vx<0||vy<0||vx>=GX||vy>=GY)continue;const v=d[vy*GX+vx];if(v<m-1e-4){m=v;nx=vx;ny=vy}}if(nx===bx&&ny===by)break;bx=nx;by=ny}if(bx===cx&&by===cy)return[x,y];return[bx*G+10,by*G+10]}
/* ---------- harm ---------- */
F.hurt=function(f,u,d,s,by,ty){if(u.hp<=0||d<=0)return;const B=T[u.t],q=d/Math.sqrt(1);u.hp-=q;u.last=f.t;u.sup=Math.min(100,u.sup+(B.cls>2?q/u.mx*60:9+q/u.mx*170)*(ty==='he'?1.35:ty==='mg'?1.3:1));if(!B.ship&&B.cls<3)u.mo=Math.max(0,u.mo-q/u.mx*78);if(by)by.kl+=q;
  if(u.hp<=0){u.hp=0;u.dead=f.t;f.lost[u.s]++;const w=B.hp/Math.max(1,f.tot[u.s]);f.mor[u.s]=Math.max(0,f.mor[u.s]-w*(f.sea?96:88));for(const v of f.units)if(v.s===u.s&&v.hp>0&&dist(u,v)<90)v.mo=Math.max(0,v.mo-7);emit('die',{t:u.t,s:u.s,x:u.x,y:u.y,a:u.a,i:u.id});if(by)by.wins=(by.wins||0)+1}};
const mult=(ty,v)=>VS[ty][T[v.t].cls];
function blast(f,p){const A=F.A,B=p.spl||8;emit('boom',{x:p.tx,y:p.ty,r:B,ty:p.ty2,big:p.big,wet:f.sea||cell(p.tx,p.ty)===3});
  for(const u of f.units)if(u.hp>0){const d=hyp(u.x-p.tx,u.y-p.ty)-T[u.t].r*.55;if(d>B)continue;const k=C(1.12-d/B*.75,.2,1),own=u.s===p.s?.4:1;let c=F.cover(f,u);if(p.arc&&c<.7)c=Math.min(.85,c+.16);F.hurt(f,u,p.dm*k*own*mult(p.ty2,u)*c*(u.form==='square'?1.5:u.form==='line'&&f.kit[u.s].per<2?1.15:1)*(T[u.t].coat||1),p.s,f.units.find(q=>q.id===p.by),p.ty2)}
  if(A.houses)for(let i=0;i<A.houses.length;i++){const h=A.houses[i];if(h[6]<=0)continue;const d=hyp(h[0]-p.tx,h[1]-p.ty);if(d>B+13)continue;F.wreck(f,i,p.dm*VS[p.ty2][5]*C(1.2-d/(B+13),.2,1))}
  for(const w of f.works)if(w.hp>0&&segd(w,p.tx,p.ty)<B)w.hp-=p.dm*.55}
F.wreck=function(f,i,d){const h=F.A.houses[i];if(!h||h[6]<=0)return;h[6]-=d;f.hurt[i]=h[6];if(h[6]<=0){h[6]=0;delete f.hurt[i];f.broken.push(i);F.A.b.set(h[0],h[1],8);F.A.flow={};emit('collapse',{x:h[0],y:h[1],i});for(const u of f.units)if(u.hp>0&&hyp(u.x-h[0],u.y-h[1])<17)F.hurt(f,u,u.mx*.20,1-u.s,null,'he')}};
/* ---------- firing ---------- */
const reach=(f,u)=>{const B=T[u.t];let r=B.rifle?ARM[f.kit[u.s].rifle][1]*(u.t==='gren'?.72:1):B.rg||0;if(!f.sea&&cell(u.x,u.y)===2)r*=1.12;if(f.sky==='fog'||f.sky==='night')r*=.78;return r};
F.reach=reach;
const seen=(f,u,v)=>!(v.deep&&!v.spot)&&!(T[v.t].sly&&v.sp<3&&dist(u,v)>95&&F.cover(f,v)<.9),smoked=(f,u,v)=>f.zones.some(z=>z.k==='smoke'&&segd({x0:u.x,y0:u.y,x1:v.x,y1:v.y},z.x,z.y)<z.r*.8);
function choose(f,u){const B=T[u.t],R=reach(f,u);if(!B.rifle&&!B.ty)return null;let b=null,m=.02;for(const v of f.units){if(v.s===u.s||v.hp<=0||!seen(f,u,v))continue;const d=dist(u,v)-T[v.t].r*.4;if(d>R||B.mn&&d<B.mn)continue;const ty=B.rifle?'small':B.ty,k=mult(ty,v);if(k<.05&&!(B.rifle&&f.kit[u.s].tube&&T[v.t].cls>2))continue;let s=(k+.1)*(1.5-d/R)*(1+.6*(1-v.hp/v.mx))*(v.tg===u.id?1.25:1)*(u.tg===v.id?1.2:1);if(v.crowd)s*=1+.10*Math.min(3,v.crowd);if(T[v.t].cls===2)s*=1.2;if(u.ord?.k==='atk'&&u.ord.id===v.id)s*=9;if(B.arc)s*=1+.25*near(f,v,34);s*=.55+.45*F.cover(f,v);if(s>m){m=s;b=v}}return b}
const near=(f,v,r)=>{let n=0;for(const q of f.units)if(q!==v&&q.s===v.s&&q.hp>0&&dist(q,v)<r)n++;return n};
function shoot(f,u,v){const B=T[u.t],k=f.kit[u.s],A=F.A,r=A.r,d=dist(u,v),cv=F.cover(f,v),R=reach(f,u);let q=u.q*(u.sup>55?.6:u.sup>25?.82:1)*(u.boost>f.t?1.3:1)*(.45+.55*u.hp/u.mx);u.shot=f.t;
  if(B.ship)return broadside(f,u,v,q);
  if(B.rifle){const[,,rt,dm]=ARM[k.rifle],far=d/R,hot=T[u.t].close&&d<70?T[u.t].close:1;/* rocket launchers and flame for the near fight */
    if(k.tube&&T[v.t].cls>2&&d<120){u.cd=5;emit('tube',{i:u.id,g:v.id,x:u.x,y:u.y,a:Math.atan2(v.y-u.y,v.x-u.x)});f.proj.push({x:u.x,y:u.y,tx:v.x+r.r(-6,6),ty:v.y+r.r(-6,6),t:d/260,T:d/260,dm:46*q,spl:9,ty2:'tube',s:u.s,by:u.id,rk:1});return}
    if(u.t==='gren'&&k.flame&&d<46){u.cd=.5;emit('flame',{i:u.id,g:v.id,x:u.x,y:u.y,tx:v.x,ty:v.y});F.hurt(f,v,7*q*mult('flame',v)*Math.min(1,cv+.35),u.s,u,'he');return}
    const smg=k.smg&&d<78?1.35:1;u.cd=rt*(smg>1?.7:1)*r.r(.9,1.12)*(u.form==='square'?1.25:1);const hit=dm*q*hot*smg*(1.25-.62*far)*(u.sp>6?.42:1)*(u.form==='square'?.62:1);emit('volley',{i:u.id,g:v.id,x:u.x,y:u.y,tx:v.x,ty:v.y,s:u.s,w:k.rifle,n:k.rifle<2?1:0});F.hurt(f,v,hit*mult('small',v)*cv*(smoked(f,u,v)?.35:1),u.s,u,'small');return}
  if(u.t==='cav'){u.cd=B.rt*r.r(.9,1.1);const im=u.charge>f.t&&!u.struck?2.5:1;u.struck=1;const sq=v.form==='square'?.24:1;emit('melee',{i:u.id,g:v.id,x:u.x,y:u.y,tx:v.x,ty:v.y});F.hurt(f,v,B.dm*q*im*mult('melee',v)*sq*(v.mo<35?1.4:1),u.s,u,'melee');if(v.form==='square')F.hurt(f,u,15,v.s,v,'small');v.sup=Math.min(100,v.sup+(im>1?26:8)*sq);return}
  if(B.auto){u.cd=B.rt;u.burst=(u.burst||0)+1;if(u.burst>14){u.burst=0;u.cd=r.r(.9,1.6)}emit('auto',{i:u.id,g:v.id,x:u.x,y:u.y,tx:v.x,ty:v.y,s:u.s,t:u.t});F.hurt(f,v,B.dm*q*(1.2-.5*d/R)*mult('mg',v)*cv*(smoked(f,u,v)?.35:1),u.s,u,'mg');v.sup=Math.min(100,v.sup+2.6);return}
  /* guns. Close up, the old ones fire canister */
  const lay=B.lay&&u.set<B.lay;if(lay)return;const sg=1-.09*Math.min(3,k.sig);
  if(/^gun/.test(u.t)&&d<92&&T[v.t].cls<2){u.cd=B.rt*.8;emit('cannon',{i:u.id,x:u.x,y:u.y,a:Math.atan2(v.y-u.y,v.x-u.x),t:u.t,can:1});F.hurt(f,v,34*q*(1.3-d/110)*mult('mg',v)*Math.min(1,cv+.2)*(v.form==='line'?1.2:1),u.s,u,'mg');return}
  u.cd=B.rt*sg*r.r(.92,1.1);const n=B.salvo||1,off=(B.arc?15:6)*(1+d/R)*(smoked(f,u,v)?2.4:1)*(k.sig>1?.8:1);emit(B.salvo?'rockets':'cannon',{i:u.id,x:u.x,y:u.y,a:Math.atan2(v.y-u.y,v.x-u.x),t:u.t});
  for(let i=0;i<n;i++){const T0=Math.max(.12,d/B.sh)+(n>1?i*.16:0),lead=Math.min(1,T0*.6),tx=v.x+Math.cos(v.a)*v.sp*lead+r.r(-off,off)*(n>1?2.4:1),ty=v.y+Math.sin(v.a)*v.sp*lead+r.r(-off,off)*(n>1?2.4:1);f.proj.push({x:u.x,y:u.y,tx,ty,t:T0,T:T0,dm:B.dm*q*(cv<.7?.85:1),spl:B.spl||9,ty2:B.ty,s:u.s,by:u.id,arc:B.arc?1:0,big:B.dm>50?1:0,rk:n>1?1:0})}}
/* ships: old ones must turn a flank to the enemy, turrets need not */
function broadside(f,u,v,q){const B=T[u.t],r=F.A.r,d=dist(u,v),a=Math.atan2(v.y-u.y,v.x-u.x);if(B.wing){u.cd=B.rt*r.r(.9,1.15);emit('sortie',{i:u.id,x:u.x,y:u.y,tx:v.x,ty:v.y,s:u.s,torp:1});f.proj.push({x:u.x,y:u.y,tx:v.x,ty:v.y,g:v.id,t:2.4,T:2.4,dm:B.dm*q,spl:18,ty2:'he',s:u.s,by:u.id,big:1,plane:1});return}
  if(B.side&&Math.abs(Math.sin(wrap(a-u.a)))<.62){u.cd=.4;return}
  if(u.deep){return}
  u.cd=B.rt*r.r(.9,1.1);const n=Math.max(1,Math.round(B.salvo*(.4+.6*u.hp/u.mx))),acc=C(1.05-d/B.rg*.55,.25,.95)*(f.sky==='fog'?.7:1);emit('salvo',{i:u.id,x:u.x,y:u.y,a,t:u.t,n});
  for(let i=0;i<n;i++){const T0=d/B.sh+i*.09,hit=r.chance(acc),o=hit?T[v.t].r*.35:T[v.t].r*r.r(1.3,2.2),b=r.r(0,TAU),px=Math.cos(v.a)*v.sp*T0,py=Math.sin(v.a)*v.sp*T0;f.proj.push({x:u.x+Math.cos(u.a)*(i-(n-1)/2)*8,y:u.y+Math.sin(u.a)*(i-(n-1)/2)*8,tx:v.x+px+Math.cos(b)*o*(hit?r.f():1),ty:v.y+py+Math.sin(b)*o*(hit?r.f():1),t:T0,T:T0,dm:B.dm*q/n*1.35,spl:hit?10:6,ty2:B.ty,s:u.s,by:u.id,big:B.dm>40?1:0,arc:B.dm>30?1:0,sea:1})}}
function torpedo(f,u,v){const r=F.A.r,d=dist(u,v),T0=d/62;u.tcd=T[u.t].torp*r.r(.9,1.2);u.spot=f.t+4;emit('torp',{i:u.id,x:u.x,y:u.y});const j=r.chance(.72)?0:T[v.t].r*1.6;f.proj.push({x:u.x,y:u.y,tx:v.x+Math.cos(v.a)*v.sp*T0+r.r(-j,j),ty:v.y+Math.sin(v.a)*v.sp*T0+r.r(-j,j),t:T0,T:T0,dm:88*u.q,spl:12,ty2:'torp',s:u.s,by:u.id,big:1,fish:1})}
/* ================= the staffs ================= */
/* Both sides plan with the same head. It weighs the field in three sectors, picks where to press, keeps guns behind and cavalry wide,
   feeds reserves where the line bends, and shells what stands close together. Your officers use it for every unit you have not ordered yourself. */
const third=x=>x<174?0:x<347?1:2,Z=[88,260,432];
function staff(f,s){const M=[],E=[],P=[0,0,0],Q=[0,0,0];for(const u of f.units)if(u.hp>0){if(u.s===s){M.push(u);P[third(u.x)]+=val(u)}else if(!(u.deep&&!u.spot)){E.push(u);Q[third(u.x)]+=val(u)}}
  const st=f.plan||(f.plan=[{},{}]),p=st[s],mine=P[0]+P[1]+P[2],theirs=Q[0]+Q[1]+Q[2],ratio=mine/Math.max(1,theirs),dir=s?1:-1;
  let mode=f.stance[s];if(s===1&&!f.human1){/* the enemy commander changes his mind when the balance does */const spent=f.lost[0]>=3&&ratio>1.15;mode=f.att===1?(ratio<.55&&f.t>40?'Hold':'Advance'):(ratio>1.45||spent||f.key.o===0&&ratio>.95&&f.t>30)?'Advance':'Hold';f.stance[1]=mode}
  if(!p.axis||f.t>=(p.next||0)){/* weakest sector against what we can bring */let b=1,m=-1e9;for(let i=0;i<3;i++){const v=(P[i]+30)/(Q[i]+40)+(third(f.key.x??260)===i?.35:0)+(p.axis===i+1?.25:0)+F.A.r.r(0,.25);if(v>m){m=v;b=i}}p.axis=b+1;p.next=f.t+22}
  p.mode=mode;p.ratio=ratio;const front=E.length?(s?Math.max:Math.min)(...E.map(e=>e.y)):410;
  for(const v of E){v.crowd=0}for(const u of M){const v=E.find(e=>e.id===u.tg);if(v)v.crowd++}
  if(!f.sea){M.forEach((u,i)=>{if(!u.ord&&!u.rout)task(f,u,i,M,E,p,mode,dir)})}else for(const u of M)if(!u.ord)sail(f,u,M,E,p,mode);
  /* reserves */
  if(s===1||f.auto)commit(f,s,P,Q,E,p);
  /* heavy fire and aircraft */
  if(s===1||f.auto){const c=f.cd[s],best=(r,w)=>{let b=null,m=0;for(const v of E){let q=0;for(const z of E)if(dist(z,v)<r)q+=w(z);for(const z of M)if(dist(z,v)<r+16)q-=60;if(q>m){m=q;b=v}}return m>70?b:null};
    if(!(c.barrage>0)&&f.t>16&&guns(f,s)){const b=best(46,v=>v.sp>14?val(v)*.4:val(v)*(F.cover(f,v)<.6?1.3:1));if(b)F.ability(f,s,'barrage',b.x,b.y)}
    if(f.kit[s].air&&!(c.air>0)&&f.t>24){const b=best(56,v=>val(v)*(T[v.t].cls>=2?1.5:1));if(b)F.ability(f,s,'air',b.x,b.y)}
    if(!(c.rally>0)&&M.filter(u=>u.mo<45).length>=2)F.ability(f,s,'rally');
    if(f.kit[s].smoke&&!(c.smoke>0)&&mode==='Advance'){const u=M.find(u=>T[u.t].rifle&&u.sup>40&&u.sp>5);if(u)F.ability(f,s,'smoke',u.x,u.y+dir*46)}}}
const guns=(f,s)=>f.units.filter(u=>u.s===s&&u.hp>0&&/^(gun|how|rkt|mor|s_)/.test(u.t)).length;F.guns=guns;
/* a sheltered place with a field of fire, close to where the plan wants this unit */
function perch(f,u,x,y,R,e){const A=F.A;let b=[x,y],m=0;for(const p of A.spots){const d=hyp(p.x-x,p.y-y);if(d>R)continue;if(p.v===4&&(T[u.t].cls>0||houseAt(p.x,p.y)<0))continue;if(p.v===1&&T[u.t].cls>1)continue;let q=({4:46,8:30,1:24,2:T[u.t].cls===2?46:22}[p.v])-d*.42;if(e){const r=hyp(p.x-e.x,p.y-e.y),w=reach(f,u);q-=Math.max(0,r-w*.86)*.9+Math.max(0,34-r)*.6}if(f.units.some(o=>o!==u&&o.s===u.s&&o.hp>0&&hyp(o.px-p.x,o.py-p.y)<24))q-=60;if(q>m){m=q;b=[p.x,p.y]}}for(const w of f.works)if(w.hp>0&&w.s===u.s&&T[u.t].cls<1){const X=(w.x0+w.x1)/2,Y=(w.y0+w.y1)/2,d=hyp(X-x,Y-y),q=52-d*.42;if(d<R&&q>m&&!f.units.some(o=>o!==u&&o.s===u.s&&o.hp>0&&hyp(o.px-X,o.py-Y)<24)){m=q;b=[X,Y]}}return b}
const go=(u,x,y)=>{u.px=C(x,16,W-16);u.py=C(y,16,H-16)};
function task(f,u,i,M,E,p,mode,dir){const B=T[u.t],ax=p.axis-1,near1=E.reduce((b,e)=>{const d=dist(u,e);return d<b[1]?[e,d]:b},[null,1e9]),[e,d]=near1,home=u.s?120:700,K=f.key;
  /* shaken and thinned out: get back to the dressing station */
  if(B.cls<3&&(u.hp<u.mx*.34||u.mo<30)&&!u.stand&&M.length>2){const h=M.find(m=>m.t==='med');go(u,h?h.x:u.x,h?h.y:home);u.why='Falling back';if(u.hp>u.mx*.55&&u.mo>60)u.why='';return}
  if(!e){go(u,mode==='Advance'?K.x:u.x,mode==='Advance'?(u.s?H-90:90):u.y);return}
  if(B.heal){const w=M.filter(m=>m!==u&&T[m.t].cls<2&&m.hp<m.mx*.8).sort((a,b)=>a.hp/a.mx-b.hp/b.mx)[0];if(w)go(u,w.x,w.y-dir*20);else go(u,Z[ax],home+dir*70);u.why='Tending the wounded';return}
  if(B.cls===2||B.arc||u.t==='rkt'){/* guns: within reach, out of rifle shot, on a rise when there is one. Move off when somebody gets close */
    if(d<74&&!f.units.some(m=>m.s===u.s&&m!==u&&T[m.t].rifle&&dist(m,u)<46)){go(u,u.x+(u.x-e.x)*.4,u.y-dir*90);u.why='Limbering up';return}
    if((u.keep||0)>f.t&&d<B.rg)return;const w=C(B.rg*.72,120,300),y=C(e.y-dir*w,60,H-60),[x2,y2]=perch(f,u,C(D.lerp(u.x,e.x,.3),50,W-50),(u.s?Math.min:Math.max)(y,u.s?300:520),90,e);go(u,x2,y2);u.keep=f.t+16;u.why='Laying on '+T[e.t].n.toLowerCase();return}
  if(u.t==='cav'){/* swing wide and wait for a gun without a guard, a broken line or an open flank */
    const prey=E.filter(v=>T[v.t].cls!==4&&T[v.t].cls!==3).map(v=>{const g=E.filter(q=>q!==v&&T[q.t].rifle&&dist(q,v)<58).length;return[v,(T[v.t].cls===2?95:v.t==='med'?70:35)+(v.mo<40||v.rout?60:0)+(v.sup>50?25:0)-g*30-(v.t==='max'||v.t==='gat'?70:0)-(v.form==='square'?80:0)-dist(u,v)*.16-(F.cover(f,v)<.6?45:0)]}).sort((a,b)=>b[1]-a[1])[0];
    if(prey&&prey[1]>(mode==='Hold'?48:26)&&u.mo>50&&(u.rest||0)<f.t){u.tg=prey[0].id;u.charge=f.t+9;u.struck=0;u.chase=prey[0].id;u.why='Charging';if(f.t-(u.cry||-99)>12){u.cry=f.t;emit('charge',{x:u.x,y:u.y,s:u.s})}return}
    u.chase=0;const side=u.x<260?40:W-40;go(u,side,C(u.s?Math.min(e.y-150,360):Math.max(e.y+150,460),70,H-70));u.why='Waiting on the flank';return}
  if(B.veh){/* armor leads on the main axis with infantry close behind */
    if(mode==='Advance'){const q=E.filter(v=>third(v.x)===ax).sort((a,b)=>dist(u,a)-dist(u,b))[0]||e,w=B.cls===4?reach(f,u)*.62:reach(f,u)*.8;const g=dist(u,q);if(g>w)go(u,q.x+(q.x<260?16:-16),q.y-dir*w*.8);else go(u,u.x,u.y);u.why='Leading the attack'}else{const[x,y]=perch(f,u,D.lerp(u.x,K.x,.4),D.lerp(home,K.y,.55),80,e);go(u,x,y);u.why='Backing the line'}return}
  if(u.t==='max'||u.t==='gat'){if((u.keep||0)>f.t&&d<B.rg)return;const[x,y]=perch(f,u,D.lerp(Z[third(u.x)],e.x,.5),mode==='Advance'?e.y-dir*150:D.lerp(home,K.y,.62),96,e);go(u,x,y);u.keep=f.t+14;u.why='Covering the line';return}
  /* infantry */
  const R=reach(f,u);if(mode==='Hold'||mode==='Back'){if((u.keep||0)>f.t)return;const hold=mode==='Back'?home+dir*40:D.lerp(home,K.y,i%3===0?.86:.55),[x,y]=perch(f,u,i%3===0?K.x+((i%2)?26:-26):D.lerp(u.x,Z[i%3],.35),hold,84,null);go(u,x,y);u.keep=f.t+18;u.why=mode==='Back'?'Withdrawing':'Holding';if(u.t==='eng'&&!u.dig&&f.t>6){u.dig=f.t+7}return}
  /* attacking: two thirds go for the main axis, the others pin the rest. One group fires while the next moves */
  const main=i%3!==2,sec=main?ax:(ax+1+i%2)%3,foes=E.filter(v=>third(v.x)===sec&&T[v.t].cls!==1),q=(foes.length?foes:E).slice().sort((a,b)=>dist(u,a)-dist(u,b))[0],g=dist(u,q);
  const bound=(Math.floor(f.t/5)+i)%2===0,soft=q.sup>38||q.mo<45||f.t>95&&p.ratio>1.1;
  if(g>R*.92){if(d<R*.8&&!bound){u.why='Covering fire';go(u,u.x,u.y);return}const[x,y]=perch(f,u,q.x+((i%3)-1)*34,q.y-dir*R*.74,52,q);go(u,x,y);u.why='Advancing by bounds'}
  else if(main&&soft&&u.sup<45&&u.hp>u.mx*.5){go(u,q.x+((i%3)-1)*18,q.y-dir*14);u.why='Assault'}
  else if(!q||K.o!==u.s&&main&&hyp(u.x-K.x,u.y-K.y)<150&&E.filter(v=>hyp(v.x-K.x,v.y-K.y)<70).length<2){go(u,K.x+((i%3)-1)*22,K.y);u.why='Taking the ground'}
  else{if((u.keep||0)<f.t){const[x,y]=perch(f,u,u.x,u.y,46,q);go(u,x,y);u.keep=f.t+9}u.why='In the firing line'}
}
/* fleets: old broadside ships run alongside, turret ships hold the range that suits them, small craft dart in with torpedoes */
function sail(f,u,M,E,p,mode){if(!E.length)return;const B=T[u.t],e=E.slice().sort((a,b)=>(dist(u,a)-(1-a.hp/a.mx)*90+(T[a.t].ship&&a.t==='s_tp'?20:0))-(dist(u,b)-(1-b.hp/b.mx)*90))[0],d=dist(u,e),a=Math.atan2(e.y-u.y,e.x-u.x),want=B.torp?(u.tcd>4?170:80):B.wing?380:B.rg*(mode==='Hold'?.86:.62);let h;
  if(B.wing)h=d<260?a+Math.PI:Math.abs(d-want)<60?a+1.57:a;else if(u.hp<u.mx*.28&&M.length>1)h=a+Math.PI;else if(d>want*1.12)h=a+(B.side?.35:.12)*(u.id%2?1:-1);else{const l=a+1.57,r=a-1.57;h=Math.abs(wrap(l-u.a))<Math.abs(wrap(r-u.a))?l:r;if(d<want*.6)h+=wrap(a+Math.PI-h)*.35}
  /* keep off the edge and off each other */const x=u.x+Math.cos(h)*70,y=u.y+Math.sin(h)*70;if(x<30||x>W-30||y<30||y>H-30)h=Math.atan2(410-u.y,260-u.x);for(const m of f.units)if(m!==u&&m.hp>0&&dist(m,u)<T[u.t].r+T[m.t].r+12){const b=Math.atan2(m.y-u.y,m.x-u.x);if(Math.abs(wrap(b-h))<1)h+=wrap(b-h)>0?-.8:.8}
  u.hd=h;u.why=d>want*1.12?'Closing':'Engaging'}
function commit(f,s,P,Q,E,p){const L=f.res[s];if(!L.length||f.units.filter(u=>u.s===s&&u.hp>0).length>=(f.sea?6:12))return;const has=k=>E.some(e=>T[e.t].cls===k),score=t=>{const B=T[t];let v=20+F.A.r.r(0,14);if(has(4)&&(t==='at'||/^tk|^ft/.test(t)))v+=40;if(has(1)&&(t==='max'||t==='gat'))v+=24;if(B.cls===2&&guns(f,s)<2)v+=22;if(t==='med'&&f.lost[s]>0)v+=16;if(B.rifle)v+=14;return v};let b=null,m=-1;for(const t of new Set(L)){if(T[t].c>f.cp[s])continue;const v=score(t);if(v>m){m=v;b=t}}if(!b)return;
  /* save up when nothing presses */if(f.cp[s]<T[b].c+25&&p.ratio>1.1)return;let x=0,w=-1e9;for(let i=0;i<3;i++){const v=Q[i]-P[i]+(p.axis-1===i?30:0);if(v>w){w=v;x=i}}F.reinforce(f,s,b,Z[x])}
/* a unit marches on from its own edge. Paratroopers may be dropped anywhere with room */
F.reinforce=function(f,s,t,x=260,y){const i=f.res[s].indexOf(t);if(i<0||f.cp[s]<T[t].c||f.done)return null;f.cp[s]-=T[t].c;f.res[s].splice(i,1);let Y=y;if(t!=='para'||y===undefined)Y=t==='para'?(s?470:350):s?22:H-22;const[a,b]=free(f,x,Y,t),u=make(f,s,t,a,b);if(!f.sea){u.py=s?170:650;u.px=a}else u.a=u.ta=s?Math.PI/2:-Math.PI/2;emit(t==='para'?'drop':'join',{i:u.id,x:a,y:b,s,t});return u};
/* ---------- orders that take a commander ---------- */
F.ABIL={barrage:{n:'Barrage',s:'Every gun on one spot',cd:36,r:48},air:{n:'Air strike',s:'Bombs along a line',cd:50,r:56},charge:{n:'Charge!',s:'Cavalry and infantry go in with cold steel',cd:34,r:0},smoke:{n:'Smoke',s:'Hides a stretch of ground',cd:34,r:60},rally:{n:'Rally',s:'Steadies shaken men',cd:44,r:0}};
F.ability=function(f,s,k,x,y){const c=f.cd[s],B=F.ABIL[k],K=f.kit[s],A=F.A,r=A.r;if(c[k]>0||f.done)return false;const cut=1-.10*Math.min(3,K.sig);
  if(k==='barrage'){const n=guns(f,s);if(!n)return false;c[k]=B.cd*cut;const big=f.units.some(u=>u.s===s&&u.hp>0&&/^(how|rkt|s_dread|s_pre)/.test(u.t)),q=4+n*2+K.gun*2;emit('warn',{x,y,r:B.r,s,T:1.9});for(let i=0;i<q;i++){const a=r.r(0,TAU),d=Math.sqrt(r.f())*B.r,T0=1.9+i*.24+r.r(0,.12);f.proj.push({x:x+(s?-60:60),y:s?-40:H+40,tx:x+Math.cos(a)*d,ty:y+Math.sin(a)*d,t:T0,T:T0,dm:(big?34:23)*Math.sqrt(f.pow[s]),spl:big?27:20,ty2:'he',s,by:0,arc:1,big:big?1:0,sea:f.sea?1:0})}return true}
  if(k==='air'){if(!K.air)return false;c[k]=B.cd*cut;const n=K.bomb?9:K.air>1?6:4,a=r.r(-.5,.5)+(s?Math.PI/2:-Math.PI/2);emit('air',{x,y,a,s,k:K.bomb?'bmb':K.air===3?'jetx':K.air===2?'mono':'bip',T:2.2});const down=f.units.filter(u=>u.s!==s&&u.hp>0&&(T[u.t].sky||T[u.t].sonar&&f.sea)&&hyp(u.x-x,u.y-y)<240).length;for(let i=0;i<n;i++){if(down&&r.chance(.24*down))continue;const q=(i/(n-1)-.5)*B.r*2.4,T0=2.1+i*.09;f.proj.push({x,y,tx:x+Math.cos(a)*q+r.r(-9,9),ty:y+Math.sin(a)*q+r.r(-9,9),t:T0,T:T0,dm:(K.bomb?46:K.air>1?36:24)*Math.sqrt(f.pow[s]),spl:K.bomb?31:22,ty2:'he',s,by:0,bomb:1,big:K.bomb?1:0,sea:f.sea?1:0})}if(down)emit('flak',{x,y,s});return true}
  if(k==='charge'){const L=f.units.filter(u=>u.s===s&&u.hp>0&&!u.rout&&(u.t==='cav'||T[u.t].rifle)&&(!f.sel?.length||f.sel.includes(u.id)));if(!L.length)return false;c[k]=B.cd;for(const u of L){let e=null,m=T[u.t].cls===1?330:150;for(const v of f.units)if(v.s!==s&&v.hp>0&&T[v.t].cls<4){const d=dist(u,v);if(d<m){m=d;e=v}}if(!e)continue;u.ord={k:'atk',id:e.id,until:f.t+13};u.charge=f.t+12;u.struck=0;u.boost=f.t+12}emit('charge',{x:L[0].x,y:L[0].y,s});return true}
  if(k==='smoke'){if(!K.smoke)return false;c[k]=B.cd;f.zones.push({k:'smoke',x,y,r:B.r,t:15,s});emit('smoke',{x,y});return true}
  if(k==='rally'){c[k]=B.cd;for(const u of f.units)if(u.s===s&&u.hp>0){u.mo=Math.min(100,u.mo+45);u.sup*=.3;u.rout=0;if(T[u.t].cls<3)u.hp=Math.min(u.mx,u.hp+u.mx*.05);u.boost=Math.max(u.boost||0,f.t+6)}emit('rally',{s});return true}
  return false};
/* ================= one tick ================= */
F.step=function(f,dt){if(f.done||F.A?.f!==f&&!F.open(f))return;const A=F.A,r=A.r;f.t+=dt;f.tk++;
  for(const s of[0,1]){f.cp[s]=Math.min(220,f.cp[s]+dt*(1.55+(f.key.o===s?.7:0)));for(const k in f.cd[s])if(f.cd[s][k]>0)f.cd[s][k]=Math.max(0,f.cd[s][k]-dt);const p=(f.brain||(f.brain=[.2,.7]));p[s]-=dt;if(p[s]<=0){p[s]=1.05;staff(f,s)}}
  for(const z of f.zones)z.t-=dt;if(f.zones.length)f.zones=f.zones.filter(z=>z.t>0);
  let k=0;for(const p of f.proj){p.t-=dt;if(p.g){const v=f.units.find(u=>u.id===p.g);if(v){p.tx=v.x;p.ty=v.y}}if(p.t<=0){if(p.fish){const v=f.units.find(u=>u.s!==p.s&&u.hp>0&&hyp(u.x-p.tx,u.y-p.ty)<T[u.t].r*.8);if(v){emit('boom',{x:p.tx,y:p.ty,r:26,big:1,wet:1,fish:1});F.hurt(f,v,p.dm,p.s,f.units.find(u=>u.id===p.by),'he')}}else blast(f,p);continue}f.proj[k++]=p}f.proj.length=k;
  for(const u of f.units)if(u.hp>0)unit(f,u,dt);
  /* the fallen leave the list once nobody needs them */if(f.tk%120===0)f.units=f.units.filter(u=>u.hp>0||f.t-u.dead<20);
  /* the place both want */
  if(!f.sea){let a=0,b=0;for(const u of f.units)if(u.hp>0&&!u.rout&&T[u.t].cls!==2&&hyp(u.x-f.key.x,u.y-f.key.y)<52)u.s?b++:a++;const n=C(a,0,3)-C(b,0,3);if(n){f.key.v=C(f.key.v+n*dt*.10,-1,1);const o=f.key.v>=1?0:f.key.v<=-1?1:f.key.o;if(o!==f.key.o){f.key.o=o;emit('flag',{x:f.key.x,y:f.key.y,s:o})}}if(f.key.o>=0)f.mor[1-f.key.o]=Math.max(0,f.mor[1-f.key.o]-dt*.17)}
  /* long fights wear everyone down, the attacker faster */if(f.t>200){f.mor[f.att]-=dt*.32;f.mor[1-f.att]-=dt*.12}
};
F.over=function(f){const n=[0,1].map(s=>f.units.some(u=>u.s===s&&u.hp>0)||f.res[s].length>0&&f.cp[s]>20);if(!n[0]||!n[1])return n[0]?0:1;const a=F.power(f,0),b=F.power(f,1);if(f.mor[0]<=0||a<=12)return 1;if(f.mor[1]<=0||b<=12)return 0;if(f.t>=300)return f.mor[0]+a>f.mor[1]+b?0:1;return-1};
F.power=(f,s)=>{let h=0;for(const u of f.units)if(u.s===s&&u.hp>0)h+=u.hp/u.mx*T[u.t].hp;for(const t of f.res[s])h+=T[t].hp;return Math.round(100*Math.min(1,h/Math.max(1,f.tot[s])))};
function unit(f,u,dt){const B=T[u.t],A=F.A,r=A.r;u.sup=Math.max(0,u.sup-dt*(F.cover(f,u)<.7?13:8.5));u.mo=Math.min(100,u.mo+dt*(u.sup>30?.6:2.4));if(u.cd>0)u.cd-=dt;if(u.tcd>0)u.tcd-=dt;
  if(B.ship)return ship(f,u,dt);
  /* breaking and coming back */
  if(B.cls<3&&!u.rout&&(u.mo<14||u.sup>=96&&u.mo<34)&&u.hp<u.mx*.8){u.rout=f.t;u.ord=null;emit('rout',{i:u.id,x:u.x,y:u.y,s:u.s})}
  if(u.rout){if(u.mo>58&&f.t-u.rout>6){u.rout=0}else{walk(f,u,u.x,u.s?18:H-18,dt,1.35);u.form='';return}}
  if(B.heal){for(const v of f.units)if(v!==u&&v.s===u.s&&v.hp>0&&T[v.t].cls<3&&v.hp<v.mx&&dist(u,v)<B.heal){v.hp=Math.min(v.mx,v.hp+dt*v.mx*(f.kit[u.s].aid?.022:.013));v.mo=Math.min(100,v.mo+dt*2.2);if(f.tk%40===0&&r.chance(.4))emit('heal',{x:v.x,y:v.y})}}
  if(u.dig&&f.t>u.dig&&u.sp<3){u.dig=f.t+34;F.dig(f,u.s,u.x,u.y+(u.s?12:-12))}
  /* engineers patch vehicles and bring down walls */if(B.tools&&f.tk%30===0)for(const v of f.units)if(v.s===u.s&&v.hp>0&&T[v.t].cls>2&&v.hp<v.mx&&dist(u,v)<40)v.hp=Math.min(v.mx,v.hp+v.mx*.02);
  /* target */
  u.think-=dt;let v=u.tg?f.units.find(q=>q.id===u.tg&&q.hp>0):null;if(u.think<=0||!v){u.think=r.r(.35,.7);const n=choose(f,u);if(u.t!=='cav'||n)v=n||(u.chase?v:null);u.tg=v?v.id:0}
  /* where to */
  let X=u.px,Y=u.py,fast=1;const o=u.ord;if(o){if(o.until&&f.t>o.until){u.ord=null;u.keep=0}else if(o.k==='move'){X=o.x;Y=o.y;if(hyp(X-u.x,Y-u.y)<9&&!o.stay){o.at=o.at||f.t;if(f.t-o.at>26)u.ord=null}}else if(o.k==='atk'){const q=f.units.find(q=>q.id===o.id&&q.hp>0);if(!q){u.ord={k:'move',x:u.x,y:u.y}}else{const w=u.charge>f.t||u.t==='cav'?6:reach(f,u)*.80,d=dist(u,q);v=q;u.tg=q.id;if(d>w){X=q.x;Y=q.y}else{X=u.x;Y=u.y}}}else if(o.k==='hold'){X=u.x;Y=u.y}}
  if(u.chase&&!o){const q=f.units.find(q=>q.id===u.chase&&q.hp>0);if(q&&u.charge>f.t){X=q.x;Y=q.y;v=q}else{u.chase=0;u.rest=f.t+13}}
  if(u.t==='cav'&&u.charge>f.t)fast=1.35;else if(u.charge>f.t)fast=1.5;
  /* squares against horsemen, while men still fought shoulder to shoulder */
  if(B.rifle&&f.kit[u.s].per<2){let c=0;for(const q of f.units)if(q.t==='cav'&&q.s!==u.s&&q.hp>0&&q.charge>f.t&&dist(q,u)<112)c=1;if(c&&u.form!=='square'&&F.cover(f,u)>.6&&u.sup<70){u.form='square';u.sqr=f.t+5}if(u.form==='square'&&f.t>u.sqr&&!c)u.form='line';if(!u.form)u.form='line'}else u.form=B.rifle?'open':'';
  const d=hyp(X-u.x,Y-u.y),still=u.form==='square'||u.sup>=88&&B.cls<3&&u.charge<=f.t;
  if(d>(o?6:9)&&!still){walk(f,u,X,Y,dt,fast);u.set=0;u.dug=0}else{u.sp*=Math.max(0,1-dt*6);u.set+=dt;if(B.cls===0&&u.set>5)u.dug=Math.min(2,(u.dug||0)+dt*.22)}
  /* fire. Guns must stand. Riflemen may fire on the move, badly */
  if(v){const e=dist(u,v);u.ta+=C(wrap(Math.atan2(v.y-u.y,v.x-u.x)-u.ta),-dt*(B.veh?1.6:4),dt*(B.veh?1.6:4));if(u.sp<4&&!B.veh)u.a+=wrap(u.ta-u.a)*Math.min(1,dt*4);
    const R=u.t==='cav'?T[v.t].r+13:reach(f,u);if(u.cd<=0&&e<=R&&(!B.mn||e>=B.mn)&&(B.cls!==2&&!B.arc||u.sp<3)&&Math.abs(wrap(Math.atan2(v.y-u.y,v.x-u.x)-u.ta))<.5&&!(u.sup>=92&&B.cls<3))shoot(f,u,v);
    /* the machine gun beside a tank's main gun */if(B.co&&(u.ccd=(u.ccd||0)-dt)<0&&e<130&&T[v.t].cls<3){u.ccd=.42;F.hurt(f,v,B.co*.55*u.q*F.cover(f,v),u.s,u,'mg');emit('auto',{i:u.id,g:v.id,x:u.x,y:u.y,tx:v.x,ty:v.y,s:u.s,t:'co'})}
    /* bayonets */if(B.rifle&&e<T[u.t].r+T[v.t].r*.7+2&&T[v.t].cls<3&&(u.mcd=(u.mcd||0)-dt)<0){u.mcd=1.25;const c=(u.charge>f.t?1.6:1)*(B.close||1);emit('melee',{i:u.id,g:v.id,x:u.x,y:u.y,tx:v.x,ty:v.y});F.hurt(f,v,11*c*u.q*(u.hp/u.mx)*mult('melee',v),u.s,u,'melee')}}
  /* a tank rolls over wire, walls and anyone who stays put */if(B.crush&&u.sp>4&&f.tk%6===0){const i=houseAt(u.x,u.y);if(i>=0)F.wreck(f,i,28)}
}
function walk(f,u,X,Y,dt,fast){const B=T[u.t],v=cell(u.x,u.y),g=WT[gait(u.t)][v],[tx,ty]=heading(u,X,Y);let a=Math.atan2(ty-u.y,tx-u.x);
  let sx=0,sy=0;for(const q of f.units)if(q!==u&&q.hp>0){const m=(B.r+T[q.t].r)*(q.s===u.s?.86:.6),dx=u.x-q.x,dy=u.y-q.y,d=hyp(dx,dy);if(d<m&&d>.01){const k=(m-d)/m;sx+=dx/d*k;sy+=dy/d*k}}
  const slow=(u.sup>45&&B.cls<3?.5:1)*(f.sky==='rain'?B.veh||B.cls===2?.75:.92:f.sky==='snow'?.85:1)*(u.sup<45||fast>1?1:.8),top=B.sp*fast*slow/Math.max(.55,g>50?1.4:g),turn=B.veh?1.5:B.cls===2?1.6:u.t==='cav'?3:5,w=wrap(a-u.a);u.a+=C(w,-turn*dt,turn*dt);const al=B.veh||B.cls>0?Math.max(.12,Math.cos(w)):1;u.sp+=(top*al-u.sp)*Math.min(1,dt*(B.veh?1.6:u.t==='cav'?2:4));
  const ha=B.veh||B.cls>0?u.a:a;let x=u.x+(Math.cos(ha)*u.sp+sx*26)*dt,y=u.y+(Math.sin(ha)*u.sp+sy*26)*dt;x=C(x,12,W-12);y=C(y,10,H-10);const c=cell(x,y);if(passable(x,y,u.t)||!passable(u.x,u.y,u.t)){u.x=x;u.y=y}else if(passable(x,u.y,u.t))u.x=x;else if(passable(u.x,y,u.t))u.y=y;else u.sp*=.5}
function ship(f,u,dt){const B=T[u.t],r=F.A.r;let v=u.tg?f.units.find(q=>q.id===u.tg&&q.hp>0):null;u.think-=dt;if(u.think<=0||!v){u.think=r.r(.8,1.5);v=choose(f,u);u.tg=v?v.id:0}
  let h=u.hd??u.a,top=B.sp*(.5+.5*u.hp/u.mx);const o=u.ord;if(o){if(o.k==='move'){const d=hyp(o.x-u.x,o.y-u.y);h=Math.atan2(o.y-u.y,o.x-u.x);if(d<30)u.ord=null}else if(o.k==='atk'){const q=f.units.find(q=>q.id===o.id&&q.hp>0);if(!q)u.ord=null;else{v=q;u.tg=q.id;const d=dist(u,q),a=Math.atan2(q.y-u.y,q.x-u.x);h=d>B.rg*.6?a:a+1.45}}else if(o.k==='hold')top*=.25}
  u.a+=C(wrap(h-u.a),-B.turn*dt*2,B.turn*dt*2);u.sp+=(top-u.sp)*Math.min(1,dt*.5);let x=u.x+Math.cos(u.a)*u.sp*dt,y=u.y+Math.sin(u.a)*u.sp*dt;for(const q of f.units)if(q!==u&&q.hp>0){const m=(B.r+T[q.t].r)*.75,d=hyp(x-q.x,y-q.y);if(d<m&&d>.1){x+=(x-q.x)/d*(m-d)*dt*1.5;y+=(y-q.y)/d*(m-d)*dt*1.5}}u.x=C(x,8,W-8);u.y=C(y,8,H-8);
  /* submarines show themselves when they fire or when a destroyer comes near */if(B.dive){u.spot=u.spot>f.t?u.spot:0;if(!u.spot&&f.units.some(q=>q.s!==u.s&&q.hp>0&&T[q.t].sonar&&f.kit[q.s].yr>=1917&&dist(q,u)<120))u.spot=f.t+3}
  if(v){u.ta+=C(wrap(Math.atan2(v.y-u.y,v.x-u.x)-u.ta),-dt*1.2,dt*1.2);const e=dist(u,v);if(u.cd<=0&&e<reach(f,u)&&(!u.deep||T[v.t].dive))shoot(f,u,v);if(B.torp&&!(u.tcd>0)&&e<170&&!T[v.t].dive)torpedo(f,u,v);if(B.sonar&&v.deep&&v.spot&&!(u.dcd>f.t)&&e<70){u.dcd=f.t+7;emit('charges',{x:v.x,y:v.y,i:u.id});F.hurt(f,v,44*u.q,u.s,u,'he')}}}
/* ---------- orders from the player ---------- */
F.order=function(f,ids,o){let n=0;for(const u of f.units)if(ids.includes(u.id)&&u.hp>0){u.rout=0;u.keep=0;u.charge=0;if(o.k==='move'){const m=ids.length,i=n,c=Math.ceil(Math.sqrt(m)),dx=m>1?((i%c)-(c-1)/2)*34:0,dy=m>1?(Math.floor(i/c)-(Math.ceil(m/c)-1)/2)*30:0;let[x,y]=[C(o.x+dx,16,W-16),C(o.y+dy,16,H-16)];if(!f.sea&&!passable(x,y,u.t))[x,y]=free(f,x,y,u.t);u.ord={k:'move',x,y,stay:o.stay}}else u.ord=o.k==='free'?null:{...o};if(u.t==='cav'&&o.k==='atk'){u.charge=f.t+12;u.struck=0}n++}return n};
F.val=val;
})(globalThis.D);
