// Orthographic atlas and perspective field share the same world-space meshes.
let tilted=true,field=null;
function tilt(){return tilted?.68:1}
function scene(g,project){
 function poly(color,...pts){g.fillStyle=color;g.beginPath();for(let v of pts)g.lineTo(...project(...v));g.closePath();g.fill()}
 function line(color,w,...pts){g.strokeStyle=color;g.lineWidth=w;g.beginPath();for(let v of pts)g.lineTo(...project(...v));g.stroke()}
 function box(x,y,z,w,d,h,top,front='#735441',side='#49392f'){
 let a=[x-w/2,y-d/2,z+h],b=[x+w/2,y-d/2,z+h],c=[x+w/2,y+d/2,z+h],e=[x-w/2,y+d/2,z+h],f=[c[0],c[1],z],u=[e[0],e[1],z];
 poly(side,b,c,f,[b[0],b[1],z]);poly(front,e,c,f,u);poly(top,a,b,c,e)
 }
 function peak(x,y,z,w,h,a,b,c){
 let t=[x,y,z+h],v=[x-w,y,z],l=[x,y+w*.7,z],r=[x+w,y,z];
 poly(c,v,[x,y-w*.7,z],r,t);poly(a,v,l,t);poly(b,l,r,t)
 }
 function tree(x,y,s){box(x,y,0,s,s,3*s,'#776246');peak(x,y,2*s,3*s,8*s,'#58804b','#264a3b','#40633d');peak(x,y,6*s,2*s,6*s,'#82a164','#335d47','#486e42')}
 function flag(x,y,z,c,size){line('#392f27',1,[x,y,z],[x,y,z+size]);poly(c,[x,y,z+size],[x+size*.67,y,z+size*.93],[x+size*.63,y,z+size*.58],[x,y,z+size*.65])}
 function ship(x,y,s,c){
 box(x,y,0,15*s,5*s,3*s,'#be8b58','#59392a','#38251e');
 for(let i of [-1,1]){let u=x+i*3.6*s;line('#3b2b24',1,[u,y,2*s],[u,y,15*s]);for(let z of [5,10])poly('#f9e9bb',[u-3*s,y,z*s],[u+3*s,y,z*s],[u+2*s,y,(z+4)*s],[u-2*s,y,(z+4)*s])}flag(x-3.6*s,y,14*s,c,4*s)
 }
 return {poly,line,box,peak,tree,flag,ship}
}
// Separate immutable geography from changes in control and moving markers.
const palette={mount:[105,119,87,55],hills:[129,142,89,27],farm:[167,159,87,6,1],forest:[55,100,67,13],desert:[198,165,105,10],marsh:[85,132,107,4],plains:[136,156,88,6],tundra:[161,168,151,18]};
let atlasCache=null;
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function trace(g,p){g.beginPath();for(const v of p)g.lineTo(v[0],v[1])}
function prepareAtlas(){
 if(atlasCache?.map===G)return;
 if(atlasCache&&atlasCache.seed===S.seed&&atlasCache.shape===S.shape&&atlasCache.count===G.land.length){atlasCache.map=G;atlasCache.key=null;return}
 atlasCache?.sheet?.remove?.();
 if(atlasCache?.worker)atlasCache.worker.terminate();
 const k=1.4,w=Math.round(G.W*k),h=Math.round(G.H*k);
 const cache=atlasCache={map:G,count:G.land.length,seed:S.seed,shape:S.shape,k,w,h,labels:new Map(),sprites:new Map()};
 if(typeof document.createElement!=='function')return;
 const flat=surface(w,h),g=flat.getContext('2d');
 g.scale(k,k);
 const biomes=[null];
 for(const c of G.land){
 const col=palette[c.terr].slice();col[5]=c.coast;biomes.push(col);
 trace(g,c.poly);g.fillStyle='rgb('+(c.r+1)+',0,0)';g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=1;g.stroke()
 }
 const rgba=g.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);
 for(let i=0;i<mask.length;i++)mask[i]=rgba[i*4+3]>125&&rgba[i*4]<=G.land.length?rgba[i*4]:0;
 const input={w,h,mask,seed:D.hash(S.seed),biomes};
 const finish=data=>{
 if(cache!==atlasCache)return;
 const img=g.createImageData(w,h);img.data.set(data);g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0);g.scale(k,k);
 cache.base=flat;cache.key=null;
 paintDetails(g);
 cache.worker?.terminate();cache.worker=null;
 if(!field)draw()
 };
 if(typeof Worker!=='undefined'){
 try{
 const worker=cache.worker=new Worker('landscape.js?v=21');
 worker.onmessage=ev=>finish(ev.data);
 worker.onerror=()=>{worker.terminate();cache.worker=null};
 worker.postMessage(input,[mask.buffer])
 }catch{}
 }else if(typeof buildLandscape==='function')finish(buildLandscape(input))
}
function paintDetails(g){
 const q=new D.Rng('woodland/'+S.seed);
 g.save();
 for(const c of G.land){
 if(c.terr==='desert'||c.terr==='mount')continue;
 for(const p of c.dec){
 const count=c.terr==='forest'?25:c.terr==='hills'?7:3;
 for(let j=0;j<count;j++){
 let x=p.x+q.r(-10,10),y=p.y+q.r(-8,8);
 if(!D.inPoly(c.poly,x,y))continue;
 let s=q.r(1.3,3.3);
 g.fillStyle='#152e256b';g.beginPath();g.ellipse(x+1.5*s,y,s*2,s*.65,.25,0,7);g.fill();
 g.fillStyle=q.pick(['#183a2e','#24513b','#344b2b']);g.beginPath();g.moveTo(x-s,y);g.lineTo(x,y-s*3);g.lineTo(x+s,y);g.fill();
 g.fillStyle=q.pick(['#687d39','#518052','#7a9541']);g.beginPath();g.moveTo(x-s,y-.4*s);g.lineTo(x,y-3*s);g.lineTo(x,y-s);g.fill()
 }
 }
 }
 g.lineJoin='round';g.lineCap='round';
 for(const r of G.rivers){trace(g,r.pts);g.lineWidth=3;g.strokeStyle='#273c3580';g.stroke();g.lineWidth=1.55;g.strokeStyle='#76b4bf';g.stroke()}
 for(const c of G.land)for(const e of G.adj[c.r]){
 if(e.sea||e.r<=c.r||c.terr==="mount"||G.land[e.r].terr==="mount")continue;
 const b=G.land[e.r];
 g.beginPath();g.moveTo(c.x,c.y);g.quadraticCurveTo((b.x+c.x)/2+q.r(-12,12),(b.y+c.y)/2+q.r(-12,12),b.x,b.y);
 g.strokeStyle='#4b311868';g.lineWidth=1.6;g.stroke();g.strokeStyle='#e3ca9590';g.lineWidth=.75;g.stroke()
 }
 g.restore()
}
function atlasSurface(){
 const a=atlasCache;
 const key=[tilted,layer,me.i,S.civic.war?.ids,S.R.map(r=>r.owner+':'+r.fort).join(','),S.N.map(n=>[n.cap,Math.min(3,Math.floor(n.mills/3)),n.grid]).join(',')].join('/');
 if(a.key===key)return a.sheet;
 if(typeof document.createElement!=='function')return null;
 a.sheet??=surface(a.w,a.h);
 const g=a.sheet.getContext('2d');
 g.setTransform(1,0,0,1,0,0);
 const natural=tilted&&!layer&&a.base;
 if(natural)g.drawImage(a.base,0,0);
 else{g.fillStyle='#12364b';g.fillRect(0,0,a.w,a.h)}
 g.scale(a.k,a.k);
 g.lineJoin='round';
 for(const l of G.lanes){
 const b=G.land[l.a],c=G.land[l.b];g.beginPath();g.moveTo(b.x,b.y);g.quadraticCurveTo(l.cx,l.cy,c.x,c.y);
 g.setLineDash([4,5]);g.lineWidth=1;g.strokeStyle='#c1e4df8c';g.stroke()
 }
 g.setLineDash([]);
 for(const c of G.land){
 const r=S.R[c.r],n=S.N[r.owner],rebels=S.civic.war?.ids.includes(r.id);
 trace(g,c.poly);g.closePath();g.globalAlpha=natural?(rebels?.75:.18):1;
 g.fillStyle=rebels?'#bd3528':layer?({Coal:'#677981',Iron:'#c6855e',Grain:'#cebc78'})[r.res]:n?.col||'#dfd6b6';g.fill();
 g.globalAlpha=1;g.strokeStyle='#14252666';g.lineWidth=.75;g.stroke()
 }
 for(const e of G.edges){
 const b=G.cells[e.a],c=G.cells[e.b];
 if(!b?.land&&!c?.land)continue;
 if(b?.land&&c?.land&&S.R[b.r].owner===S.R[c.r].owner)continue;
 trace(g,e.pts);g.strokeStyle='#122022b0';g.lineWidth=2.4;g.stroke();
 g.lineWidth=1.2;g.strokeStyle=b?.land&&c?.land?'#eddeb6c4':'#ffe6ae';g.stroke()
 }
 if(tilted){
 for(const c of G.land){
 const r=S.R[c.r],n=S.N[r.owner],s=n?.cap===c.r?1:r.fort?.75:.52;
 g.drawImage(citySprite(c,r,n),c.x-42.67*s,c.y-41.33*s,85.33*s,74.67*s)
 }
 const m=scene(g,(x,y,z)=>[x,y-z]);for(const l of G.lanes){
 const b=G.land[l.a],c=G.land[l.b];m.ship((b.x+c.x+2*l.cx)/4,(b.y+c.y+2*l.cy)/4,.92,'#9f4235')
 }
 }
 if(!a.mounted&&canvas.before&&a.sheet.style){
 Object.assign(a.sheet.style,{pointerEvents:'none',width:G.W+'px',height:G.H+'px',transformOrigin:'0 0',willChange:'transform'});
 a.sheet.setAttribute('aria-hidden','true');canvas.before(a.sheet);a.mounted=true
 }
 a.key=key;return a.sheet
}
function citySprite(c,r,n){
 const capital=n?.cap===r.id,level=capital?Math.min(3,Math.floor(n.mills/3)):0;
 const key=[capital,level,r.fort,!!n,!!n?.grid,c.r%5].join('/');
 const sprites=atlasCache.sprites;
 if(sprites.has(key))return sprites.get(key);
 const plate=surface(256,224),g=plate.getContext('2d');
 g.translate(128,124);g.scale(3,3);
 const m=scene(g,(x,y,z)=>[x,y-z*1.08]),q=new D.Rng('buildings'+key);
 function house(x,y,w,h,roof){
 m.poly('#17251f60',[x-w/2,y+2,0],[x+w/2,y+2,0],[x+w/2+h,y+h*.6,0],[x+w*.5+h,y-1,0],[x-w/2,y-2,0]);
 m.box(x,y,0,w,5,h,'#cbb28a','#e9d4a8','#988b74');
 m.poly(roof,[x-w*.65,y+3,h],[x+w*.65,y+3,h],[x+w*.55,y,h+3],[x-w*.55,y,h+3]);
 m.poly('#734737',[x-w*.65,y-3,h],[x+w*.65,y-3,h],[x+w*.55,y,h+3],[x-w*.55,y,h+3]);
 for(let j=-1;j<=1;j++)m.line(n?.grid?'#ffdb7c':'#383831',2,[x+j*w*.3,y+2.6,1],[x+j*w*.3,y+2.6,h-1])
 }
 if(capital){
 for(let j=0;j<2;j++){m.box(-10+j*5,-7,0,3,3,14+j*4,'#412f26','#884d32');m.box(-10+j*5,-7,14+j*4,4,4,1,'#1f282a','#503b32')}
 house(-6,-4,18,7,'#654739');m.box(9,-6,0,6,6,12,'#ead09e','#d0bb8e');m.peak(9,-6,12,5,10,'#71877b','#2b4846','#455e55')
 }
 for(let j=0;j<(capital?10+level*3:n?4:2);j++)house(capital?(j%5-2)*7+q.r(-1,1):(j%2-.5)*9+q.r(-3,3),capital?Math.floor(j/5)*6+2:Math.floor(j/2)*7+q.r(-3,2),q.r(4,6),q.r(3,6),q.pick(['#973f2a','#b3543a','#5f554c','#6a777a']));
 if(r.fort){m.box(0,22,0,19,3,4,'#ddc59e','#9c8a75');for(const x of [-10,10])m.box(x,22,0,4,5,6,'#eadbc4','#917359')}
 if(sprites.size>=42)sprites.delete(sprites.keys().next().value);sprites.set(key,plate);return plate
}
function drawAtlas(g,sliding){
 prepareAtlas();
 const a=atlasCache,sheet=sliding&&a.key?a.sheet:atlasSurface(),x0=cx-W/(2*scale),y0=cy-(H/2+18)/(scale*tilt()),sw=W/scale,sh=H/(scale*tilt());
 if(a.mounted){
 showGround(true);
 sheet.style.transform='translate3d('+(-x0*scale)+'px,'+(-y0*scale*tilt())+'px,0) scale('+scale+','+(scale*tilt())+')'
 }else if(sheet)g.drawImage(sheet,0,0,G.W,G.H);
 const visible=c=>c.x>x0-95/scale&&c.x<x0+sw+95/scale&&c.y>y0-65/scale&&c.y<y0+sh+65/scale;
 if(!active)return;
 const focus=G.land[selected];
 if(focus){trace(g,focus.poly);g.closePath();g.fillStyle='#ffdf751a';g.fill();g.strokeStyle='#fff1a7';g.lineWidth=2/scale;g.stroke()}
 tradeMap(g);drawDispatch(g);
 g.translate(cx,cy);g.scale(1/scale,1/(scale*tilt()));
 const X=c=>(c.x-cx)*scale,Y=c=>(c.y-cy)*scale*tilt();
 const used=[];
 g.textAlign='center';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#091a20ed';
 function label(c,s,offset,font,color,priority){
 const x=X(c),y=Y(c)+offset;
 let key=font+s,width=a.labels.get(key);g.font=font;
 if(!width){width=g.measureText(s).width/2+5;a.labels.set(key,width)}
 if(!priority&&used.some(b=>Math.abs(b.x-x)<width+b.width&&Math.abs(b.y-y)<16))return;
 used.push({x,y,width});g.fillStyle=color;g.strokeText(s,x,y);g.fillText(s,x,y)
 }
 for(const r of S.R)if(r.owner===-1&&visible(G.land[r.id])){
 const c=G.land[r.id];g.fillStyle='#ffeda6';g.beginPath();g.arc(X(c),Y(c),3,0,Math.PI*2);g.stroke();g.fill()
 }
 for(const n of sim.live().sort((a,b)=>(b===me)-(a===me))){
 const c=G.land[n.cap];if(!visible(c))continue;
 const color=n===me?'#ffdb88':'#fff8df',dy=tilted&&scale>.46?-15*scale-8:-9;
 label(c,(n===me?'★ ':'')+n.name,dy,scale<.5?'bold 11px Barlow Condensed,Arial Narrow,sans-serif':'bold 15px Barlow Condensed,Arial Narrow,sans-serif',color,n===me);
 if(scale>.78)label(c,n.city,dy-16,'12px system-ui','#fff6db',false)
 }
 if(scale>.74){
 for(const c of G.land){
 if(!visible(c)||S.N[S.R[c.r].owner]?.cap===c.r)continue;
 const r=S.R[c.r];
 // At regional scale prioritize the selected province and home territory.
 if(!r.island&&sliding&&scale<1.85&&r.id!==selected&&r.owner!==me.i&&r.owner!==-1)continue;
 if(r.island&&scale>1)label(c,S.N[r.owner]?.name||'Independent',-16*scale-6,'bold 11px Barlow Condensed,Arial Narrow,sans-serif','#ffe3a8',false);
 label(c,r.nm,16*scale+7,'bold 12px Barlow Condensed,Arial Narrow,sans-serif','#fff4d4',false)
 }
 }
}
