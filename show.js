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
 stopMusic()
 if(!video.hasAttribute('src')){
  video.muted=true
  video.src='media/lesson.mp4?v=4mov'
  clapper.classList.add('running')
 }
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
for(const garland of all('.festoon')){
 for(let i=0;i<32;i++){
  const lamp=document.createElement('i')
  lamp.style.cssText='left:'+i*100/31+'%;top:'+(Math.sin(i*.64)*28+42)+'%;rotate:'+Math.sin(i*2)*22+'deg'
  garland.append(lamp)
 }
}
const course=$('.course'),caseBox=$('.unpack'),opener=$('#open'),cards=all('.folder'),pieces=all('.tab')
let stepSize,firstStep,active=-3,scrollIndex=-3
function goCard(i){jump(firstStep+stepSize*(i+1))}
const dots=cards.map((card,i)=>{
 const b=document.createElement('button')
 b.textContent='0'+(i+1)
 b.ariaLabel=card.querySelector('h4').textContent
 b.onclick=()=>goCard(i)
 $('.contents').append(b)
 return b
})
function highlight(index){
 if(index===active)return
 active=index
 cards.forEach((card,i)=>{
  pieces[i].ariaExpanded=String(i===index)
  card.classList.toggle('current',i===index)
  card.querySelector('.paper').ariaHidden=String(i!==index)
  dots[i].ariaPressed=pieces[i].ariaPressed=String(i===index)
 })
}
function unpack(){
 const t=(scrollY-firstStep)/stepSize
 const index=t<.18?-2:t<.78?-1:Math.min(3,Math.floor(t+.22)-1)
 if(index===scrollIndex)return
 scrollIndex=index
 caseBox.classList.toggle('unsealed',index>=-1)
 caseBox.classList.toggle('reading',index>=0)
 opener.inert=index>=-1
 $('.files').inert=index< -1
 highlight(index)
}
pieces.forEach((button,i)=>button.onclick=()=>active===i?opener.onclick():goCard(i))
$('.files').onclick=e=>{if(e.target.closest('.current')&&!e.target.closest('button'))opener.onclick()}
function measureKit(){
 firstStep=course.getBoundingClientRect().top+scrollY
 stepSize=(course.offsetHeight-$('#kit').offsetHeight)/4.5
 unpack()
}
opener.onclick=()=>jump(firstStep+stepSize*.46)
measureKit()
const sizeWatcher=new ResizeObserver(rows=>{
 for(const {target} of rows){
  if(target.matches('.hold>section'))target.style.setProperty('--pin',Math.min(0,innerHeight-target.offsetHeight)+'px')
 }
 measureKit()
})
sizeWatcher.observe(document.body)
all('.hold>section').forEach(section=>sizeWatcher.observe(section))
addEventListener('resize',measureKit)
addEventListener('scroll',unpack,{passive:true})

// Two sheets travel in one direction, with a single pending selection during a feed.
const periods=all('.opt input'),receipt=$('.receipt')
const plans=periods.map(b=>b.dataset.period)
let selected=periods.findIndex(b=>b.checked),printed=selected,feeding=false
function fillReceipt(i){
 $('#term').textContent=plans[i]
 receipt.querySelector('.total').textContent=periods[i].closest('label').querySelector('.plan-price strong').textContent

}
fillReceipt(selected)
async function feed(){
 if(feeding||printed===selected)return
 feeding=true
 const old=receipt.cloneNode(true)
 old.querySelector('#term').removeAttribute('id')
 old.ariaHidden='true';old.classList.add('previous')
 receipt.before(old)
 printed=selected
 fillReceipt(printed)
 const motion={duration:520,easing:'cubic-bezier(.33,.04,.22,1)',fill:'forwards'}
 const out=old.animate([{transform:'translate3d(0,0,0)',opacity:1},{transform:'translate3d(0,18%,0)',opacity:0}],{...motion,duration:185})
 const incoming=receipt.animate([{transform:'translate3d(0,-100%,0)'},{transform:'translate3d(0,0,0)'}],motion)
 if(enabled&&ctx)for(let n=0;n<7;n++)ring(ctx.currentTime+n*.056,290+(n%3)*63,.038,.045)
 await incoming.finished
 old.remove();out.cancel();incoming.cancel()
 feeding=false
 if(printed!==selected)feed()
}
periods.forEach((b,i)=>b.onchange=()=>{
 selected=i
 if(reduce){printed=i;fillReceipt(i);return}
 if(enabled)audio()
 feed()
})
function preview(message){$('dialog h3').textContent=message;$('dialog').showModal()}
$('#buy').onclick=()=>preview(plans[selected])

$('#close').onclick=()=>$('dialog').close()

// Keep campaign attribution on the member link, including middle-click.
function withUtm(href){
 const target=new URL(href)
 const incoming=new URLSearchParams(location.search)
 const tags=[...incoming].filter(([key,value])=>key.startsWith('utm_')&&value)
 const storageKey='tg-pr-673x18:member-utm'
 try{
  if(tags.length)localStorage.setItem(storageKey,JSON.stringify({time:Date.now(),tags}))
  else{
   const saved=JSON.parse(localStorage.getItem(storageKey))
   if(saved&&Date.now()-saved.time<30*86400000)tags.push(...saved.tags)
  }
 }catch{}
 for(const [key,value] of tags){
  if(key.startsWith('utm_')&&!target.searchParams.has(key))target.searchParams.set(key,value)
 }
 return target.href
}
const memberLink=$('#member')
memberLink.href=withUtm(memberLink.href)
