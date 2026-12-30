/* ==== battle.js ==== Between the campaign and the field: who meets whom, the commander's screen, touch orders, and what the result does.
   field is plain data saved with the campaign. War3 is the picture, rebuilt whenever it is needed. */
let frameId,lastTime=0,War3=null,acc=0,uiT=0,aim=null,slowN=0,fastN=0,sortie0=null;
const FR=D.Front,FT=FR.T,drillPlan={year:1863,terr:'',foe:1,sea:false};
const LANDS={plains:'Open plains',farm:'Farmland',forest:'Deep forest',hills:'Hill country',mount:'Mountain pass',desert:'Desert canyon',tundra:'Frozen north',marsh:'Wetlands'};
function practice(sea){const p=drillPlan;launchField(true,sea===undefined?p.sea:!!sea)}
function fight(){const r=S.R[selected];launchField(false,S.epoch?atSea(me,r):!G.adj[r.id].some(e=>!e.sea&&S.R[e.r].owner===me.i))}
function weatherFor(seed,terr,mo){const q=new D.Rng('sky:'+seed+mo),cold=.5+.5*Math.cos(mo%12/12*6.283);return q.weighted(['clear','rain','snow','fog','dust'],k=>({clear:6,rain:terr==='desert'?0:1.3*(1.1-cold),snow:(terr==='tundra'||terr==='mount'?2.4:.8)*Math.max(0,cold-.55)*(terr==='desert'?0:1)*2,fog:.7,dust:terr==='desert'?2:0}[k]))}
/* what drill and numbers are worth on the field. Weapons speak for themselves there */
function mettle(n,army){return C(.74+Math.min(44,army)*.0125,.74,1.32)*(1+.02*Object.keys(n.br||{}).length)*(n.stab<35?.92:1)}
function launchField(drill,sea,civil=false){
 const frontier=!drill&&!!S.arrived?.frontier,def=!drill&&!!S.arrived?.def,trade=!drill&&S.arrived?.route!=null?S.routes[S.arrived.route]:null,reg=S.R[selected];
 const year=drill?drillPlan.year:sim.year();
 let a,b;
 if(drill){const mk=i=>({...S.N[i],...FR.dated(year)});a=mk(choice);b=mk(drillPlan.foe===choice?(choice?0:1):drillPlan.foe)}
 else{a=me;b=def?S.N[S.arrived.a]:frontier?localForces(reg):civil?{...me,name:'Rebel forces',army:S.civic.war.army,gun:Math.floor(me.gun/2),horse:Math.floor(me.horse/2),br:{}}:S.N[trade?trade.owner:reg.owner]}
 if(!drill&&!def&&(a.army<3||(!S.arrived&&(a.cash<12||a.grain<4))||sea&&!a.fleet))return say('Requires 3 infantry, £12, 4 grain and a ship for a landing.');
 const allies=(n)=>drill||civil||frontier?0:sim.allies(n.i).length*2,count=(n)=>drill?18:n.army+allies(n),mo=drill?drillPlan.year%12:S.mo,land=G.land[drill?S.N[choice].cap:selected],terr=drill?(drillPlan.terr||new D.Rng('t'+Math.random()).pick(Object.keys(LANDS))):land.terr,seed=(drill?'drill/'+Math.floor(Math.random()*1e6):S.seed+'/'+selected+'/'+S.mo);
 const scouted=n=>n===me&&!drill&&!trade&&!civil&&!def&&surveyed(selected)?1.12:1,side=(n,home,fort)=>({name:n.name,i:n.i??me.i,n,army:count(n),fleet:drill?8:n.fleet,power:drill?1:mettle(n,count(n))*scouted(n),fort});
 const fort=drill||trade?0:reg.fort,f=FR.start({seed,terr,year,sea,coast:!!land.coast&&!drill,city:!drill&&S.N[reg.owner]?.cap===reg.id,sky:weatherFor(seed,terr,mo),attacker:def?1:0,sides:[side(a,def,def?fort:0),side(b,!def,def?0:fort)]});
 Object.assign(f,{pow:[a,b].map(n=>drill?1:mettle(n,count(n))*scouted(n)),frontier,civil,drill:!!drill,def,target:selected,ours:a.name,theirs:b.name,place:drill?(sea?'Naval exercise':LANDS[terr]):trade?routeName(trade):reg.nm,info:'',sel:[],auto:0,speed:1});
 if(civil){me.cash-=12;me.grain-=4}
 if(!drill){S.field=f;save()}enterField(f)
}
function enterField(f){
 stop();cancelMap();
 if(!f||f.v!==2){/* battles saved by the first edition cannot be fought on here. The expedition waits for new orders */if(f?.civil){me.cash+=12;me.grain+=4}delete S.field;field=null;return}
 showGround(false);field=f;{const al=$('alerts');if(al)al.hidden=true}f.paused=true;aim=null;acc=0;lastTime=0;uiT=0;FR.open(f);f.sel??=[];
 hud.hidden=nav.parentElement.hidden=start.hidden=document.querySelector('.tools').hidden=$('clock').hidden=true;panel.innerHTML='';panel.className='';notice.textContent='';$('command').hidden=false;$('command').innerHTML='';
 raise(f.t<1);D.audio?.mood?.('battle');fieldUI(true);paintField();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(fieldFrame)
}
/* the 3D picture, where the device can draw it */
function raise(intro){
 War3?.free?.();War3=null;if(!D.Front3||!D.G3||typeof document.createElement!=='function')return;
 try{if(!D.display.combat3d||!D.G3.init())return;mountGL();const v={f:field,w:W,h:H,dpr:Math.min(devicePixelRatio||1,2),area:fieldArea(),sel:field.sel,intro:intro&&!D.display.reduced&&D.display.cinema,still:D.display.reduced};War3=new D.Front3(v);War3.res=glRes;if(field.sea)War3.cam.tz=War3.cam.z=1.5;War3.camera(0);D.G3.onlost=()=>{War3=null;Atlas3=null;setTimeout(()=>{atlasTries=0;if(field&&!War3)raise(false);else raiseAtlas()},500)};if(D.din)D.din.scene=War3}catch(e){console.warn('3D battle unavailable:',e);War3=null}
}
let glRes=1;
function mountGL(){const c=D.G3.canvas;if(!c||c.parentNode)return;c.setAttribute('aria-hidden','true');canvas.before(c)}
function fieldArea(){const bot=H<560?96:176;return{x0:0,x1:W,y0:H<560?44:84,y1:H-bot}}
function strength(side){return FR.power(field,side)}
function fieldStep(dt){const f=field;if(!f||f.done)return;FR.step(f,dt);const o=FR.over(f);if(o>=0)finishField(o===0)}
function fieldFrame(now){
 if(!field)return;const f=field,raw=Math.min(.1,(now-lastTime)/1000);lastTime=now;
 if(raw>0){
  if(!f.paused&&!f.done){acc+=raw*(f.speed||1);let n=0;while(acc>1/30&&n<5&&!f.done){acc-=1/30;fieldStep(1/30);War3?.fill();n++}if(n===5)acc=0;if(field!==f)return;if(!f.drill&&!f.done&&f.t>=(f.saveAt||0)){f.saveAt=f.t+6;save()}}
  if(War3&&D.G3.ok()){const v=War3.v;v.w=W;v.h=H;v.area=fieldArea();v.sel=f.sel;v.aim=aim&&aim.x!==undefined?aim:null;War3.events(FR.drain());try{War3.frame(raw,f.paused?1:C(acc*30,0,1),f.paused||f.done&&!f.after?0:raw*(f.speed||1))}catch(e){console.warn('Battle picture stopped:',e);War3=null}pace(raw)}else FR.drain();
  if(f.info!==f.told){f.told=f.info;f.toldAt=now}else if(f.info&&!aim&&!f.paused&&now-f.toldAt>9000)f.info=f.told='';
  paintField();soundscape();if(now-uiT>240){uiT=now;fieldUI()}
 }
 frameId=requestAnimationFrame(fieldFrame)
}
/* keep the picture smooth: fewer pixels before fewer frames */
function pace(dt){if(D.display.quality==='High')return;if(dt>.027){slowN++;fastN=0}else{slowN=Math.max(0,slowN-1);fastN=dt<.0175?fastN+1:0}if(slowN>26){slowN=0;if(glRes>.52)glRes=Math.max(.5,glRes*.86);else{if(War3)War3.lite=true;else if(typeof Atlas3!=='undefined'&&Atlas3)Atlas3.lite=true}if(War3)War3.res=glRes;if(typeof Atlas3!=='undefined'&&Atlas3)Atlas3.res=glRes}else if(fastN>420&&glRes<1){fastN=0;glRes=Math.min(1,glRes*1.12);if(War3)War3.res=glRes}}
function soundscape(){const N=D.din;if(!N||!War3||!D.audio.ctx)return;N.bed(War3,field.paused);let h=0;for(const u of field.units)if(u.t==='cav'&&u.hp>0&&u.sp>14)h+=.10*Math.min(1,u.sp/50);N.hooves(field.paused?0:Math.min(.5,h*(War3.cam.z>1.6?1.4:.8)))}
/* ---------- the commander's screen ---------- */
const GLYPH={inf:'<path d="M2 3h20v12H2zM2 3l20 12M22 3L2 15"/>',cav:'<path d="M2 3h20v12H2zM2 15L22 3"/>',gun:'<path d="M2 3h20v12H2z"/><circle cx="12" cy="9" r="2.6" fill="currentColor"/>',tank:'<path d="M2 3h20v12H2z"/><ellipse cx="12" cy="9" rx="6.4" ry="3.2"/>',med:'<path d="M2 3h20v12H2zM12 3v12M2 9h20"/>',eng:'<path d="M2 3h20v12H2zM7 12V6h10v6M12 6v4"/>',mg:'<path d="M2 3h20v12H2zM12 13V5M9 8l3-3 3 3M8 13h8"/>',ship:'<path d="M2 11h20l-3 5H5zM12 11V2l6 7h-6"/>',para:'<path d="M2 3h20v12H2zM5 9q3-5 7 0 4-5 7 0"/>',mor:'<path d="M2 3h20v12H2zM12 14V5M9 8l3-3 3 3"/><circle cx="12" cy="12.4" r="1.6"/>'};
const glyph=t=>GLYPH[t.startsWith('s_')?'ship':t==='cav'?'cav':t==='med'?'med':t==='eng'?'eng':t==='para'?'para':t==='max'||t==='gat'?'mg':t==='mor'?'mor':FT[t].veh?'tank':FT[t].cls===2||t==='rkt'?'gun':'inf'],ico=t=>'<svg viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+glyph(t)+'</svg>';
const ABI={barrage:'<path d="M4 20l7-9M14 4l3 3M17 7l4-4M12 13l5-5 2 2-5 5z"/><circle cx="6" cy="18" r="3"/>',air:'<path d="M2 13l9-2V4l2-2 2 2v7l7 2v2l-7-1v5l2 2v1l-4-1-4 1v-1l2-2v-5l-9 1z"/>',charge:'<path d="M3 21L17 7M14 4l6 6M17 3l4 4M5 15l4 4"/>',smoke:'<path d="M5 18h13a4 4 0 000-8 6 6 0 00-11-2 5 5 0 00-2 10z"/>',rally:'<path d="M5 22V3M5 4h13l-3 4 3 4H5"/>'};
const setBox=(id,html)=>{const e=$(id);if(e&&e.shown!==html){e.shown=html;e.innerHTML=html}};
function fieldUI(fresh){
 const f=field;if(!f)return;const cmd=$('command');
 if(f.done){if(!cmd.ended||fresh){cmd.ended=1;cmd.innerHTML='<div class="bars"></div><div class="verdict '+(f.won?'won':'lost')+'"><small>'+f.place+' · '+f.year+'</small><h2>'+(f.won?'Victory':'Withdrawal')+'</h2><p>'+f.done+'</p>'+tally(f)+btn(f.drill?'Return to title':'Return to campaign','leaveField()','gold')+'</div>'}return}
 if(fresh||cmd.ended||!cmd.innerHTML){cmd.ended=0;cmd.innerHTML='<div class="fbar" id="fTop"></div><div class="fcard" id="fSel"></div><div class="fdock"><div id="fAbil" class="fabil"></div><div id="fCmd" class="fcmd"></div><div id="fRes" class="fres"></div></div><div class="fside" id="fSide"></div>'}
 const a=Math.max(0,Math.round(f.mor[0])),b=Math.max(0,Math.round(f.mor[1])),left=Math.max(0,300-f.t),K=f.key.o;
 setBox('fTop','<button class="round" onclick="withdraw()" aria-label="Leave the battle">✕</button><div class="fmid"><div class="fnames"><b class="us">'+f.ours+'</b><span>'+Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0')+'</span><b class="them">'+f.theirs+'</b></div><div class="fbars"><i class="us" style="width:'+a/2+'%"></i><i class="them" style="width:'+b/2+'%"></i></div><small>'+(f.sea?'Morale '+a+' · '+b:'Morale '+a+' · '+b+' · '+(K<0?'The crossroads is open':K?'They hold the ground':'You hold the ground'))+'</small></div><button class="round" onclick="pauseField()" aria-label="'+(f.paused?'Resume':'Pause')+'">'+(f.paused?'▶':'❚❚')+'</button>');
 const L=f.units.filter(u=>f.sel.includes(u.id)&&u.hp>0);if(L.length!==f.sel.length)f.sel=L.map(u=>u.id);
 const u=L[0];setBox('fSel',!u?(f.info?'<p class="hint">'+f.info+'</p>':''):'<div class="who">'+ico(u.t)+'<div><b>'+(L.length>1?L.length+' units':FT[u.t].n)+'</b><small>'+(L.length>1?'Tap the ground to send them, or an enemy to attack':armed(f,u)+' · '+stateOf(f,u))+'</small></div><div class="hpb"><i style="width:'+Math.round(100*D.sum(L.map(q=>q.hp))/D.sum(L.map(q=>q.mx)))+'%"></i></div></div><div class="mini">'+btn('Hold','unitOrder(\'hold\')')+btn('Officers lead','unitOrder(\'free\')',L.every(q=>!q.ord)?'active':'')+btn('Ride along','rideAlong()',War3?.v.follow?'active':'')+btn('Done','field.sel=[];fieldUI()')+'</div>');
 const c=f.cd[0],k=f.kit[0],AB=['barrage','air','charge','smoke','rally'].filter(z=>f.sea?z==='barrage'||z==='air'&&k.air||z==='rally':z==='air'?k.air:z==='smoke'?k.smoke:true);
 setBox('fAbil',AB.map(z=>{const w=Math.ceil(c[z]||0),no=w>0||f.t===0||z==='barrage'&&!FR.guns(f,0);return'<button class="ab '+(aim?.k===z?'on':'')+'" '+(no?'disabled':'')+' onclick="ability(\''+z+'\')" title="'+FR.ABIL[z].s+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">'+ABI[z]+'</svg><span>'+(w>0?w+'s':FR.ABIL[z].n)+'</span></button>'}).join(''));
 setBox('fCmd',f.t===0?'<button class="gold big" onclick="pauseField()">Begin the battle</button>':['Advance','Hold','Back'].map(z=>'<button class="'+(f.stance[0]===z?'active':'')+'" onclick="stance(\''+z+'\')">'+({Advance:'Advance',Hold:'Hold the line',Back:'Fall back'}[z])+'</button>').join(''));
 const R={};for(const t of f.res[0])R[t]=(R[t]||0)+1;setBox('fRes','<div class="cp"><b>'+Math.floor(f.cp[0])+'</b><small>Orders</small></div>'+(Object.keys(R).map(t=>'<button class="res" '+(f.cp[0]<FT[t].c||f.t===0?'disabled':'')+' onclick="callUp(\''+t+'\')">'+ico(t)+'<b>'+FT[t].n+'</b><small>'+FT[t].c+' · '+R[t]+' left</small></button>').join('')||'<p class="hint">No reserves left. Everyone is on the field.</p>'));
 setBox('fSide',(War3?'<button class="round '+(War3.v.watch?'on':'')+'" onclick="watchFight()" aria-label="Follow the fight"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg></button>':'')+'<button class="round" onclick="field.sel=field.units.filter(u=>!u.s&&u.hp>0).map(u=>u.id);fieldUI()" title="Select everyone">All</button><button class="round" onclick="zoomField(1.5)" aria-label="Closer">+</button><button class="round" onclick="zoomField(.66)" aria-label="Farther">−</button><button class="round" onclick="field.speed=field.speed===1?2:1;fieldUI()">'+(f.speed||1)+'×</button><button class="round '+(f.auto?'on':'')+'" onclick="field.auto=field.auto?0:1;field.info=field.auto?\'Your staff now calls reserves and fire support.\':\'You call reserves and fire support.\';fieldUI()" title="Let the staff call reserves and guns">Staff</button>')
}
function armed(f,u){const B=FT[u.t];return B.rifle?FR.ARM[f.kit[u.s].rifle][0]:B.ty==='melee'?'Sabres':B.b}
function stateOf(f,u){return u.rout?'Broken, running':u.sup>70?'Pinned down':u.form==='square'?'In square':[FR.coverName(f,u),u.ord?({move:'Moving to your order',atk:u.charge>f.t?'Charging':'Attacking',hold:'Holding'}[u.ord.k]):u.why||'Ready'].filter(Boolean).join(' · ')}
function tally(f){const n=s=>f.lost[s],b=f.units.filter(u=>!u.s&&u.hp>0).sort((x,y)=>y.kl-x.kl)[0];return'<div class="stats">'+[['Units lost',n(0)],['Enemy units broken',n(1)],['Morale',Math.max(0,Math.round(f.mor[0]))+'%'],['Minutes',(f.t/60).toFixed(1)]].map(([k,v])=>'<div><small>'+k+'</small>'+v+'</div>').join('')+'</div>'+(b&&b.kl>40?'<p>Mentioned in dispatches: the '+FT[b.t].n.toLowerCase()+'.</p>':'')}
function pauseField(){const f=field;if(f.done)return;f.paused=!f.paused;if(!f.paused&&f.t===0){f.info='Tap a unit, then the ground or an enemy. Units you leave alone are led by their officers.';D.audio?.play?.('drum');if(War3){War3.cam.in=0;War3.v.watch=D.display.chase!==false}}fieldUI()}
function stance(k){const f=field;f.stance[0]=k||(f.stance[0]==='Advance'?'Hold':'Advance');f.brain=[0,f.brain?.[1]||.5];for(const u of f.units)if(!u.s)u.keep=0;D.audio?.play?.('tap');fieldUI()}
function unitOrder(k){FR.order(field,field.sel,{k});fieldUI()}
function rideAlong(){if(!War3)return;const v=War3.v;v.follow=v.follow?0:field.sel[0];if(v.follow)War3.cam.tz=6;else War3.cam.tz=2;fieldUI()}
function callUp(t){const f=field,b=[0,0,0];for(const u of f.units)if(u.hp>0)b[u.x<174?0:u.x<347?1:2]+=u.s?1:-1;const i=b.indexOf(Math.max(...b));if(t==='para'){aim={k:'para',r:30};f.info='Tap where the paratroopers should land.';fieldUI();return}const u=FR.reinforce(f,0,t,[88,260,432][i]);if(u){f.info=FT[t].n+' coming up.';D.audio?.play?.('horn')}War3?.fill();fieldUI()}
function ability(k){const f=field;if(k==='rally'||k==='charge'){if(FR.ability(f,0,k))f.info=k==='charge'?'Going in!':'The line steadies.';else if(k==='charge')f.info='Nobody is close enough to charge.';aim=null}else{aim=aim?.k===k?null:{k,r:FR.ABIL[k].r};f.info=aim?'Tap the target for the '+FR.ABIL[k].n.toLowerCase()+'.':''}fieldUI()}
/* the older two-button orders, still used by saves and shortcuts */
function special(k){const f=field,e=f.units.find(u=>u.s&&u.hp>0);if(!e)return;if(k)FR.ability(f,0,'charge');else FR.ability(f,0,'barrage',e.x,e.y);fieldUI()}
function watchFight(){if(!War3)return;const v=War3.v;v.watch=!v.watch;v.follow=0;D.display.chase=v.watch;D.keepDisplay();if(!v.watch){War3.cam.tz=1;War3.cam.tx=260;War3.cam.ty=430}fieldUI()}
function zoomField(q){if(War3){War3.v.watch=0;War3.cam.tz=C(War3.cam.tz*q,1,7);War3.cam.in=0;War3.v.follow=War3.v.follow&&War3.cam.tz>3?War3.v.follow:0}}
/* ---------- touch ---------- */
const FP=new Map();let fg=null,lastTap=0;
const fmid=()=>{const[a,b]=FP.values();return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),r:Math.atan2(b.y-a.y,b.x-a.x)}:{...a,d:0,r:0}};
function fieldPoint(X,Y){if(War3)return War3.Q(X,Y);const p=planBox();return[(X-p.x)/p.k,(Y-p.y)/p.k]}
function fieldDown(e){canvas.setPointerCapture?.(e.pointerId);if(FP.size>1)return;FP.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=fmid();fg={...p,sx:p.x,sy:p.y,tap:!p.d,t:e.timeStamp,btn:e.button};if(War3)War3.cam.in=0}
function fieldMove(e){if(!fg||!FP.has(e.pointerId)){if(aim&&War3){const q=War3.Q(e.clientX,e.clientY);aim.x=q[0];aim.y=q[1]}return}const a=War3&&War3.Q(fg.x,fg.y);FP.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=fmid();if(fg.tap&&Math.hypot(p.x-fg.sx,p.y-fg.sy)<8)return;fg.tap=false;if(aim&&!p.d&&War3){const q=War3.Q(p.x,p.y);aim.x=q[0];aim.y=q[1];fg.aimed=1;Object.assign(fg,p);return}
 if(War3){const c=War3.cam;c.quick=1;War3.v.follow=0;War3.v.watch=0;if(p.d&&fg.d){c.tz=C(c.tz*p.d/fg.d,1,7);let dr=p.r-fg.r;if(dr>3)dr-=6.283;if(dr<-3)dr+=6.283;if(Math.abs(dr)<.4)c.tyaw=C(c.tyaw-dr*.9,-1.1,1.1)}if(fg.btn===2)c.tyaw=C(c.tyaw+(p.x-fg.x)*.004,-1.1,1.1);else{const b=War3.Q(p.x,p.y),lim=150/c.tz+40;c.tx-=C(b[0]-a[0],-lim,lim);c.ty-=C(b[1]-a[1],-lim,lim)}}Object.assign(fg,p)}
function fieldUp(e){if(!fg||!FP.delete(e.pointerId))return;if(FP.size){Object.assign(fg,fmid(),{tap:false});return}const g=fg;fg=null;if(War3)War3.cam.quick=0;const f=field;if(!f||f.done)return;if(aim&&(g.tap||g.aimed)){const[x,y]=g.aimed?[aim.x,aim.y]:fieldPoint(e.clientX,e.clientY),k=aim.k;aim=null;if(k==='para'){if(FR.reinforce(f,0,'para',C(x,30,490),C(y,60,760)))f.info='Paratroopers over the field.';War3?.fill()}else{FR.ability(f,0,k,C(x,10,510),C(y,10,810));f.info=k==='air'?'Aircraft on the way.':k==='barrage'?'The guns are ranging in.':'Smoke going down.'}fieldUI();return}if(!g.tap)return;
 const[X,Y]=[e.clientX,e.clientY];let b=null,m=34;for(const u of f.units){if(u.hp<=0||u.s&&u.deep&&!u.spot)continue;const p=War3?War3.P(u.x,u.y,6):plan(u.x,u.y),d=Math.hypot(p[0]-X,p[1]-Y)-(War3?Math.min(26,FT[u.t].r*p[2]*.5):8);if(d<m){m=d;b=u}}
 const now=e.timeStamp;if(b&&!b.s){const twice=now-lastTap<340&&f.sel.includes(b.id);lastTap=now;f.sel=twice?f.units.filter(u=>!u.s&&u.hp>0&&u.t===b.t).map(u=>u.id):f.sel.length===1&&f.sel[0]===b.id?[]:e.shiftKey?[...new Set([...f.sel,b.id])]:[b.id];D.audio?.play?.('tap')}
 else if(f.sel.length){const[x,y]=fieldPoint(X,Y);if(b){FR.order(f,f.sel,{k:'atk',id:b.id});f.info='Attacking the '+FT[b.t].n.toLowerCase()+'.'}else if(x>4&&x<516&&y>4&&y<816){if(f.t===0){if(y>500)for(const u of f.units)if(f.sel.includes(u.id)){const[q,w]=FR.free(f,x,y,u.t);u.x=u.px=q;u.y=u.py=w}else f.info='You can set up on your own half of the field.';War3?.fill();War3&&(War3.units.forEach(r=>{r.x0=r.x1;r.z0=r.z1}))}else FR.order(f,f.sel,{k:'move',x,y})}D.audio?.play?.('tap')}
 fieldUI()}
/* ---------- over the picture: unit marks as on a staff map ---------- */
const planBox=()=>{const A=fieldArea(),k=Math.min((A.x1-A.x0)/520,(A.y1-A.y0)/820);return{k,x:(A.x0+A.x1)/2-260*k,y:(A.y0+A.y1)/2-410*k}},plan=(x,y)=>{const p=planBox();return[p.x+x*p.k,p.y+y*p.k,p.k]};
const marks=new Map();function mark(t,s){const k=t+s;let c=marks.get(k);if(c||typeof Path2D==='undefined')return c;c=document.createElement('canvas');c.width=66;c.height=50;const g=c.getContext('2d');g.scale(2.4,2.4);g.translate(1.7,1.4);g.fillStyle=s?'#7a2418e6':'#123f66e6';g.strokeStyle=s?'#ffd2bf':'#d3ecff';g.lineWidth=1.5;g.beginPath();g.rect(2,3,20,12);if(!t.startsWith('s_'))g.fill();else{g.arc(12,9,8.6,0,7);g.fill()}for(const m of glyph(t).matchAll(/<path d="([^"]+)"/g))g.stroke(new Path2D(m[1]));for(const m of glyph(t).matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)){g.beginPath();g.arc(+m[1],+m[2],+m[3],0,7);g.fillStyle=g.strokeStyle;g.fill()}for(const m of glyph(t).matchAll(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/g)){g.beginPath();g.ellipse(+m[1],+m[2],+m[3],+m[4],0,0,7);g.stroke()}marks.set(k,c);return c}
function paintField(){
 const f=field,g=ctx;if(!f)return;g.clearRect(0,0,W,H);const flat=!War3;if(flat)planGround(g,f);if(f.done&&War3)return;
 const near=War3?C((3.2-War3.cam.z)/1.3,.0,.94):1,ms=War3?C(1.06-.13*(War3.cam.z-1),.72,1):1;
 for(const u of f.units){if(u.hp<=0||u.s&&u.deep&&!u.spot)continue;const p=War3?War3.P(u.x,u.y,f.sea?26:u.t==='cav'?23:FT[u.t].veh?23:20):plan(u.x,u.y);if(!p[2]||p[0]<-30||p[0]>W+30||p[1]<-20||p[1]>H+20)continue;const sel=f.sel.includes(u.id),a=sel?1:near;if(a<.05)continue;const m=mark(u.t,u.s),x=p[0],y=p[1];g.globalAlpha=a*(u.rout?.5:1);if(m)g.drawImage(m,x-13*ms,y-20*ms,26*ms,20*ms);const q=u.hp/u.mx;g.fillStyle='#0a0806cc';g.fillRect(x-12*ms,y+1,24*ms,4);g.fillStyle=u.s?'#ff8a66':sel?'#ffcf70':'#7cc4ff';g.fillRect(x-12*ms+.5,y+1.5,(24*ms-1)*q,3);if(u.sup>45){g.fillStyle='#ffd36a';g.fillRect(x-12,y+5.5,24*Math.min(1,u.sup/100),1.6)}if(sel){g.strokeStyle='#ffdc84';g.lineWidth=1.6;g.strokeRect(x-14,y-21.5,28,29)}}
 g.globalAlpha=1
}
function planGround(g,f){const p=planBox(),A=FR.A;g.fillStyle='#17323f';g.fillRect(0,0,W,H);g.save();g.translate(p.x,p.y);g.scale(p.k,p.k);g.fillStyle=f.sea?'#1f4d63':'#8f9a63';g.fillRect(0,0,520,820);if(A.g)for(let j=0;j<41;j++)for(let i=0;i<26;i++){const v=A.g[j*26+i];if(!v)continue;g.fillStyle=['','#4d6b3a','#a5a26c','#3f7488','#9b5a40','#c0a873','#6d8460','#7b7a72','#8a7a68'][v];g.fillRect(i*20,j*20,20.5,20.5)}if(!f.sea){g.strokeStyle=f.key.o<0?'#f3e6c0':f.key.o?'#ff8360':'#83cdff';g.lineWidth=4;g.beginPath();g.arc(f.key.x,f.key.y,46,0,7);g.stroke()}for(const q of f.proj){const k=1-q.t/q.T;g.fillStyle='#ffe28a';g.beginPath();g.arc(q.x+(q.tx-q.x)*k,q.y+(q.ty-q.y)*k,4,0,7);g.fill()}g.restore()}
/* ---------- the end of it ---------- */
function withdraw(){const f=field;if(f.done){leaveField();return}if(f.drill||!f.t&&!f.civil&&!f.def){leaveField();return}f.paused=true;fieldUI();if(confirm(f.civil?'Concede this district battle?':f.def?'Give up the province?':'Withdraw and accept a campaign defeat?'))finishField(false)}
function finishField(won){
 const f=field;if(f.done)return;f.won=won;f.paused=true;f.after=1;aim=null;
 f.done=f.drill?'Your strength '+strength(0)+'% · Theirs '+strength(1)+'%. Your campaign is unchanged.':f.frontier?frontierResult(me,S.R[f.target],won):f.civil?civilResult(won):f.def?defended(won):S.arrived?.route!=null?routeResult(won):attack(me,S.R[f.target],0,won,!!S.arrived);
 if(!f.drill){if(S.age){const B=S.age.battles??={w:0,l:0,d:0};won?B.w++:B.l++;if(won&&f.def)B.d++}delete S.arrived;delete S.field;save()}if(War3){War3.cam.end=1;War3.v.clean=1;War3.v.follow=0}D.audio?.play?.(won?'win':'lose');fieldUI(true)
}
function leaveField(){
 const f=field;cancelAnimationFrame(frameId);War3?.free?.();War3=null;D.din?.hush?.();D.din?.hooves?.(0);D.audio?.mood?.('world');field=null;FP.clear();fg=null;aim=null;backing(false);if(typeof raiseAtlas==='function'&&!Atlas3){atlasTries=0;setTimeout(raiseAtlas,60)}$('command').hidden=true;$('command').innerHTML='';$('command').ended=0;
 if(f.drill){title();start.hidden=false;draw()}else{delete S.field;save();selected=f.target;hud.hidden=nav.parentElement.hidden=document.querySelector('.tools').hidden=false;focusAt(selected);openView(f.civil?'Laws':f.def?'':'Province')}
}
