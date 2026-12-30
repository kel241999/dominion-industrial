/* ==== engine/ground.js ==== From the DOMINION engine, dressed for 1850 to 1957.
   Battlegrounds. Every fight gets its own ground: a layout picked from the terrain and the
   battle's seed, places worth holding, and two side orders. Rules only, no drawing, so headless runs agree. */
(function(D){'use strict';
const C=D.clamp,W=520,H=820,G=20,GX=W/G,GY=H/G,hyp=Math.hypot,TAU=Math.PI*2;
/* one battleground: the layout, the grid people walk on, and what stands there. Same seed, same field */
class Ground{constructor(c){this.c=c;this.r=new D.Rng('b:'+c.seed);this.ty='field';this.sky=c.sky||'clear';this.t=0;this.bridges=[];this.houses=[];this.lanes=[];this.map();this.hq=[{x:260,y:782},{x:260,y:38}];this.scenery()}
  cell(x,y){const a=C(Math.floor(x/G),0,GX-1),b=C(Math.floor(y/G),0,GY-1);return this.g[b*GX+a]}
  set(x,y,v){const a=Math.floor(x/G),b=Math.floor(y/G);if(a>=0&&b>=0&&a<GX&&b<GY)this.g[b*GX+a]=v}
  ok(x,y){const v=this.cell(x,y);return v!==3&&v!==7}}
D.Ground=Ground;const M=Ground.prototype,SPOT={field:[[260,410]]};
/* ---------- helpers ---------- */
const near=(pts,x,y)=>{let m=1e9;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],t=C(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1),d=(x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2;if(d<m)m=d}return Math.sqrt(m)};
const oval=(q,x,y)=>{const c=Math.cos(q.a||0),s=Math.sin(q.a||0),dx=x-q.x,dy=y-q.y,u=(dx*c+dy*s)/q.rx,v=(-dx*s+dy*c)/q.ry;return Math.sqrt(u*u+v*v)};
D.groundNear=near;D.groundOval=oval;
/* ---------- the painter's box each layout works with ---------- */
class Box{
  constructor(b,r){this.b=b;this.r=r;this.flip=r.chance(.5);const c=b.c;this.city=b.ty==='city';this.fort=b.ty==='fort';this.def=this.city||this.fort;this.end=this.city?[260,762]:this.fort?[260,600]:null;this.tr=c.terr||'plains';
    this.L=b.terra={hills:[],water:[],rock:[],roads:[],pads:[],fields:[],props:[],blocks:[],hedges:[],woods:[],sand:[],entries:null,sea:null};b.lanes=[];b.houses=[];this.sites=[]}
  X(x){return this.flip?W-x:x}
  A(a){return this.flip?Math.PI-a:a}
  J(v,d){return v+this.r.r(-d,d)}
  P(pts,d=0){return pts.map(([x,y])=>[this.X(this.J(x,d)),this.J(y,d*.6)])}
  hill(x,y,rx,ry,h=11,a=0){this.L.hills.push({x:this.X(x),y,rx,ry,h,a:this.flip?-a:a})}
  mesa(x,y,rx,ry,h=30,a=0){this.L.rock.push({x:this.X(x),y,rx,ry,h,a:this.flip?-a:a})}
  lake(x,y,rx,ry,a=0){this.L.water.push({x:this.X(x),y,rx,ry,a:this.flip?-a:a})}
  stream(pts,w){this.L.water.push({pts:this.P(pts),w})}
  road(pts,w=20,k='road'){if(k==='road'&&this.b.c.year<1925)k='dirt';const s=D.spline(pts);this.L.roads.push({pts:s.pts,w,k});return s}
  /* a lane is a road the enemy (or the convoy) follows */
  lane(pts,w=20,k='road',raw){if(k==='road'&&this.b.c.year<1925)k='dirt';const P=raw?pts:this.P(pts);if(this.end)P.push(this.end.slice());const s=D.spline(P);this.b.lanes.push(s);if(k)this.L.roads.push({pts:s.pts,w,k});return s}
  pad(x,y,w,h,a=0,k='concrete'){this.L.pads.push({x:this.X(x),y,w,h,a:this.flip?-a:a,k})}
  field(x,y,w,h,a,k){this.L.fields.push({x:this.X(x),y,w,h,a:this.flip?-a:a,k:k??this.r.i(0,4)})}
  wood(x,y,rx,ry,d=.8,a=0){this.L.woods.push({x:this.X(x),y,rx,ry,d,a:this.flip?-a:a})}
  hedge(x0,y0,x1,y1){this.L.hedges.push([this.X(x0),y0,this.X(x1),y1])}
  prop(k,x,y,a=0,s=1){const yr=this.b.c.year;if((k==='wire'||k==='snag'||k==='crater')&&yr<1914||k==='hog'&&yr<1936)return;if(k==='lander'&&yr<1940)k='launch';this.L.props.push([k,this.X(x),y,this.flip?Math.PI-a:a,s])}
  /* solid things nobody walks or shoots through */
  block(k,x,y,w,h,a=0,o={}){this.L.blocks.push({k,x:this.X(x),y,w,h,a:this.flip?-a:a,...o})}
  /* buildings: cover for infantry, and they can be brought down */
  house(x,y,w,h,a=0,st='home',o={}){if(st==='bunker'&&this.b.c.year<1914)st='ruin';x=o.raw?x:this.X(x);if(x<16||x>W-16||y<16||y>H-12||this.b.houses.length>=88)return null;if(this.b.houses.some(q=>hyp(q[0]-x,q[1]-y)<(o.gap||25)))return null;if(this.wet(x,y)>-6||this.L.roads.some(q=>q.k!=='trail'&&near(q.pts,x,y)<q.w/2+7)||this.L.rock.some(q=>oval(q,x,y)<1.15))return null;if(this.end&&hyp(x-this.end[0],y-this.end[1])<(this.fort?106:60))return null;const scale=this.b.c.drill?1:D.fieldScale;
    const q=[x,y,w*scale,h*scale,o.k??this.r.i(0,3),this.flip&&!o.raw?-a:a];q.st=st;q.tall=o.tall||0;this.b.houses.push(q);return q}
  /* how far inside water a point is: above zero is wet. j bends the shore of ponds and lakes, for the eye only */
  wet(x,y,j=0){let m=-1e9;const s=this.L.sea;if(s)m=(s.side==='n'?s.at(x)-y:s.side==='w'?s.at(y)-x:x-(W-s.at(y)));for(const q of this.L.water)m=Math.max(m,q.pts?q.w-near(q.pts,x,y):(1-oval(q,x,y))*Math.min(q.rx,q.ry)+j);return m}
  /* houses in a row along a road */
  row(pts,off,step,st,p=.8,o={}){if(!this.b.c.drill)step*=.85;const S=pts.L?pts:{...D.spline(pts)};for(let s=o.from??20;s<S.L-(o.to??20);s+=step+this.r.r(-3,5)){const[x,y,a]=D.along(S,s);for(const k of o.side?[o.side]:[-1,1])if(this.r.chance(p)&&y>14&&y<H-10){const f=off+this.r.r(-2,3);this.house(x+Math.cos(a+1.571*k)*f,y+Math.sin(a+1.571*k)*f,this.r.i(15,20),this.r.i(13,17),a+(this.r.chance(.5)?1.571:0),st,{raw:1,...o})}}}
  scatter(n,f){for(let i=0;i<n;i++)f(this.r.r(24,W-24),this.r.r(30,H-30),i)}
}
/* ---------- the layouts ---------- */
const cold=t=>t==='tundra'||t==='mount',dry=t=>t==='desert';
const homes=t=>dry(t)?'adobe':cold(t)?'cabin':'home';
function wild(o,q=1){/* loose woods, knolls and stones that suit the terrain */
  const t=o.tr,r=o.r,n={forest:9,hills:4,plains:4,farm:3,marsh:5,mount:4,tundra:3,desert:2}[t]*q;
  for(let i=0;i<n;i++)o.wood(r.r(20,500),r.r(60,790),r.r(26,58),r.r(20,44),dry(t)?.3:.72,r.r(0,3));
  const h={hills:6,mount:5,desert:4,plains:2,farm:1,forest:2,tundra:3,marsh:0}[t];for(let i=0;i<h;i++)o.hill(r.r(30,490),r.r(110,700),r.r(38,78),r.r(30,52),r.r(8,15),r.r(0,3));
  o.L.stones=(o.L.stones||0)+{mount:26,hills:16,desert:15,tundra:11,forest:7,plains:6,farm:3,marsh:2}[t]}
const LAY={
 /* the old winding roads, kept for variety and for the drill */
 country:{n:['Long Meadow','Harrow Road','Three Lanes','Willow Reach'],s:'Open country and winding roads',build(o){const r=o.r,n=o.b.ty==='conv'?1:o.b.c.lanes||(o.def?r.i(2,3):3);
   for(let k=0;k<n;k++){const x0=n===1?260+r.r(-60,60):60+(400/(n-1))*k+r.r(-26,26),P=[[x0,-30]];for(let j=1;j<7;j++){const t=j/7,y=-30+t*((o.end?o.end[1]:H+30)+30);let x=x0+Math.sin(t*5+k*2.1+r.f()*.8)*44+r.r(-20,20);if(o.end)x=D.lerp(x,o.end[0],C((t-.55)/.45,0,1)*.9);P.push([C(x,36,W-36),y])}if(!o.end)P.push([C(x0+r.r(-50,50),50,W-50),H+30]);o.lane(P,20,'road',1)}
   wild(o,1.3);for(let i=0;i<4;i++)o.field(r.r(50,470),r.r(90,740),r.r(56,92),r.r(40,64),r.r(-.4,.4));const x=r.r(110,410),y=r.r(330,500);for(let i=0;i<7;i++)o.house(x+r.r(-62,62),y+r.r(-46,46),r.i(15,20),r.i(13,17),r.r(-.3,.3),homes(o.tr))}},
 crossroads:{n:['Halden Crossing','Market Cross','Linden Junction','Corvin Corners','Old Post Road'],s:'A market town around one crossroads',build(o){const r=o.r,cy=o.fort?330:o.city?420:410,cx=o.J(260,20),E=o.end;
   if(o.b.ty==='conv')o.lane([[cx+20,-30],[cx+40,170],[cx,cy-70],[cx,cy],[cx-10,cy+90],[cx-50,680],[cx-20,H+30]],22);
   else if(o.def){o.lane([[cx+30,-30],[cx+46,130],[cx,cy-90],[cx,cy+20],[E[0],(cy+E[1])/2+20]],22);o.lane([[-30,cy-190],[74,cy-150],[118,cy-10],[150,cy+100]],18);o.lane([[550,cy-150],[440,cy-120],[402,cy+16],[372,cy+110]],18)}
   else{o.lane([[cx-30,-30],[cx+30,170],[cx,cy-70],[cx,cy+70],[cx-30,650],[cx+26,H+30]],22);o.lane([[60,-30],[88,200],[70,cy],[96,640],[60,H+30]],16,'dirt');o.lane([[470,-30],[430,210],[452,cy],[420,620],[466,H+30]],16,'dirt')}
   const E1=o.road(o.P([[-30,cy+14],[120,cy-6],[cx,cy],[400,cy+10],[550,cy-12]]),20);o.pad(cx,cy,74,74,0,'plaza');o.prop('statue',cx,cy);
   o.row(o.b.lanes[0],25,30,homes(o.tr),.86,{from:170,to:o.def?170:150,tall:1});o.row(E1,25,30,homes(o.tr),.8,{from:70,to:70,tall:1});
   if(!dry(o.tr)&&!cold(o.tr))for(const[x,y]of[[90,cy-90],[430,cy+90],[100,cy+110],[410,cy-100]])o.field(o.J(x,12),o.J(y,12),r.r(66,96),r.r(46,66),r.r(-.2,.2));wild(o,.7)}},
 river:{n:['Tallow Bridge','Marrow Fords','Pell River','Greywater Crossing','Sable Bend'],s:'A wide river, few bridges',river:1,build(o){const r=o.r,y0=o.fort?330:o.city?400:410,t=r.r(-46,46);o.stream([[-30,y0+t],[90,y0-26],[190,y0+34],[300,y0-20],[410,y0+30],[550,y0-t]],25);
   const cr=o.b.ty==='conv'?[r.r(180,340)]:o.def?(r.chance(.5)?[120,400]:[90,260,430]):[92,260,428];cr.forEach((x,i)=>{x=o.J(x,16);const a=o.J(x,50),p=[[C(a,40,480),-30],[C(o.J(x,30),40,480),y0-170],[x,y0-62],[x,y0+6],[x,y0+62]];if(!o.end)p.push([C(o.J(x,40),40,480),y0+200],[C(o.J(a,40),40,480),H+30]);else p.push([D.lerp(x,o.end[0],.45),D.lerp(y0+62,o.end[1],.55)]);o.lane(p,i===1||cr.length<3?21:17,i===1||cr.length<3?'road':'dirt')});
   for(const s of[-1,1])for(let i=0;i<5;i++)o.wood(o.J(60+i*100,30),y0+s*r.r(58,82),r.r(18,34),r.r(12,20),.8);const hx=r.r(130,390);for(let i=0;i<6;i++)o.house(hx+r.r(-64,64),y0+r.r(78,130),r.i(15,20),r.i(13,17),r.r(-.2,.2),homes(o.tr));wild(o,.7);o.hill(r.r(60,460),y0-150,r.r(54,84),36,13);o.hill(r.r(60,460),y0+170,r.r(54,84),36,13)}},
 coast:{n:['Gull Point','Saltmarsh Beach','Cape Orrin','Breaker Sands','Longshore'],s:'Landing beaches under the dunes',coast:1,build(o){const r=o.r,N=D.noise('sea'+o.b.c.seed),north=o.def&&r.chance(.72);
   if(north){o.L.sea={side:'n',at:x=>112+N.fbm(x*.008,3,2)*52,edge:112};const xs=r.chance(.5)?[86,260,434]:[140,380];xs.forEach((x,i)=>{x=o.J(x,18);const y=o.L.sea.at(o.X(x))-4;o.lane([[x,y],[x+r.r(-16,16),y+70],[D.lerp(x,260,.2),y+190],[D.lerp(x,260,.45),D.lerp(y+190,o.end[1],.5)]],16,'dirt');o.prop('lander',x,y-14,-1.571);if(r.chance(.6))o.prop('lander',C(x+r.r(38,60),30,490),y-20,-1.571)});
     o.scatter(16,(x,i)=>o.prop('hog',x,o.L.sea.at(o.X(x))+r.r(12,46),r.r(0,3)));for(let i=0;i<5;i++)o.hill(o.J(50+i*105,20),o.J(218,16),r.r(38,56),r.r(16,24),r.r(9,14));o.L.sand.push({x:260,y:150,rx:420,ry:104});for(const x of[r.r(60,200),r.r(320,460)])o.house(x,o.J(262,8),18,16,0,'bunker')}
   else{const s=o.flip?'e':'w';o.L.sea={side:s,at:y=>84+N.fbm(y*.007,9,2)*56,edge:84};const n=o.b.ty==='conv'?[240]:o.def?[210,410]:[176,310,440];n.forEach((x,i)=>{const p=[[o.J(x+20,20),-30],[o.J(x,20),170],[o.J(x-6,18),390]];if(!o.end)p.push([o.J(x+10,18),600],[o.J(x,20),H+30]);else p.push([D.lerp(x,260,.5),D.lerp(390,o.end[1],.6)]);o.lane(p,i===0?20:16,i===0?'road':'dirt')});
     o.L.sand.push({x:s==='w'?92:W-92,y:410,rx:74,ry:560});for(let i=0;i<6;i++)o.hill(o.J(150,12),o.J(80+i*130,20),r.r(16,24),r.r(34,52),r.r(7,12));for(const y of[r.r(200,320),r.r(480,620)]){o.prop('pier',86,y,0);for(let i=0;i<5;i++)o.house(r.r(150,232),y+r.r(-50,50),r.i(15,19),r.i(13,16),r.r(-.2,.2),dry(o.tr)?'adobe':'cabin')}}
   wild(o,.55)}},
 pass:{n:['Ironback Pass','The Needle','Raven Gap','Stonegate','Widow’s Notch'],s:'Cliffs squeeze the fight into two gaps',build(o){const r=o.r,cy=o.fort?300:o.city?380:410,k=r.r(-20,20);
   o.mesa(6,cy-30+k,108,112,48,.1);o.mesa(0,cy+92+k,78,66,34);o.mesa(516,cy+16-k,110,118,52,-.1);o.mesa(520,cy-108-k,84,60,38);o.mesa(262,cy+r.r(-14,14),33,52,30,r.r(-.3,.3));o.mesa(o.J(60,20),70,60,34,26);o.mesa(o.J(460,20),64,58,32,26);if(!o.def)o.mesa(o.J(260,30),cy-250,40,26,22);
   const a=[[o.J(150,30),-30],[165,cy-170],[176,cy-60],[178,cy+40],[190,cy+150]],b=[[o.J(380,30),-30],[362,cy-170],[346,cy-60],[344,cy+40],[334,cy+150]];if(!o.end){a.push([170,650],[150,H+30]);b.push([350,650],[380,H+30])}if(o.b.ty==='conv')o.lane(r.chance(.5)?a:b,20,'dirt');else{o.lane(a,18,'dirt');o.lane(b,18,'dirt')}
   for(let i=0;i<6;i++)o.hill(r.chance(.5)?r.r(30,150):r.r(370,490),r.r(120,700),r.r(34,60),r.r(26,44),r.r(10,18));o.house(o.J(110,20),cy+190,18,16,.1,'cabin');o.house(o.J(410,20),cy-180,18,16,-.1,'cabin');o.house(o.J(130,14),cy-150,17,15,0,'bunker');wild(o,.8)}},



 bocage:{n:['Hedgerow Country','Orrin Farm','Barley Hill','The Enclosures','Ashby Fields'],s:'Small fields behind thick hedges',build(o){const r=o.r,E=o.end,xs=[o.J(118,14),o.J(262,18),o.J(402,14)],yb=E?E[1]-(o.fort?110:80):H,ys=[];for(let y=o.J(96,20);y<yb-40;y+=r.r(104,138))ys.push(y);
   const l=o.b.ty==='conv'?[190]:o.def?[60,330]:[62,330,468];l.forEach((x,i)=>{const p=[[o.J(x,16),-30],[o.J(x,12),180],[o.J(x,12),380]];if(!E)p.push([o.J(x,14),600],[o.J(x,16),H+30]);else p.push([D.lerp(x,260,.4),D.lerp(380,E[1],.55)]);o.lane(p,16,'dirt')});
   for(let i=0;i<=ys.length;i++){const y0=i?ys[i-1]:-10,y1=ys[i]??yb;[0,...xs].forEach((x,j)=>{const x1=xs[j]??W;o.field((x+x1)/2,(y0+y1)/2,x1-x-22,y1-y0-22,r.r(-.03,.03))})}
   for(const y of ys)for(const[a,b]of[[0,xs[0]-20],[xs[0]+16,xs[1]-18],[xs[1]+18,xs[2]-16],[xs[2]+18,W]])if(r.chance(.76)){const g=r.r(.25,.75),m=D.lerp(a,b,g);o.hedge(a,y,m-15,y);o.hedge(m+15,y,b,y)}
   for(const x of xs)for(let i=0;i<=ys.length;i++){const a=(i?ys[i-1]:0)+16,b=(ys[i]??yb)-16;if(b-a>40&&r.chance(.72)){const m=D.lerp(a,b,r.r(.3,.7));o.hedge(x,a,x,m-15);o.hedge(x,m+15,x,b)}}
   for(let q=0;q<3;q++){const x=r.r(60,460),y=r.r(170,yb-90);o.house(x,y,20,16,0,'barn');o.house(x+31,y+5,17,15,0,'home');o.house(x+6,y+29,13,13,0,'silo',{gap:20});o.prop('hay',x-20,y+22);o.prop('hay',x-26,y+10)}
   o.scatter(12,(x,y)=>o.prop('hay',x,y,r.r(0,3)));wild(o,.3)}},
 delta:{n:['Heron Flats','The Causeways','Blackreed Delta','Mirefield'],s:'Causeways between open water',river:1,build(o){const r=o.r,E=o.end;
   const l=o.b.ty==='conv'?[o.J(260,50)]:o.def?[92,262,430]:[84,262,440];const cy=o.fort?300:400;
   for(const[x,y,a,b]of[[178,cy-150,50,62],[346,cy-140,52,66],[26,cy-60,40,66],[178,cy+26,48,60],[350,cy+20,50,64],[500,cy-40,40,74],[176,cy+176,46,46],[356,cy+180,48,48],[262,90,44,34]]){if(E&&hyp(o.X(x)-E[0],y-E[1])<(o.fort?170:140))continue;o.lake(o.J(x,8),o.J(y,14),a+r.r(-6,6),b+r.r(-8,8),r.r(-.3,.3))}
   l.forEach(x=>{const p=[[o.J(x,16),-30],[x,cy-190],[o.J(x,10),cy-60],[x,cy+80]];if(!E)p.push([o.J(x,12),cy+230],[o.J(x,16),H+30]);else p.push([D.lerp(x,260,.55),D.lerp(cy+80,E[1],.55)]);o.lane(p,18,'dirt')});o.road(o.P([[-20,cy-46],[92,cy-52],[262,cy-56],[430,cy-50],[540,cy-44]]),14,'dirt');o.road(o.P([[-20,cy+104],[92,cy+100],[262,cy+102],[430,cy+104],[540,cy+100]]),14,'dirt');
   for(let i=0;i<6;i++)o.house(r.r(60,460),r.pick([cy-50,cy+104,cy-200])+r.r(-26,26),r.i(14,18),r.i(13,16),r.r(-.2,.2),'stilt');o.L.reeds=1;wild(o,.8)}},
 canyon:{n:['Red Mesa','Sunken Wells','Vulture Rocks','The Kiln'],s:'Mesas break the desert into canyons',build(o){const r=o.r,E=o.end,cy=o.fort?300:400;
   o.mesa(o.J(92,12),cy-160,62,50,34,.3);o.mesa(o.J(414,12),cy-150,70,46,38,-.2);o.mesa(o.J(258,14),cy-20,42,62,42,r.r(-.4,.4));o.mesa(o.J(70,10),cy+74,52,44,28);o.mesa(o.J(452,10),cy+60,56,48,32);if(!o.def){o.mesa(o.J(200,14),cy+222,40,30,24);o.mesa(o.J(330,14),cy-262,40,28,24)}
   const l=o.b.ty==='conv'?[178]:[176,346];l.forEach(x=>{const p=[[o.J(x+(x-260)*.5,14),-30],[o.J(x,10),cy-210],[x,cy-90],[x,cy+40],[o.J(x,10),cy+160]];if(!E)p.push([o.J(x+(x-260)*.3,14),cy+290],[o.J(x,20),H+30]);else p.push([D.lerp(x,260,.6),D.lerp(cy+160,E[1],.5)]);o.lane(p,18,'dirt')});
   if(!E||o.city){const ox=r.chance(.5)?120:400,oy=cy+(o.city?210:-290);o.lake(ox,oy,30,20);for(let i=0;i<9;i++)o.prop('palm',ox+r.r(-52,52),oy+r.r(-36,36),0,r.r(.8,1.2))}
   const hx=r.r(130,390);for(let i=0;i<8;i++)o.house(hx+r.r(-70,70),cy+r.r(110,170),r.i(15,20),r.i(14,18),r.r(-.1,.1),'adobe');for(let i=0;i<4;i++)o.house(r.r(60,460),r.r(110,240),r.i(14,18),r.i(13,17),r.r(-.2,.2),'ruin');for(let i=0;i<5;i++)o.hill(r.r(40,480),r.r(120,700),r.r(50,90),r.r(22,36),r.r(7,12),r.r(-.4,.4));wild(o,.6)}},
 timber:{n:['Blackwood','Logger’s Cut','Fallow Pines','Hollow Creek'],s:'Deep woods with a few clearings',build(o){const r=o.r,E=o.end,cy=o.fort?300:400;
   for(let i=0;i<26;i++)o.wood(20+(i%5)*120+r.r(-34,34),60+Math.floor(i/5)*140+r.r(-40,40),r.r(48,72),r.r(40,60),.86,r.r(0,3));
   const l=o.b.ty==='conv'?[230]:o.def?[130,390]:[100,270,430];l.forEach((x,i)=>{const p=[[o.J(x,20),-30],[o.J(x+40,20),150],[o.J(x-34,16),cy-60],[o.J(x+22,16),cy+90]];if(!E)p.push([o.J(x-20,16),cy+240],[o.J(x,20),H+30]);else p.push([D.lerp(x,260,.5),D.lerp(cy+90,E[1],.55)]);o.lane(p,16,'dirt')});
   o.L.clear=[[o.X(r.r(120,220)),cy-150,58],[o.X(r.r(300,400)),cy+10,64],[o.X(r.r(110,230)),cy+150,56]];if(!E)o.L.clear.push([o.X(r.r(270,400)),cy+280,54]);
   for(const[x,y]of o.L.clear){const X=o.flip?W-x:x;o.house(X+r.r(-20,20),y-18,18,15,r.r(-.2,.2),'cabin');for(let i=0;i<3;i++)o.prop('logs',X+r.r(-38,38),y+r.r(-8,34),r.r(0,3));for(let i=0;i<7;i++)o.prop('stump',X+r.r(-54,54),y+r.r(-50,50))}
   o.stream([[-20,cy-70],[100,cy-100],[220,cy-60],[330,cy-92],[430,cy-50],[540,cy-80]],9);o.hill(r.r(80,440),cy-230,70,44,14);o.hill(r.r(80,440),cy+80,70,40,12);o.L.stones=8}},
 ridge:{n:['Hill 214','The Sawtooth','Barrow Ridge','Old Front Line'],s:'Old trenches along the high ground',build(o){const r=o.r,E=o.end,cy=o.fort?310:400,k=r.r(-24,24);
   for(let i=0;i<7;i++)o.hill(20+i*80,cy+k*Math.sin(i*1.3)+r.r(-10,10),62,r.r(38,50),r.r(14,20),r.r(-.2,.2));o.hill(r.r(80,440),cy-220,80,38,12);o.hill(r.r(80,440),cy+210,80,38,12);
   const l=o.b.ty==='conv'?[250]:o.def?[120,280,430]:[90,270,440];l.forEach(x=>{const p=[[o.J(x,24),-30],[o.J(x,20),cy-180],[o.J(x,12),cy],[o.J(x,20),cy+150]];if(!E)p.push([o.J(x,20),cy+280],[o.J(x,24),H+30]);else p.push([D.lerp(x,260,.6),D.lerp(cy+150,E[1],.5)]);o.lane(p,15,'dirt')});
   o.L.trenches=[];if(o.b.c.year>=1861)for(let i=0;i<4;i++){const x=70+i*122+r.r(-14,14),y=cy+k*Math.sin(i*2)*.6+r.r(-24,24);o.L.trenches.push([o.X(x-38),y+r.r(-8,8),o.X(x+38),y+r.r(-8,8)])}
   for(const[x,y]of[[r.r(60,180),cy-34],[r.r(330,460),cy+30]])o.house(x,y,19,16,0,'bunker');for(let i=0;i<26;i++)o.prop('crater',r.r(30,490),cy+r.r(-170,170),0,r.r(.7,1.5));for(let i=0;i<20;i++)o.prop('snag',r.r(30,490),cy+r.r(-160,160),0,r.r(.8,1.2));for(let i=0;i<8;i++)o.prop('wire',r.r(60,460),cy+r.pick([-66,66])+r.r(-14,14),r.r(-.2,.2));wild(o,.45)}}
};
D.GROUND=LAY;
/* ---------- the region shows on the field ----------
   Mountains crowd in from the sides of a mountain region, hill country rolls, and water lies in the low ground almost
   everywhere. It fills what the layout left open, with dice of its own: roads, houses and strongpoints stay where they were. */
const WET={plains:[.45,1.4],farm:[.45,1.6],forest:[.45,1.6],hills:[.45,1.3],mount:[.42,1],tundra:[.28,1.6],marsh:[0,2.4],desert:[0,.5]};/* chance of a brook, how many ponds */
const BROOK={country:1,crossroads:1,ridge:1,pass:.8,bocage:.7};
function relief(o){
  const b=o.b,L=o.L,t=o.tr,c=b.c,ty=b.ty;L.fords=[];if(c.drill||c.relief===false)return;
  const r=new D.Rng('relief:'+c.seed),K=[],keep=(x,y,R)=>K.push([x,y,R]),[pb,pn]=WET[t]||[0,0];
  if(o.end)keep(o.end[0],o.end[1],o.fort?118:68);if(ty==='field'){keep(260,782,76);keep(260,38,76)}
  if(ty==='skir')for(const x of[112,260,408])keep(x,410,66);
  if(ty==='conq')for(const[y,w]of[[572,70],[345,90],[118,1]])for(const x of[260-w,260,260+w])keep(x,y,64);
  for(const[x,y]of SPOT[ty]||[]){keep(x,y,58);keep(W-x,y,58)}
  /* the free space around a point */
  const line=q=>[[q[0],q[1]],[q[2],q[3]]],gap=(x,y,rocks=1)=>{let m=-o.wet(x,y)-10;for(const q of K)m=Math.min(m,hyp(x-q[0],y-q[1])-q[2]);for(const q of L.roads)m=Math.min(m,near(q.pts,x,y)-q.w/2-7);for(const q of L.blocks)m=Math.min(m,hyp(x-q.x,y-q.y)-Math.max(q.w,q.h)*.6-5);for(const h of b.houses)m=Math.min(m,hyp(x-h[0],y-h[1])-20);for(const q of L.hedges)m=Math.min(m,near(line(q),x,y)-9);for(const q of L.trenches||[])m=Math.min(m,near(line(q),x,y)-24);if(rocks)for(const q of L.rock)m=Math.min(m,(oval(q,x,y)-1.1)*Math.min(q.rx,q.ry));return m};
  const best=(n,f,rocks,ok)=>{let m=0,B=null;for(let i=0;i<n;i++){const[x,y]=f(),g=gap(x,y,rocks);if(g>m&&(!ok||ok(x,y))){m=g;B=[x,y]}}return B&&[...B,m]};
  /* a brook people can wade, with a bridge on every road and two shallow fords for wheels and tracks */
  let st=L.water.find(q=>q.pts&&q.w<14);
  if(!L.sea&&!L.water.some(q=>q.pts)&&r.chance(c.river===true?1:c.river===false?pb*.4:pb)&&r.chance(BROOK[L.k]||0)){
    const three=ty==='skir'&&b.lanes.length>2,y0=three?r.r(388,424):ty==='conq'?458:ty==='fort'?r.r(268,300):ty==='city'?r.r(296,336):r.pick([336,484])+r.r(-10,10),p=r.r(0,6),A=r.r(7,14),P=[];for(let x=-34;x<=560;x+=54)P.push([x,y0+Math.sin(x*.012+p)*A+r.r(-5,5)]);
    st={pts:P,w:r.r(8,10.5)};L.water.push(st);L.brook=1;b.houses=b.houses.filter(h=>near(P,h[0],h[1])>st.w+17)}
  if(st){const S=D.spline(st.pts);for(let i=0;i<2;i++){let m=22,F=null;for(let q=0;q<18;q++){const p=D.along(S,S.L*r.r(.1,.9));let g=Math.min(p[0]-30,W-30-p[0]);for(const z of L.roads)g=Math.min(g,near(z.pts,p[0],p[1])-z.w/2);for(const f of L.fords)g=Math.min(g,hyp(f.x-p[0],f.y-p[1])*.5);for(const z of L.rock)g=Math.min(g,(oval(z,p[0],p[1])-1.2)*Math.min(z.rx,z.ry));if(g>m){m=g;F=p}}if(F)L.fords.push({x:F[0],y:F[1],r:25,a:F[2]})}}
  if(t==='mount'){L.snow=36;/* every cliff becomes a crag */for(const q of L.rock){q.p=1;q.h*=1.3}
    const n=L.rock.length>4?1:ty==='conv'?2:3,far=(x,y)=>!L.rock.some(q=>hyp(q.x-x,q.y-y)<Math.max(q.rx,q.ry)*.9);
    for(const s of[0,1])for(let i=0;i<n;i++){const B=best(36,()=>{const x=r.r(-34,62);return[s?W-x:x,r.r(10,800)]},0,far);if(B&&B[2]>28){const R=Math.min(B[2],100)*.94;L.rock.push({x:B[0],y:B[1],rx:R,ry:R*r.r(1.02,1.2),h:R*r.r(.82,1)+(B[1]<430?10:0),a:r.r(-.4,.4),p:1})}}
    for(let i=0;i<2;i++){const B=best(24,()=>[r.r(110,410),i?r.r(450,690):r.r(90,330)],1);if(B&&B[2]>20){const R=Math.min(B[2],42)*.9;L.rock.push({x:B[0],y:B[1],rx:R,ry:R*r.r(.9,1.1),h:R*r.r(.72,.9),a:r.r(-.6,.6),p:1})}}}
  if(t==='hills'||t==='mount')for(let i=0;i<(t==='hills'?6:2);i++)L.hills.push({x:r.r(30,490),y:r.r(110,710),rx:r.r(66,112),ry:r.r(46,76),h:r.r(12,17),a:r.r(-.7,.7)});
  if(L.k==='downtown'){for(const p of L.pads)if(p.k==='lawn'&&r.chance(.75))L.water.push({x:p.x,y:p.y,rx:Math.min(26,p.w*.3),ry:Math.min(26,p.h*.27),a:0,pond:1});return}
  /* one lake where the map shows one, and ponds */
  const lake=c.lake??r.chance({desert:0,marsh:.1}[t]??.25),pool=(R0,R1)=>{const B=best(R1>50?60:22,()=>[r.r(4,516),r.r(70,700)],1);if(!B||B[2]<R0)return 0;const R=Math.min(B[2],R1);L.water.push({x:B[0],y:B[1],rx:R*r.r(1,1.22),ry:R*r.r(.84,1),a:r.r(-.5,.5),pond:1});return R};
  if(lake&&!L.sea)L.lake=pool(26,84)>40;for(let i=0,n=Math.floor(pn)+(r.chance(pn%1)?1:0);i<n;i++)pool(15,r.r(22,38))}
/* which layouts suit which terrain */
const FITS={plains:{crossroads:3,river:2,ridge:2,bocage:1,country:1},farm:{bocage:4,crossroads:3,river:2,ridge:1,country:1},forest:{timber:5,river:2,ridge:1.5,crossroads:1,pass:.8},hills:{ridge:4,pass:2,river:2,crossroads:1.4,timber:1},mount:{pass:5,ridge:2,river:1.4,crossroads:.7},desert:{canyon:4.5,crossroads:1.6,ridge:1.2},tundra:{pass:2,ridge:2,timber:2,river:1.6,crossroads:1},marsh:{delta:5,river:2,timber:1.2,coast:1}};
D.groundFor=function(c,ty){if(c.drill)return'country';if(c.ground&&LAY[c.ground])return c.ground;const r=new D.Rng('ground:'+c.seed+ty),t=c.terr||'plains',w={...(FITS[t]||FITS.plains)};
  if(c.coast)w.coast=(w.coast||0)+3;else if(ty&&c.coast===undefined&&t!=='mount'&&t!=='tundra')w.coast=(w.coast||0)+.9;if(c.city)w.crossroads=(w.crossroads||0)+9;if(c.year>=1914)w.ridge=(w.ridge||0)+3;else if(w.ridge)w.ridge*=.4;
  if(c.river===true)for(const k in w)w[k]*=LAY[k].river?9:.35;if(c.river===true&&!w.river)w.river=6;if(c.river===false)for(const k in w)if(LAY[k].river)w[k]=0;
  return r.weighted(Object.keys(w),k=>w[k])};
D.groundName=function(c,ty){const k=D.groundFor(c,ty),r=new D.Rng('name:'+c.seed);return{k,n:r.pick(LAY[k].n),s:LAY[k].s}};
/* ---------- from shapes to the grid the engine walks on ---------- */
M.map=function(){
  const c=this.c,r=this.r,k=this.ground=D.groundFor(c,this.ty),o=new Box(this,r),g=this.g=new Uint8Array(GX*GY),L=this.terra,tr=o.tr,N=D.noise('bm'+c.seed);
  L.k=k;L.n=new D.Rng('name:'+c.seed).pick(LAY[k].n);L.where=c.place||'';L.s=LAY[k].s;L.tr=tr;L.flip=o.flip;this.town=()=>{};
  LAY[k].build(o);relief(o);const at=(x,y)=>{const a=Math.floor(x/G),b=Math.floor(y/G);return a<0||b<0||a>=GX||b>=GY?-1:b*GX+a};
  for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const X=x*G+10,Y=y*G+10,i=y*GX+x;let v=0;
    if(L.hills.some(q=>oval(q,X,Y)<.74))v=2;
    if(L.woods.some(q=>oval(q,X,Y)<1&&N.n2(X*.055+3,Y*.055)*.5+.5<q.d)&&!(L.clear||[]).some(q=>hyp(q[0]-X,q[1]-Y)<q[2]))v=1;
    if(tr==='marsh'&&!v&&N.n2(x*.22+70,y*.22)>.05)v=6;
    if(L.rock.some(q=>oval(q,X,Y)<1+N.n2(X*.03,Y*.03)*.2))v=7;
    const w=o.wet(X,Y);if(w>-3)v=L.fords.some(f=>hyp(f.x-X,f.y-Y)<f.r)?6:3;else if(w>-14&&v===7&&!L.rock.length)v=0;g[i]=v}
  for(let i=0;i<(L.stones||0);i++){const j=at(r.r(20,W-20),r.r(40,H-40));if(j>=0&&g[j]===0)g[j]=7}
  for(const q of L.hedges){const n=Math.ceil(hyp(q[2]-q[0],q[3]-q[1])/8);for(let i=0;i<=n;i++){const j=at(D.lerp(q[0],q[2],i/n),D.lerp(q[1],q[3],i/n));if(j>=0&&g[j]!==3)g[j]=1}}
  /* roads run over everything. Where a proper road meets water there is a bridge */
  this.river=null;this.bridges=[];const rv=L.water.find(q=>q.pts);if(rv){const R=[];const S=D.spline(rv.pts);for(let s=0;s<=S.L;s+=20){const p=D.along(S,s);R.push([p[0],p[1]])}this.river=R;L.river={pts:S.pts,w:rv.w};rv.pts=S.pts}
  for(const q of L.roads){if(q.k==='rail')continue;let on=null;q.pts.forEach(([x,y],i)=>{const e=Math.max(6,q.w/2-3);for(const d of e>14?[0,-9,9,-e,e]:[0,-e,e]){const a=q.pts[Math.max(0,i-1)],b=q.pts[Math.min(q.pts.length-1,i+1)],h=Math.atan2(b[1]-a[1],b[0]-a[0])+1.571,j=at(x+Math.cos(h)*d,y+Math.sin(h)*d);if(j>=0)g[j]=5}
      if(rv&&y>0&&y<H){const wet=rv.w-near(rv.pts,x,y)>-2;if(wet){on=on||[[x,y],[x,y]];on[1]=[x,y]}else if(on){this.span(on);on=null}}});if(on)this.span(on)}
  this.bridges=this.bridges.filter((p,i,a)=>!a.some((q,j)=>j<i&&hyp(p[0]-q[0],p[1]-q[1])<20));
  for(const q of L.blocks){const c=Math.cos(q.a),s=Math.sin(q.a);for(let a=-q.w/2+3;a<=q.w/2-3;a+=6)for(let b=-q.h/2+3;b<=q.h/2-3;b+=6){const j=at(q.x+a*c-b*s,q.y+a*s+b*c);if(j>=0&&g[j]!==5&&g[j]!==3)g[j]=7}}
  this.houses=this.houses.filter(h=>{const j=at(h[0],h[1]);if(j<0||g[j]===3||g[j]===5||g[j]===7)return false;g[j]=4;return true});
  L.wet=(x,y,j)=>o.wet(x,y,j);this.pathways=o;
};
M.span=function([a,b]){const dx=b[0]-a[0],dy=b[1]-a[1],len=C(hyp(dx,dy)+16,40,110);this.bridges.push([(a[0]+b[0])/2,(a[1]+b[1])/2-len/2+8,len,Math.atan2(dx,Math.max(8,Math.abs(dy)))*(dy<0?-1:1)]);(this.terra.bridges=this.terra.bridges||[]).push({x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,l:hyp(dx,dy)+20,a:Math.atan2(dy,dx)})};
/* ---------- nobody may be walled in ---------- */
function open(b,pts){
  const g=b.g,seen=new Uint8Array(g.length),q=[],id=(x,y)=>C(Math.floor(y/G),0,GY-1)*GX+C(Math.floor(x/G),0,GX-1),pass=i=>g[i]!==3&&g[i]!==7;
  const flood=i=>{if(seen[i])return;seen[i]=1;q.push(i);while(q.length){const j=q.pop(),x=j%GX,y=(j-x)/GX;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+c;if(u<0||v<0||u>=GX||v>=GY)continue;const k=v*GX+u;if(!seen[k]&&pass(k)){seen[k]=1;q.push(k)}}}};
  const[sx,sy]=pts[0];flood(id(sx,sy));
  for(const[x,y]of pts.slice(1)){if(seen[id(x,y)])continue;/* clear a track straight to the nearest reachable cell */let m=1e9,t=-1;for(let i=0;i<g.length;i++)if(seen[i]){const d=hyp((i%GX)*G+10-x,Math.floor(i/GX)*G+10-y);if(d<m){m=d;t=i}}
    const X=(t%GX)*G+10,Y=Math.floor(t/GX)*G+10,n=Math.ceil(m/7);for(let i=0;i<=n;i++){const j=id(D.lerp(x,X,i/n),D.lerp(y,Y,i/n));if(g[j]===3)g[j]=5;else if(g[j]===7)g[j]=0}b.terra.blocks=b.terra.blocks.filter(q=>g[id(q.x,q.y)]===7);flood(id(x,y))}
}

