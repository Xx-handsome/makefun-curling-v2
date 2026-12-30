const shot=Number(new URLSearchParams(location.search).get('shot'))
if(shot>=2&&shot<=4){
 hammer=0;end=3;score=[3,2];historyRows=[[3,0],[0,2]]
 team=0;throws=7;prepare()
 announcement='Suggested Draw   •   Tap THROW or drag on ice and release'
 rocks=[[1,974,471],[0,1025,368],[1,876,302],[0,1102,454],[1,800,499],[0,921,546],[1,702,295]].map(([t,x,y],i)=>({...stone(t,x,y),angle:i*57}))
 if(shot===2){aim=-.08;weight=66}
 else{
  deliver()
  active.x=shot===3?891:769;active.y=409;active.angle=32
  announcement='Sweeping keeps the line straight and adds distance.'
  brushing=true
  burst(935,414,42)
  for(const p of spray){p.x+=p.u*.16;p.y+=p.v*.16}
  for(let i=96;i>=0;i--)trail.push({x:active.x-i*4,y:409+i*.09+i*i*.006})
  if(shot===3){
   snapshot();cursor=film.length-1
   announcement='Slow motion    /    Swept draw to the button'
  }
  if(shot===4){
   active.x=964;active.y=398;active.u=active.v=0
   spray=[];throws=12;trail=[];finishEnd()
  }
 }
}
