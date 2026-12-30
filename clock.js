/* ==== clock.js ==== The calendar runs by the day. The month is only when the books are balanced.
   nowD() counts in thirtieths of a month since January 1800, so every older save keeps its dates. */
const leapYear=y=>y%4===0&&(y%100!==0||y%400===0),daysIn=mo=>[31,leapYear(1800+Math.floor(mo/12))?29:28,31,30,31,30,31,31,30,31,30,31][mo%12];
const nowD=()=>S.mo*30+(S.dom||0)*30/daysIn(S.mo),ready=q=>(q.at??q.due*30)<=nowD()+1e-6,travelled=d=>{const a=d.from??d.start*30,b=d.at??d.due*30;return C((nowD()-a)/Math.max(.5,b-a),0,1)};
const WEEK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function calendar(abs){const mo=Math.max(0,Math.floor(abs/30+1e-6)),L=daysIn(mo),d=Math.min(L-1,Math.max(0,Math.floor((abs-mo*30)/30*L+.01)));const y=1800+Math.floor(mo/12),m=mo%12,t=new Date(Date.UTC(2000,m,d+1));t.setUTCFullYear(y);return{y,m,d:d+1,w:t.getUTCDay(),L}}
const dateText=(abs,wk)=>{const c=calendar(abs);return(wk?WEEK[c.w]+' ':'')+c.d+' '+D.MON[c.m]+' '+c.y},readyOn=q=>{const c=calendar(q.at??q.due*30);return c.d+' '+D.MON[c.m]+' '+c.y},inDays=q=>Math.max(0,Math.ceil((q.at??q.due*30)-nowD()));
D.fdate=(day,y0)=>dateText(day+(y0-1800)*360);
D.Sim.prototype.date=function(d){return dateText(d===undefined?this.S.day+(this.S.dom||0)*30/daysIn(Math.floor(this.S.day/30)):d)};
const yearF=()=>1800+S.mo/12+(S.dom||0)/365;
const halted=()=>!!(S.arrived||!me?.alive||S.events.length||S.over);
/* one day: money comes in, couriers ride, ministers act when their turn comes, letters are written */
const turnDay=n=>1+D.hash(S.seed+'day'+n.i)%26;
function dayStep(){
 if(halted())return false;const L=daysIn(S.mo),b=budget(me),part=(v,had)=>Math.trunc(v*((S.dom||0)+1)/L)-(had||0);
 const c=part(b.net,S.paid),r=part(researchRate(me),S.learned);me.cash+=c;S.paid=(S.paid||0)+c;me.research+=r;S.learned=(S.learned||0)+r;
 S.dom=(S.dom||0)+1;S.daily=1;
 if(S.dom>=L){S.dom=0;advance();S.daily=0;return'month'}
 deliver();if(!S.arrived){frontierTurn();if(!S.arrived)routesTurn()}
 for(const n of sim.live()){finishWorks(n);if(S.epoch)finishGreat(n);if(n!==me&&S.epoch&&turnDay(n)===S.dom)statecraft(n)}
 if(S.epoch&&S.age){storyTurn();othersTurn();skyDay();dayOfWorld()}
 S.daily=0;return'day'
}
/* ---------- running, resting, skipping ---------- */
const PACE=[0,1000,420,170,62,16],paceName=['','A day a second','A month in 13 seconds','A month in 5 seconds','A month in 2 seconds','As fast as it goes'];
let clockAt=0,clockAcc=0,resting=false;
const gaitOf=()=>C(D.display.pace||3,1,5);
function clockFrame(now){
 if(!running)return;running=requestAnimationFrame(clockFrame)||1;const dt=Math.min(120,now-clockAt);clockAt=now;if(dt<=0||field)return;clockAcc+=dt;const ms=PACE[gaitOf()];let n=0;
 while(clockAcc>=ms&&n<4&&running){clockAcc-=ms;n++;if(passDay())return}
 if(clockAcc>ms*4)clockAcc=0;if(n)glance()
}
/* what each day must stop for. True when the clock has stopped */
function passDay(){
 const l=S.log[0],risk=tension(),war0=S.civic.war,k=dayStep();if(!k){stop();render();return true}
 if(l!==S.log[0])say(S.log[0]);let v='';
 /* only a revolt stops the clock. The rest says so and lets time run */if(!war0&&S.civic.war)v='Laws';else if(risk<70&&tension()>=70)say('Unrest is close to revolt. See Laws.');else if(k==='month'&&S.civic.draft?.due===S.mo)say('A bill is ready for the vote. See Laws.');else if(k==='month'&&S.lastPlague===S.mo)say(S.healthNews||'Sickness spreads.');else if(k==='month'&&S.influence.alert===S.mo)say(S.influence.news);
 if(k==='month'){save();if(!v&&!S.age?.stop&&!halted()&&view===''){render()}}
 if(v){resting=!!running||resting;stop();view=v;D.audio?.play?.('alarm')}
 const called=beckon();if(v||called||halted()){stop();save();render();panel.scrollTop=0;return true}return false
}
function stop(){if(running&&typeof running==='number')cancelAnimationFrame(running);running=null}
function go(){if(halted()){render();return}resting=false;running=1;clockAt=typeof performance!=='undefined'?performance.now():0;clockAcc=0;running=requestAnimationFrame(clockFrame)||1;render()}
function toggle(){if(running){stop();resting=false;save();render()}else{view='';go()}}
function gait(d){D.display.pace=d===undefined?gaitOf()%5+1:C(d,1,5);D.keepDisplay();say(paceName[gaitOf()]+'.');render()}
function skipDays(n){const was=S.mo;stop();for(let i=0;i<n;i++)if(passDay())return;save();render()}
function tick(){skipDays(daysIn(S.mo)-(S.dom||0))}
function season(){const m=S.mo+3;stop();for(let i=0;i<100&&S.mo<m;i++)if(passDay())return;save();render()}
/* only the figures that move, so a tap never lands on a button that has just been replaced */
function glance(){const a=$('hDate'),b=$('hCash'),c=$('hRun');if(!a)return;const d=calendar(nowD());a.textContent=d.d+' '+D.MON[d.m]+' '+d.y;if(b)b.textContent=sign(me)+short(me.cash);if(c&&c.style)c.style.width=d.d/d.L*100+'%';const w=$('hWire');if(w&&w.shown!==S.age?.wire){w.shown=S.age.wire;w.innerHTML='<b>◆</b>'+S.age.wire}}
/* papers opened while the clock runs hold it. Closing them lets it go on */
function openView(v){const was=!!running;if(was){stop();resting=true}view=v;if(v===''&&resting&&!halted()&&!(S.age?.queue.length&&S.age.card)){resting=false;go();return}render();panel.scrollTop=0}
