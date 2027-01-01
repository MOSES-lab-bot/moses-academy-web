export function paint(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const scale=Math.min(2,devicePixelRatio,2400/w)
 canvas.width=w*scale; canvas.height=h*scale
 const c=canvas.getContext('2d');c.scale(scale,scale)
 let seed=170
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const grad=(y,z,colors)=>{let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const fill=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 const sea=h*.819,sun=w*(w<680?.68:.76),sy=h*.689
 fill(grad(0,sea,['#faf8f3','#fcf6eb','#fbead9','#ffd1ad']),0,0,w,h)
 const glow=c.createRadialGradient(sun,sy,5,sun,sy,w*.37)
 glow.addColorStop(0,'#fff4d4');glow.addColorStop(.27,'#ffd097aa');glow.addColorStop(1,'#f6ada000')
 fill(glow,0,0,w,h)
 function oval(x,y,r,s,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,0,0,7);c.fill()}
 for(let i=0;i<53;i++){
   let x=rand()*w,y=sea*(.52+rand()*.46)
   for(let j=0;j<12;j++)oval(x+rand()*w*.13,y+rand()*5,rand()*w*.12,rand()*2,'#fffbf20e')
 }
 const R=Math.min(w,h)*.041
 oval(sun,sy,R,R,'#fffce3')
 function tree(x,y,s,col){
   c.fillStyle=col;c.beginPath();c.moveTo(x,y-s)
   for(let j=1;j<=10;j++){let b=j*s/10,t=b*.23*(.45+rand()*.6);c.lineTo(x+t,y-s+b);c.lineTo(x+t*.25,y-s+b*.95)}
   for(let j=10;j>=1;j--){let b=j*s/10;c.lineTo(x-b*.18*rand(),y-s+b);c.lineTo(x-b*.04,y-s+b*.78)}
   c.fill()
 }
 function ridge(points,color,bottom,rough,pines=0){
  let heights=[],n=points.length-1
  function segment(x,y,X,Y,amp){
   if(X-x<1.3){heights.push([x,y]);return}
   let mid=(x+X)/2,m=(y+Y)/2+amp*(rand()-.5)
   segment(x,y,mid,m,amp*.61);segment(mid,m,X,Y,amp*.61)
  }
  for(let i=0;i<n;i++)segment(w*i/n,points[i]*h,w*(i+1)/n,points[i+1]*h,rough*h)
  c.beginPath();c.moveTo(0,sea+1);for(let [x,y] of heights)c.lineTo(x,y);c.lineTo(w,heights.at(-1)[1]);c.lineTo(w,sea+1);c.closePath()
  c.fillStyle=grad(Math.min(...points)*h,sea,[color,bottom]);c.fill()
  if(pines)for(let [x,y] of heights)if(y<sea-2&&rand()>.14)tree(x,y+2,(rand()**3+.14)*pines*h,color)
 }
 ridge([.58,.62,.6,.68,.695,.74,.71,.73,.68,.73,.75,.68,.66,.61,.56],'#e7ab91','#fbdaba',.052)
 ridge([.69,.63,.685,.714,.735,.77,.751,.767,.79,.75,.77,.72,.682,.63,.645],'#c18e82','#f8c8ad',.032)
 ridge([.62,.677,.73,.72,.78,.794,.79,.81,.795,.777,.74,.763,.714,.701,.66],'#97797a','#efbaa4',.026)
 ridge([.687,.732,.753,.779,.784,.812,.84,.85,.84,.83,.793,.776,.745,.70,.68],'#726776','#ce9990',.021,.006)
 ridge([.66,.739,.752,.787,.818,.85,.85,.85,.85,.85,.827,.806,.79,.753,.727],'#534f60','#967c7c',.026,.012)
 fill(grad(sea,h,['#ffcda8','#efd2bb','#aca3a0']),0,sea,w,h-sea)
 c.save();c.beginPath();c.rect(0,sea,w,h-sea);c.clip(); c.translate(0,sea*2);c.scale(1,-1);c.globalAlpha=.33;c.drawImage(canvas,0,0,w,h);c.restore()
 for(let i=0;i<1750;i++){
  let y=rand()*(h-sea),x=rand()*w
  fill(rand()>.5?'#fff5d736':'#936d6b19',x,sea+y,rand()*(10+y*.27),rand()*1.1)
  if(i<260)fill('#fff5cc92',sun+(rand()-.6)*(18+y*.66),sea+y,rand()*19,rand()*1.8)
 }
 function shore(flip){
  c.save();if(flip){c.translate(w,0);c.scale(-1,1)}
  const end=flip?.24:.35
  for(let i=0;i<2;i++){
   const col=i?'#263641':'#46515b'
   for(let x=0;x<w*(end-i*.085);x+=.6){
    let t=1-x/(w*(end-i*.085)),a=h+2-t*h*(.118-i*.06),b=a-h*(.16+i*.02)*t**1.7+Math.sin(x*.039)*3*t
    fill(col,x,b,1.3,h-b);if(rand()>.45)tree(x,b+3,(rand()**3+.15)*h*.11*t,col)
   }
  }
  c.restore()
 }
 shore(false);shore(true)
 const bx=w*.597,by=h*.904
 c.fillStyle='#473c3e';c.beginPath();c.moveTo(bx-22,by-3);c.quadraticCurveTo(bx,by+1,bx+22,by-3);c.lineTo(bx+14,by+2);c.lineTo(bx-15,by+2);c.fill()
 oval(bx+3,by-6,2.5,5,'#453d40');oval(bx+3,by-12,1.9,2,'#453d40');oval(bx,by+5,18,1,'#714f475a')
 c.strokeStyle='#594941';c.lineWidth=1.4
 for(let [x,y,r] of [...(w>900?[[.264,.607,7],[.289,.588,5],[.302,.612,4],[.879,.559,5],[.896,.535,8]]:[[.108,.555,5],[.154,.542,4],[.88,.612,5]])]){
  x*=w;y*=h;c.beginPath();c.moveTo(x-r,y-r*.3);c.quadraticCurveTo(x,y,x,y+r*.48);c.quadraticCurveTo(x+r*.2,y-r*.1,x+r,y-r*.6);c.stroke()
 }
 const img=c.getImageData(0,0,canvas.width,canvas.height)
 for(let i=0;i<img.data.length;i+=4){let k=(rand()-.5)*7;for(let j=0;j<3;j++)img.data[i+j]+=k}
 c.putImageData(img,0,0)
}