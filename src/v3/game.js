'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const pi=Math.PI,tau=2*pi,rand=Math.random,range=(a,b)=>a+(b-a)*rand(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const palette=['#45edff','#ff4dbd','#ffc252','#9a73ff','#4affae']
const sectors=['Easy','Medium','Hard']
let W,H=900,topY=78,bottom,scene='menu',level=0,time=0,clock=0,travel=0,ship,rocks=[],shots=[],items=[],fx=[],keys={},touch,held=false,points=0,toast='',ttl=0
function surface(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function fill(c,col){c.fillStyle=col;c.fill()}
function disk(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);fill(c,col)}
function gradient(gr,...colors){colors.forEach((s,i)=>gr.addColorStop(i/(colors.length-1),s));return gr}
function glow(c,x,y,r,color){disk(c,x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00'))}
function poly(c,col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(c,col)}
function line(c,x,y,a,b,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function resize(){
 const old=W,prev=bottom
 W=900*innerWidth/innerHeight;bottom=innerWidth<=750?800:886
 const scale=Math.min(devicePixelRatio,2,2300/innerWidth)
 canvas.width=innerWidth*scale;canvas.height=innerHeight*scale;g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 if(ship&&old)for(const o of [ship,...rocks,...items,...shots]){o.x*=W/old;o.y=topY+(o.y-topY)*(bottom-topY)/(prev-topY)}
}
resize();addEventListener('resize',resize)
const stars=Array.from({length:640},()=>[rand(),rand()*900,range(.2,1.5)])
function nebula(){
 const c=surface(900,600),im=c.createImageData(900,600),data=im.data,noise=Float32Array.from({length:65536},rand)
 function n(x,y){
  let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=i+j*256
  a*=a*(3-2*a);b*=b*(3-2*b)
  return (noise[k&65535]*(1-a)+noise[(k+1)&65535]*a)*(1-b)+(noise[(k+256)&65535]*(1-a)+noise[(k+257)&65535]*a)*b
 }
 function fb(x,y){let f=0,s=.54;for(let i=0;i<7;i++){f+=s*n(x,y);[x,y]=[x*1.65+y*1.2,y*1.65-x*1.2];s*=.51}return f}
 for(let y=0,k=0;y<600;y++)for(let x=0;x<900;x++){
  let u=x/600,v=y/600,a=fb(u*4,v*4),b=fb(u*4+a*2,v*4+a),d=v+u*.58-1.05+(a-.5)*.51
  let f=Math.pow(b,3)*Math.exp(-d*d*16)*3.4+.08*a,t=.5+.5*Math.sin(8*u+4*v)
  data[k++]=3+f*(12+102*t);data[k++]=6+f*(88-64*t);data[k++]=19+f*190;data[k++]=255
 }
 c.putImageData(im,0,0);return c.canvas
}
const sky=nebula(),spark=surface(24);glow(spark,12,12,12,"#65bdff77")
function background(menu){
 g.drawImage(sky,0,0,W,H)
 if(!menu){g.fillStyle='#02081c88';g.fillRect(0,0,W,H)}
 for(const [u,v,s] of stars){
  const x=u*W,y=(v+travel*s)%900
  g.globalAlpha=.35+.27*Math.sin(clock*s+v)+.2*s
  g.fillStyle='#d9f6ff';g.fillRect(x,y,s,s*(menu?1.6:3.5))
  if(s>1.44)g.drawImage(spark.canvas,x-6,y-6,12,12)
 }
 g.globalAlpha=1
}
function sphere(color){
 const c=surface(300);c.translate(150,150);c.scale(1.25,1.25)
 glow(c,0,0,120,color+'55')
 const grad=c.createRadialGradient(0,0,0,0,0,100)
 for(const [p,col] of [[0,color+'44'],[.52,color+'60'],[.78,color+'95'],[.93,color+'de'],[.98,'#ffffffee'],[1,color]])grad.addColorStop(p,col)
 disk(c,0,0,100,grad)
 disk(c,0,0,98,gradient(c.createLinearGradient(-55,-95,55,95),'#ffffff9a',color+'33','#07072ea0','#06062676',color+'9e'))
 c.save();c.beginPath();c.arc(0,0,98,0,tau);c.clip()
 glow(c,-40,-55,75,color);glow(c,27,85,62,color)
 for(let i=0;i<90;i++)disk(c,range(-95,95),range(-95,95),rand()*1.5,'#ffffff55')
 c.rotate(-.58)
 for(let i=0;i<6;i++){
 c.beginPath();c.ellipse(0,-9,94-i,85-i,0,3.38,4.85);c.strokeStyle='#ffffff45';c.lineWidth=2;c.stroke()
 }
 c.scale(1,.36);disk(c,0,-171,24,'#ffffffc8');c.restore()
 glow(c,-48,-68,27,'#ffffffed');glow(c,39,86,16,'#ffffffee')
 return c.canvas
}
const textures=palette.map(sphere)
function orb(x,y,r,i,rot=0){
 g.save();g.translate(x,y);g.rotate(rot);g.drawImage(textures[i],-1.2*r,-1.2*r,2.4*r,2.4*r);g.restore()
}
function fighter(x,y,s,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s)
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 for(const [a,b,w] of [[10,30,7],[27,34,3.6]]){
 const len=(menuActive()?102:60)*(.9+.09*Math.sin(clock*44+a))
 glow(g,a,b,w*4,'#009dffb0')
 poly(g,gradient(g.createLinearGradient(a,b,a,b+len),'#eaffff','#08ecff','#1667ff66','#074cff00'),a-w,b,a+w,b,a,b+len)
 poly(g,'#ddffff',a-w*.55,b,a+w*.55,b,a,b+len*.44)
 }
 poly(g,'#080f27',0,-56,12,-8,24,4,28,-13,33,10,43,28,44,42,21,30,14,35,0,29)
 poly(g,'#577199',6,-12,41,28,42,38,11,22)
 poly(g,'#c0d4f4',8,-11,40,27,22,20,12,9)
 poly(g,'#1e3054',15,8,39,30,18,23)
 poly(g,'#25f6ff',27,17,40,29,31,23)
 poly(g,'#acc6ea',23,20,28,-14,31,23,29,32,25,32)
 poly(g,'#273c69',27,2,30,25,25,24)
 line(g,25,32,30,32,'#70ffff',2)
 poly(g,'#445679',3,-5,14,2,19,28,4,30)
 poly(g,'#efffff',12,-2,17,16,13,23,9,8)
 poly(g,'#1c284b',5,17,16,23,16,31,5,31)
 line(g,5,30,15,30,'#66ffff',2)
 poly(g,side===1?'#748bb9':'#e4f3ff',-.1,-56,9,-9,8,12,0,26)
 poly(g,'#1c284b',0,-33,6,-10,5,4,0,11)
 poly(g,side===1?'#0875cb':'#3eeeff',0,-27,4,-9,3,2,0,6)
 poly(g,'#fc7042',7,0,10,7,7,16)
 line(g,0,15,0,28,'#91ebff',1)
 g.restore()
 }
 glow(g,0,-15,10,'#29eeff8c');g.restore()
}
function menuActive(){return scene==='menu'||scene==='select'}
function hero(){
 const phone=W<800,x=W*(phone?.77:.735),y=phone?228:420,r=Math.min(W*.15,240)
 g.save();g.globalAlpha=.85
 glow(g,W*.93,130,430,'#245aff92')
 disk(g,W*.96,100,298,gradient(g.createLinearGradient(W*.74,300,W,60),'#79dfff','#2c55b2','#151944','#060a22','#050a18','#070a19'))
 g.restore()
 g.fillStyle=gradient(g.createLinearGradient(0,0,W,0),'#030817ed','#04071cb0','#04071200');g.fillRect(0,0,W,H)
 for(const [a,b,k,i] of [[.55,.18,.22,1],[.94,.55,.34,4],[.48,.86,.45,3],[.88,.90,.67,0],[.64,.73,.11,2],[.85,.22,.12,2]]){
 orb(W*a,900*b+10*Math.sin(clock+a*30),r*k,i,.15*Math.sin(clock+b))
 }
 fighter(x,y+8*Math.sin(clock*1.4),r/53,.49)
 if(phone){g.fillStyle='#00051860';g.fillRect(0,0,W,H)}
}
let ac,master,enabled=true,nextBeat=0,beat=0
const theme=$('theme')
theme.volume=.55
let locked=false
function menuMusic(){
 if(!menuActive()||!enabled||document.hidden){theme.autoplay=false;theme.pause();return}
 theme.play().then(()=>{
  locked=false
  if(enabled)$('audio').textContent='SOUND ON'
 }).catch(err=>{
  if(err.name==='NotAllowedError'&&menuActive()&&enabled){
   locked=true;$('audio').textContent='PLAY MUSIC'
  }
 })
}
function unlock(e){
 if(e.target!==$('audio')&&menuActive()&&theme.paused)menuMusic()
}
for(const event of ['pointerdown','pointerup','touchend','click'])addEventListener(event,unlock,{capture:true,passive:true})
addEventListener('keydown',unlock)
document.addEventListener('visibilitychange',menuMusic)
menuMusic()
function audio(){
 if(!enabled)return
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.gain.value=.48;master.connect(ac.destination)
 }
 ac.resume()
}
function tone(f,end,len,vol,type='sine',delay=0,bus=master){
 if(!ac||!enabled)return
 const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+Math.min(.015,len*.2));v.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(v);v.connect(bus);o.start(t);o.stop(t+len+.02)
}
function music(){
 if(!ac||!enabled||scene!=='play')return
 if(nextBeat<ac.currentTime)nextBeat=ac.currentTime
 while(nextBeat<ac.currentTime+.12){
 let d=nextBeat-ac.currentTime,root=[55,41.203,65.406,48.999][Math.floor(beat/16)%4],step=beat%16
 if(step===0)for(let m of [2,3,4,6])tone(root*m,root*m*1.003,3.8,.055,'sine',d)
 if(beat%4===0)tone(115,34,.32,.24,'sine',d)
 if(beat%4===2)tone(root*2,root,.28,.13,'triangle',d)
 let f=root*[4,6,8,12,9,8,6,8][Math.floor(step/2)]
 if(step%2===0||level>1){tone(f,f,.42,.063,'triangle',d);tone(f,f,.6,.02,'sine',d+.245)}
 nextBeat+=15/(96+level*8);beat++
 }
}
$('audio').onclick=()=>{
 if(locked&&menuActive()&&enabled){menuMusic();return}
 enabled=!enabled;$('audio').textContent=enabled?'SOUND ON':'MUTED'
 if(enabled&&!menuActive())audio()
 menuMusic()
 if(master)master.gain.value=enabled?.48:0
}
const duration=25,spawnTimes=[2,7,12,17,22]
let ammoIndex,shieldSpawned,spawnDelay,cooldown,shake,invincible
function notice(t){toast=t;ttl=1.45}
function particles(o,col,n=18){
 for(let i=0;i<n;i++){
 const a=rand()*tau,v=range(45,245)
 fx.push({x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,col,t:range(.2,.65)})
 }
}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function addRock(){
 const r=range(14,54)*Math.min(1,W/780),v=range(.72,1.18)*[84,122,164][level],ang=rand()*tau
 for(let i=0;i<65;i++){
 let x=range(r+4,W-r-4),y=range(topY+r,bottom-r)
 if(time>0)switch(Math.floor(rand()*4)){
 case 0:x=r+3;break
 case 1:x=W-r-3;break
 case 2:y=topY+r;break
 default:y=bottom-r-3
 }
 const o={x,y,r,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,i:Math.floor(rand()*5)}
 if(distance(ship,o)>r+Math.min(210,W*.28)&&rocks.every(b=>distance(b,o)>r+b.r+6)){rocks.push(o);return}
 }
}
function bounds(o){
 for(const [k,v,min,max] of [['x','vx',o.r,W-o.r],['y','vy',topY+o.r,bottom-o.r]]){
 if(o[k]<min){o[k]=min;o[v]=Math.abs(o[v])}
 if(o[k]>max){o[k]=max;o[v]=-Math.abs(o[v])}
 }
}
function destroy(o){o.dead=true;particles(o,palette[o.i],12)}
function collide(a,b){
 const d=distance(a,b)
 if(d>=a.r+b.r||a.dead||b.dead)return
 if(a.i===b.i){destroy(a);destroy(b);tone(420,850,.14,.045);return}
 if(Math.min(a.r,b.r)<Math.max(a.r,b.r)*.36){destroy(a.r<b.r?a:b);tone(170,60,.1,.06);return}
 const nx=d?(b.x-a.x)/d:1,ny=d?(b.y-a.y)/d:0,overlap=a.r+b.r-d+.01
 const m=a.r**3/(a.r**3+b.r**3),speed=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
 a.x-=nx*overlap*(1-m);a.y-=ny*overlap*(1-m);b.x+=nx*overlap*m;b.y+=ny*overlap*m
 if(speed>0){
 const impulse=1.96*speed
 a.vx-=nx*impulse*(1-m);a.vy-=ny*impulse*(1-m);b.vx+=nx*impulse*m;b.vy+=ny*impulse*m
 if(speed>90)tone(100+speed*.25,65,.12,.04,'triangle')
 }
}
function pickup(type){
 const item={x:range(40,W-40),y:range(topY+70,bottom-70),r:25,type,life:9}
 for(let i=0;i<30&&(distance(item,ship)<120||items.some(o=>distance(item,o)<90)||rocks.some(o=>distance(item,o)<o.r+50));i++){
 item.x=range(40,W-40);item.y=range(topY+70,bottom-70)
 }
 items.push(item);notice(type==='shield'?'SHIELD DROP  /  COLLECT':'AMMO DROP  /  +12')
 tone(680,1020,.28,.09)
}
let victoryTime=0, victoryBus
function celebrate(){
 document.body.className='won'
 $('tag').textContent='CONGRATULATIONS!'
 victoryTime=0
 if(!enabled||!ac)return
 victoryBus=ac.createGain()
 victoryBus.connect(master)
 // Eight bars of major-key synth brass and bell arpeggios.
 const chords=[[48,52,55],[43,47,50],[45,48,52],[41,45,48],[48,52,55],[41,45,48],[43,47,50],[48,52,55]]
 const melody=[67,72,76,79,78,74,71,74,76,81,79,76,77,76,72,69,72,76,79,84,81,77,76,72,74,79,83,86,84]
 function note(midi,at,len,volume,type){
  const hz=440*2**((midi-69)/12)
  tone(hz,hz,len,volume,type,.16+at,victoryBus)
 }
 chords.forEach((chord,i)=>{
  const t=i*1.6
  chord.forEach(m=>note(m+12,t,2.1,.085,'triangle'))
  note(chord[0]-12,t,1.8,.25,'sine')
  for(let j=0;j<8;j++)note(chord[j%3]+24,t+j*.2,.45,.05,'sine')
 })
 melody.forEach((m,i)=>{
  const len=i===28?2.5:.66
  note(m,i*.4,len,.21,'triangle')
  note(m+12,i*.4,len,.055,'sine')
 })
}
function victory(dt){
 victoryTime+=dt;clock+=dt;travel+=dt*36
 background(true)
 g.fillStyle='#03072066';g.fillRect(0,0,W,H)
 for(let i=0;i<7;i++){
  const t=(victoryTime+i*.51)%2.9
  if(t>1.65)continue
  const x=W*(i%2?.85:.15),y=115+(i*187)%650,col=palette[i%5]
  g.globalAlpha=(1-t/1.65)**2
  glow(g,x,y,115,col+'88')
  for(let j=0;j<55;j++){
   const a=j*2.4,r=(85+j%7*31)*(1-Math.exp(-t*2))
   const dx=Math.cos(a)*r,dy=Math.sin(a)*r
   line(g,x+dx*.87,y+dy*.87+65*t*t,x+dx,y+dy+65*t*t,col,3)
  }
 }
 g.globalAlpha=1
 if(innerHeight>580){
  g.save();g.translate(W/2,155);g.scale(.92+.05*Math.sin(clock*3),.92+.05*Math.sin(clock*3))
  glow(g,0,0,128,'#ffb72e99')
  ring(0,0,61,'#fff6b6',2);ring(0,0,68,'#ffcb6399',1)
  for(let side of [-1,1])for(let j=0;j<3;j++){
   const x=side*(77-j*4),y=j*15-19
   poly(g,'#ffdb72',x,y,x+side*(68-j*17),y-8,x+side*(55-j*17),y+5,x,y+10)
  }
  const points=[]
  for(let i=0;i<10;i++){let r=i%2?22:50;points.push(r*Math.sin(i*pi/5),-r*Math.cos(i*pi/5))}
  poly(g,gradient(g.createLinearGradient(0,-50,0,44),'#fffacc','#ffb52d'),...points)
  g.restore()
 }
}
function begin(l){
 theme.autoplay=false;theme.pause();theme.currentTime=0;locked=false
 $('audio').textContent=enabled?'SOUND ON':'MUTED'
 if(master)master.gain.value=enabled?.48:0
 if(victoryBus){victoryBus.disconnect();victoryBus=null}
 audio();level=l;time=0;rocks=[];items=[];fx=[];shots=[];keys={};touch=null;held=false
 ship={x:W/2,y:bottom-125,r:16,vx:0,vy:0,hp:3,shield:false,ammo:0}
 if(scene!=='next'){points=0;startLevel=l}
 beat=0;nextBeat=0;acc=0
 ammoIndex=0;shieldSpawned=false;spawnDelay=.75;cooldown=shake=0;invincible=2
 for(let i=0;i<target();i++)addRock()
 scene='play';document.body.className='play';notice('0'+(l+1)+'   /   '+sectors[l].toUpperCase())
 tone(220,440,.48,.15);tone(440,880,.5,.12,'sine',.16)
}
function target(){return Math.round([7,11,16][level]*clamp(W/1250,.6,1.4))}
function overlay(state){
 scene=state;document.body.className=state==='pause'?'paused':'';$('panel').className='compact';keys={};touch=null;held=false
 $('tag').textContent='SECTOR 0'+(level+1)+'   /   '+sectors[level].toUpperCase()
 const [a,b,c,d]={
 pause:['FLIGHT','PAUSED','Press P to resume or Esc to return to the main menu.','RESUME'],
 next:['SECTOR','CLEAR','Three fresh lives await in '+sectors[level+1]+'.','NEXT SECTOR'],
 lost:['SIGNAL','LOST','No ships left. Choose your starting level again.','TRY AGAIN'],
 won:['MISSION','CLEAR',['All three levels cleared.','Medium and Hard cleared.','Hard cleared.'][startLevel],'FLY AGAIN']
 }[state]
 $('title').innerHTML=a+'<b>'+b+'</b>';$('info').textContent=c+'  •  Score '+points
 $('launch').textContent=d
 if(state==='won') celebrate()
 if(state==='next')[330,440,660,880].forEach((f,i)=>tone(f,f,.6,.15,'triangle',i*.14))
}
let openingClick=null
function launch(event){
 if(scene==='play')return
 if(scene==='pause'){scene='play';document.body.className='play';audio();return}
 if(scene==='next'){begin(level+1);return}
 if(victoryBus){victoryBus.disconnect();victoryBus=null}
 openingClick=event?.detail?event:null
 scene='select';document.body.className='select';choices[2].focus();menuMusic()

}
let startLevel=0
const choices=Array.from($('levels').querySelectorAll('button'))
choices.forEach((button,i)=>button.onclick=e=>{
 if(scene!=='select')return
 // A second tap on Start Flight can land on a newly displayed level.
 if(openingClick&&e.detail&&e.timeStamp-openingClick.timeStamp<500&&
    Math.hypot(e.clientX-openingClick.clientX,e.clientY-openingClick.clientY)<24)return
 openingClick=null
 begin(i)
})
$('launch').onclick=launch
const home=['tag','title','info','launch'].map(id=>[id,$(id).innerHTML])
function mainMenu(){
 scene='menu';keys={};touch=null;held=false;ship=null;rocks=[];items=[];shots=[];fx=[]
 if(master)master.gain.value=0
 if(victoryBus){victoryBus.disconnect();victoryBus=null}
 document.body.className='';$('panel').className=''
 for(const [id,html] of home)$(id).innerHTML=html
 $('launch').focus();menuMusic()
}
$('exit').onclick=mainMenu
function pause(){if(scene==='play')overlay('pause');else if(scene==='pause')launch()}
$('pause').onclick=pause
addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Control','KeyP','Escape'].includes(e.code)||e.key==='Control')e.preventDefault()
 if(e.key==='Escape'&&!e.repeat&&scene!=='play'){if(scene!=='menu')mainMenu();return}
 if(scene==='select'){
  const i=choices.indexOf(document.activeElement)
  if(e.key.startsWith('Arrow'))choices[(i+(/Up|Left/.test(e.key)?2:1))%3].focus()
  if(e.repeat&&e.key==='Enter')e.preventDefault()
  return
 }
 if(!e.repeat){
 if(e.code==='KeyP'||e.key==='Escape')pause()
 if(e.key==='Enter'&&scene!=='play'){e.preventDefault();launch()}
 }
 keys[e.code]=true
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('blur',()=>{if(scene==='play')pause()})
canvas.onpointerdown=e=>{
 if(scene==='play'){canvas.setPointerCapture(e.pointerId);touch={id:e.pointerId,x:e.clientX,y:e.clientY,ox:ship.x,oy:ship.y}}
}
canvas.onpointermove=e=>{
 if(touch?.id===e.pointerId){
 touch.tx=touch.ox+(e.clientX-touch.x)*W/innerWidth;touch.ty=touch.oy+(e.clientY-touch.y)*H/innerHeight
 }
}
canvas.onlostpointercapture=()=>touch=null
$('fire').onpointerdown=e=>{$('fire').setPointerCapture(e.pointerId);held=true}
$('fire').onlostpointercapture=()=>held=false
function update(dt){
 time+=dt;ttl-=dt;invincible-=dt;cooldown-=dt;shake=Math.max(0,shake-dt*30)
 const k=code=>keys[code]?1:0
 let x=k('ArrowRight')-k('ArrowLeft'),y=k('ArrowDown')-k('ArrowUp')
 if(touch?.tx!=null){x=(touch.tx-ship.x)/25;y=(touch.ty-ship.y)/25}
 let speed=425/Math.max(1,Math.hypot(x,y))
 ship.vx+=(x*speed-ship.vx)*dt*17;ship.vy+=(y*speed-ship.vy)*dt*17
 ship.x=clamp(ship.x+ship.vx*dt,24,W-24);ship.y=clamp(ship.y+ship.vy*dt,topY+28,bottom-25)
 if((held||keys.ControlLeft||keys.ControlRight)&&cooldown<=0&&ship.ammo){
 for(let sign of [-1,1])shots.push({x:ship.x,y:ship.y+22*sign,vy:sign*800})
 cooldown=.17;ship.ammo--;tone(1320,120,.16,.15,'triangle')
 }
 if(time>=spawnTimes[ammoIndex]){pickup('ammo');ammoIndex++}
 if(time>=5&&!shieldSpawned){pickup('shield');shieldSpawned=true}
 for(const item of items){
 item.life-=dt
 if(distance(item,ship)<43){
 item.life=0
 if(item.type==='ammo'){ship.ammo+=12;notice('DUAL CANNON  /  +12')}
 else{ship.shield=true;notice('SHIELD ACTIVE')}
 particles(item,'#64fff3');tone(440,880,.35,.2);tone(880,1320,.4,.15,'sine',.1)
 }
 }
 items=items.filter(i=>i.life>0)
 spawnDelay-=dt
 if(rocks.length<target()&&spawnDelay<=0){addRock();spawnDelay=.8-.13*level}
 for(const o of rocks){
 o.x+=o.vx*dt;o.y+=o.vy*dt;bounds(o)
 }
 for(let i=0;i<rocks.length;i++)for(let j=0;j<i;j++)collide(rocks[i],rocks[j])
 for(const b of shots){
 b.y+=b.vy*dt
 for(const o of rocks)if(!o.dead&&distance(o,b)<o.r+5){
 destroy(o);points+=100;b.dead=true;tone(210,30,.23,.19,'triangle');break
 }
 }
 shots=shots.filter(o=>!o.dead&&o.y>topY&&o.y<bottom)
 for(const o of rocks){
 bounds(o)
 if(!o.dead&&invincible<=0&&distance(o,ship)<o.r+ship.r){
 destroy(o);shake=8;particles(ship,'#ffb798',35);tone(155,24,.55,.35,'sawtooth')
 if(ship.shield){ship.shield=false;invincible=1.2;notice('SHIELD DEPLETED')}
 else{
 ship.hp--;invincible=2.5;notice('HULL HIT  /  '+ship.hp+' LEFT')
 if(!ship.hp){overlay('lost');return}
 }
 }
 }
 rocks=rocks.filter(o=>!o.dead)
 for(const p of fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}
 fx=fx.filter(p=>p.t>0)
 if(time+1e-8>=duration){points+=1000+ship.hp*200;overlay(level===sectors.length-1?'won':'next')}
}
function text(str,x,y,size,color='#eafaff',align='center'){
 g.font='bold '+size+'px Consolas, monospace';g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y)
}
function ring(x,y,r,color,w){
 g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function render(){
 background(false)
 g.save()
 g.beginPath();g.rect(0,topY,W,bottom-topY);g.clip()
 if(shake)g.translate(range(-shake,shake),range(-shake,shake))
 for(const o of rocks)if(!o.dead)orb(o.x,o.y,o.r,o.i,Math.sin(o.x*.008+clock)*.25)
 for(const p of fx){
 g.globalAlpha=Math.min(1,p.t*3);line(g,p.x,p.y,p.x-p.vx*.045,p.y-p.vy*.045,p.col,2.4)
 }
 g.globalAlpha=1
 for(const b of shots){
 glow(g,b.x,b.y,22,'#ffa203');line(g,b.x,b.y-10,b.x,b.y+10,'#ffc34b',6);line(g,b.x,b.y-9,b.x,b.y+9,'white',3)
 }
 if(ship.hp){
 g.save();g.translate(ship.x,ship.y)
 if(ship.shield){disk(g,0,0,40,'#32fdd822');ring(0,0,40,'#39ffda',2.5);ring(0,0,44,'#88ffee77',1)}
 if(invincible>0){ring(0,0,33,'#ffffffaa',1.5);g.globalAlpha=.72+.28*Math.sin(clock*22)}
 fighter(0,0,.53,.17*ship.vx/425)
 g.restore()
 }
 for(const o of items){
 const s=o.type==='shield',c=s?'#54ffdf':'#ffcc47'
 g.save();g.translate(o.x,o.y)
 if(o.life<2)g.globalAlpha=.65+.35*Math.sin(clock*16)
 glow(g,0,0,65,c+'88')
 ring(0,0,27+Math.sin(clock*6)*3,c+'77',1.5)
 poly(g,c,0,-23,21,-11,21,11,0,23,-21,11,-21,-11)
 if(s)poly(g,'#103847',0,-13,12,-9,9,5,0,14,-9,5,-12,-9)
 else poly(g,'#46250d',4,-15,-10,2,-2,2,-5,15,10,-4,3,-4)
 text(s?'SHIELD':'AMMO',0,49,15,c)
 g.restore()
 }
 g.restore()
 const small=W<800,offset=innerWidth<=750?0:250*H/innerHeight,mid=(W-offset)/2
 g.fillStyle='#050c20f5';g.fillRect(0,0,W,topY)
 line(g,0,topY,W,topY,'#27526b',2);line(g,0,bottom,W,bottom,'#285170',2)
 line(g,0,topY,W*(1-time/duration),topY,'#6efcff',3)
 const unit=Math.min(1,(W-offset)/580)
 g.save();g.scale(unit,1)
 const span=(W-offset)/unit,m=mid/unit
 text('SECTOR 0'+(level+1),18,26,16,'#78ecff','left')
 text(sectors[level].toUpperCase()+' / '+Math.ceil(duration-time)+'s',18,56,20,'white','left')
 text('HULL',m-46,26,15,'#8bacca')
 for(let i=0;i<3;i++){const x=m-72+i*26;poly(g,i<ship.hp?'#ff627f':'#40374d',x,40,x+20,40,x+14,56,x-6,56)}
 text('AMMO',m+48,26,15,'#ffcc47');text(ship.ammo,m+48,56,22)
 text('SCORE',span-18,26,15,'#8bacca','right');text(String(points).padStart(6,'0'),span-18,56,21,'white','right')
 g.restore()
 if(ttl>0){
 g.fillStyle='#031126bd';g.fillRect(W/2-161,topY+14,322,38)
 text(toast,W/2,topY+39,17,'#b9ffff')
 }
 if(scene!=='play'){
 g.fillStyle='#01061cad';g.fillRect(0,0,W,H)
 }
}
let last=performance.now(),acc=0
function frame(now){
 const dt=clamp((now-last)/1000,0,.08);last=now
 if(scene==='play'||menuActive()){
 clock+=dt;travel+=dt*(menuActive()?15:95+level*20)
 }
 if(scene==="won")victory(dt)
 else if(menuActive()){background(true);hero()}
 else{
 if(scene==='play'){
 music();acc+=dt
 while(acc>=1/120&&scene==='play'){update(1/120);acc-=1/120}
 }
 render()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)



