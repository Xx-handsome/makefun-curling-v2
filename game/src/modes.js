// Targets are measured from the centre of the delivered stone.
const puzzles=[
 ['Dead centre',970,400,[]],
 ['High guard',730,318,[[970,400]]],
 ['Back pocket',1070,492,[[820,340],[920,390]]],
 ['Split the gap',980,385,[[730,280],[740,462]]],
 ['Wing draw',954,252,[[770,374],[920,350],[1050,318]]],
 ['Thread the needle',1030,441,[[702,347],[846,478],[926,362],[1100,411]]]
]
let puzzle=-1,earned=0,tutorial=true
const stars=puzzles.map(()=>0)
try{
 const saved=JSON.parse(localStorage.getItem('hammer.targets'))
 stars.forEach((_,i)=>{if([1,2,3].includes(saved?.[i]))stars[i]=saved[i]})
 tutorial=!localStorage.getItem('hammer.coached')
}catch{}
function startPuzzle(i){
 reset()
 ladder=false;puzzle=i
 rocks=puzzles[i][3].map(([x,y])=>stone(1,x,y))
 announcement='Land inside the gold target. Closer earns more stars.'
}
function finishPuzzle(){
 const [,x,y]=puzzles[puzzle]
 const miss=rocks.includes(active)?Math.hypot(active.x-x,active.y-y):Infinity
 earned=[60,36,16].filter(r=>miss<=r).length
 stars[puzzle]=Math.max(stars[puzzle],earned)
 try{localStorage.setItem('hammer.targets',JSON.stringify(stars))}catch{}
 phase='result'
 announcement=Number.isFinite(miss)?Math.round(miss)+' units from centre':'Stone removed'
}
function tealChance(){
 const lead=score[0]-score[1]
 if(historyRows.length===4)return lead===0?50:lead>0?100:0
 const margin=lead+(hammer===0?.45:-.45)
 return Math.round(100/(1+Math.exp(-1.35*margin/Math.sqrt(4-historyRows.length))))
}

// Capture at 60 Hz. Playback reads immutable snapshots at half speed.
let film=[],cursor=-1,steps=0
function snapshot(){
 film.push({time:iceTime,wet:patches.length,stones:rocks.map(r=>({...r})),focus:{...active},brush:sweeping(),
  marks:trail.slice(),snow:spray.map(p=>({...p}))})
}
function replayAvailable(){
 return film.length>1&&!paused&&['aim','thinking','settled','summary','result','between','final'].includes(phase)
}
function replayFrame(){
 return cursor<0?null:film[Math.floor(cursor)]
}
function toggleReplay(){
 cursor=cursor>=0||!replayAvailable()?-1:0
}
function playFilm(seconds){
 cursor+=seconds*30
 if(cursor>=film.length)cursor=-1
}
