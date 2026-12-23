'use strict'
const one=(q,node=document)=>node.querySelector(q)
const all=(q,node=document)=>Array.from(node.querySelectorAll(q))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const animateIn=node=>{
  if(!reduced.matches&&node.animate)node.animate([{opacity:.36,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'})
}
function mark(group,selected){for(const item of group)item.setAttribute('aria-pressed',String(item===selected))}
const mainHeader=one('.portfolio-nav')
const bar=one('.chapters')
const picker=one('#section-picker')
const compact=matchMedia('(max-width:760px)')
bar.classList.add('ready')
const closeMenu=()=>picker.setAttribute('aria-expanded','false')
picker.onclick=()=>picker.setAttribute('aria-expanded',String(picker.getAttribute('aria-expanded')==='false'))
document.addEventListener('click',event=>{if(!picker.contains(event.target))closeMenu()})
document.addEventListener('focusin',event=>{if(!bar.contains(event.target))closeMenu()})
bar.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&picker.getAttribute('aria-expanded')==='true'){
    closeMenu()
    picker.focus({preventScroll:true})
  }
})
compact.addEventListener('change',closeMenu)
const sections=all('.chapters a[href^="#"]').map(link=>({link,el:one(link.hash)}))
let current=null,scheduled=false
function highlight(){
  scheduled=false
  const limit=mainHeader.offsetHeight+bar.offsetHeight+Math.min(210,innerHeight*.22)
  let item=sections[0]
  for(const section of sections)if(section.el.getBoundingClientRect().top<=limit)item=section
  if(current===item.link)return
  current?.removeAttribute('aria-current')
  current=item.link
  current.setAttribute('aria-current','location')
  one('#section-label').textContent=current.textContent
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(highlight)}}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
addEventListener('pageshow',schedule)
highlight()

// Each screen is a working instance of the dealer page.
const descriptions={
 quiz:['Open the quiz','Choose “Move older RVs” to see how time on the lot and shopper interest shape the recommendations.'],
 inventory:['Review inventory','Choose the Keystone Cougar. With 143 views and one inquiry, I’d check the price and floor plan first.'],
 story:['Follow the buyer','Open the listing, save it, then assign Taylor’s message to a sales rep and confirm the visit.'],
 cost:['Try the calculator','Adjust monthly ad spend and gross profit per RV to see how many additional sales would cover the cost.']
}
const pages=all('[data-page]'),launch=one('#launch')
let live=one('#live-screen'),selected=pages[0]
function loadPreview(btn){
  selected=btn
  mark(pages,btn)
  const [label,description]=descriptions[btn.dataset.page]
  launch.href=btn.dataset.url
  launch.textContent=label
  one('#screen-copy').textContent=description
  const fresh=live.cloneNode(false)
  fresh.src=btn.dataset.url
  fresh.title='Interactive preview · '+btn.textContent
  fresh.loading='eager'
  live.replaceWith(fresh)
  live=fresh
  animateIn(one('.phone-shell'))
}
pages.forEach(btn=>btn.onclick=()=>{if(btn!==selected)loadPreview(btn)})
one('.reset-preview').onclick=()=>loadPreview(selected)

