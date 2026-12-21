'use strict'
const creatives=[
 {type:'Awareness',line:'A lot full of RVs. An empty showroom. At 9:14 PM, a buyer is still looking.',headline:'Stay visible after hours',audience:'Dealership owners who rely on walk-in traffic.',reason:'The glow from a parked trailer makes the after-hours opportunity visible. The headline carries straight through to the landing page.',link:'../',cta:'See the dealer page',metric:'Visits to the dealer page per ad impression'},
 {type:'Consideration',line:'For the RVs that have been on your lot a little longer, a closer look could start with a better listing.',headline:'Put priority inventory in focus',audience:'General managers and inventory managers reviewing aging stock.',reason:'Aerial photography makes inventory volume tangible. The next step opens an inventory review with three examples, including a unit that has sat for 92 days.',link:'../?goal=inventory#aging',cta:'Review the inventory',metric:'Share of visitors who review an RV and explore a package'},
 {type:'Conversion',line:'You know your margins. Try your close rate and ad spend to see what another sale could mean.',headline:'Explore your potential return',audience:'Marketing leads who are weighing the cost of a new advertising channel.',reason:'The buyer’s face keeps the numbers grounded in a real decision. The calculator lets dealers try their own assumptions without giving up contact details.',link:'../#calculator',cta:'Try the calculator',metric:'Demo requests after calculator use'}
]
$('#ads').innerHTML=creatives.map((a,i)=>`<article><button data-ad="${i}" aria-label="Review ${a.type.toLowerCase()} creative"><span class="social-account"><span class="avatar"><img alt="" src="../assets/rv.svg"></span><span><b>RV Trader</b><small>Promoted · Concept</small></span><span class="in">in</span></span><span class="social-copy">${a.line}</span><img loading="lazy" class="creative" alt="${a.headline}" src="../assets/ad-${i+1}.jpg"><span class="social-caption"><strong>${a.headline}</strong>${icon('expand')}</span></button><p>${a.type}</p></article>`).join('')
$$('[data-ad]').forEach((btn,i)=>btn.onclick=()=>{
 const a=creatives[i]
 showModal(a.type+' · LinkedIn',`<div class="ad-inspect"><img src="../assets/ad-${i+1}.jpg" alt="${a.headline}"><div><h4>Audience</h4><p>${a.audience}</p><h4>Creative direction</h4><p>${a.reason}</p><h4>What I’d measure</h4><p>${a.metric}</p><a class="btn primary" href="${a.link}">${a.cta}</a><a class="text-link" href="../assets/ad-${i+1}.jpg" download="Beyond-the-Lot-${a.type}.jpg">${icon('download')}Save artwork</a></div></div>`,'ad-dialog')
})
$('#tour-slot').innerHTML=tourVideo.replaceAll('assets/', '../assets/')
$('#tour-copy').innerHTML=tourTranscript
$('#film-slot').innerHTML=videoTag.replaceAll('assets/', '../assets/');$('#transcript').innerHTML=transcript
const players=$$('#media video')
const pauseFilms=except=>players.forEach(player=>{if(player!==except)player.pause()})
players.forEach(player=>player.addEventListener('play',()=>pauseFilms(player)))
$('#overlay').addEventListener('beforetoggle',e=>{if(e.newState==='open')pauseFilms()})
$('#view-guide').onclick=()=>showModal('Dealer guide','<a class="text-link" href="../assets/Beyond-the-Lot-Dealer-Guide.pdf" download>'+icon('download')+'Download PDF</a><img class="guide-large" src="../assets/guide.webp" alt="Dealer guide for a package conversation">','guide-dialog')
const emails=[
 ['Day 1','Awareness','Your dealership closes at 6. Your buyers don’t.','Send the dealer to the interactive listing. If they open without clicking, follow up on day three with the calculator.'],
 ['Day 3','Education','What could 10 more leads mean for your dealership?','Open the calculator with 10 leads. A dealer who uses it and leaves gets a demo invitation on day six.'],
 ['Day 6','Conversion','Let’s explore your dealership’s potential.','Open the demo form. If the dealer leaves without submitting it, end this sequence without sending another reminder.']
]
const mail=$('#mail-frame'),envelope=$('#envelope')
$('#email-sequence').innerHTML=emails.map(([day,stage,title],i)=>`<button data-mail="${i}" aria-pressed="false"><small>${day} · ${stage}</small><strong>${title}</strong></button>`).join('')
function setEmail(i){
 $$('.email-grid [data-mail]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
 const [d,s,title,next]=emails[i];$('#email-day').textContent=d+' · '+s;$('#next-action').textContent=next
 mail.title='Email preview — '+title
 let src='../email-'+(i+1)+'/'
 if(mail.getAttribute('src')!==src)mail.setAttribute('src',src)
}
$$('[data-mail]').forEach((el,i)=>el.onclick=()=>setEmail(i))
let desktop=true
function fitEmail(){
 if(!envelope.clientWidth)return
 const width=Math.min(desktop?590:354,desktop?Math.max(envelope.clientWidth,536):354)
 const scale=Math.min(1,envelope.clientWidth/width)
 mail.style.width=width+'px';mail.style.transform='scale('+scale+')'
 let h=mail.contentDocument?.body?.offsetHeight||720
 mail.style.height=Math.ceil(h+1)+'px'
 envelope.style.height=Math.ceil((h+1)*scale)+'px'
}
mail.onload=fitEmail
mail.addEventListener('load',()=>{mail.contentDocument?.fonts?.ready.then(fitEmail)})
$$('[data-size]').forEach(el=>el.onclick=()=>{desktop=el.dataset.size==='desktop';$$('[data-size]').forEach(x=>x.setAttribute('aria-pressed',el===x));fitEmail()})
setEmail(0)
new ResizeObserver(fitEmail).observe($('.email-view'))
const tests={
 a:{name:'After-hours story',headline:'Your lot is closed.<br>Your next buyer is<br><em>still shopping.</em>',photo:'twilight',btn:'Get my sales plan',text:'A familiar moment could help more dealers picture a new source of inquiries. I’d track quiz starts, completions and demo requests after a personalized plan.',dest:'../?variant=a'},
 b:{name:'Financial opportunity',headline:'How many sales<br>would cover<br><em>your ad spend?</em>',photo:'aerial',btn:'Check break-even',text:'A question about margins could draw in dealers who are already comparing advertising costs. I’d look at how many adjust the calculator before requesting a demo.',dest:'../?variant=b'}
}
function showTest(key){
 const t=tests[key]
 $$('[data-test]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.test===key))
 $('#hero-preview').innerHTML=`<a href="${t.dest}" aria-label="Open variant ${key.toUpperCase()}" class="variant-image" style="--shot:url(../assets/${t.photo}.webp)"><span class="mini-nav"><img src="../assets/rv.svg" alt=""> RV Trader</span><span class="preview-title">${t.headline}</span><span class="preview-cta">${t.btn}</span></a>`
 $('#test-copy').innerHTML=`<h3>${t.name}</h3><p>${t.text}</p><a class="btn dark" href="${t.dest}">Open Variant ${key.toUpperCase()}</a>`
}
$$('[data-test]').forEach(el=>el.onclick=()=>{showTest(el.dataset.test);if(location.protocol!=='file:')history.replaceState({},'',`?view=${el.dataset.test}#experiment`)})
showTest(new URLSearchParams(location.search).get('view')==='b'?'b':'a')

const channels=$$('.work-nav a')
function showWork(hash){
 const current=channels.some(link=>link.hash===hash)?hash:'#social'
 channels.forEach(a=>{
   const active=current===a.hash
   a.setAttribute('aria-current',active?'true':'false')
   $(a.hash).hidden=!active
 })
 if(current!=='#media')pauseFilms()
 if(current==='#email')requestAnimationFrame(fitEmail)
}
channels.forEach(link=>link.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(location.protocol!=='file:'&&location.hash!==link.hash)history.pushState({},'',link.hash)
 showWork(link.hash)
 $('#work').scrollIntoView()
})
function restoreWork(){
 if(channels.some(link=>link.hash===location.hash)){
   showWork(location.hash)
   requestAnimationFrame(()=>$('#work').scrollIntoView({behavior:'instant'}))
 }
}
addEventListener('hashchange',restoreWork)
showWork(location.hash)
restoreWork()
