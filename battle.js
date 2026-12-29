// Three sectors, measured in field coordinates. The campaign clock stays paused.
let frameId,lastTime=0,fx=[],barTime=0;
function practice(sea=false){launchField(true,sea)}
function fight(){let r=S.R[selected];launchField(false,!G.adj[r.id].some(e=>!e.sea&&S.R[e.r].owner===me.i))}
function launchField(drill,sea,civil=false){
 const frontier=!drill&&!!S.arrived?.frontier;
 const trade=!drill&&S.arrived?.route!=null?S.routes[S.arrived.route]:null;
 const a=drill?S.N[choice]:me,b=drill?S.N[choice===1?0:1]:frontier?localForces(S.R[selected]):civil?{...me,name:'Rebel forces',army:S.civic.war.army,gun:Math.floor(me.gun/2)}:S.N[trade?trade.owner:S.R[selected].owner];
 if(!drill&&(a.army<3||(!S.arrived&&(a.cash<12||a.grain<4))||sea&&!a.fleet))return say('Requires 3 infantry, £12, 4 grain and a ship for a landing.');
 let units=[];
 for(let side of [0,1]){
 let n=side?b:a;
 for(let lane=0;lane<3;lane++){
 let count=drill?12:n.army+(civil||frontier?0:sim.allies(n.i).length*2)+(sea?n.fleet*2:0)+(side?(trade?(guarded(trade)?6:0):S.R[selected].fort*2):0);
 let max=65+Math.min(170,count*3.5);
 units.push({side,lane,y:side?18:84,hp:max,max,fire:lane*.45+side*.25,flash:0,power:drill?1:combatFactor(n,side?a:b,sea)*C(.65+count*.027,.7,2.3)*(!side&&!trade&&!civil&&surveyed(selected)?1.15:1)})
 }}
 let f={frontier,civil,drill,sea,units,t:0,lane:1,paused:true,stance:'Advance',cd:0,charge:0,gun:drill?2:a.gun,horse:drill?2:a.horse,target:selected,ours:a.name,theirs:b.name,place:drill?(sea?'Channel exercise':'Training grounds'):trade?routeName(trade):S.R[selected].nm,info:'Select a sector and press Start. Your forces wear blue.'};
 if(civil){me.cash-=12;me.grain-=4}
 setupTeams(f,a,b);
 if(!drill){S.field=f;save()}enterField(f)
}
function enterField(f){
 stop();cancelMap();showGround(false);field=f;if(!f.kit)setupTeams(f,me,S.N[S.R[f.target].owner]);f.paused=true;fx=[];lastTime=0;barTime=0;
 hud.hidden=nav.parentElement.hidden=start.hidden=document.querySelector('.tools').hidden=true;panel.innerHTML='';notice.textContent='';$('command').hidden=false;
 fieldUI();paintField();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(fieldFrame)
}
function strength(side){let us=field.units.filter(u=>u.side===side);return Math.round(100*D.sum(us.map(u=>u.hp))/D.sum(us.map(u=>u.max)))}
function fieldUI(){
 let f=field;if(!f)return;
 const cmd=$('command');
 if(f.done){cmd.innerHTML='<div class="report"><small>'+f.place+'</small><h2>'+(f.won?'Victory':'Withdrawal')+'</h2><p>'+f.done+'</p>'+btn(f.drill?'Return to title':'Return to campaign','leaveField()','gold')+'</div>';return}
 let a=strength(0),b=strength(1);
 cmd.innerHTML='<div class="top"><small>'+f.place+' · '+(f.sea?'Naval engagement':'Field battle')+'</small><div class="row"><strong style="color:#97d4ff">'+f.ours+' '+a+'%</strong><strong style="color:#ffac8f">'+f.theirs+' '+b+'%</strong></div><div class="bars"><div><i style="background:#75c9ff;width:'+a+'%"></i></div><div><i style="background:#e87c5c;width:'+b+'%"></i></div></div></div><div class="bottom"><div class="row">'+['Left','Center','Right'].map((n,i)=>btn(n,'sector('+i+')',i===f.lane?'active':'',!wing(i))).join('')+'</div><p>'+f.info+'</p><div class="row">'+btn(f.paused?(f.t?'Resume':'Start'):'Pause','pauseField()','gold')+btn(f.stance==='Advance'?'Hold line':'Advance','stance()')+btn(f.sea?'Broadside':f.kit[0].shell?'Howitzer':'Cannon','special(0)','',!!f.cd||!f.gun||f.paused)+btn(f.sea?'Close in':'Charge','special(1)','',!!f.cd||(!f.sea&&!f.horse)||f.paused)+'</div><div class="row"><small id="clock"></small>'+((f.drill&&!f.t)?btn(f.sea?'Land drill':'Naval drill','practice('+!f.sea+')'):'')+btn(f.drill?'Exit drill':f.t?'Retreat':'Cancel','withdraw()')+'</div></div>';clock()
}
function clock(){let f=field;if($('clock'))$('clock').textContent=Math.ceil(90-f.t)+'s · '+f.stance+(f.kit[0].radio?' · Radio':f.kit[0].phone?' · Telephone':f.kit[0].wire?' · Telegraph':'')+(f.cd?' · reload '+Math.ceil(f.cd)+'s':'')}
function pauseField(){field.paused=!field.paused;field.info=field.paused?'Orders paused.':'Gold marks your sector. ◆ means a squad has cover.';fieldUI()}
function sector(i){field.lane=i;fieldUI();paintField()}
function stance(){let f=field;f.stance=f.stance==='Advance'?'Hold':'Advance';f.info=f.stance==='Hold'?'Holding ground reduces incoming fire.':'Your line advances into firing range.';fieldUI()}
function target(u){if(!field.sea)return enemy(u);return field.units.filter(v=>v.side!==u.side&&v.hp>0).sort((a,b)=>Math.abs(a.lane-u.lane)-Math.abs(b.lane-u.lane))[0]}
function strike(u,v,d,heavy=false){
 if(!field.sea){
 v.sup=Math.min(65,v.sup+(heavy?42:13));
 if(heavy){let p=coverAt(v);if(p)p.hp=Math.max(0,p.hp-55);for(let t of field.units)if(t!==v&&t.side===v.side&&distance(t,v)<10)t.hp=Math.max(0,t.hp-d*.32)}
 }
 v.hp=Math.max(0,v.hp-d);u.flash=.28;
 fx.push({x:u.x??(u.lane-1)*28,y:u.y,X:v.x??(v.lane-1)*28,Y:v.y,t:0,heavy})
}
function wing(i){return field.units.find(u=>!u.side&&u.lane===i&&u.hp)}
function special(k){
 let f=field,u=wing(f.lane);if(f.paused||f.cd||!u)return;
 let v=target(u);if(!v)return;
 if(k&&(f.sea?Math.abs(u.y-v.y):distance(u,v))>38){f.info='Move closer before committing a charge.';fieldUI();return}
 f.cd=(k?8:11)-(f.kit[0].radio?4:f.kit[0].phone?3:f.kit[0].wire?2:0)-(f.kit[0].rapid?2:0);strike(u,v,k?23+Math.min(14,f.horse*3):19+Math.min(18,f.gun*4)+(f.kit[0].shell?9:0),true);
 if(k)u.y=Math.max(v.y+7,u.y-10);
 f.info=k?'Close assault committed.':'Heavy fire on the selected sector.';fieldUI()
}
function fieldStep(dt){
 let f=field;f.t+=dt;f.cd=Math.max(0,f.cd-dt);
 if(!f.sea)squadStep(f,dt);else for(let u of f.units){
 if(!u.hp)continue;let v=target(u);if(!v)break;
 u.flash=Math.max(0,u.flash-dt);u.fire-=dt;
 let dist=Math.abs(u.y-v.y),focus=!u.side&&u.lane===f.lane;
 if(dist>(f.sea?37:18)&&(u.side||f.stance==='Advance'))u.y+=(u.side?1:-1)*dt*(focus?3.7:2.8);
 if(dist<=(f.sea?50:31)&&u.fire<=0){
 u.fire=2.1+.24*u.lane+(u.side?.15:0);
 strike(u,v,(4+u.hp/u.max*3)*u.power*(f.kit[u.side].boat?1.18:1)*(f.kit[v.side].iron?.72:1)*(focus?1.32:1)*(u.side&&f.stance==='Hold'?.78:1))
 }}
 for(let x of fx)x.t+=dt;fx=fx.filter(x=>x.t<1.45);
 if(!wing(f.lane)){let next=f.units.find(u=>!u.side&&u.hp);if(next)f.lane=next.lane}
 let a=strength(0),b=strength(1);
 if(a<=10||b<=10||f.t>=90)finishField(a>b)
}
function fieldFrame(now){
 if(!field||field.done)return;
 let dt=Math.min(.08,(now-lastTime)/1000);
 if(dt>=.032){lastTime=now;if(!field.paused){fieldStep(dt);paintField();if(now-barTime>450){barTime=now;fieldUI();if(!field.drill&&!field.done&&field.t>=(field.saveAt||0)){field.saveAt=field.t+5;save()}}}}
 frameId=requestAnimationFrame(fieldFrame)
}
function withdraw(){if(field.civil&&!field.done){field.paused=true;if(confirm('Concede this district battle?'))finishField(false);else fieldUI();return}if(field.drill||!field.t)leaveField();else{field.paused=true;if(confirm('Withdraw and accept a campaign defeat?'))finishField(false);else fieldUI()}}
function finishField(won){
 let f=field;if(f.done)return;f.won=won;f.paused=true;
 f.done=f.drill?'Blue strength '+strength(0)+'% · Red strength '+strength(1)+'%. Your campaign is unchanged.':f.frontier?frontierResult(me,S.R[f.target],won):f.civil?civilResult(won):S.arrived?.route!=null?routeResult(won):attack(me,S.R[f.target],0,won,!!S.arrived);
 if(!f.drill){delete S.arrived;delete S.field;save()}fieldUI()
}
function leaveField(){
 let f=field;cancelAnimationFrame(frameId);field=null;backing(false);$("command").hidden=true;$('command').innerHTML='';
 if(f.drill){title();start.hidden=false;draw()}else{delete S.field;save();selected=f.target;hud.hidden=nav.parentElement.hidden=document.querySelector('.tools').hidden=false;focusAt(selected);openView(f.civil?'Laws':'Province')}
}
function paintField(){
 let f=field,g=ctx,top=H<540?70:100,bottom=H-(H<540?137:190),span=Math.max(105,bottom-top),width=Math.min(W,span*1.65);
 const project=(x,y,z=0)=>{let q=145/(192-y);return [W/2+x*width*q/145,top+span*(.12+.83*(y/(192-y)))-z*width*q/145]};
 let m=scene(g,project);g.save();
 let sky=g.createLinearGradient(0,0,0,top+span*.3);sky.addColorStop(0,'#63849a');sky.addColorStop(1,'#f5d5a0');g.fillStyle=sky;g.fillRect(0,0,W,H);
 for(let j=-10;j<=10;j++)m.peak(j*30,-22,0,36,12+9*Math.cos(j*5),'#819182','#647c79','#788580');
 let rnd=new D.Rng('ground'+f.place);
 for(let y=-5;y<135;y+=5){
 let col=f.sea?['#28546a','#305f73']:['#8d9958','#929d60'];m.poly(col[(y+5)/5%2],[-300,y,0],[300,y,0],[300,y+5,0],[-300,y+5,0]);
 for(let k=0;k<12;k++){let x=rnd.r(-110,110),v=rnd.r(y,y+5);m.line(f.sea?'#95c6ca7a':'#e4cc8366',1,[x,v,0],[x+3,v,0])}
 }
 if(!f.sea){
 countryScene(m,f);
 for(let j=0;j<28;j++){let x=rnd.r(-95,95),y=rnd.r(0,11);m.tree(x,y,rnd.r(.5,1.3))}
 for(let i=-2;i<=2;i++){let x=55+i*7;m.box(x,16,0,7,6,6,'#d8bf86','#d4b587');m.peak(x,16,6,5,4,'#b95d39','#824330','#b16045')}
 for(let j=0;j<20;j++)m.tree((j%2?1:-1)*rnd.r(48,79),j*5,.7)
 }
 flyover(m,f);
 for(let u of [...f.units].sort((a,b)=>a.y-b.y)){
 if(!u.hp)continue;
 let x=u.x??(u.lane-1)*28,y=u.y,c=u.side?'#d94a33':'#266ec1',front=u.side?'#922b20':'#153d80',dir=u.side?1:-1;
 if(!u.side&&u.lane===f.lane)m.line('#ffdb70',3,[x-11,y+6,0],[x+11,y+6,0]);
 if(f.sea){if(f.kit[u.side].carrier&&u.lane===1){
 m.box(x,y,0,25,8,4,'#98a1a5','#394a54');m.box(x,y,4,29,9,1,'#6d797d','#333e44');m.box(x-5,y-3,5,6,2,4,'#b7bfb9','#4e5e66');m.line('#fff3c6',1,[x-13,y,5.2],[x+13,y,5.2]);m.flag(x-6,y-2,9,c,6)
 }else if(f.kit[u.side].iron){m.box(x,y,0,19,6,4,'#8b9b9f','#333e44');m.box(x,y,4,8,4,3,'#657176','#49555b');m.box(x-2,y,7,2,2,7,'#363636','#464645');m.flag(x+5,y,4,c,10)}else m.ship(x,y,1.22,c);if(u.hp>u.max*.55)m.ship(x-7,y+5,.63,c)}
 else{
 if(!u.team&&f.kit[u.side].motor)motorColumn(m,x+12,y,dir,f.kit[u.side],c);
 for(let j=0;j<Math.ceil(u.size*u.hp/u.max);j++){
 let a=x+(u.team?slots[j][1]*.38:(j%6-2.5)*3.1),b=y+(u.team?slots[j][0]*.31*dir:Math.floor(j/6)*3.5);
 m.box(a,b,0,1.25,1,1.7,'#37342a','#353231');m.box(a,b,1.7,1.9,1.25,2,c,front);
 m.box(a,b,3.7,1.2,1.1,1,'#f5cf9b','#cf9966');m.box(a,b,4.7,1.65,1.4,1.4,'#47433c','#26242b');
 m.line('#f7e3af',1,[a-.7,b+.7,3.6],[a+.7,b+.7,1.8]);m.line('#352a20',1.4,[a+1,b,2],[a+1,b+dir*4,4]);
 if(u.flash>.15)m.box(a+1,b+dir*4,4,1.5,1.5,1.6,'#ffffae','#ff9917')
 }
 if(!u.team)m.flag(x-10,y,0,c,11);
 if(!u.team&&u.lane===1&&f.kit[u.side].guns){m.box(x+9,y+5,0,4,3,2,'#5f4932');m.box(x+9,y+5+dir,2,2,f.kit[u.side].rapid?10:7,1.5,f.kit[u.side].shell?'#b58e48':'#343b40','#292d2e');for(let dx of [-2,2])m.box(x+9+dx,y+5,0,1,3,3,'#a87c49','#473829')}
 else if(!u.team&&u.lane!==1&&f.kit[u.side].horse){let a=x+10,b=y+4;for(let k of [-1,1])m.box(a+k,b,0,.7,1,3,'#543b29','#422a1d');m.box(a,b,2,3,5,2,'#875735','#61412d');m.box(a,b+dir*2,3,2,2,2.6,'#976643','#69402a');m.box(a,b,4,2,2,3,c,front);m.box(a,b,7,1.6,1.6,1.4,'#25242b','#24242a')}
 }
 let [px,py]=project(x,y,f.sea?22:u.team?10:14);
 if(u.team){g.fillStyle='#101f27dc';g.fillRect(px-13,py-10,26,14);g.fillStyle=u.side?'#ff9976':'#99dbff';g.font='bold 11px system-ui';g.textAlign='center';g.fillText(Math.ceil(u.size*u.hp/u.max)+(coverAt(u)?' ◆':''),px,py+1);continue}g.fillStyle='#142634';g.fillRect(px-22,py,44,5);g.fillStyle=u.side?'#ff8360':'#80cfff';g.fillRect(px-21,py+1,42*u.hp/u.max,3)
 }
 for(let p of fx){
 let k=Math.min(1,p.t/.5),[x,y]=project(D.lerp(p.x,p.X,k),D.lerp(p.y,p.Y,k),3+Math.sin(k*Math.PI)*(p.heavy?16:4));
 g.fillStyle=k<1?'#ffce69':'rgba(242,229,205,'+Math.max(0,1.35-p.t)*.7+')';g.beginPath();g.arc(x,y,k<1?3:(p.heavy?23:11)*p.t,0,Math.PI*2);g.fill()
 }
 g.restore()
}