// One accessible viewer for the story, artwork and guide.
const modal=one('#lightbox'),panel=one('#dialog-content'),video=one('#tour-film')
const filmPlayers=[video,one('#campaign-film')]
function stopFilms(except){filmPlayers.forEach(film=>{if(film!==except)film.pause()})}
filmPlayers.forEach(film=>film.addEventListener('play',()=>stopFilms(film)))
let origin=null
function show(label,kind,trigger){
  stopFilms(kind==='film'?video:null)
  origin=trigger
  modal.dataset.kind=kind
  one('#dialog-title').textContent=label
  modal.showModal()
  modal.scrollTop=0
  one('#dismiss').focus({preventScroll:true})
}
one('#dismiss').onclick=()=>modal.close()
modal.onclick=e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}
modal.onclose=()=>{
  if(panel.contains(video)){
    video.pause()
    one('#tour-holder').append(video)
  }
  panel.replaceChildren()
  origin?.focus({preventScroll:true})
}
one('[data-play]').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||!modal.showModal)return
  e.preventDefault()
  panel.append(video)
  show('360° RV tour · 00:10','film',e.currentTarget)
  if(video.ended)video.currentTime=0
  video.play().catch(()=>{})
}
one('#guide-open').onclick=e=>{
  if(e.metaKey||e.ctrlKey||!modal.showModal)return
  e.preventDefault()
  panel.replaceChildren(one('#guide-template').content.cloneNode(true))
  show('Dealer conversation guide','guide',e.currentTarget)
  const sheet=one('.guide-sheet'),zoom=one('#zoom')
  zoom.onclick=()=>{
    const on=sheet.classList.toggle('zoomed')
    zoom.textContent=on?'Fit page':'Zoom in'
    zoom.setAttribute('aria-pressed',on)
    sheet.scrollTo(0,0)
  }
}
const ads=[
  {
    "type": "Awareness",
    "line": "A lot full of RVs. An empty showroom. At 9:14 PM, a buyer is still looking.",
    "headline": "Stay visible after hours",
    "audience": "Dealership owners who rely on walk-in traffic.",
    "reason": "The glow from a parked trailer makes the after-hours opportunity visible. The headline carries straight through to the landing page.",
    "link": "",
    "cta": "See the dealer page",
    "metric": "Visits to the dealer page per ad impression"
  },
  {
    "type": "Consideration",
    "line": "For the RVs that have been on your lot a little longer, a closer look could start with a better listing.",
    "headline": "Put priority inventory in focus",
    "audience": "General managers and inventory managers reviewing aging stock.",
    "reason": "Aerial photography makes inventory volume tangible. The next step opens an inventory review with three examples, including a unit that has sat for 92 days.",
    "link": "?goal=inventory#aging",
    "cta": "Review the inventory",
    "metric": "Share of visitors who review an RV and explore a package"
  },
  {
    "type": "Conversion",
    "line": "You know your margins. Try your close rate and ad spend to see what another sale could mean.",
    "headline": "Explore your potential return",
    "audience": "Marketing leads who are weighing the cost of a new advertising channel.",
    "reason": "The buyer’s face keeps the numbers grounded in a real decision. The calculator lets dealers try their own assumptions without giving up contact details.",
    "link": "#calculator",
    "cta": "Try the calculator",
    "metric": "Demo requests after calculator use"
  }
]
all('[data-ad]').forEach(trigger=>trigger.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||!modal.showModal)return
  e.preventDefault()
  const index=Number(trigger.dataset.ad),ad=ads[index]
  const img=one('img',one('.creative-grid .ad-art[data-ad="'+index+'"]')).getAttribute('src')
  const dest='dealer/'+ad.link
  panel.innerHTML=`<div id="ad-view">
    <article class="social-post">
      <div class="sender"><span><img src="dealer/assets/rv.svg" alt=""></span><div><b>RV Trader</b><small>Promoted · Concept</small></div></div>
      <p>${ad.line}</p>
      <a href="${img}" target="_blank" rel="noopener" aria-label="Open full-size artwork"><img width="1200" height="1200" src="${img}" alt="${ad.headline}"></a>
      <a class="social-foot" href="${dest}" target="_blank" rel="noopener"><strong>${ad.headline}</strong><span>Learn more</span></a>
    </article>
    <div class="dialog-copy">
      <h3>${ad.headline}</h3>
      <dl>
        <dt>Audience</dt><dd>${ad.audience}</dd>
        <dt>Creative direction</dt><dd>${ad.reason}</dd>
        <dt>What I’d measure</dt><dd>${ad.metric}</dd>
      </dl>
      <div class="dialog-actions"><a class="button dark" target="_blank" rel="noopener" href="${dest}">${ad.cta}</a>
      <a class="under" href="${img}" download="Beyond-the-Lot-${ad.type}.jpg">Save artwork</a></div>
    </div>
  </div>`
  show('LinkedIn / '+ad.type,'ad',trigger)
})

