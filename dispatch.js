// Modern backchannel ties, keyed to the court until Industrial has individual rulers.
(function(D){
const M=D.Sim.prototype,key=(a,b)=>Math.min(a,b)+'_'+Math.max(a,b);
M.ties=function(){return this.S.ties??={}};
M.tie=function(a,b,make){
 if(a===b)return null;
 const T=this.ties(),k=key(a,b),A=this.n(Math.min(a,b)),B=this.n(Math.max(a,b));
 if(!A||!B)return null;
 let t=T[k];
 /* the bond is personal: it ends when either leader leaves office */
 if(t&&(!A.alive||!B.alive||t.la!==A.leader?.nm||t.lb!==B.leader?.nm)){delete T[k];t=null}
 if(!t&&make&&A.alive&&B.alive)t=T[k]={a:A.i,b:B.i,la:A.leader?.nm,lb:B.leader?.nm,bond:0,talks:0,d:this.S.day,last:-9999,next:0,deals:{},known:[],log:[]};
 return t||null;
};
M.bond=function(a,b){return this.tie(a,b)?.bond||0};
const until=v=>v&&typeof v==='object'?v.until:v||0;
M.deal=function(a,b,k){const t=this.tie(a,b),v=t?.deals[k];return v&&until(v)>this.S.day?v:null};
M.activeDeals=function(t){return Object.keys(t.deals).filter(k=>until(t.deals[k])>this.S.day)};
})(D);
const kinds={gift:'Envoy',trade:'Trade treaty',alliance:'Alliance',war:'Declaration of war',peace:'Peace terms',rapport:'Sealed letter',nap:'Private truce',commerce:'Customs accord',march:'Expedition'};
/* How an army really gets there. It walks over its own ground, an ally's, an enemy's and land without a flag, and never
   through a neutral country. Ships may pass anyone's coast but only put troops ashore where they are allowed to stand.
   Every province counts twice in the search: standing in it, and lying off its coast. */
