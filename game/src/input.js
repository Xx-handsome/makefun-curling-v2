const svg=document.querySelector('svg')
let armed=false,sMode=null,last=0,acc=0,dirty=true
function point(e){
 return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
}
function adjust(n){weight=Math.min(100,Math.max(10,weight+n))}
function curl(n){
 if(spin!==n)aim-=n*.12
 spin=n
}
function togglePause(){
 if(!['menu','final'].includes(phase))paused=!paused
 holding=brushing=armed=false
}
onpointermove=e=>{
 if(shot||paused||phase!=='aim')return
 const {x,y}=point(e)
 if(y>=140&&y<=660)aim=Math.max(-.43,Math.min(.43,Math.atan2(y-400,Math.max(240,x-115))))
 dirty=true
}
onpointerdown=e=>{
 if(shot||e.button!==0)return
 unlock();dirty=true
 const {x,y}=point(e)
 if(phase==='menu'&&y>=474&&y<=513&&x>=100&&x<652){
  difficulty=Math.floor((x-100)/184)
  return
 }
 if(y<135&&x>1060){
  if(y<74)muted=!muted
  else togglePause()
 }else if(paused||['menu','summary','final'].includes(phase))advance()
 else if(phase==='aim'){
  if(y>=729&&y<=768&&x>=33&&x<384)preset(Math.floor((x-33)/117))
  else if(y>710&&x>=720&&x<970)curl(x<840?-1:1)
  else if(y>710&&x>=400&&x<700)adjust((x-405)/2.88-weight)
  else armed=true
 }else if(phase==='slide')brushing=true
}
onpointerup=()=>{
 if(armed&&!paused&&phase==='aim')deliver()
 armed=brushing=false
}
onwheel=e=>{
 if(!shot&&!paused&&phase==='aim'){adjust(-Math.sign(e.deltaY)*2);dirty=true}
}
onkeydown=e=>{
 if(shot)return
 const k=e.key.toLowerCase()
 dirty=true
 if(!e.repeat){
  unlock()
  if(k==='s')sMode=paused?null:phase
  if(['1','2','3'].includes(k)&&!paused){
   if(phase==='menu')difficulty=Number(k)-1
   if(phase==='aim')preset(Number(k)-1)
  }
  if(k==='m')muted=!muted
  if(['p','escape','h'].includes(k))togglePause()
  if(k==='r'&&paused){reset();return}
  if(k==='enter'){advance();return}
 }
 if(paused)return
 if(phase==='aim'){
  if(k==='a'||k==='d')curl(k==='a'?-1:1)
  if(k==='w'||(k==='s'&&sMode==='aim'))adjust(k==='w'?1:-1)
  if(k==='arrowup'||k==='arrowdown')aim+=k==='arrowup'?-.005:.005
  if(k===' '&&!e.repeat)armed=true
 }else if(k==='s'&&phase==='slide'&&sMode==='slide'&&!e.repeat)holding=true
}
onkeyup=e=>{
 if(e.key.toLowerCase()==='s'){holding=false;sMode=null}
 if(e.key===' '&&armed)onpointerup()
}
onblur=()=>{sMode=null;holding=brushing=armed=false}
function frame(now){
 if(!paused&&!['summary','final','menu','aim'].includes(phase)){
  acc+=Math.min(.08,(now-last)/1000)
  while(acc>=dt){tick();acc-=dt}
  dirty=true
 }
 last=now
 if(dirty){
  live.innerHTML=liveFrame()
  sound(!paused&&phase==='slide'?Math.hypot(active.u,active.v):0,!paused&&sweeping())
  dirty=false
 }
 requestAnimationFrame(frame)
}
svg.innerHTML=render()
const live=svg.querySelector("#live")
if(!shot)requestAnimationFrame(frame)
