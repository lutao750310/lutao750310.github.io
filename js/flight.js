{
 const strip=document.querySelector('.panorama'), canvas=strip.firstElementChild
 const controls=document.querySelector('.pan-control')
 const max=()=>Math.max(0,strip.scrollWidth-strip.clientWidth)
 let focus=0.615,drag=null
 function showButtons(){
  controls.firstElementChild.disabled=strip.scrollLeft<2
  controls.lastElementChild.disabled=strip.scrollLeft>=max()-2
 }
 function position(){
  const full=canvas.offsetWidth,page=strip.clientWidth
  controls.hidden=full-page<page*.1
  strip.scrollLeft=full*focus-page/2
  showButtons()
 }
 function pan(d){
  strip.scrollBy({left:d*strip.clientWidth*.61,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 strip.addEventListener('scroll',()=>{
  showButtons()
  if(max()>strip.clientWidth*.2)focus=(strip.scrollLeft+.5*strip.clientWidth)/canvas.offsetWidth
 },{passive:true})
 strip.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pan(e.key==='ArrowLeft'?-1:1)}
 })
 strip.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||!max())return
  strip.setPointerCapture(e.pointerId)
  drag=strip.scrollLeft+e.clientX
  strip.classList.add('dragging')
 })
 strip.addEventListener('pointermove',e=>{if(drag!==null)strip.scrollLeft=drag-e.clientX})
 strip.addEventListener('lostpointercapture',()=>{strip.classList.remove('dragging');drag=null})
 controls.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>pan(Number(b.dataset.pan))))
 new ResizeObserver(position).observe(canvas)
 window.addEventListener('resize',position)
 position()
}

document.querySelector('.show-poster').addEventListener('click',()=>{
 const template=document.querySelector('#poster template')
 const poster=template.content.querySelector('img')
 const preview=document.querySelector('.canvas img').currentSrc
 if(preview){
  poster.style.backgroundImage='url('+JSON.stringify(preview)+')'
  poster.addEventListener('load',()=>poster.style.removeProperty('background-image'),{once:true})
  poster.addEventListener('error',()=>{poster.src=preview},{once:true})
 }
 template.replaceWith(poster)
},{once:true})
