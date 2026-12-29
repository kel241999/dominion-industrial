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
function relief(g){
 if(!tilted)return;
 let m=scene(g,(x,y,z)=>[x,y-z*1.08]);
 for(let c of G.land.slice().sort((a,b)=>a.y-b.y)){
 if(Math.abs(c.x-cx)>W/scale/2+180||Math.abs(c.y-cy)>H/scale+160)continue;
 let r=S.R[c.r],n=S.N[r.owner],capital=n?.cap===c.r;
 if(scale>.38)for(let p of c.dec){
 let {x,y,s}=p;
 if(c.terr==='mount'||c.terr==='hills'){let h=c.terr==='mount'?28:13;m.peak(x,y,0,13*s,h*s,'#c8bc9e','#696e63','#898f7e');if(h>20)m.peak(x,y,h*s*.7,4*s,h*s*.32,'#fff8dc','#c6d2cf','#e1e0cb')}
 else if(c.terr==='forest'||p.v===2)m.tree(x,y,s);
 else if(r.res==='Grain'){for(let j=0;j<4;j++)m.line(j%2?'#b5944c':'#e5c271',1.8,[x-5,y+j*2,0],[x+4,y+j*2+2,0])}
 }
 if(!n||scale<.42)continue;
 let x=c.x,y=c.y;
 if(capital||r.fort||scale>.85){
 let count=capital?Math.min(12,4+n.mills):2;
 for(let j=0;j<count;j++){let a=x+(j%4-1.5)*9,b=y+Math.floor(j/4)*8+7;m.box(a,b,0,7,6,6,'#cda476','#dfc49d');m.peak(a,b,6,5,4,'#b1593f','#713b31','#96513c')}
 if(capital){m.box(x-16,y-5,0,15,9,11,'#ae7350','#92553b');m.box(x-20,y-6,11,4,4,16,'#392e27','#a15e45');m.box(x-12,y-6,11,4,4,11,'#392e27','#9e6044');m.flag(x+13,y+8,8,n===me?'#ffcb57':n.col,17)}
 if(r.fort){for(let k of [-1,1])m.box(x+13*k,y+19,0,6,7,8+r.fort,'#e9d4a5','#897c66');m.box(x,y+19,0,22,4,6,'#d6c7a1','#a29376')}
 }
 }
 if(scale>.45)for(let l of G.lanes){let a=G.land[l.a],b=G.land[l.b];m.ship((a.x+b.x+2*l.cx)/4,(a.y+b.y+2*l.cy)/4,1.1,'#be503a')}
}
