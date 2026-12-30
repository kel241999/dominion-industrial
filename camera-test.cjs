const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx,db=h.store;
vm.runInContext(`
const check=(ok,what)=>{if(!ok)throw Error(what)};
begin();openView('');canvas.setPointerCapture=()=>{};
let queued=0;requestAnimationFrame=()=>++queued;
function finger(id,x,y,t){return {clientX:x,clientY:y,pointerId:id,timeStamp:t}}
const a=canvas.onpointerdown,m=canvas.onpointermove,u=canvas.onpointerup;
let old=scale;
a(finger(1,135,400,0));a(finger(2,255,400,1));m(finger(2,315,400,12));m(finger(1,75,400,15));
check(queued===1&&scale>old,'pinch and coalescing');mapStep(16);
u(finger(1,75,400,18));u(finger(2,315,400,20));check(view==='','pinch tap');cancelMap();
a(finger(3,200,400,30));m(finger(3,150,400,45));u(finger(3,150,400,50));let x=cx;
mapStep(64);check(cx>x&&view==='','glide');
for(let i=1;i<95;i++)mapStep(64+16*i);
check(!velocity,'settling');
for(tilted of [true,false]){
 focusAt(me.cap);a(finger(5,W/2,H/2+18,3000));u(finger(5,W/2,H/2+18,3010));check(view==='Province'&&selected===me.cap,'hit test')
}
console.log('Pinch, coalescing, inertia and province picking passed')
`,c)