function clearing(b,x,y,R){for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)if(hyp(i*G+10-x,j*G+10-y)<R&&[1,3,4,6,7].includes(b.g[j*GX+i]))b.g[j*GX+i]=0;b.houses=b.houses.filter(h=>hyp(h[0]-x,h[1]-y)>R);b.terra.blocks=b.terra.blocks.filter(h=>hyp(h.x-x,h.y-y)>R+14)}
/* a hamlet by the roadside where the layout left the middle bare, the place both sides want, and loose growth */
M.scenery=function(){
  const r=new D.Rng('site:'+this.c.seed),T=this.terra,near2=(x,y)=>T.roads.some(q=>near(q.pts,x,y)<q.w/2+3);
  let best=null,m=1e9;for(let q=0;q<60;q++){const x=r.r(150,370),y=r.r(350,470);let s=hyp(x-260,y-410)*.02;for(let a=-24;a<=24;a+=24)for(let c=-24;c<=24;c+=24){const v=this.cell(x+a,y+c);s+=v===3?4:v===7?3:v===4?1:0}if(near2(x,y))s+=2;if(s<m){m=s;best=[x,y]}}
  this.key={x:best[0],y:best[1],o:-1,v:0};
  if(this.houses.filter(h=>Math.abs(h[1]-410)<150).length<5&&!['pass','coast'].includes(T.k))for(let i=0;i<8;i++){const a=r.r(0,TAU),d=r.r(44,92);this.pathways.house(best[0]+Math.cos(a)*d,best[1]+Math.sin(a)*d*.8,r.i(15,20),r.i(13,17),r.r(-.3,.3),homes(T.tr),{raw:1})}
  clearing(this,best[0],best[1],30);for(const h of this.hq)clearing(this,h.x,h.y,50);
  open(this,[[260,760],...this.lanes.map(l=>l.pts.find(q=>q[1]>12&&q[0]>12&&q[0]<W-12&&q[1]<H-12)||[260,30]),[260,38],best,[100,700],[420,700],[100,120],[420,120]]);
  for(const h of this.houses){h[6]=h[7]=Math.round(60+h[2]*h[3]*.32);this.set(h[0],h[1],4)}
  this.deco=[];const q=new D.Rng('dec'+this.c.seed),g=this.g;for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const v=g[y*GX+x],cx=x*G+10,cy=y*G+10;if(v===1)for(let k=0;k<2;k++)this.deco.push(['t',cx+q.r(-9,9),cy+q.r(-9,9),q.r(8,13),q.i(0,2)]);else if(v===7)this.deco.push(['r',cx,cy,q.r(8,11),q.i(0,2)]);else if(v===6&&q.chance(.5))this.deco.push(['m',cx,cy,q.r(6,10),0]);else if(v===0&&q.chance(.035))this.deco.push(['b',cx,cy,q.r(4,7),q.i(0,2)])}
};
})(globalThis.D=globalThis.D||{});
