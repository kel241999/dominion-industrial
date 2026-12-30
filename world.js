/* ==== world.js ==== Whose world this is. A Dominion world is invented from its seed: its countries, people, flags and history belong to nobody else.
   The real powers of 1850 are still here for anyone who asks for them. */
const made=()=>!!S?.rules&&S.rules.world==='own';
/* code that knows a real country by its number asks here first. In an invented world no country is one of them */
const hid=n=>made()?-1:n.i;
const FEM=new Set('Mira Ilse Selene Anika Yara Lena Nadia Vesna Imara Maren Odette Talia Zora Freya Petra Amara Dalia Ines Noor Sabine Tamsin Wren Xenia Adela Elara Hana'.split(' '));
const ownName=salt=>{const q=new D.Rng(S.seed+'/name/'+salt);return q.pick(D.FIRST)+' '+q.pick(D.LAST)};
const she=nm=>FEM.has(String(nm).split(' ')[0]),titled=(k,nm)=>({crown:she(nm)?'Queen':'King',auto:she(nm)?'Empress':'Emperor',rep:'President',fed:'First Minister',junta:'Marshal',soviet:'Chairman',experts:'Director'})[k];
const cropList=['Cotton','Sugar','Coffee','Tobacco','Indigo','Rice'];
/* which countries hold people in bondage when the world opens, and on what land */
const slaveLand=n=>made()?n.bond?'Its '+n.bond.toLowerCase()+' provinces':'':slaveryLaws[n.i]||'',cropOf=n=>made()?n.bond||'Cotton':crop[n.i]||'Cotton',heldAt=n=>made()?n.bonded||0:held[n.i]||0,yieldAt=n=>made()?n.bond?17:0:yieldOf[n.i]||0;
/* ---------- a century that never happened, on the morning it begins ---------- */
function inventWorld(){
 const q=new D.Rng(S.seed+'/own'),P=q.shuffle(powers),form=q.shuffle(['crown','crown','crown','crown','crown','crown','auto','auto','auto','auto','auto','rep','rep','rep','rep','rep','fed','fed','fed','junta']),bond=new Set(q.shuffle(S.N.map(n=>n.i)).slice(0,5));
 S.N.forEach((n,j)=>{
  const p=P[j],k=form[j],nm=ownName('ruler'+j),big=sim.own(n.i).length;
  Object.assign(n,{rg:k,gov:regimes[k][0],mills:p[4],army:p[5],fleet:G.land[n.cap].coast||sim.own(n.i).some(r=>G.land[r.id].coast)?p[6]:0,folk:[0,1,2,3,4,5].map(i=>ownName('folk'+j+'/'+i)),cash:650,research:65,iron:50,school:1,steam:1,loom:1,aid:1,press:1,rifles:1,shell:1,thresher:1,roads:2});
  if(bond.has(n.i)){n.bond=q.pick(cropList);n.bonded=400+q.i(0,22)*100}
  n.leader.nm=nm;n.fl=makeFlag(n,q);
  n.office={title:titled(k,nm),heir:ownName('heir'+j),due:600+(k==='rep'||k==='fed'?q.i(8,46):12*q.i(4,24)),term:k==='rep'||k==='fed'?48:0,round:0,shift:[0,0],mandate:1,vice:''};
  n.temper=.15+q.f()*.6;n.aim=null;n.strong=big+n.army*.5+n.mills*1.5+n.fleet*.6
 });
 for(const r of S.R)r.division=r.id===S.N[r.owner]?.cap?'Capital province':'Province'
}
/* the same for a country whether you read it on the way in or years later */
function portrait(n){
 const own=sim.own(n.i),L=own.map(r=>G.land[r.id]),part=t=>L.filter(c=>t.includes(c.terr)).length/Math.max(1,L.length),coast=L.filter(c=>c.coast).length/Math.max(1,L.length),near=sim.neigh(n.i).filter(i=>i>=0).map(i=>S.N[i]),rank=k=>1+sim.live().filter(b=>b[k]>n[k]).length;
 const land=part(['mount','hills'])>.42?'a high, stony country':part(['desert'])>.4?'a dry country of wells and long roads':part(['tundra'])>.35?'a cold northern country':part(['forest','marsh'])>.45?'a green country of forest and river':part(['farm','plains'])>.5?'broad farm country':'a country of many kinds of land';
 const sea=coast>.6?'with the sea on most sides':coast>.25?'with a good stretch of coast':coast?'with one window on the sea':'with no coast at all',best=rank('army')<4?'Its army is one of the strongest anywhere.':rank('mills')<5?'Its mills are the envy of its neighbors.':rank('fleet')<4&&n.fleet?'Few fleets are larger.':n.army<10?'Its army is small.':'';
 return D.cap(land)+' '+sea+'. '+(best?best+' ':'')+(near.length?(near.length===1?'One neighbor: ':near.length+' neighbors, ')+(near.length===1?near[0].short||near[0].name:'with '+(near.slice().sort((a,b)=>b.army-a.army)[0].short||near[0].name)+' the strongest')+'.':'No land neighbors.')+(n.bond&&!n.emancipated?' People are held in bondage on its '+n.bond.toLowerCase()+' land.':'')
}
/* how hard a start this is, from one to five, measured against everyone else in this world */
function hardship(n){const L=sim.live().map(b=>b.strong??b.army+b.mills).sort((a,b)=>b-a),i=L.indexOf(n.strong??n.army+n.mills);return 1+Math.min(4,Math.floor(i/L.length*5))}
/* ---------- flags ---------- */
function makeFlag(n,q){const pale=['#f4efe2','#f2c94c','#e9e2d0'],deep=['#1f2a33','#7a1f22','#1d3f6e','#1f5b45','#5a2a63'];return{p:q.i(0,11),a:n.col,b:q.pick(pale),c:n.col2||q.pick(deep),d:q.pick(deep),e:q.i(0,4)}}
function flagArt(f){
 const R=(c,x,y,w,h)=>'<path fill="'+c+'" d="M'+x+' '+y+'h'+w+'v'+h+'h'+-w+'z"/>',st=(x,y,r,c,k=5)=>'<path fill="'+c+'" d="M'+[...Array(k*2)].map((_,i)=>{const a=-Math.PI/2+i*Math.PI/k,q=i%2?r*.45:r;return(x+Math.cos(a)*q).toFixed(2)+' '+(y+Math.sin(a)*q).toFixed(2)}).join('L')+'z"/>',{a,b,c,d,e}=f;
 const mark=(x,y,r,col)=>[()=>st(x,y,r,col),()=>'<circle cx="'+x+'" cy="'+y+'" r="'+r*.8+'" fill="'+col+'"/>',()=>st(x,y,r,col,8),()=>'<path fill="'+col+'" d="M'+x+' '+(y-r)+'l'+r*.8+' '+r+'l'+-r*.8+' '+r+'l'+-r*.8+' '+-r+'z"/>',()=>'<path fill="none" stroke="'+col+'" stroke-width="'+r*.42+'" d="M'+(x-r*.8)+' '+(y+r*.5)+'l'+r*.8+' '+-r+'l'+r*.8+' '+r+'"/>'][e]();
 return[()=>R(a,0,0,30,20)+R(b,0,7,30,6),()=>R(a,0,0,10,20)+R(b,10,0,10,20)+R(c,20,0,10,20),()=>R(a,0,0,30,10)+R(b,0,10,30,10)+mark(15,10,4.6,c),()=>R(a,0,0,30,20)+R(b,8,0,4.4,20)+R(b,0,7.8,30,4.4),()=>R(a,0,0,30,20)+'<path stroke="'+b+'" stroke-width="4" d="M0 0l30 20M30 0L0 20"/>',()=>R(b,0,0,30,10)+R(c,0,10,30,10)+'<path fill="'+a+'" d="M0 0l13 10L0 20z"/>',()=>R(a,0,0,30,20)+mark(15,10,6,b),()=>R(c,0,0,30,20)+R(a,0,0,12,20)+mark(21,10,4.6,b),()=>R(a,0,0,30,20)+[0,1,2,3].map(i=>R(b,0,2.5+i*4.6,30,1.7)).join('')+R(d,0,0,13,11.4)+mark(6.5,5.7,3.6,b),()=>R(a,0,0,30,6.7)+R(b,0,6.7,30,6.6)+R(c,0,13.3,30,6.7),()=>R(a,0,0,30,20)+'<path fill="'+b+'" d="M0 20L30 0v5.4L8 20zM0 14.6L22 0h-8L0 9.4z"/>',()=>R(a,0,0,30,20)+R(c,0,0,30,3)+R(c,0,17,30,3)+mark(15,10,5,b)][f.p]()
}
/* ---------- the stage: invented shows for an invented world ---------- */
const showNames=['The Glass Harbor','A Winter Crown','The Lamplighters','Saltwind','The Ninth Daughter','Copper and Rose','The Night Ferry','The Long Table','Red Orchard','The Clockmaker’s Wife','Harvest of Stars','The Paper King','Bright Water','The Iron Garden','The Last Lantern','A Ship for Morning','The Quiet Drum','Seven Bridges','The Map of Rain','Hollow Bells'];
const showOf=i=>{const s=repertoire[i];if(!made())return s;const o=[...s];o[1]=['Baseball','Football','Games','Athletics'].includes(s[0])?['The national final','The harbor cup','The autumn games','The hundred metres'][i%4]:showNames[(D.hash(S.seed+'show')+i)%showNames.length];o[2]=['Baseball','Football','Games','Athletics'].includes(s[0])?'Athletes of '+(6+i%9)+' nations':ownName('show'+i);return o};
