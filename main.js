const $=q=>document.querySelector(q), scene=$('main'),cloth=$('.cloth'),title=$('.title'),grip=$('.grip'),video=$('video'),pull=$('#pull'),sound=$('#sound'),pause=$('#pause')
const small=matchMedia('(max-width:760px)').matches
const linenURL=small?'media/linen-s.webp':'media/linen.webp'
let paint
function warmup(){
 if(warmup.sent)return
 warmup.sent=true
 const loader=document.createElement('script')
 loader.src='cloth.js'
 loader.onload=()=>{try{paint=linenRenderer($('#linen'))}catch(e){console.warn(e)}}
 document.head.append(loader)
}
window.addEventListener('load',()=>{if('requestIdleCallback' in window)requestIdleCallback(warmup,{timeout:850});else setTimeout(warmup,250)},{once:true})
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let w,h,phone,objects=[],flakes=[],seed=349
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let ctx,bus,level,enabled=true
function audio(){
 if(!ctx){
 ctx=new AudioContext()
 bus=ctx.createGain();bus.gain.value=enabled?1:0;bus.connect(ctx.destination)
 level=ctx.createGain();level.gain.value=1;level.connect(bus)
 ctx.createMediaElementSource(video).connect(level)
 }
 if(ctx.state!=='running')ctx.resume()
}
function ring(t,hz,vol,decay){
 for(const [multiple,g] of [[1,1],[2.71,.23],[3.95,.1]]){
 let osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.frequency.value=hz*multiple;osc.connect(gain);gain.connect(bus)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol*g,t+.003)
 gain.gain.exponentialRampToValueAtTime(.0001,t+decay/multiple)
 osc.start(t);osc.stop(t+decay)
 }
}
function rustle(){
 const t=ctx.currentTime,buf=ctx.createBuffer(1,ctx.sampleRate*.65,ctx.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 src.buffer=buf;src.connect(filter);filter.connect(gain);gain.connect(bus)
 filter.type='bandpass';filter.frequency.setValueAtTime(370,t);filter.frequency.exponentialRampToValueAtTime(2600,t+.21);filter.frequency.exponentialRampToValueAtTime(250,t+.61)
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.23,t+.16);gain.gain.exponentialRampToValueAtTime(.001,t+.64)
 src.start()
 ring(t+.14,1782,.061,.9);ring(t+.207,2090,.05,.79);ring(t+.38,1220,.079,.53);ring(t+.472,2730,.026,.29)
}
sound.onclick=()=>{
 enabled=!enabled;audio();bus.gain.setTargetAtTime(enabled?1:0,ctx.currentTime,.015)
 sound.ariaPressed=String(enabled);sound.ariaLabel=enabled?'Без звука':'Включить звук'
}
const sparkle=$('#spark'),c=sparkle.getContext('2d',{alpha:true,willReadFrequently:true})
const placements=[
// name, position in % of viewport, size relative to width, orientation, mobile override
 ['spruce',2,1,39,106,2,0,56,95],
 ['spruce',99,96,34,-55,99,102,64,-50],
 ['spruce',94,-9,24,150,99,4,45,138],
 ['ribbon',24,10,19,28,41,19,23,29],
 ['ribbon',76,88,21,-45,17,88,31,-60],
 ['bauble',10,13,6.6,4,4,2,12,0],
 ['bauble',4,19,3.8,40,16,3,7,0],
 ['bauble',93,87,7,40,94,93,15,40],
 ['bauble',86,94,4.1,70,82,97,9,70],
 ['glass',72,9,17,0,66,17,27,0],
 ['glass',21,72,18,0,8,78,27,0],
 ['leaf',13,83,11,45,83,14,18,66],
 ['fruit',9,87,11,10,88,20,20,33],
 ['fruit',17,97,9.3,-60,100,27,17,-30],
 ['leaf',87,17,10,-20,87,13,16,-25],
 ['fruit',93,11,9.3,-60,95,11,17,12],
 ['salad',94,48,37,-12,95,81,48,25],
 ['fork',79,58,28,38,92,81,40,41],
 ['fork',18,39,27,17,24,17,37,48],
 ['toast',-3,44,34,8,1,18,44,162]
]
function layout(){
 w=scene.clientWidth;h=scene.clientHeight;phone=w<=h
 sparkle.width=w;sparkle.height=h
 seed=207
 objects=placements.map(([name,x,y,size,rot,mx,my,ms,mr],idx)=>{
 if(phone){x=mx;y=my;size=ms;rot=mr}
 const el=objects[idx]?.el||document.createElement('div'),img=el.firstChild||new Image()
 el.className=['toast','salad','fruit','bauble'].includes(name)?'heavy':name==='glass'?'glass':'light'
 el.dataset.item=name;if(!img.hasAttribute('src'))img.src='media/'+name+(small?'-s':'')+'.webp';img.alt=''
 const d=Math.min(w,phone?h*.63:h*1.78)*size/100
 el.style.cssText='left:'+x+'%;top:'+y+'%;width:'+d+'px'
 if(!el.firstChild){el.append(img);$('#items').append(el)}
 return {el,name,x,y,rot,d,k:rand()}
 })
 flakes=Array.from({length:phone?95:185},(_,i)=>({x:rand(),y:rand(),a:rand()*7,dx:rand()-.5,dy:rand(),size:rand()*8+5,color:['#ffc63d','#ffe799','#fff7d5','#ea4109','#ff9ac4'][i%5]}))
 if(mode==='idle')draw(0,0,0)
}
let mode='idle',press,raf,x=.5,p=0,stress=0,elapsed=0,goal=0,speed=0,swipe=0
function draw(y,s,time,flight=0){
 if(paint&&y<1.17)paint(y,x,s,time)
 if(scene.classList.contains('ready'))cloth.style.transform=''
 else cloth.style.transform='translateY('+100*y+'%)'
 title.style.translate='0 calc(-50% + '+(y+s*.04)*h+'px)'
 title.style.opacity=1-smooth((y-.012)/.142)
 grip.style.translate=(x-.5)*w*s*.25+'px '+(y*h+s*11)+'px'
 grip.style.opacity=1-smooth(y*7)
 for(const {el,name,x:cx,y:cy,rot,d,k} of objects){
  const dir=name==='toast'?-1:name==='salad'?1:cx<50?-1:1,light=name==='spruce'||name==='ribbon',round=name==='fruit'||name==='bauble',fork=name==='fork'
  const t=clamp((flight-.03-.19*cy/100)/(light?.65:.79))
  const jump=Math.abs(Math.sin(t*5.7))*Math.exp(-1.6*t)
  const force=light?.8:round?.25:.095
  const exit=smooth((t-.27-k*.1)/.61)
  const dx=dir*(exit*(Math.min(cx,100-cx)*w/100+d*.89)+jump*(round?-.045:.016)*w)+(k-.5)*s*8
  const dy=(light?h*1.15*t*t:exit*h*(k-.5)*1.12)+h*(s*force*.15-jump*(round?.18:.09))
  const a=rot+dir*(t*t*(fork?195:round?260:55)+jump*(fork?38:9))+s*force*7
  el.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+a+'deg) scale('+(1+jump*(round?.28:.12))+')'
 }
 confetti(flight)
}
function confetti(t){
 c.clearRect(0,0,w,h)
 for(const f of flakes){
 let a=f.a+12*t*(.3+f.dy),xx=f.x*w,yy=f.y*h
 if(!t&&f.size>10)continue
 if(!t&&(f.color==='#ff9ac4'||f.x>.25&&f.x<.75||f.dy<.65))continue
 
 if(t){
  if(f.dy<.65||f.x>.25&&f.x<.75||f.color==='#ff9ac4'){
   if(t<.32)continue
   const age=t-.31
   xx=w*((f.dx<0?.96:.04)+Math.sign(f.dx)*(.32+Math.abs(f.dx)*1.53)*age)
   yy=h*(.77-(1.1+f.y*1.63)*age+1.45*age*age)
  }else{yy+=h*(1.15*t*t-t*f.dy);xx+=w*f.dx*t*.8}
 }
 c.save();c.translate(xx,yy);c.rotate(a)
 c.globalAlpha=t?Math.min(1,t*3+.4):.83;c.fillStyle=f.color
 c.fillRect(-f.size/2,-1,f.size*(phone?.69:1),Math.cos(a)*f.size*.61);c.restore()
 }
}
function track(now){
 if(mode!=='grabbing'&&mode!=='restoring')return
 p+=(goal-p)*.33;stress+=(Math.min(goal*5,.95)-stress)*.3
 draw(p,stress,now*.00025)
 if(mode==='restoring'&&p<.0004){mode='idle';stage.classList.remove('lift');draw(0,0,0);return}
 if(Math.abs(goal-p)>.00025||mode==='restoring')raf=requestAnimationFrame(track)
 else raf=0
}

