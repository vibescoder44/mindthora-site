'use strict';
(()=>{
 const canvas=document.getElementById('waves'), ctx=canvas.getContext('2d');
 if(!ctx)return;
 let size=0,h=0,grad,points=[],loop=0,seen=true,startTime=null;
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const {exp,sin,cos,PI}=Math;
 function resize(){
  const dpr=Math.min(devicePixelRatio||1,2);
  size=canvas.offsetWidth;h=canvas.offsetHeight;
  canvas.width=size*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
  grad=ctx.createLinearGradient(0,0,size,0);
  ['#66e4dc','#44f8ce','#7affcf','#3cd1c0','#6ce5fa','#54aadd','#92fbe3'].forEach((c,i)=>grad.addColorStop(i/6,c));
  let seed=1351;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  points=Array.from({length:Math.round(size*.29)},()=>[rand(),rand(),rand(),rand()]);
  draw(0)
 }
 function draw(t){
  if(!size||!h)return;
  ctx.clearRect(0,0,size,h);
  const scale=size>=1100?Math.min(h*.64,size*.32+62):Math.min(h*.54,size*.265+56),mobile=size<600;
  const count=Math.min(470,Math.max(210,Math.round(size/3)));
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=grad;
  const bell=x=>exp(-x*x);
  for(let band=0;band<2;band++){
   const number=band?46:28;
   for(let k=0;k<number;k++){
    const f=k/(number-1),p=f*PI,position=band?1:-1;
    const a=.06+f*.21+.017*sin(t+f*3),b=.81+f*.21+.02*sin(t*.8+f*3);
    const left=band?.52+.32*cos(p+.4):.38+.16*sin(2*p+.3);
    const right=band?.51-.28*cos(p+.43):.58+.26*cos(1.5*p);
    const mid=band?.26+.09*cos(p*1.8):.23+.14*sin(1.2*p);
    const zoom=mobile?.74:1;
    ctx.beginPath();for(let i=0;i<=count;i++){
     let x=i/count;
     let line=mid+.052*sin(12*x+3*f+t*.45+band*4)+left*bell((x-a)/(.175*zoom))+right*bell((x-b)/(.162*zoom));
     line+=.092*sin(9*x+f*5+position*2+t*.45)-f*.19;
     const y=h-scale*(line+(band?-.04:.12));
     if(!i)ctx.moveTo(0,y);else ctx.lineTo(size*x,y)
    }
    const strength=band?.18+.46*(1-f)**3+.1*cos(p*2):.09+.23*(1-f)**2;
    if(k<3){ctx.globalAlpha=strength*.08;ctx.lineWidth=12-k*2;ctx.stroke()}
    ctx.globalAlpha=strength;ctx.lineWidth=k===0?1.35:.86;ctx.stroke()
   }
  }
  ctx.fillStyle=grad;
  for(const [x,y,r,s] of points){
   const spread=.18+.92*Math.abs(x-.5)*2;
   const cy=h-scale*y*spread*1.38;
   const cx=x*size+6*sin(t+s*8);
   ctx.globalAlpha=.19+r*.55;
   ctx.beginPath();ctx.arc(cx,cy,(s**3)*1.45+.3,0,PI*2);ctx.fill();
   if(s>.92){ctx.globalAlpha=.09;ctx.beginPath();ctx.arc(cx,cy,5,0,PI*2);ctx.fill()}
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
 }
 let last=0;
 function animate(ms){
  if(startTime===null)startTime=ms;
  const elapsed=(ms-startTime)/4800;
  if(elapsed>=1){draw(0);return}
  if(ms-last>65){last=ms;draw(.58*sin(elapsed*PI)**2)}
  loop=requestAnimationFrame(animate)
 }
 function sync(){cancelAnimationFrame(loop);if(seen&&!quiet.matches&&!document.hidden)loop=requestAnimationFrame(animate);else draw(0)}
 new ResizeObserver(resize).observe(canvas);resize();
 new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()}).observe(canvas);
 document.addEventListener('visibilitychange',sync);quiet.addEventListener('change',sync);sync()
})();
