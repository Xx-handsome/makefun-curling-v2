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
 if(!['menu','final','between'].includes(phase))paused=!paused
 holding=brushing=armed=false
}
onpointermove=e=>{
 if(shot||paused||phase!=='aim')return
 const {x,y}=point(e)
 if(e.pointerType==='touch'&&!armed)return
 if(!armed&&(e.buttons!==0||x<625||y<160||y>640))return
 if(y>=140&&y<=660)aim=Math.max(-.43,Math.min(.43,Math.atan2(y-400,Math.max(240,x-115))))
 dirty=true
}
onpointerdown=e=>{
 if(shot||e.button!==0)return
 unlock();dirty=true
 const {x,y}=point(e)
 if(phase==='menu'){
  if(x>=70&&x<=592){
   if(y>=399&&y<=438)difficulty=Math.floor((x-70)/176)
   if(y>=468&&y<=553)startMatch()
   if(y>=571&&y<=639)startMatch(true)
  }
  return
 }
 if(paused&&x>=466&&x<=645&&y>=473&&y<=519){home();return}
 if(y<135&&x>1060){
  if(y<74)muted=!muted
  else togglePause()
 }else if(paused||['menu','summary','final','between'].includes(phase))advance()
 else if(phase==='aim'){
  if(y>=718&&x>=977)deliver()
  else if(y>=729&&y<=768&&x>=33&&x<384)preset(Math.floor((x-33)/117))
  else if(y>710&&x>=720&&x<970)curl(x<840?-1:1)
  else if(y>710&&x>=400&&x<700)adjust((x-405)/2.88-weight)
  else if(y>140&&y<660){
   armed=true
   svg.setPointerCapture(e.pointerId)
   onpointermove(e)
  }
 }else if(phase==='slide'&&!team){
  if(y>=710&&x>=970)tapSweep=!tapSweep
  else brushing=true
 }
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
  if(k==='t'&&phase==='menu')startMatch(true)
  if(k==='q'&&paused)home()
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
onpointercancel=onblur=()=>{sMode=null;holding=brushing=armed=false}
function frame(now){
 if(!paused&&!['summary','final','between','menu','aim'].includes(phase)){
  acc+=Math.min(.08,(now-last)/1000)
  while(acc>=dt){tick();acc-=dt}
  dirty=true
 }
 last=now
 if(dirty){
  surface.setAttribute('transform',camera())
  live.innerHTML=liveFrame()
  if(previous!==announcement){bannerTime=now;previous=announcement}
  const elapsed=now-bannerTime
  if(elapsed<320)live.querySelector('#comment')?.animate([{opacity:0},{opacity:1}],{duration:320,delay:-elapsed})
  sound(!paused&&phase==='slide'?Math.hypot(active.u,active.v):0,!paused&&sweeping())
  dirty=false
 }
 requestAnimationFrame(frame)
}
svg.innerHTML=render()
let previous='',bannerTime=0
const surface=svg.querySelector('#surface')
const live=svg.querySelector("#live")
if(!shot)requestAnimationFrame(frame)