const stage=$('.start')
function start(e){
 if(!['idle','restoring'].includes(mode)||e.target.closest('header')||scrollY>2||e.isPrimary===false||e.button>0)return
 cancelAnimationFrame(raf);raf=0;mode='grabbing';warmup()
 x=e.clientX/w;press={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientY,t:e.timeStamp,target:e.target.closest('#pull')};speed=swipe=goal=0
 if(e.pointerId!=null)scene.setPointerCapture(e.pointerId)
 audio()
}
function move(e){
 if(mode!=='grabbing'||e.pointerId!==press.id)return
 let delta=e.clientY-press.y
 speed=(e.clientY-press.last)/Math.max(1,e.timeStamp-press.t)
 press.last=e.clientY;press.t=e.timeStamp
 swipe=Math.max(0,delta)
 if(swipe>4)stage.classList.add('lift')
 goal=Math.min(.52,swipe/h*1.03)
 if(!raf)raf=requestAnimationFrame(track)
}
function end(e){
 if(mode!=='grabbing'||e.pointerId!==press.id)return
 cancelAnimationFrame(raf);raf=0
 if(e.type==='pointerup'&&(swipe>Math.min(55,h*.062)||swipe>15&&speed>.48||Math.abs(press.last-press.y)<6&&press.target))launch()
 else{goal=0;mode='restoring';raf=requestAnimationFrame(track)}
}
function launch(){
 if(mode==='flying'||mode==='playing')return
 cancelAnimationFrame(raf);mode='flying';audio()
 stage.classList.add('lift')
 if(enabled)startMusic()
 if(!reduce)rustle()
 const begin=performance.now(),from=p,duration=reduce?120:Math.max(610,900-Math.abs(speed)*72)
 function fly(now){
 const f=Math.max(0,(now-begin)/duration),u=clamp(f*1.58)
 if(f<1.17&&!reduce){
  draw(from+(1.35-from)*u**1.65,Math.min(1,stress+f*7)*(1-u**2),f,f)
 }else if(mode!=='playing'){
  mode='playing';scene.classList.add('live');pull.disabled=true;$('#week').inert=false;confetti(f)
 }else confetti(f)
 if(f<2.32&&!reduce)raf=requestAnimationFrame(fly)
 else c.clearRect(0,0,w,h)
 }
 raf=requestAnimationFrame(fly)
}

