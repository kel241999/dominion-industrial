/* ==== sound.js ==== Period noises for the DOMINION engine's battlefield: volleys, hand-cranked and water-cooled guns, bugles, hooves, propellers. */
(function(D){'use strict';
const N=D.din;if(!N)return;const R=N.RECIPE,TAU=Math.PI*2,E=(t,k)=>t<0?0:Math.exp(-t*k);
/* a company fires together, never quite at once */
R.volley=[1.5,H=>{const L=[...Array(13)].map((_,i)=>({t:Math.abs(H.rnd())*.17+i*.004,a:H.hp(),b:H.lp(),f:70+H.rnd()*14,g:.6+.4*Math.abs(H.rnd())})),c=H.lp();return t=>{let s=0;for(const q of L){const u=t-q.t;if(u<0||u>.5)continue;const n=H.rnd();s+=q.g*(q.a(n,1300)*E(u,95)*.8+q.b(n,760)*E(u,22)*1.6+Math.sin(TAU*q.f*u)*E(u,24)*.6)}return s*.5+c(H.rnd(),360)*E(t-.05,3.4)*.7}}];
R.mgun=[.72,H=>{const L=[0,1,2,3,4].map(i=>({t:i*.112+H.rnd()*.004,a:H.hp(),b:H.lp()}));return t=>L.reduce((s,q)=>{const u=t-q.t;if(u<0)return s;const n=H.rnd();return s+q.a(n,1500)*E(u,110)+q.b(n,900)*E(u,34)*1.4+Math.sin(TAU*88*u)*E(u,36)*.6},0)}];
R.bugle=[1.7,H=>{const P=[[0,.14,392],[.16,.14,523],[.32,.14,659],[.48,.22,784],[.74,.13,659],[.89,.62,784]];return t=>{let s=0;for(const[a,d,f]of P){const u=t-a;if(u<0||u>d)continue;const e=Math.min(1,u/.018)*Math.min(1,(d-u)/.05),v=f*(1+.004*Math.sin(TAU*5.5*u));for(let k=1;k<7;k++)s+=Math.sin(TAU*v*k*t)*e*[0,.5,.62,.5,.32,.2,.1][k]}return Math.tanh(s*.8)}}];
R.prop=[4.2,H=>{const a=H.lp(),b=H.hp();return t=>{const g=Math.exp(-((t-2.0)**2)*1.1),d=t<2?1.06:.92;let s=0;for(let k=1;k<7;k++)s+=Math.sin(TAU*46*d*k*t+k)*(.6/k);return(s*(.75+.25*Math.sin(TAU*23*t))+b(a(H.rnd(),900),120)*.7)*g}}];
R.whistle=[1.1,H=>t=>Math.sin(TAU*(2350+90*Math.sin(TAU*28*t))*t)*Math.min(1,t/.03)*(t<.95?1:0)*.5+H.rnd()*.04*(t<.95?1:0)];
R.hoof=[1.0,H=>{const a=H.lp(),b=H.hp(),L=[0,.09,.21,.5,.59,.71];return t=>{let s=0;for(const q of L){const u=t-q;if(u>=0&&u<.14)s+=a(H.rnd(),420)*E(u,46)*1.8+Math.sin(TAU*92*u)*E(u,40)*.8+b(H.rnd(),1500)*E(u,90)*.12}return s}}];
/* hooves under everything, louder as the charge comes in */
N.hooves=function(v){const A=D.audio,c=A.ctx;if(!c||c.state!=='running'||!N.out||!N.bufs.hoof)return;if(!N.hf){const s=c.createBufferSource(),g=c.createGain();s.buffer=N.bufs.hoof;s.loop=true;s.playbackRate.value=1.5;g.gain.value=0;s.connect(g);g.connect(N.out);s.start();N.hf=g}N.hf.gain.setTargetAtTime(A.on?v:0,c.currentTime,.2)};
/* everything is built from numbers, one sound at a time */
let busy=0;N.prepare=function(){if(busy)return;busy=1;const go=()=>{if(!D.audio.ctx||D.audio.ctx.state==='closed'){busy=0;return}if(Object.keys(R).some(k=>!N.bufs[k])){N.warm();setTimeout(go,16)}else busy=0};go()};
})(globalThis.D);
