// Adapted from Modern's public battle spline, ground.crossroads, kit3 and squad routines.
const hyp=Math.hypot;
function spline(P){const pts=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<10;k++){const t=k/10,t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3);pts.push([f(0),f(1)])}}pts.push(P[P.length-1].slice());let L=0;const len=[0];for(let i=1;i<pts.length;i++){L+=hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);len.push(L)}return{pts,len,L}}
const slots=[[5,-3],[1,7],[-3,-10],[-7,3],[-11,-5],[-10,10]];
function crossroads(f){
 const rnd=new D.Rng(f.place),cx=260+rnd.i(-20,20),cy=410;
 f.roads=[[[cx-30,-30],[cx+30,170],[cx,cy-70],[cx,cy+70],[cx-30,650],[cx+26,850]],[[60,-30],[88,200],[70,cy],[96,640],[60,850]],[[470,-30],[430,210],[452,cy],[420,620],[466,850]],[[-30,cy+14],[120,cy-6],[cx,cy],[400,cy+10],[550,cy-12]]].map(p=>spline(p).pts.map(([x,y])=>[(x-260)/5.6,y/8.2]));
 f.sites=[];
 for(let x of [-43,-15,15,43])for(let y of [33,67])f.sites.push({x:x+rnd.i(-2,2),y:y+rnd.i(-2,2),wood:Math.abs(x)>30,hp:100});
 for(let x of [-23,-9,10,24])f.sites.push({x,y:x<0?44:56,wood:false,hp:100})
}
function setupTeams(f,a,b){
 f.kit=[a,b].map(n=>({guns:n.gun,motor:n.lab.armor>0,tank:n.tank,carrier:n.carrier,air:n.airforce&&n.lab.planes>0,jet:n.jets,radio:n.radio,minie:n.minie,bolt:n.bolt,repeat:n.repeat,breech:n.breech,rifle:!!n.rifles,shell:!!n.shell,mg:!!n.mg,rapid:!!n.rapid,aid:!!n.aid,phone:!!n.phone,wire:!!n.wire,iron:!!n.armor,boat:!!n.paddle,horse:n.horse}));
 if(f.sea)return;
 crossroads(f);
 for(let u of f.units){u.x=(u.lane-1)*28;u.size=12;u.sup=0;u.base=u.max;u.launch=2+u.lane*.8+u.side*.4}
}
function detach(f,u){
 let size=4+(u.lane+u.side)%3;
 if(Math.ceil(u.size*u.hp/u.max)<size+2)return;
 let ratio=size/u.size;
 f.units.push({...u,team:true,size,x:u.x,y:u.y,hp:u.hp*ratio,max:u.max*ratio,fire:.6,wing:u.lane===0?-1:u.lane===2?1:u.side?1:-1});
 u.size-=size;u.hp*=1-ratio;u.max*=1-ratio;u.split=true
}
const distance=(a,b)=>hyp(a.x-b.x,a.y-b.y);
function coverAt(u){return field.sites.find(t=>t.hp>0&&distance(t,u)<8)}
function enemy(u){
 let best,score=Infinity;
 for(let v of field.units)if(v.side!==u.side&&v.hp>0){
 let d=distance(u,v)+v.hp/v.max*4+(v.team?0:1);
 if(d<score){score=d;best=v}
 }return best
}
function march(u,x,y,dt){
 let d=hyp(x-u.x,y-u.y);if(d<.35)return;
 let road=field.roads.some(p=>p.some(([a,b])=>hyp(a-u.x,b-u.y)<2.6));
 let k=Math.min(1,dt*(u.team?5:2.8)*(road?1.32:1)*(u.sup>25?.55:1)/d);
 u.x=C(u.x+(x-u.x)*k,-44,44);u.y=C(u.y+(y-u.y)*k,9,91)
}
function squadStep(f,dt){
 for(let u of f.units.slice()){
 if(u.hp<=0)continue;
 const kit=f.kit[u.side],dir=u.side?1:-1,focus=!u.side&&u.lane===f.lane,hold=!u.side&&f.stance==='Hold';
 if(!u.team&&!u.split&&!hold&&f.t>=u.launch)detach(f,u);
 let v=enemy(u);if(!v)continue;
 u.flash=Math.max(0,u.flash-dt);u.fire-=dt;
 let cover=coverAt(u);u.sup=Math.max(0,u.sup-dt*(cover?15:9.5));
 if(u.hp<u.max*.34&&!u.retired&&kit.aid){u.retired=true;u.retreat=f.t+4}
 if(u.retreat>f.t){march(u,u.x,u.y-dir*12,dt);u.hp=Math.min(u.max,u.hp+dt*u.max*.035);continue}
 if(u.team&&u.hp<u.max*.34&&!u.retreat&&!u.regrouped){u.regrouped=true;u.rally=f.t+5}
 if(u.rally>f.t){
 let leader=f.units.find(q=>!q.team&&q.hp&&q.side===u.side&&q.lane===u.lane);
 if(leader){march(u,leader.x,leader.y-dir*5,dt);continue}
 }
 if(!hold){
 if(u.team&&(!u.goal||u.until<f.t||!f.sites[u.goal-1]?.hp)){
 let options=f.sites.map((p,i)=>({p,i})).filter(({p})=>p.hp&&Math.abs(p.x-u.x)<24&&dir*(p.y-u.y)>1);
 options.sort((a,b)=>distance(a.p,u)-distance(b.p,u)-u.wing*(a.p.x-b.p.x)*.6);
 u.goal=(options[0]?.i??-1)+1;u.until=f.t+7
 }
 let p=u.team&&f.sites[u.goal-1];
 if(p&&p.hp&&distance(u,p)>5)march(u,p.x,p.y,dt);
 else if((!p||!p.hp||distance(u,v)>32)&&distance(u,v)>16)march(u,v.x+(u.team?u.wing*10:0),v.y-dir*9,dt);
 }
 let dist=distance(u,v);
 if(dist<(kit.bolt?50:kit.minie?46:kit.rifle?40:31)&&u.fire<=0){
 u.fire=(kit.mg&&!u.team?.72:kit.bolt?.9:kit.repeat?1.15:kit.breech?1.4:kit.rapid?1.5:kit.rifle?2:2.5)+u.lane*.14;
 strike(u,v,(3.8+u.hp/u.max*3)*u.power*u.size/12*(focus?1.22:1)*(u.sup>20?.65:1)*(coverAt(v)?.7:1)*(u.side&&f.stance==='Hold'?.82:1))
 }
 }
 if(f.t>=(f.enemyGun??9)&&f.kit[1].guns){
 let gun=f.units.find(u=>u.side&&u.hp&&!u.team),v=f.units.filter(u=>!u.side&&u.hp).sort((a,b)=>b.hp-a.hp)[0];
 if(gun&&v)strike(gun,v,10+Math.min(9,f.kit[1].guns*2)+(f.kit[1].shell?7:0),true);
 f.enemyGun=f.t+(f.kit[1].rapid?12:17)-(f.kit[1].radio?4:f.kit[1].phone?3:f.kit[1].wire?2:0)
 }
}
function countryScene(m,f){
 for(let road of f.roads){
 let pts=road.map(([x,y])=>[x,y,0]);m.line('#796340',8,...pts);m.line('#c5aa78',6,...pts);m.line('#dfc79c',1,...pts)
 }
 for(let p of f.sites){
 let {x,y}=p;
 if(!p.hp){for(let j=-3;j<=3;j++)m.box(x+j,y+j%2,0,1.6,2,1+Math.abs(j%3),'#81796b','#5f5544');continue}
 if(p.wood){
 for(let j=-1;j<=1;j++){let a=x+j*4,b=y+j*2;m.box(a,b,0,1.3,1.3,7,'#4c3d2e');for(let [dx,h,dy,r] of [[0,18.6,0,8.6],[5,15.8,2.4,6],[-4.8,16.2,-2.8,6.2]])m.peak(a+dx*.46,b+dy*.46,h*.28,r*.5,r*.7,'#728644','#344c32','#526834')}
 }else{
 let roof=x<0?'#9a4a30':'#55606a';
 m.box(x,y,0,9,7.5,5,'#d9c49a','#e9dfc6','#947658');
 for(let sign of [-1,1])m.poly(sign<0?'#563d33':roof,[x-5,y+sign*4.2,4.8],[x+5,y+sign*4.2,4.8],[x+5,y,8.4],[x-5,y,8.4]);
 m.box(x+2.5,y-1,6,1.3,1.3,4,'#44382b','#975c42');
 for(let k of [-3.3,2.3])m.box(x+k,y+3.8,1.8,1.4,.15,1.7,'#4e493f','#35434a');
 m.box(x-1.2,y+3.8,0,1.6,.2,3,'#513e2e','#653c25')
 }
 }
}
