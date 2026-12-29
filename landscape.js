// Orthographic height field. Back-to-front column rasterization gives ridges
// actual occlusion. The coast and province boundaries stay at map level.
function buildLandscape({w,h,mask,seed,biomes}){
 const size=w*h,dist=new Uint8Array(size),height=new Float32Array(size),out=new Uint8ClampedArray(size*4);
 let state=seed|1;
 function random(){state=Math.imul(state,1664525)+1013904223|0;return (state>>>0)/4294967296}
 const grid=new Float32Array(65536);
 for(let i=0;i<grid.length;i++)grid[i]=random();
 function noise(x,y){
 const a=x|0,b=y|0;
 let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);
 const i=(a&255)+((b&255)<<8),j=((a+1)&255)+((b&255)<<8);
 return (grid[i]*(1-u)+grid[j]*u)*(1-v)+(grid[(i+256)&65535]*(1-u)+grid[(j+256)&65535]*u)*v
 }
 // Two distance passes for shoals and tapering terrain.
 for(let i=w;i<size;i++){
 const m=mask[i];
 dist[i]=m!==mask[i-1]||m!==mask[i-w]?0:Math.min(180,dist[i-1]+1,dist[i-w]+1)
 }
 for(let i=size-w-1;i>=0;i--){
 const m=mask[i],t=biomes[m],d=dist[i]=m!==mask[i+1]||m!==mask[i+w]?0:Math.min(dist[i],dist[i+1]+1,dist[i+w]+1);
 if(!m)continue;
 const x=i%w,y=i/w|0;
 const a=noise(x*.026,y*.026),b=noise(x*.073,y*.073),c=noise(x*.18,y*.18);
 const ridge=1-Math.abs(a*1.6+b*.4-1);
 const taper=Math.min(1,d/38);
 height[i]=Math.min(d*.86,taper*(t[3]*(ridge*ridge*.62+b*.25+c*.13)+.55*random()))
 }
 for(let x=0;x<w;x++){
 let last=-1,horizon=0;
 for(let y=0,i=x;y<h;y++,i+=w){
 const m=mask[i],t=biomes[m],d=dist[i],z=height[i];
 let r,g,b;
 const cloud=noise(x*.012,y*.012)*.65+noise(x*.04,y*.04)*.35;
 const grain=random()-.5;
 if(!m){
 const surf=noise(x*.048,y*.43);
 const shoal=1/(1+d*.055),light=(cloud-.5)*28+(surf-.5)*9+grain*3;
 r=12+shoal*25+light*.5;g=44+shoal*103+light;b=64+shoal*92+light;
 if(d<2||d<7&&surf>.8){r+=80;g+=59;b+=46}
 }else{
 const dx=(height[i+1]-height[i-1])*.5||0,dy=(height[i+w]-height[i-w])*.5||0;
 const sun=(.9+dx*.75+dy*.48)/Math.sqrt(1+dx*dx+dy*dy);
 const shadow=horizon>z+2?.78:1;
 const bright=shadow*(.53+sun*.61);
 const speck=grain*20+(cloud-.5)*45+noise(x*.23,y*.23)*10;
 let grass=0;
 if(t[4]&&d>4){
 const a=(x+y*.35)/14|0,j=(y-x*.35)/7|0;
 grass=grid[(a*91+j*37)&65535]*41-22;
 if(((x+y*.35)|0)%14===0)grass-=20
 }
 r=t[0]+grass;g=t[1]+grass*.72;b=t[2]+grass*.32;
 if(z>15){const k=Math.min(1,(z-15)/12);r+=(148-r)*k;g+=(138-g)*k;b+=(118-b)*k}
 if(z>27+cloud*8+grain*6){r=229;g=235;b=229}
 if(d<3&&t[5]){r+=33;g+=25;b+=12}
 r=r*bright+speck;g=g*bright+speck;b=b*bright+speck;
 }
 horizon=Math.max(z,horizon-.72);
 const top=y-Math.round(z);
 for(let v=Math.min(last+1,top);v<=top;v++){
 const j=(v*w+x)*4;out[j]=r;out[j+1]=g;out[j+2]=b;out[j+3]=255
 }
 last=top
 }
 }
 return out
}
if(typeof module!=='undefined')module.exports=buildLandscape;
else self.onmessage=e=>{const data=buildLandscape(e.data);self.postMessage(data,[data.buffer])}
