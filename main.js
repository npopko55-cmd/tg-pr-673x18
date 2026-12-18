const $=q=>document.querySelector(q), scene=$('main'),cloth=$('.cloth'),title=$('.title'),grip=$('.grip'),video=$('video'),pull=$('#pull'),sound=$('#sound'),pause=$('#pause')
const small=matchMedia('(max-width:760px)').matches
const linenURL=small?'media/linen-s.webp':'media/linen.webp'
let paint
function warmup(){
 if(warmup.sent)return
 warmup.sent=true
 const loader=document.createElement('script')
 loader.src='cloth.js'
 loader.onload=()=>{try{paint=linenRenderer($('#linen'));reveal(true)}catch(e){console.warn(e)}}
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

}
let mode='idle',press,x=.5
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
const stage=$('.start'),runway=$('.reveal'),under=$('#week')
let previous=-1,span,clothFrame=0,lastPaint=0
function reveal(force=false){
 // Smooth the drawn cloth only. Native scrolling and trackpad momentum stay untouched.
 const target=scrollY>=span-1?1:clamp(scrollY/span)
 let u=target
 if(clothFrame)cancelAnimationFrame(clothFrame)
 clothFrame=0
 const now=performance.now(),dt=Math.max(1,Math.min(24,now-lastPaint))
 if(!force&&!reduce&&!press&&w>760&&Math.abs(target-previous)>.0009&&scrollY<runway.offsetHeight){
  u=previous+(target-previous)*(1-Math.exp(-dt/45))
  clothFrame=requestAnimationFrame(()=>reveal())
 }
 lastPaint=now
 if(!force&&previous===u)return
 previous=u
 const done=u>=.97 // Enable the revealed controls as soon as the cloth clears the viewport.
 mode=done?'playing':u?'moving':'idle'
 scene.classList.toggle('live',done)
 pull.disabled=done;under.inert=!done
 if(done){c.clearRect(0,0,w,h);return}
 if(!u&&!press)x=.5
 const bend=reduce?0:Math.sin(Math.PI*u)*.85
 draw(u*1.14,bend,u,u*1.14)
 sparkle.style.opacity=String(1-smooth((u-.75)*4))
 if(u<.5&&under.classList.contains('beat'))stopMusic()
}
function measure(){
 layout();span=(runway.offsetHeight-stage.offsetHeight)*parseFloat(getComputedStyle(runway).getPropertyValue("--pull-fraction"));reveal(true)
}
function jump(top){scrollTo({top,behavior:reduce?'instant':'smooth'})}
function launch(){
 audio()
 if(enabled){if(!reduce)rustle();startMusic()}
 jump(span)
}
function start(e){
 if(scrollY>1||e.target.closest('header')||e.isPrimary===false||e.button>0)return
 press={y:e.clientY,last:e.clientY,x:e.clientX}
 x=e.clientX/w;warmup()
}
function drag(y){
 press.last=y
 scrollTo({top:Math.min(h*.57,Math.max(0,y-press.y))*span/(h*.57),behavior:'instant'})
}
function release(cancel){
 if(!press)return
 const d=press.last-press.y
 press=null
 if(d>Math.min(50,h*.064)&&!cancel)launch()
 else if(d>0)jump(0)
}
scene.onpointerdown=e=>{
 if(e.pointerType==='touch')return
 start(e);if(press&&!e.target.closest('button'))scene.setPointerCapture(e.pointerId)
}
scene.onpointermove=e=>{if(press&&e.pointerType!=='touch'&&e.buttons)drag(e.clientY)}
scene.onpointerup=scene.onpointercancel=e=>{if(e.pointerType!=='touch')release(e.type==='pointercancel')}
scene.addEventListener('touchstart',e=>{
 if(e.touches.length===1)start(e.touches[0])
},{passive:true})
scene.addEventListener('touchmove',e=>{
 if(!press)return
 const t=e.touches[0],dy=t.clientY-press.y
 if(e.touches.length!==1||!e.cancelable||(!press.active&&(dy<0||Math.abs(t.clientX-press.x)>dy))){press=null;return}
 e.preventDefault();press.active=true;drag(t.clientY)
},{passive:false})
scene.addEventListener('touchend',()=>release(false))
scene.addEventListener('touchcancel',()=>release(true))
pull.onclick=()=>{if(!scrollY)launch()}
$('#reset').onclick=()=>{stopMusic();jump(0)}
measure()
addEventListener('scroll',()=>reveal(),{passive:true})
addEventListener('resize',measure)