// Fit the complete original email, including the click-through, at either width.
const mail=one('#mail-frame'),envelope=one('#envelope')
const days=all('[data-mail]'),sizes=all('[data-size]')
const followUps=[
  "Open the listing. If the dealer opens the email without clicking, follow up on day three with the calculator.",
  "The calculator starts with ten leads. If the dealer tries it and leaves, send the demo invitation on day six.",
  "The link opens the demo form. If they leave without submitting, end the sequence here."
]
let mode=matchMedia('(max-width:600px)').matches?'mobile':'desktop',mailIndex=0
function fit(){
  const available=envelope.clientWidth
  if(!available)return
  const width=mode==='mobile'?Math.min(354,available):590
  const scale=Math.min(1,available/width)
  mail.style.width=width+'px'
  let h=mode==='mobile'?700:610
  try{
    const doc=mail.contentDocument
    const table=doc?.querySelector('table')
    if(table)h=Math.ceil(table.getBoundingClientRect().height)+2
  }catch{}
  mail.style.height=h+'px'
  mail.style.transform=`scale(${scale}) translateX(-50%)`
  envelope.style.height=Math.ceil(h*scale)+'px'
}
function mailReady(){
  fit()
  try{mail.contentDocument?.fonts?.ready.then(fit)}catch{}
}
function selectMail(i){
  mailIndex=i
  const button=days[i],url='dealer/email-'+(i+1)+'/'
  mark(days,button)
  one('#next-action').textContent=followUps[i]
  mail.title='Email preview · '+one('.subject',button).textContent
  one('#mail-link').href=url
  if(mail.getAttribute('src')!==url)mail.src=url
}
function changeSize(next){
  mode=next
  mark(sizes,sizes.find(btn=>btn.dataset.size===mode))
  fit()
}
days.forEach((btn,i)=>btn.onclick=()=>selectMail(i))
sizes.forEach(btn=>btn.onclick=()=>changeSize(btn.dataset.size))
mail.addEventListener('load',mailReady)
selectMail(0)
changeSize(mode)
if('ResizeObserver'in window)new ResizeObserver(fit).observe(envelope)
addEventListener('resize',fit)
addEventListener('load',fit)

// These controls preview two alternatives. They do not assign visitors or record traffic.
const tests={
  "a": {
    "name": "Start with a buyer.",
    "headline": "Your lot is closed.<br>Your next buyer is<br><em>still shopping.</em>",
    "photo": "twilight",
    "btn": "Get my sales plan",
    "dest": "?variant=a",
    "label": "Story",
    "reason": "A familiar after-hours inquiry could help dealers picture the opportunity and prompt them to take the quiz.",
    "signal": "quiz starts, completed plans and demo requests."
  },
  "b": {
    "name": "Start with the cost.",
    "headline": "How many sales<br>would cover<br><em>your ad spend?</em>",
    "photo": "aerial",
    "btn": "Check break-even",
    "dest": "?variant=b",
    "label": "Numbers",
    "reason": "Dealers comparing advertising options may want to see how many extra sales would cover the cost before they talk to a rep.",
    "signal": "calculator adjustments followed by demo requests."
  }
}
const versions=all('[data-variant]')
function previewVersion(key,fromClick=false){
  const v=tests[key]
  const variant=key.toUpperCase()
  mark(versions,versions.find(b=>b.dataset.variant===key))
  one('#which-page').textContent='Variant '+variant
  one('#variant-headline').innerHTML=v.headline
  one('#variant-photo').src='dealer/assets/'+v.photo+'.webp'
  one('#variant-cta').textContent=v.btn
  one('#test-label').textContent='Variant '+variant+' / '+v.label
  one('#test-hypothesis').textContent=v.name
  one('#test-reason').textContent=v.reason
  one('#test-signal').textContent=v.signal
  one('#open-variant').textContent='Open variant '+variant
  one('#variant-image').setAttribute('aria-label','Open variant '+variant+' of the dealer site')
  one('#open-variant').href=one('#variant-image').href='dealer/'+v.dest
  if(fromClick){
    animateIn(one('.opening-preview'))
    animateIn(one('.test-explanation'))
    if(location.protocol!=='file:'){
      const url=new URL(location.href)
      url.searchParams.set('view',key)
      url.hash='experiment'
      history.replaceState(null,'',url)
    }
  }
}
versions.forEach(btn=>btn.onclick=()=>previewVersion(btn.dataset.variant,true))
previewVersion(new URLSearchParams(location.search).get('view')==='b'?'b':'a')