function mayMarch(a,o,id,target){return id===target||o===a.i||o<0||!S.N[o].alive||!!sim.war(a.i,o)||!!sim.P(a.i,o)?.al}
function approach(a,target){
 const n=G.land.length,cost=new Float64Array(n*2).fill(Infinity),from=new Int32Array(n*2).fill(-1),done=new Uint8Array(n*2),open=S.R.map(r=>mayMarch(a,r.owner,r.id,target));
 cost[a.cap]=0;const heap=new Set([a.cap]);
 /* troops wait in every province, so a march starts from the nearest one and not always from the capital */
 for(const r of S.R)if(r.owner===a.i&&r.id!==target){cost[r.id]=0;heap.add(r.id)}
 while(heap.size){
  let u=-1,m=Infinity;for(const v of heap)if(cost[v]<m){m=cost[v];u=v}
  heap.delete(u);if(done[u])continue;done[u]=1;if(u===target)break;
  const at=u%n,afloat=u>=n,to=(v,c)=>{if(m+c<cost[v]){cost[v]=m+c;from[v]=u;heap.add(v)}},A=G.land[at],far=q=>D.dist(A.x,A.y,q.x,q.y)/70;
  if(afloat){if(open[at])to(at,at===target?1.2:.8)}
  else if(a.fleet&&A.coast&&(S.R[at].owner===a.i||at!==target&&open[at]))to(at+n,.8);
  for(const e of G.adj[at]){const B=G.land[e.r],d=far(B);
   if(afloat){if(e.sea||A.coast&&B.coast)to(e.r+n,d*.45+.1)}
   else if(!e.sea&&open[e.r])to(e.r,d*(B.terr==='mount'?1.6:1))}
 }
 if(!done[target])return null;
 const legs=[];for(let v=target;v>=0;v=from[v])legs.unshift(v);
 const path=[],sail=[];for(const v of legs){const id=v%n;if(path[path.length-1]!==id){path.push(id);sail.push(v>=n)}else if(v>=n)sail[sail.length-1]=true}
 return{path,sail,water:legs.some(v=>v>=n),landing:legs.length>1&&legs[legs.length-2]>=n}
}
/* a landing is only fought at sea when somebody is there to meet it with ships */
function atSea(a,r,way){way=way||approach(a,r.id);return !!way?.landing&&r.owner>=0&&S.N[r.owner].fleet>0&&a.fleet>0}
function itinerary(a,id,army=false){
 const way=army&&S.epoch?approach(a,id):null;if(army&&S.epoch&&!way)return null;
 const path=way?(way.path.length>1?way.path:[a.cap,id]):[a.cap,...(D.route(G,a.cap,id)||[id])];let days=0,water=false;
 for(let i=1;i<path.length;i++){
 let p=G.land[path[i-1]],q=G.land[path[i]],sea=way?way.sail[i]||way.sail[i-1]&&i===path.length-1&&way.landing:G.adj[p.r].find(e=>e.r===q.r)?.sea;
 water||=!!sea;
 let speed=sea?(a.steamship?34:a.paddle?25:13)*(a.built?.seacanal?1.3:1):a.built?.motorway?70:a.cars?54:a.built?.transcon?44:a.rail?36:9+Math.min(6,a.roads);
 if(!army&&a.wire&&!sea)speed=180;
 days+=D.dist(p.x,p.y,q.x,q.y)/speed*(army?1.6:1)*(q.terr==='mount'&&!sea?1.6:1)
 }
 days+=(water?12:0)+(army?14:0);return {path,time:Math.max(1,Math.ceil(days/30)),days:Math.max(2,Math.round(days)),water,...(way?{landing:way.landing,sail:way.sail}:{})}
}
function messageRoute(a,b){
 const route=itinerary(a,b.cap);
 if(a.radio&&b.radio)return {...route,time:0,channel:'Wireless'};
 if(a.phone&&b.phone)return {...route,time:0,channel:'Telephone'};
 if(a.radio)return {...route,time:1,days:1,channel:'Wireless'};
 if(a.wire)return {...route,time:1,days:3,channel:'Telegraph'};
 return {...route,channel:'Courier'}
}
function sendOrder(a,b,k,id=b.cap,manual=false,plan=0){
 let army=k==='march',cost=army?12:k==='gift'?15:0;
 if(S.mail.some(d=>d.a===a.i&&(army?d.k===k:d.b===b.i&&d.k===k)))return 'Already in transit. Check the Gazette.';
 const way=army&&S.epoch?itinerary(a,id,true):null;
 if(army&&S.epoch&&!way)return a.fleet?'No way there. Neutral countries will not let an army through.':'No way there on foot. Build a fleet, or win the countries between.';
 let sea=army&&!S.epoch&&!G.adj[id].some(e=>!e.sea&&S.R[e.r].owner===a.i);
 if(a.cash<cost&&cost||army&&(a.grain<4||a.army<3||sea&&!a.fleet))return 'Insufficient funds, grain or forces for this order.';
 if(army&&!sim.war(a.i,b.i))return 'No active war.';
 const route=way||(army||k==='gift'?itinerary(a,id,army):messageRoute(a,b));
 if(route.time===0){
 a.calls??={};
 if(a.calls[b.i]===S.mo)return 'Direct line used. Call again next month.';
 a.calls[b.i]=S.mo;
 }
 a.cash-=cost;if(army)a.grain-=4;
 const d={a:a.i,b:b.i,k,id,manual,plan,...route,start:S.mo,due:S.mo+route.time,from:nowD(),at:nowD()+(route.time?route.days:0)};
 S.mail.push(d);
 if(!route.time){
 log(a.name+' calls '+b.name+' · '+kinds[k]);
 deliver();return S.log[0]
 }
 let msg=(route.channel?route.channel+' · ':'')+kinds[k]+' to '+(army?S.R[id].nm:b.name)+' · arrives '+readyOn(d);
 if(a===me||b===me&&army)log(a.name+' · '+msg);
 return msg
}
function deliver(){
 const orders=S.mail;S.mail=[];
 for(let d of orders){
 if(!ready(d)){S.mail.push(d);continue}
 let {a:i,b:j,k,id}=d,a=S.N[i],b=S.N[j],r=S.R[id],mine=a===me||b===me,w=sim.war(i,j);
 const note=t=>{if(mine)log(a.name+' / '+b.name+' · '+t)};
 if(!a.alive||!b.alive){note('Dispatch closed. Government dissolved.');continue}
 if(k==='march'){
 if(!w||r.owner!==j||a.army<3||(S.epoch?!approach(a,id):!a.fleet&&!G.adj[id].some(e=>!e.sea&&S.R[e.r].owner===i))){note('Expedition recalled. Supplies spent.');continue}
 if(d.manual&&a===me){S.arrived=d;note('Arrived at '+r.nm+'. Awaiting orders.')}
 else if(b===me&&S.epoch&&S.age&&!S.arrived&&D.display.defend!==false){S.arrived={...d,def:true};note('The enemy is at '+r.nm+'.')}
 else attack(a,r,d.plan,undefined,true);
 continue
 }
 if(k==='war'){if(!w&&!sim.deal(i,j,'nap'))war(a,b);else note('Declaration lapsed.');continue}
 if(k==='gift'){if(w){a.cash+=15;note('Envoy turned back.')}else{b.cash+=15;sim.op(j,i,25);note('Envoy received. Relations +25.')}continue}
 if(!d.reply&&messageRoute(b,a).time){
 let route=messageRoute(b,a);d.channel=route.channel;
 d.reply=true;d.path=route.path;d.start=S.mo;d.due=S.mo+route.time;d.from=nowD();d.at=nowD()+(route.time?route.days:0);
 S.mail.push(d);note(kinds[k]+' received. Reply due '+readyOn(d));continue
 }
 let t=sim.tie(i,j,true),p=sim.P(i,j);
 if(k==='peace'){if(w)peace(a,b);else note('Already at peace.');continue}
 if(k==='rapport'){t.bond=C(t.bond+12,-100,100);t.last=S.day;t.talks++;sim.op(j,i,4);note('Letter answered. Personal trust '+t.bond+'.');continue}
 if(w){note('Talks ended by war.');continue}
 if(k==='nap'&&t.bond>=20){t.deals.nap=S.day+720;note('Private truce signed for two years.');continue}
 if(k==='commerce'&&t.bond>=15){t.deals.commerce=S.day+360;note('Customs accord · +£4 monthly for one year.');continue}
 if(k==='trade'&&sim.O(j,i)>=25&&!S.trades.some(z=>z.includes(i)&&z.includes(j))){S.trades.push([i,j]);note('Trade treaty signed.');continue}
 if(k==='alliance'&&sim.O(j,i)>=50){p.al=1;note('Alliance signed.');continue}
 note('Proposal declined.')
 }
 if(S.arrived&&!S.arrived.frontier&&!S.arrived.def&&S.arrived.route==null&&(!sim.war(me.i,S.arrived.b)||S.R[S.arrived.id].owner!==S.arrived.b||me.army<3)){log('Expedition stood down.');delete S.arrived}
}
function dispatchList(){
 let all=S.mail.filter(d=>d.a===me.i||d.b===me.i&&d.k==='march');
 return all.length?'<small>In transit</small>'+all.map(d=>'<p>'+(d.channel?d.channel+' · ':'')+kinds[d.k]+(d.reply?' reply':'')+' · '+S.N[d.a].name+' → '+(d.k==='march'?S.R[d.id].nm:S.N[d.b].name)+' · '+readyOn(d)+'</p>').join('')+'<hr>':''
}
function correspondence(n){
 let t=sim.bond(me.i,n.i),route=messageRoute(me,n),reply=messageRoute(n,me),w=sim.war(me.i,n.i);
 return '<hr><small>'+route.channel+' · Trust '+t+'</small><p>'+(route.time?'Delivery in '+route.days+' days · '+reply.channel+' reply '+(reply.time?reply.days+' days later.':'at once.'):me.calls?.[n.i]===S.mo?'Line used · Available next month':'Direct line · Immediate response · One call per month')+' Envoys and armies travel separately.</p><div class="grid">'+btn(!route.time?'Private call':me.wire?'Send telegram':'Personal letter',"relation('rapport')")+(!w?btn(sim.deal(me.i,n.i,'nap')?'Truce active':'Truce · 20 trust',"relation('nap')",'',t<20||!!sim.deal(me.i,n.i,'nap'))+btn(sim.deal(me.i,n.i,'commerce')?'Accord active':'Customs · 15 trust',"relation('commerce')",'',t<15||!!sim.deal(me.i,n.i,'commerce')):'')+'</div>'
}
function drawDispatch(g){
 for(let d of S.mail){
 if(d.a!==me.i&&!(d.b===me.i&&d.k==='march'))continue;
 let pts=d.path.map(i=>G.land[i]);if(pts.length<2)continue;
 g.save();g.strokeStyle=d.a!==me.i?'#ff8466':d.k==='march'?'#ffcf72':'#fff5cc';g.lineWidth=2.4/scale;g.setLineDash([6/scale,4/scale]);g.beginPath();for(let p of pts)g.lineTo(p.x,p.y);g.stroke();
 let v=travelled(d)*(pts.length-1),i=Math.floor(v),a=pts[i],b=pts[i+1]||a;
 g.translate(D.lerp(a.x,b.x,v-i),D.lerp(a.y,b.y,v-i));g.scale(1/scale,1/(scale*tilt()));g.fillStyle='#0f1e27';g.fillRect(-12,-11,24,22);g.fillStyle=g.strokeStyle;g.font='bold 16px Georgia';g.textAlign='center';g.fillText(d.k==='march'?'⚔':'✉',0,6);g.restore()
 }
}
function arrival(manual){
 let d=S.arrived;if(!d)return;selected=d.id;
 if(d.def){if(manual){launchField(false,!!S.epoch&&!!d.landing&&atSea(S.N[d.a],S.R[d.id],d));return}defended();delete S.arrived;save();openView('Gazette');return}
 if(d.frontier){if(manual){launchField(false,false);return}resolveSettlement(me,S.R[d.id]);delete S.arrived;save();openView('Gazette');return}
 if(d.route!=null){
 const t=S.routes[d.route],b=S.N[t.owner];
 if(manual){launchField(false,t.sea);return}
 const power=n=>combatFactor(n,n===me?b:me,t.sea)*(n.army+(t.sea?n.fleet*2:n.gun*2))*(t.sea?1:1+.35*n.mg);
 routeResult(power(me)*(.7+sim.r.f()*.6)>power(b)+(guarded(t)?6:0));
 delete S.arrived;save();openView('Routes');return
 }
 if(manual){fight();return}
 attack(me,S.R[d.id],0,undefined,true);delete S.arrived;save();openView('Gazette')
}