// Vehicle silhouettes use the same world projection and unit positions as infantry.
function motorColumn(m,x,y,d,k,c){
 for(const side of [-1,1])m.box(x+side*2.4,y,0,1.3,8,1.6,'#353b36','#222825');
 m.box(x,y,1,5.5,7,2,'#818265','#4b5041');
 m.box(x,y,3,3.8,3.2,1.4,'#777f60','#373f32');
 m.line(c,2,[x-1.6,y+1.65,3.5],[x+1.6,y+1.65,3.5]);
 if(k.tank)m.line('#202722',3,[x,y,4],[x,y+d*7,4.3])
}
function flyover(m,f){
 f.kit.forEach((k,i)=>{
 if(!k.air||(f.sea&&!k.carrier))return;
 const dir=i?-1:1,x=dir*((f.t*(k.jet?46:24)+i*63)%210-105),y=34+i*30,z=23+Math.sin(f.t*1.5)*2;
 const body=i?'#ae5040':'#3c658f',sweep=k.jet?6:1;
 m.poly('#afb7ad',[x+2*dir,y,z],[x-sweep*dir,y-10,z+1],[x-(sweep+2)*dir,y-10,z],[x-3*dir,y,z],[x-(sweep+2)*dir,y+10,z],[x-sweep*dir,y+10,z+1]);
 m.box(x,y,z,12,1.8,1.4,body,'#383c3d');m.box(x+dir,y,z+1,3,1.3,1.3,'#b3dee1','#536674');
 m.poly(body,[x-6*dir,y,z],[x-6*dir,y,z+4],[x-3*dir,y,z+1]);
 if(!k.jet)m.line('#f4edd477',2,[x+6*dir,y-3*Math.cos(f.t*25),z-3*Math.sin(f.t*25)],[x+6*dir,y+3*Math.cos(f.t*25),z+3*Math.sin(f.t*25)])
 })
}
