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
 if(cursor>=0||shot||paused||phase!=='aim')return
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
 if(cursor>=0){toggleReplay();return}
 if(replayAvailable()&&x>=49&&x<=245&&y>=604&&y<=647){toggleReplay();return}
 if(phase==='targets'){
  if(y>631){home();return}
  const col=Math.floor((x-160)/320),row=Math.floor((y-225)/183)
  if(col>=0&&col<3&&row>=0&&row<2)startPuzzle(row*3+col)
  return
 }
 if(phase==='result'){
  if(y<680)return
  if(x<480)startPuzzle(puzzle)
  else if(x>800)phase='targets'
  else startPuzzle((puzzle+1)%6)
  return
 }
 if(phase==='menu'){
  if(x>=70&&x<=592){
   if(y>=399&&y<=438)difficulty=Math.floor((x-70)/176)
   if(y>=468&&y<=553)startMatch()
   if(y>=565&&y<=623)startMatch(true)
   if(y>=634&&y<=695)phase='targets'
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
  else if(y>=729&&y<=768&&x>=33&&x<401)preset(Math.floor((x-33)/92))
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
 if(cursor<0&&!shot&&!paused&&phase==='aim'){adjust(-Math.sign(e.deltaY)*2);dirty=true}
}
onkeydown=e=>{
 if(shot)return
 const k=e.key.toLowerCase()
 dirty=true
 if(!e.repeat){
  unlock()
  if(cursor>=0){toggleReplay();return}
  if(k==='v'&&replayAvailable()){toggleReplay();return}
  if(phase==='targets'){
   if(/^[1-6]$/.test(k))startPuzzle(+k-1)
   else if(k==='escape')home()
   return
  }
  if(phase==='result'){
   if(k==='enter')startPuzzle((puzzle+1)%6)
   if(k==='r')startPuzzle(puzzle)
   if(k==='escape')phase='targets'
   return
  }
  if(phase==='menu'&&k==='c'){phase='targets';return}
  if(k==='s')sMode=paused?null:phase
  if(['1','2','3','4'].includes(k)&&!paused){
   if(phase==='menu'&&k!=='4')difficulty=Number(k)-1
   if(phase==='aim')preset(Number(k)-1)
  }
  if(k==='t'&&phase==='menu')startMatch(true)
  if(k==='q'&&paused)home()
  if(k==='m')muted=!muted
  if(['p','escape','h'].includes(k))togglePause()
  if(k==='r'&&paused){puzzle>=0?startPuzzle(puzzle):reset();return}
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
 if(cursor>=0){
  playFilm(Math.min(.08,(now-last)/1000));dirty=true
 }else if(!paused&&!['targets','result','summary','final','between','menu','aim'].includes(phase)){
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