scene.onpointerdown=e=>{if(e.pointerType!=='touch')start(e)}
scene.onpointermove=e=>{if(e.pointerType!=='touch')move(e)}
scene.onpointerup=scene.onpointercancel=e=>{if(e.pointerType!=='touch')end(e)}
let finger=null
scene.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||scrollY>2||mode==='playing'||e.target.closest('header'))return
 const t=e.touches[0];finger={x:t.clientX,y:t.clientY,grab:false,target:e.target,t:e.timeStamp}
},{passive:true})
scene.addEventListener('touchmove',e=>{
 if(!finger)return
 const t=e.touches[0],dy=t.clientY-finger.y
 if(!finger.grab){
  if(e.touches.length!==1||dy<0||Math.abs(t.clientX-finger.x)>Math.abs(dy)){finger=null;return}
  if(!e.cancelable){finger=null;return}
  start({clientX:finger.x,clientY:finger.y,timeStamp:finger.t,target:finger.target});finger.grab=true
 }
 if(e.cancelable)e.preventDefault()
 move({clientX:t.clientX,clientY:t.clientY,timeStamp:e.timeStamp})
},{passive:false})
scene.addEventListener('touchend',()=>{if(finger?.grab)end({type:'pointerup'});finger=null})
scene.addEventListener('touchcancel',()=>{if(finger?.grab)end({type:'cancel'});finger=null})
pull.onclick=()=>{if(mode==='idle')launch()}
$('#reset').onclick=()=>{
 stopMusic();cancelAnimationFrame(raf);raf=0;mode='idle';pull.disabled=false
 x=.5;p=stress=goal=0
 scene.classList.remove('live');stage.classList.remove('lift')
 window.scrollTo({top:0,behavior:'instant'});draw(0,0,0)
 if(!reduce)scene.animate([{opacity:.32},{opacity:1}],{duration:280})
}
layout()
addEventListener('resize',()=>{if(w!==scene.clientWidth||h!==scene.clientHeight)layout()})
