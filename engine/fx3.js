/* ==== engine/fx3.js ==== Smoke, fire, sparks, dirt and light from the DOMINION engine. */
(function(D){'use strict';
const G3=D.G3,C=D.clamp,TAU=Math.PI*2,hyp=Math.hypot,R=Math.random,rr=(a,b)=>a+(b-a)*R();
/* ================= smoke, fire and light ================= */
class Fx{
  constructor(s){this.s=s;this.L=[];this.pool=[];this.lights=[];this.chunks=[];this.max=s.low?420:1300;this.flock=new G3.Flock(10,['f','f','b','b']);this.pools=new G3.Flock(8,['f','f']);this.marks=new G3.Flock(8,['f','f']);this.discs=new G3.Flock(8,['f','f']);this.marked=0}
  /* o: x y z, v[3], s0 s1 size, T life, c0 c1 [r,g,b,a], tex, glow, soft, lit, drag, g gravity, vr spin, len stretch, wait */
  put(x,y,z,vx,vy,vz,s0,s1,Tm,c0,c1,tex,glow,o){if(this.L.length>=this.max){if(R()<.6)return;const p=this.L.shift();this.pool.push(p)}const p=this.pool.pop()||{};p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.s0=s0;p.s1=s1;p.T=Tm;p.t=-(o?.wait||0);p.c0=c0;p.c1=c1;p.tex=tex;p.glow=glow;p.soft=o?.soft??(glow>.5?0:.5);p.lit=o?.lit??(glow>.5?0:1);p.drag=o?.drag||0;p.g=o?.g||0;p.ro=o?.len?0:R()*TAU;p.vr=o?.vr||0;p.len=o?.len||0;p.up=o?.up||0;p.in=o?.in||0;this.L.push(p);return p}
  light(x,z,r,c,i,Tm=0,wait=0){this.lights.push({x,z,r,c,i,t:-wait,T:Tm})}
  mark(k,x,z,r,a,o=1,len=0){this.marks.put(x,z,r,a,k,len,R(),o);this.marked=1}
  chunk(x,y,z,n,sp,c,s=1){if(this.s.low)n=Math.ceil(n/2);for(let i=0;i<n&&this.chunks.length<90;i++){const a=R()*TAU,v=sp*rr(.4,1);this.chunks.push({x,y:y+1,z,vx:Math.cos(a)*v*.6,vy:v*rr(.7,1.3),vz:Math.sin(a)*v*.6,a:R()*6,b:R()*6,w:rr(-9,9),s:s*rr(.35,1.1),t:0,c,k:i%3})}}
  soil(){return this.s.soil}
  boom(x,z,r,kind='shell',up){/* up: it went off this high, on a deck or in the air */const s=this.s,wt=up===undefined&&s.b.terra.wet(x,z)>-1,y=up??Math.max(s.at(x,z),wt?-2.4:-9),low=s.low?.5:1,d=this.soil(),big=C(r/40,.35,2);
    /* a stick of bombs must not white out the screen: every flash that follows another closely is dimmer */
    const now=s.time,hot=this.hot=Math.max(0,(this.hot||0)-(now-(this.hotT||0))*4.5);this.hotT=now;const dim=(s.v.still?.45:1)/(1+hot*.85);this.hot=Math.min(5,hot+big);
    this.light(x,z,r*3.7,[1,.62,.28],(kind==='grenade'?1.1:2.3)*dim,.40);this.put(x,y+r*.28,z,0,0,0,r*.85,r*.4,.08,[255,236,190,dim],[255,190,110,0],12,1);this.put(x,y+r*.2,z,0,0,0,r*1.25,r*1.6,.14,[255,186,104,.42*dim],[255,120,50,0],8,1);
    if(wt){for(let i=0;i<16*low;i++){const a=R()*TAU,v=rr(4,20)*Math.sqrt(big);this.put(x+Math.cos(a)*r*.2,y,z+Math.sin(a)*r*.2,Math.cos(a)*v,rr(46,96)*Math.sqrt(big),Math.sin(a)*v,2,r*rr(.2,.4),rr(.8,1.3),[226,236,240,.85],[214,226,232,0],13,.05,{g:90,len:r*.55,lit:1})}for(let i=0;i<9;i++){const a=i/9*TAU;this.put(x,y+1,z,Math.cos(a)*r,3,Math.sin(a)*r,r*.3,r*.8,1.4,[220,232,236,.5],[220,232,236,0],10,0,{drag:1.6})}return}
    const nf=Math.round((kind==='grenade'?5:kind==='bomb'?14:10)*low);for(let i=0;i<nf;i++){const a=R()*TAU,v=r*rr(.3,1.5);this.put(x+Math.cos(a)*r*.12,y+r*rr(.1,.3),z+Math.sin(a)*r*.12,Math.cos(a)*v,r*rr(.4,1.9),Math.sin(a)*v,r*.22,r*rr(.42,.72),rr(.28,.62),[255,206,120,.95],[196,62,20,0],4+(i&3),.86,{drag:2.6,vr:rr(-2,2)})}
    const ns=Math.round((kind==='grenade'?4:kind==='bomb'?12:8)*low);for(let i=0;i<ns;i++){const a=R()*TAU,v=r*rr(.1,.6),g=rr(52,96)|0;this.put(x+Math.cos(a)*r*.2,y+r*.2,z+Math.sin(a)*r*.2,Math.cos(a)*v,r*rr(.35,1.0),Math.sin(a)*v,r*.3,r*rr(.8,1.35),rr(1.5,3.3),[g,g-4,g-9,.78],[g+44,g+40,g+36,0],i&3,0,{drag:1.1,wait:rr(.03,.16),vr:rr(-.6,.6),soft:r*.25,in:.12})}
    if(kind!=='air'){for(let i=0;i<(kind==='grenade'?5:13)*low;i++){const a=R()*TAU,v=rr(3,26)*Math.sqrt(big);this.put(x+Math.cos(a)*r*.15,y,z+Math.sin(a)*r*.15,Math.cos(a)*v,rr(34,104)*Math.sqrt(big),Math.sin(a)*v,r*.07,r*rr(.14,.30),rr(.6,1.15),[d[0]*.55,d[1]*.55,d[2]*.55,1],[d[0]*.8,d[1]*.8,d[2]*.8,0],13,0,{g:120,len:r*.42})}
      for(let i=0;i<(kind==='grenade'?5:11)*low;i++){const a=i/11*TAU+R();this.put(x+Math.cos(a)*r*.4,y+1.5,z+Math.sin(a)*r*.4,Math.cos(a)*r*1.9,rr(1,5),Math.sin(a)*r*1.9,r*.22,r*rr(.55,.85),rr(.9,1.7),[...d,.55],[d[0]+14,d[1]+14,d[2]+14,0],10,0,{drag:2.7,soft:r*.12})}
      this.mark(r>15?0:1,x,z,r*(kind==='bomb'?1.15:1.05),R()*6,C(.55+r/90,.5,1));this.chunk(x,y,z,kind==='grenade'?2:7,52*Math.sqrt(big),0,C(r/30,.5,1.5))}
    for(let i=0;i<(kind==='grenade'?6:15)*low;i++){const a=R()*TAU,v=r*rr(1.6,4.6);this.put(x,y+r*.15,z,Math.cos(a)*v,r*rr(1,3.6),Math.sin(a)*v,.55,.2,rr(.25,.75),[255,224,150,1],[255,110,40,0],15,1,{g:110,len:rr(3,6),drag:.8})}
    s.shake(x,z,kind==='grenade'?1.2:big*(kind==='bomb'?6:3.4))}
  /* a gun going off */
  flash(x,y,z,a,k){const c=Math.cos(a),q=Math.sin(a);if(k===0){this.put(x+c*1.2,y,z+q*1.2,c,0,q,1.1,.6,.055,[255,226,150,1],[255,160,70,0],15,1,{len:rr(1.7,2.9)});this.put(x+c*.5,y,z+q*.5,0,0,0,rr(1.5,2.3),1,.045,[255,214,130,.9],[255,140,60,0],12,1);if(R()<.4)this.light(x+c*3,z+q*3,30,[1,.72,.38],.55,.06);if(R()<.2)this.put(x+c*2,y,z+q*2,c*9,4,q*9,.8,2.6,.6,[190,186,178,.28],[190,186,178,0],R()*4|0,0,{drag:2})}
    else{const s=k===2?1.5:1;this.put(x+c*4*s,y,z+q*4*s,c,0,q,3.4*s,1.6,.10,[255,236,180,1],[255,150,60,0],15,1,{len:9*s});this.put(x+c*2*s,y,z+q*2*s,0,0,0,6.5*s,4*s,.09,[255,226,160,1],[255,140,60,0],12,1);this.light(x+c*8,z+q*8,95*s,[1,.70,.36],1.9,.14);
      for(let i=0;i<(this.s.low?3:7)*s;i++)this.put(x+c*rr(1,8),y,z+q*rr(1,8),c*rr(8,46)*s,rr(2,12),q*rr(8,46)*s,1.8*s,rr(6,10)*s,rr(.7,1.6),[176,170,160,.52],[150,146,140,0],i&3,0,{drag:2.4,vr:rr(-1,1)});
      const d=this.soil(),gy=this.s.at(x,z);if(y-gy<20)for(let i=0;i<(this.s.low?3:8);i++){const b=a+rr(-1.9,1.9);this.put(x+Math.cos(b)*4,gy+1,z+Math.sin(b)*4,Math.cos(b)*rr(10,30),rr(1,4),Math.sin(b)*rr(10,30),2,rr(6,11),rr(.7,1.3),[...d,.34],[...d,0],10,0,{drag:2.4})}}}
  /* a round in the air: a bright streak that leaves a puff where it lands */
  tracer(x,y,z,X,Y,Z,side,hit,soft,w=.34,sp=640){const d=Math.max(4,hyp(X-x,Y-y,Z-z)),t=d/sp,ux=(X-x)/d,uy=(Y-y)/d,uz=(Z-z)/d,c=side?[255,142,96,1]:[255,226,150,1];this.put(x+ux*4,y+uy*4,z+uz*4,ux*sp,uy*sp,uz*sp,w,w*.8,t,c,[c[0],c[1],c[2],.6],15,1,{len:Math.min(d*.3,9)});
    if(soft===2){for(let i=0;i<2;i++)this.put(X,Y,Z,rr(-22,22),rr(12,40),rr(-22,22),.32,.1,rr(.12,.3),[255,214,140,1],[255,120,50,0],15,1,{len:2.2,g:80,wait:t})}
    else if(soft!==3){const q=this.soil();this.put(X,Y-2.5,Z,rr(-3,3),rr(9,18),rr(-3,3),.7,rr(1.8,3),rr(.3,.55),[q[0],q[1],q[2],.62],[q[0],q[1],q[2],0],10,0,{wait:t,drag:1.5,g:18})}}
  /* burning things keep burning */
  burn(x,y,z,r,k,dt){let n=dt*(this.s.low?9:19)*k;while(n>0){if(R()<n){const a=R()*TAU,d=Math.sqrt(R())*r*.5;this.put(x+Math.cos(a)*d,y+rr(0,1.5),z+Math.sin(a)*d,this.s.wx*4,rr(10,20),this.s.wz*4,r*rr(.24,.40),r*.07,rr(.35,.75),[255,184,84,.95],[214,56,14,0],4+(R()*4|0),.88,{vr:rr(-3,3),drag:.4})}n-=1}
    if(R()<dt*(this.s.low?2:4.2)*k){const g=rr(22,46)|0;this.put(x+rr(-1,1)*r*.2,y+r*.4,z+rr(-1,1)*r*.2,this.s.wx*9+rr(-2,2),rr(10,18),this.s.wz*9+rr(-2,2),r*.24,r*rr(.85,1.3),rr(2.4,4.2),[g,g,g-2,.68],[g+36,g+36,g+36,0],R()*4|0,0,{drag:.25,vr:rr(-.4,.4),in:.2,soft:3})}}
  smoke(x,y,z,r,c,al,up=8,Tm=2){this.put(x,y,z,this.s.wx*7+rr(-1,1),up,this.s.wz*7+rr(-1,1),r*.4,r,Tm*rr(.8,1.2),[...c,al],[c[0]+20,c[1]+20,c[2]+20,0],R()*4|0,0,{drag:.3,vr:rr(-.4,.4),in:.15})}
  tick(dt){const L=this.L;let k=0;for(let i=0;i<L.length;i++){const p=L[i];p.t+=dt;if(p.t>=p.T){this.pool.push(p);continue}if(p.t>0){const d=p.drag?Math.exp(-p.drag*dt):1;p.vx*=d;p.vy=p.vy*d-p.g*dt;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.ro+=p.vr*dt}L[k++]=p}L.length=k;
    k=0;for(const l of this.lights){l.t+=dt;if(l.t<l.T)this.lights[k++]=l}this.lights.length=k;
    k=0;for(const c of this.chunks){c.t+=dt;c.vy-=150*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.a+=c.w*dt;c.b+=c.w*.7*dt;const g=this.s.at(c.x,c.z);if(c.y<g+.3){c.y=g+.3;c.vy=-c.vy*.28;c.vx*=.5;c.vz*=.5;c.w*=.4;if(Math.abs(c.vy)<6)c.vy=0}if(c.t<3.4)this.chunks[k++]=c}this.chunks.length=k}
  /* far ones first */
  pack(f,e){const L=this.L,o=this.ord||(this.ord=[]);o.length=0;for(const p of L)if(p.t>=0){p.dd=(p.x-e[0])*f[0]+(p.y-e[1])*f[1]+(p.z-e[2])*f[2];o.push(p)}o.sort((a,b)=>b.dd-a.dd);const F=this.flock;for(const p of o){const q=p.t/p.T,e2=1-(1-q)*(1-q),s=p.s0+(p.s1-p.s0)*(p.glow>.5?q:e2),a0=p.c0,a1=p.c1;let al=(a0[3]+(a1[3]-a0[3])*q*q);if(p.in&&q<p.in)al*=q/p.in;const i=F.grow(),v=F.f,u=F.u,j=i*4+32;v[i]=p.x;v[i+1]=p.y;v[i+2]=p.z;v[i+3]=s;v[i+4]=p.len?p.vx:p.ro;v[i+5]=p.vy;v[i+6]=p.vz;v[i+7]=p.len;for(let h=0;h<3;h++)u[j+h]=C(a0[h]+(a1[h]-a0[h])*q,0,255);u[j+3]=C(al*255,0,255);u[j+4]=p.tex;u[j+5]=p.glow*255;u[j+6]=C(p.soft*16,0,255);u[j+7]=p.lit*255}}
  free(){for(const k of['flock','pools','marks','discs'])this[k].free()}
}
D.Fx3=Fx;
})(globalThis.D);