// Commercial concessions are independent of sovereignty over their endpoints.
function addTradeRoute(a,b,sea){
  const owner=[S.R[a].owner,S.R[b].owner].find(i=>i>=0);
  if(owner==null)return;
  const id=S.routes.length;
  S.routes.push({id,a,b,sea,owner,guard:true,known:owner===me.i||id%4===0,until:0});
 }
function initRoutes(){
 if(S.routes)return;
 S.routes=[];S.voyages=[];
 for(const n of sim.live()){
  const edge=G.adj[n.cap].find(e=>!e.sea);
  if(edge&&!S.routes.some(t=>t.b===n.cap&&t.a===edge.r))addTradeRoute(n.cap,edge.r,false);
 }
 for(const l of G.lanes)addTradeRoute(l.a,l.b,true);
}
function routeName(t){return S.R[t.a].nm+' – '+S.R[t.b].nm}
function guarded(t){const n=S.N[t.owner];return t.guard&&(t.sea?n.fleet>0:n.army>=3)}
function tolls(n){
 let sum=0;
 for(const t of S.routes||[]){
 if(t.owner===n.i)sum+=(t.canal?24:0)+(t.sea?7+5*n.steamship:5+4*n.cars)-(guarded(t)?2:0);
 else if(n===me&&t.until>S.mo&&!sim.war(n.i,t.owner))sum+=t.canal?8:4;
 }
 return sum;
}
function routeOrder(id,k,price){
 const t=S.routes[id],b=S.N[t.owner];
 if(S.voyages.some(v=>v.id===id)||!b.alive)return 'Order pending';
 if(k==='guard'){
 if(t.owner===me.i)t.guard=!t.guard;
 return;
 }
 const survey=k==='survey',raid=k==='raid',cost=survey?8:raid?12:price;
 if(me.cash<cost||survey===t.known||t.owner===me.i)return 'Check treasury and ownership';
 if(t.sea&&(raid||survey)&&!me.fleet)return 'A frigate is required';
 if(raid&&(me.army<3||me.grain<4||sim.deal(me.i,b.i,'nap')||sim.P(me.i,b.i).al))return 'Requires 3 infantry, 4 grain and no alliance or truce';
 if(!raid&&!survey&&(sim.war(me.i,b.i)||t.until>S.mo))return 'Requires peace and no existing permit';
 let time=itinerary(me,survey||raid?t.a:b.cap,raid).time;
 if(!raid&&!survey)time+=itinerary(b,me.cap).time;
 me.cash-=cost;if(raid)me.grain-=4;
 S.voyages.push({id,k,cost,owner:t.owner,due:S.mo+time,at:nowD()+time*30});
 return 'Return in '+time+' mo';
}
function routesTurn(){
 for(const t of S.routes){
 if(!S.N[t.owner].alive){
 t.owner=[S.R[t.a].owner,S.R[t.b].owner,me.i].find(i=>i>=0&&S.N[i].alive)??me.i;
 t.known ||= t.owner===me.i;t.until=0;
 }
 }
 const pending=[];
 for(const v of S.voyages){
 const t=S.routes[v.id],b=S.N[t.owner];
 if(!ready(v)||v.k==='raid'&&S.arrived){pending.push(v);continue}
 if(v.k==='survey'){t.known=true;log('Charted '+routeName(t));continue}
 const valid=b.i===v.owner;
 if(v.k==='raid'){
 if(!valid||me.army<3||t.sea&&!me.fleet||sim.deal(me.i,b.i,'nap')||sim.P(me.i,b.i).al){log('Route expedition recalled.');continue}
 S.arrived={route:t.id,id:t.a,b:b.i};continue
 }
 if(valid&&!sim.war(me.i,b.i)&&v.cost+sim.O(b.i,me.i)*.25+sim.bond(me.i,b.i)*.25>=(guarded(t)?30:20)){
 b.cash+=v.cost;t.until=S.mo+12;log('Access granted for 12 months · '+routeName(t))
 }else{me.cash+=v.cost;log('Offer returned · '+routeName(t))}
 }
 S.voyages=pending;
 if(S.mo%6===0&&!S.dom){
 const targets=S.routes.filter(t=>t.owner===me.i&&!guarded(t));
 if(targets.length){
 const t=sim.r.pick(targets),enemy=sim.live().find(n=>sim.war(n.i,me.i)&&(t.sea?n.fleet:n.army>=3));
 if(enemy&&sim.r.chance(.45)){t.owner=enemy.i;t.guard=true;log(enemy.name+' seized the unguarded route '+routeName(t))}
 }
 }
}
function routeResult(won){
 const t=S.routes[S.arrived.route],b=S.N[t.owner];
 sim.op(b.i,me.i,-35);
 if(won){t.owner=me.i;t.guard=true;t.until=0}
 else me.army=Math.max(0,me.army-1);
 const msg=routeName(t)+(won?' · Toll rights seized.':' · Defeated. One regiment lost.');
 log(msg);return msg;
}
