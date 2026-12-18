const all=q=>[...document.querySelectorAll(q)]
const preload=new IntersectionObserver(entries=>{
 for(const row of entries)if(row.isIntersecting){
  row.target.querySelectorAll('img[data-src]').forEach(img=>{img.src='media/'+img.dataset.src})
  preload.unobserve(row.target)
 }
},{rootMargin:'500px'})
all('section:not(#week)').forEach(section=>preload.observe(section))
// A small synthesizer keeps the reveal independent of downloads.
const sev=$('#seven'),listen=$('#listen'),week=$('#week')
for(let j=0;j<15;j++){
 let lamp=document.createElement('i'),x=j<7?-1.04+j*.328:.765-(j-7)*.167,y=j<7?1.421:1.084-(j-7)*.356
 lamp.style.cssText='left:'+(50+x/4.55*100)+'%;top:'+(50-(y*.99+.073)/4.55*100)+'%;animation-delay:'+j*.068+'s'
 sev.append(lamp)
}
let song,tick,trackNode
function startMusic(){
 if(song)return
 audio();if(!enabled)sound.click()
 video.pause()
 trackNode=ctx.createGain();trackNode.gain.value=.42;trackNode.connect(bus)
 let next=ctx.currentTime+.06,n=0
 function note(hz,t,d,v,wave='sine',drop=0){
  const osc=ctx.createOscillator(),amp=ctx.createGain()
  osc.type=wave;osc.frequency.setValueAtTime(hz,t)
  if(drop)osc.frequency.exponentialRampToValueAtTime(drop,t+d*.65)
  osc.connect(amp);amp.connect(trackNode)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(v,t+.006);amp.gain.exponentialRampToValueAtTime(.0001,t+d)
  osc.start(t);osc.stop(t+d+.02)
 }
 function schedule(){
  while(next<ctx.currentTime+.16){
   let j=n%16,bar=Math.floor(n/16)%4,key=[0,-5,-3,-7][bar]
   const hz=i=>220*2**((key+i)/12)
   if(j%4===0)note(152,next,.28,.84,'sine',42)
   if(j%4===2){note(hz(-12),next,.25,.32,'triangle');note(7200,next,.061,.049,'triangle',3700)}
   if(j===4||j===12)note(497,next,.1,.17,'triangle',140)
   if([0,3,7,10,14].includes(j)){
    const i=[0,3,7,10,14].indexOf(j)
    note(hz([12,19,24,19,15][i]),next,.33,.125)
    note(hz([24,31,36,31,27][i]),next,.21,.048)
   }
   if(j===2||j===10)for(const k of [0,bar===0?3:4,7])note(hz(k),next,.42,.061,'triangle')
   next+=.125;n++
  }
 }
 schedule();song=setInterval(schedule,55)
 week.classList.add('beat');sev.ariaPressed='true';sev.ariaLabel=$('#listen span').textContent='Выключить музыку';$('#listen i').textContent='Ⅱ'
}
function stopMusic(){
 if(!song)return
 clearInterval(song);song=null
 trackNode.gain.setTargetAtTime(0,ctx.currentTime,.045)
 const last=trackNode;setTimeout(()=>last.disconnect(),450)
 week.classList.remove('beat');sev.ariaPressed='false';sev.ariaLabel=$('#listen span').textContent='Включить музыку';$('#listen i').textContent='▶'
}
listen.onclick=sev.onclick=()=>song?stopMusic():startMusic()
sev.onpointermove=e=>{
 if(reduce)return
 const b=sev.getBoundingClientRect()
 sev.style.setProperty('--ax',(0.5-(e.clientY-b.top)/b.height)*32+'deg')
 sev.style.setProperty('--ay',((e.clientX-b.left)/b.width-.5)*36+'deg')
}
sev.onpointerleave=()=>{sev.style.removeProperty('--ax');sev.style.removeProperty('--ay')}
const watch=new IntersectionObserver(rows=>{
 for(const r of rows)if(!r.isIntersecting){
  if(r.target===week)stopMusic()
  else if(r.target===video)video.pause()
 }
})
watch.observe(week);watch.observe(video)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();video.pause()}})
function effect(hz){
 audio();ring(ctx.currentTime,hz,.045,.23)
}
const seek=$('#seek'),clapper=$('.clapper'),stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function playTrial(){
 audio();stopMusic()
 if(!video.hasAttribute('src')){
  video.src='media/lesson.mp4'
  clapper.classList.add('running')
  ring(ctx.currentTime+.21,367,.18,.11)
 }
 if(!enabled)sound.click()
 video.play().catch(()=>{if(video.error)clapper.classList.remove('running')})
}
$('#play').onclick=playTrial
pause.onclick=video.onclick=()=>video.paused?playTrial():video.pause()
video.onplay=()=>{pause.ariaLabel='Пауза';pause.textContent='Ⅱ'}
video.onpause=()=>{pause.ariaLabel='Пуск';pause.textContent='▶'}
video.onloadedmetadata=video.ontimeupdate=()=>{
 if(!video.duration)return
 seek.max=video.duration;seek.value=video.currentTime
 $('time').textContent=stamp(video.currentTime)+' / '+stamp(video.duration)
}
seek.oninput=()=>{if(video.duration)video.currentTime=+seek.value}
$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('.slate').requestFullscreen?.()??video.webkitEnterFullscreen?.()
$('#mute').onclick=()=>{video.muted=!video.muted;$('#mute').textContent=video.muted?'×':'♫';$('#mute').ariaLabel=video.muted?'Включить звук':'Без звука'}
const benefits=['Мягко размяться и взбодриться после долгих посиделок','Время для себя после поздних вечеров','Как выбрать и наклеить тейпы, подборка патчей под глаза для утра с отёками','Ягодные, фруктовые, согревающие и освежающие']
const contents=all('.contents button'),kit=$('.unpack'),opener=$('#open')
function unpack(i){
 effect(750+170*i)
 kit.classList.toggle('unsealed',i>=0);opener.ariaExpanded=String(i>=0)
 contents.forEach((b,k)=>b.ariaPressed=String(i===k))
 $('.halo').style.setProperty('--pos',(i%2?119:0)+'% '+(i>1?114:0)+'%')
 $('#benefit').textContent=benefits[i]||''
}
opener.onclick=()=>unpack(kit.classList.contains('unsealed')?-1:0)
contents.forEach((b,i)=>b.onclick=()=>unpack(i))
$('.case').onclick=e=>{
 if(e.target.closest('button'))return
 if(!kit.classList.contains('unsealed'))return unpack(0)
 const r=$('.case').getBoundingClientRect()
 unpack((e.clientX>r.left+r.width*.5?1:0)+(e.clientY>r.top+r.height*.5?2:0))
}
const periods=all('.periods button'),receipt=$('.receipt')
let selected=0
function printPass(i,init=false){
 selected=i
 periods.forEach((b,k)=>b.ariaPressed=String(k===i))
 $('#term').textContent=periods[i].firstChild.textContent
 $('output').textContent=periods[i].lastChild.textContent
 $('#buy').textContent=i===4?'Хочу на интенсив бесплатно':'Купить'
 if(init||reduce)return
 audio()
 for(let n=0;n<9;n++)ring(ctx.currentTime+n*.056,290+(n%3)*63,.038,.045)
 receipt.getAnimations().forEach(a=>a.cancel())
 receipt.animate([{transform:'translateY(-98%)'},{transform:'translateY(-47%)',offset:.46},{transform:'translateY(-48%)',offset:.59},{transform:'translateY(0)'}],{duration:570,easing:'ease-out'})
}
periods.forEach((b,i)=>b.onclick=()=>{printPass(i);const r=receipt.getBoundingClientRect();if(r.bottom>innerHeight||r.top<0)$('.till').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})})
printPass(0,true)
$('#buy').onclick=()=>{$('dialog h3').textContent=$('#term').textContent+' · '+$('output').textContent;$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
let partyFrame
function celebrate(){
 audio();if(!reduce)rustle()
 for(let j=0;j<5;j++)ring(ctx.currentTime+.1*j,[523,659,784,1047,1318][j],.055,.56)
 const cv=$('#shower'),g=cv.getContext('2d'),W=cv.width=cv.clientWidth,H=cv.height=cv.clientHeight
 cancelAnimationFrame(partyFrame)
 if(!reduce)all('.cannon').forEach(el=>el.animate([{translate:'0 0'},{translate:'0 48px',offset:.21},{translate:'0 0'}],{duration:560}))
 const particles=Array.from({length:W<600?140:330},(_,i)=>({x:i%2?1:0,y:.66+rand()*.1,v:.13+rand()*.74,dy:1.13+rand()*1.23,r:3+rand()*10,t:rand()*11}))
 const begin=performance.now()
 function shower(now){
  const t=(now-begin)/1350
  g.clearRect(0,0,W,H)
  if(t>2.5)return
  for(const [i,piece] of particles.entries()){
   const p=piece
   g.save();g.fillStyle=['#ffbe02','#fdf5db','#00bdae','#ff8ebc','#fff'][i%5]
   g.translate((p.x+(p.x?-1:1)*p.v*t)*W,H*(p.y-p.dy*t+1.09*t*t));g.rotate(p.t+t*8)
   g.fillRect(0,0,p.r,p.r*.64*Math.cos(p.t+9*t));g.restore()
  }
  partyFrame=requestAnimationFrame(shower)
 }
 if(!reduce)partyFrame=requestAnimationFrame(shower)
 else $('#pop').textContent='✳'
}
$('#pop').onclick=()=>{celebrate();setTimeout(()=>$('#plans').scrollIntoView({behavior:reduce?'auto':'smooth'}),reduce?0:1500)}
