const dt=1/120, radius=23, distance=s=>Math.hypot(s.x-970,s.y-400)
function stone(team,x=115,y=400){
 return {team,x,y,u:0,v:0,spin:0,angle:0}
}
function launch(team,aim,weight,spin){
 const s=stone(team), speed=Math.sqrt(210*(400+7*weight))
 s.u=speed*Math.cos(aim)
 s.v=speed*Math.sin(aim)
 s.spin=spin;s.rotation=spin
 return s
}
function glide(s,sweep){
 const speed=Math.hypot(s.u,s.v)
 if(!speed)return
 const next=Math.max(0,speed-105*dt*(sweep?.74:1))
 const turn=s.spin*dt*(.018+.22*Math.pow(1-Math.min(speed/455,1),2))*(sweep?.27:1)
 const heading=Math.atan2(s.v,s.u)+turn
 s.u=next*Math.cos(heading)
 s.v=next*Math.sin(heading)
 s.x+=s.u*dt
 s.y+=s.v*dt
 s.angle=(s.angle+(s.rotation||0)*speed*dt*.62)%360
}
function collide(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
 if(d>=46||!d)return
 const x=dx/d,y=dy/d, overlap=(46-d)/2
 a.x-=x*overlap;a.y-=y*overlap
 b.x+=x*overlap;b.y+=y*overlap
 const impulse=.965*((a.u-b.u)*x+(a.v-b.v)*y)
 if(impulse<=0)return
 a.u-=x*impulse;a.v-=y*impulse
 b.u+=x*impulse;b.v+=y*impulse
 a.hit=b.hit=true
 a.spin=b.spin=0
 if(impulse>95){
  burst((a.x+b.x)/2,(a.y+b.y)/2,16)
  b.rotation=(a.rotation||1)*.35
 }
 clack(impulse)
}
function preview(aim,weight,spin,stopX=1240,obstacles=[]){
 const s=launch(0,aim,weight,spin), path=[]
 for(let i=0;s.u>0&&s.x<stopX;i++){
  if(i%8===0)path.push(s.x.toFixed(1)+','+s.y.toFixed(1))
  glide(s,false)
  if(obstacles.some(r=>Math.hypot(r.x-s.x,r.y-s.y)<=46)||s.y<168||s.y>632)break
 }
 return {s,path}
}
