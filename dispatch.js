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
function itinerary(a,id,army=false){
 const path=[a.cap,...(D.route(G,a.cap,id)||[id])];let days=0,water=false;
 for(let i=1;i<path.length;i++){
 let p=G.land[path[i-1]],q=G.land[path[i]],sea=G.adj[p.r].find(e=>e.r===q.r)?.sea;
 water||=!!sea;
 let speed=sea?(a.paddle?25:13):a.rail?36:9+Math.min(6,a.roads);
 if(!army&&a.wire&&!sea)speed=180;
 days+=D.dist(p.x,p.y,q.x,q.y)/speed*(army?1.6:1)*(q.terr==='mount'&&!sea?1.6:1)
 }
 return {path,time:Math.max(1,Math.ceil((days+(water?12:0)+(army?14:0))/30)),water}
}
function sendOrder(a,b,k,id=b.cap,manual=false,plan=0){
 let army=k==='march',cost=army?12:k==='gift'?15:0;
 if(S.mail.some(d=>d.a===a.i&&(army?d.k===k:d.b===b.i&&d.k===k)))return 'Already in transit. Check the Gazette.';
 let sea=army&&!G.adj[id].some(e=>!e.sea&&S.R[e.r].owner===a.i);
 if(a.cash<cost&&cost||army&&(a.grain<4||a.army<3||sea&&!a.fleet))return 'Insufficient funds, grain or forces for this order.';
 if(army&&!sim.war(a.i,b.i))return 'No active war.';
 const route=itinerary(a,id,army);
 a.cash-=cost;if(army)a.grain-=4;
 const d={a:a.i,b:b.i,k,id,manual,plan,...route,start:S.mo,due:S.mo+route.time};
 S.mail.push(d);
 let msg=kinds[k]+' to '+(army?S.R[id].nm:b.name)+' · arrives '+sim.date(d.due*30);
 if(a===me||b===me&&army)log(a.name+' · '+msg);
 return msg
}
function deliver(){
 const orders=S.mail;S.mail=[];
 for(let d of orders){
 if(d.due>S.mo){S.mail.push(d);continue}
 let {a:i,b:j,k,id}=d,a=S.N[i],b=S.N[j],r=S.R[id],mine=a===me||b===me,w=sim.war(i,j);
 const note=t=>{if(mine)log(a.name+' / '+b.name+' · '+t)};
 if(!a.alive||!b.alive){note('Dispatch closed. Government dissolved.');continue}
 if(k==='march'){
 if(!w||r.owner!==j||a.army<3||(!a.fleet&&!G.adj[id].some(e=>!e.sea&&S.R[e.r].owner===i))){note('Expedition recalled. Supplies spent.');continue}
 if(d.manual&&a===me){S.arrived=d;note('Arrived at '+r.nm+'. Awaiting orders.')}
 else attack(a,r,d.plan,undefined,true);
 continue
 }
 if(k==='war'){if(!w&&!sim.deal(i,j,'nap'))war(a,b);else note('Declaration lapsed.');continue}
 if(k==='gift'){if(w){a.cash+=15;note('Envoy turned back.')}else{b.cash+=15;sim.op(j,i,25);note('Envoy received. Relations +25.')}continue}
 if(!d.reply){
 let route=itinerary(b,a.cap);
 d.reply=true;d.path=route.path;d.start=S.mo;d.due=S.mo+route.time;
 S.mail.push(d);note(kinds[k]+' received. Reply due '+sim.date(d.due*30));continue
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
 if(S.arrived&&(!sim.war(me.i,S.arrived.b)||S.R[S.arrived.id].owner!==S.arrived.b||me.army<3)){log('Expedition stood down.');delete S.arrived}
}
function dispatchList(){
 let all=S.mail.filter(d=>d.a===me.i||d.b===me.i&&d.k==='march');
 return all.length?'<small>In transit</small>'+all.map(d=>'<p>'+kinds[d.k]+(d.reply?' reply':'')+' · '+S.N[d.a].name+' → '+(d.k==='march'?S.R[d.id].nm:S.N[d.b].name)+' · '+sim.date(d.due*30)+'</p>').join('')+'<hr>':''
}
function correspondence(n){
 let t=sim.bond(me.i,n.i),route=itinerary(me,n.cap),reply=itinerary(n,me.cap),w=sim.war(me.i,n.i);
 return '<hr><small>Sealed correspondence · Trust '+t+'</small><p>Delivery '+route.time+' mo · Reply +'+reply.time+' mo. Agreements take effect on return.</p><div class="grid">'+btn('Personal letter',"relation('rapport')")+(!w?btn(sim.deal(me.i,n.i,'nap')?'Truce active':'Truce · 20 trust',"relation('nap')",'',t<20||!!sim.deal(me.i,n.i,'nap'))+btn(sim.deal(me.i,n.i,'commerce')?'Accord active':'Customs · 15 trust',"relation('commerce')",'',t<15||!!sim.deal(me.i,n.i,'commerce')):'')+'</div>'
}
function drawDispatch(g){
 for(let d of S.mail){
 if(d.a!==me.i&&!(d.b===me.i&&d.k==='march'))continue;
 let pts=d.path.map(i=>G.land[i]);if(pts.length<2)continue;
 g.save();g.strokeStyle=d.a!==me.i?'#ff8466':d.k==='march'?'#ffcf72':'#fff5cc';g.lineWidth=2.4/scale;g.setLineDash([6/scale,4/scale]);g.beginPath();for(let p of pts)g.lineTo(p.x,p.y);g.stroke();
 let v=(S.mo-d.start)/(d.due-d.start)*(pts.length-1),i=Math.floor(v),a=pts[i],b=pts[i+1]||a;
 g.translate(D.lerp(a.x,b.x,v-i),D.lerp(a.y,b.y,v-i));g.scale(1/scale,1/(scale*tilt()));g.fillStyle='#0f1e27';g.fillRect(-12,-11,24,22);g.fillStyle=g.strokeStyle;g.font='bold 16px Georgia';g.textAlign='center';g.fillText(d.k==='march'?'⚔':'✉',0,6);g.restore()
 }
}
function arrival(manual){
 let d=S.arrived;if(!d)return;selected=d.id;
 if(manual){fight();return}
 attack(me,S.R[d.id],0,undefined,true);delete S.arrived;save();openView('Gazette')
}
