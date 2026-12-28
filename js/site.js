const q=(s,p=document)=>p.querySelector(s)
const qa=(s,p=document)=>Array.from(p.querySelectorAll(s))
const on=(selector,fn)=>qa(selector).forEach(el=>el.addEventListener('click',()=>fn(el)))
const wrap=(index,len)=>(index%len+len)%len
const fmt=i=>String(i+1).padStart(2,'0')
const setPref=(key,v)=>{try{localStorage.setItem('sc-'+key,v)}catch{}}
const active=()=>q('dialog[open]')
const close=()=>active()?.close()
function openPane(id){
 close()
 const pane=document.getElementById(id)
 if(!pane)return
 pane.showModal()
 pane.scrollTop=0
 if(id==='search'){q('#find').value='';loadSearch();filter();q('#find').focus()}
}
on('[data-close]',close)
on('[data-open]',el=>openPane(el.dataset.open))
on('#menu a,.about-topics a',close)
qa('dialog').forEach(el=>el.addEventListener('click',e=>{
 if(e.target!==el)return
 const r=el.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()
}))
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return
 if(e.key==='/'&&!active()){e.preventDefault();openPane('search');return}
})
if(document.body.classList.contains('reader')){
 const root=document.documentElement
 const base='index',from='coast'
 const ref=new URLSearchParams(location.search).get('section')
 const section=['research','code','stories','life'].includes(ref)?ref:'notes'
 if(!document.body.classList.contains('demo-page')){
  qa('.return').forEach(a=>a.href='./'+base+'.html#'+section)
 }
 qa('.about-topics a:not(.study-link)').forEach(a=>a.href='./'+base+'.html'+a.hash)
 q('.signature').href='./'+base+'.html'
 qa('.results a,.nextread,.study-link').forEach(a=>{
  const url=new URL(a.href)
  url.searchParams.set('from',from)
  if(section!=='notes')url.searchParams.set('section',section)
  a.href=url.href
 })
 on('#light',()=>{
  const mode=root.dataset.light==='night'?'day':'night'
  root.dataset.light=mode;setPref('theme',mode)
 })
 on('#type',()=>{
  const size=(Number(root.dataset.size||1)+1)%3
  root.dataset.size=size;setPref('type',size)
 })
 const bar=q('.readline'),sections=qa('.copy h2'),anchors=qa('.outline a')
 const position=q('.reading-position'),compact=q('.shorttoc')
 if(position){
  document.addEventListener('click',e=>{
   if(compact.open&&!compact.contains(e.target))compact.open=false
  })
  compact.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&compact.open){
    compact.open=false
    q('summary',compact).focus()
   }
  })
 }
 function update(){
  const range=root.scrollHeight-innerHeight
  bar.style.transform='scaleX('+Math.min(1,Math.max(0,range?scrollY/range:1))+')'
  const target=sections.findIndex(el=>'#'+el.id===location.hash)
  let here=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.34).length-1
  // Short articles may not have enough space below a target for it to reach the top.
  if(range>0 && scrollY>=range-2)here=sections.length-1
  if(target>=0){
   const y=sections[target].getBoundingClientRect().top
   if(y>=-2 && y<innerHeight*.82)here=target
  }
  if(position){
   const label=fmt(Math.max(0,here))+'　'+anchors[Math.max(0,here)].lastChild.textContent
   if(position.textContent!==label)position.textContent=label
  }
  anchors.forEach((a,i)=>{
   const current=i===Math.max(0,here)
   a.classList.toggle('lit',current)
   if(current)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
  })
 }
 addEventListener('scroll',update,{passive:true})
 addEventListener('hashchange',update)
 addEventListener('resize',update)
 update()
 new ResizeObserver(update).observe(document.body)
 qa('.shorttoc a').forEach(a=>a.addEventListener('click',()=>{
  a.closest('details').open=false
 }))
 qa('.copy pre').forEach(el=>{
  const box=document.createElement('div'),b=document.createElement('button')
  box.className='codeblock';b.textContent='复制代码'
  b.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(el.textContent);b.textContent='已复制'}
   catch{const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='已选中，请复制'}
   setTimeout(()=>b.textContent='复制代码',2000)
  })
  el.before(box);box.append(el,b)
 })
}
if(q('.library')){
 const topics=qa('.subjects a'),papers=qa('.paper'),searchLinks=qa('.results a')
 function applySection(){
  const selected=topics.find(a=>a.hash===location.hash)
  const section=selected?.dataset.section
  for(const a of [...topics,...qa('.entry')]){
   if(selected&&a.hash===selected.hash)a.setAttribute('aria-current','location')
   else a.removeAttribute('aria-current')
  }
  const matches=section?papers.filter(p=>q('.paper-main',p).dataset.in===section):papers
  const empty=!matches.length
  const visible=new Set(empty?papers.slice(0,2):matches)
  function remember(a){
   const url=new URL(a.href)
   if(section)url.searchParams.set('section',section)
   else url.searchParams.delete('section')
   a.href=url.href
  }
  for(const paper of papers){
   paper.hidden=!visible.has(paper)
   if(!paper.hidden)qa('a',paper).forEach(remember)
  }
  searchLinks.forEach(remember)
  qa('.study-link').forEach(remember)
  const title=selected?.dataset.label||'全部文章'
  q('.empty').hidden=!empty
  q('.empty').textContent=empty?'「'+title+'」暂时没有公开文章。':''
  q('#selected-topic').textContent=empty?'最近更新':title
  q('.showall').hidden=!section
  q('#total').hidden=empty
  q('#total').textContent=matches.length
  q('#total-live').textContent=empty?q('.empty').textContent+'以下为最近更新。':title+'，共 '+matches.length+' 篇'

 }
 applySection()
 addEventListener('hashchange',applySection)
}
