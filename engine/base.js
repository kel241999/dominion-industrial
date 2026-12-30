/* ==== engine/base.js ==== The few shared helpers and settings the DOMINION engine expects around it. */
(function(D){'use strict';
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hyp=Math.hypot;
D.mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
D.rgba=(c,a)=>{const v=hx(c);return`rgba(${v[0]},${v[1]},${v[2]},${a})`};
D.spline=function(P){const pts=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<10;k++){const t=k/10,t2=t*t,t3=t2*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3);pts.push([f(0),f(1)])}}pts.push(P[P.length-1].slice());let L=0;const len=[0];for(let i=1;i<pts.length;i++){L+=hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);len.push(L)}return{pts,len,L}};
D.along=(P,s)=>{if(s<=0)return[P.pts[0][0],P.pts[0][1],Math.PI/2];let i=1;while(i<P.len.length-1&&P.len[i]<s)i++;const a=P.pts[i-1],b=P.pts[i],t=(s-P.len[i-1])/Math.max(.01,P.len[i]-P.len[i-1]);return[a[0]+(b[0]-a[0])*Math.min(1,t),a[1]+(b[1]-a[1])*Math.min(1,t),Math.atan2(b[1]-a[1],b[0]-a[0])]};
D.fieldScale=1;
/* what the player chose, kept on this device. grade: 'era' follows the date, the others stay put */
const KEY='dominion.industrial.settings',d={quality:'Auto',grade:'era',sound:true,music:true,volume:70,cinema:true,letters:'wait',combat3d:true,reduced:false,speed:1};
try{Object.assign(d,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
try{if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)d.reduced=true}catch(e){}
D.display=d;D.keepDisplay=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
})(globalThis.D=globalThis.D||{});
