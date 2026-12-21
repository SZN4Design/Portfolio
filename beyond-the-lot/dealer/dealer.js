'use strict'
const query=new URLSearchParams(location.search)
const prefsKey='beyond-the-lot:preferences:3'
let prefs={}
try { prefs=JSON.parse(sessionStorage.getItem(prefsKey))||{} } catch {}
const listing='2025 Forest River Wildwood'
const inquiry='Is this still available? We’d love to come see it Saturday.'
const variantB=query.get('variant')==='b'
if(variantB){
  $('.hero').classList.add('version-b')
  $('#hero-image').src='assets/aerial.webp'
  $('#hero-image').alt='Rows of RVs in the morning sun.'
  $('#hero-head').innerHTML='How many sales<br>would cover<br><em>your ad spend?</em>'
  $('#explore').textContent='Check break-even'
  $('#explore').href='#calculator'
  $('.quick-note').textContent='2 numbers · No email'
  $('.inquiry').outerHTML=`<a href="#calculator" class="inquiry b-note"><div class="inquiry-top">${icon('compare')}<b>Example budget</b></div><p>$1,500 ads · $3,500 gross per RV</p><strong>1 additional sale</strong><span class="follow">Try it</span></a>`
  $$('.behind').forEach(a=>a.href='campaign/?view=b#experiment')
}
const goals=[
 {id:'inventory',symbol:'clock',issue:'Move older RVs',label:'Aging inventory',plan:1,step:0,
  target:'aging',tool:'Review inventory',prompt:'See how to refresh an older listing.'},
 {id:'leads',symbol:'search',issue:'Get more leads',label:'New leads',plan:0,step:0,
  target:'journey',tool:'Search listings',prompt:'See how buyers find your RVs.'},
 {id:'conversion',symbol:'message',issue:'Book more visits',label:'Lead follow-up',plan:2,step:3,
  target:'journey',tool:'Open lead inbox',prompt:'Turn an inquiry into a visit.'},
 {id:'performance',symbol:'chart',issue:'Measure ad results',label:'Ad results',plan:1,step:0,
  target:'calculator',tool:'Ad calculator',prompt:'Review your ad results.'}
]
const plans=[
 {title:'Core',focus:'List your RVs',tools:['Marketplace listings','TraderTraxx inventory tools','Lead management'],question:'How do buyers find my RVs?',measure:'Views and leads per RV'},
 {title:'Pro',focus:'Promote listings',tools:['Premium and Featured ads','Pricing Insights','Inventory IQ'],question:'How can I promote older RVs?',measure:'Leads on featured RVs'},
 {title:'Ultimate',focus:'Automate follow-up',tools:['AI Auto Selector','CallConnect summaries','Lead enrichment'],question:'Which tasks can I automate?',measure:'Time to first reply'}
]
const requested=goals.find(x=>x.id===query.get('goal'))
let goal=requested||goals.find(x=>x.id===prefs.goal)
let plan=!requested&&Number.isInteger(prefs.plan)&&plans[prefs.plan]?prefs.plan:null
let adjusted=!!prefs.adjusted
let profile=requested||!goal?null:getAdvice(goal.id,prefs.quiz?.[0],prefs.quiz?.[1])
const suggestedTier=()=>profile?.tier??goal?.plan
const params=[
 ['cost','Monthly ad spend',250,10000,250,1500],
 ['profit','Gross profit per RV',250,15000,250,3500],
 ['leads','Extra leads per month',0,150,1,10],
 ['rate','Close rate',0,30,1,10]
]
function remember(){
  const values=Object.fromEntries(params.map(([id])=>[id,$('#'+id).valueAsNumber]))
  try{sessionStorage.setItem(prefsKey,JSON.stringify({goal:goal?.id,plan,adjusted,values,quiz:profile?[profile.q2,profile.q3]:null,advanced:!$('#extra').hidden}))}catch{}
}
function pickedPlan(){return plans[plan??suggestedTier()]}
// A sample inventory exercise. Changes here never update a live listing.
const stock=[
 {name:'Forest River Wildwood',days:18,state:'New',photo:'listing',advice:'Check the listing.',checks:['Verify the listing details','Check the first photo','Check shopper interest']},
 {name:'Grand Design Imagine',days:47,state:'Review',photo:'imagine',advice:'Add interior photos.',checks:['Compare similar RVs','Review market pricing','Update the photos']},
 {name:'Keystone Cougar',days:92,state:'Aging',photo:'cougar',advice:'Check price and photos.',checks:['Check views and leads','Compare prices','Add the floor plan','Consider featuring this RV']}
]
const examples=[
 ['126 views · 5 inquiries','Verify the cover photo, model and price.'],
 ['98 views · 2 inquiries','Show the bedroom and kitchen. Check inquiries next week.'],
 ['143 views · 1 inquiry','Add the missing floor plan and compare prices on similar RVs.']
]
const track=$('#stock'),sheet=$('#stock-sheet'),inspect=$('#inspect')
const narrow=matchMedia('(max-width:760px)')
let unit=2,stockTimer
const checked=stock.map(()=>new Set())
track.innerHTML=stock.map((v,i)=>`<button class="unit" data-unit="${i}"><img alt="" src="assets/${v.photo}.webp"><span class="unit-data"><b>${v.name}</b><strong>${v.days} days</strong><span>${v.state}</span></span><span class="inspect-label">Review listing ${icon('expand')}</span></button>`).join('')
$('#stock-picker').innerHTML=stock.map((v,i)=>`<button data-pick="${i}" aria-label="Show ${v.name}"><span></span></button>`).join('')
function markUnit(i){
 unit=i
 $$('[data-unit]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 $$('[data-pick]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
function alignUnit(instant){
 if(!narrow.matches||!track.clientWidth)return
 const tile=track.children[unit]
 track.scrollTo({left:tile.offsetLeft-(track.clientWidth-tile.offsetWidth)/2,behavior:instant||reduced.matches?'instant':'smooth'})
}
function showUnit(i,open=false){
 markUnit(i)
 const v=stock[i]
 const [stats,hint]=examples[i]
 const link=profile?.id==='inventory'&&profile.step===3?3:0
 inspect.innerHTML=`<div><span id="inspect-name" class="kicker">${v.name} · ${v.days} days on lot</span><h3>${v.advice}</h3>
 <div class="sample-stats">${stats}<small>Sample · Last 14 days</small></div><p>${hint}</p></div>
 <div><div class="row check-summary"><b>Checklist</b><span id="count" aria-live="polite"></span>
 <svg viewBox="0 0 36 36" class="check-dial" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle id="check-fill" cx="18" cy="18" r="15" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg></div>
 ${v.checks.map((c,j)=>`<label><input type="checkbox" value="${j}" ${checked[i].has(j)?'checked':''}><span>${icon('check')}</span>${c}</label>`).join('')}
 <a class="text-link" href="#journey" data-jump="${link}">${link===3?'Open inbox':'Search listings'}</a></div>`
 function count(){
  const size=checked[i].size
  $('#count',inspect).textContent=`${size} of ${v.checks.length} done`
  $('#check-fill',inspect).style.strokeDashoffset=100-100*size/v.checks.length
  $('.check-summary',inspect).classList.toggle('complete',size===v.checks.length)
 }
 count()
 $$('input',inspect).forEach((el,j)=>el.onchange=()=>{if(el.checked)checked[i].add(j);else checked[i].delete(j);count()})
 if(narrow.matches&&open){
  $('#sheet-slot').append(inspect)
  sheet.showModal()
  sheet.scrollTop=0
 }
}
sheet.onclose=()=>$('#review-slot').append(inspect)
$('#sheet-close').onclick=()=>sheet.close()
sheet.onclick=e=>{if(e.target.closest('a')||e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()}
narrow.onchange=()=>{if(sheet.open)sheet.close();showUnit(unit);requestAnimationFrame(()=>alignUnit(true))}
$$('[data-unit]').forEach((b,i)=>b.onclick=()=>{showUnit(i,true);alignUnit(false)})
$$('[data-pick]').forEach((b,i)=>b.onclick=()=>{markUnit(i);alignUnit(false)})
track.addEventListener('scroll',()=>{
 clearTimeout(stockTimer)
 stockTimer=setTimeout(()=>{
  if(!narrow.matches||sheet.open||!track.clientWidth)return
  const center=track.scrollLeft+track.clientWidth/2
  const distances=Array.from(track.children,el=>Math.abs(el.offsetLeft+el.offsetWidth/2-center))
  markUnit(distances.indexOf(Math.min(...distances)))
 },90)
},{passive:true})
showUnit(unit)
function buildReport(){
 const report=$('#report')
 report.hidden=!profile
 $('#browse-options').hidden=!!profile
 $('#solutions').setAttribute('aria-labelledby',profile?'result-title':'priority-head')

 $('#browse-nav').textContent=profile?'My plan':'Dealer tools'
 $('#clear').textContent=profile?'Back to plan':'Clear'
 if(!variantB){
   $('#explore').textContent=profile?'View my plan':'Get my sales plan'
   $('#explore').href=profile?'#solutions':'#finder'
   $('.quick-note').textContent=profile?'3 steps for your dealership':'3 questions · No email'
 }
 if(!profile){report.replaceChildren();return}
 const {headline,context,actions,step,tier,id,q2}=profile
 const pathCTA=id==='inventory'?'Review inventory':id==='performance'?'Check break-even':['Search listings','View listing','Read inquiry','Open inbox','Book a visit'][step]
 report.innerHTML=`<div class="plan-intro">
  <div class="eyebrow">${icon('checkcircle')} Your plan</div>
  <h2 id="result-title" tabindex="-1">${headline}</h2>
  <p>${context}</p>
  <div class="plan-controls"><button class="text-link" data-quiz="edit">${icon('edit')} Edit answers</button></div>
  </div><div class="plan-actions">
  <h3 class="sr-only">Three steps</h3>
  ${actions.map((key,i)=>{
   const [sign,name,copy]=suggestions[key]
   return `<div class="tip" style="--order:${i}"><button aria-expanded="false" aria-controls="tip-${i}"><span class="ans-pic">${icon(sign)}</span>${name}<span class="cross"></span></button><div class="tip-body" id="tip-${i}" aria-hidden="true"><div><p>${copy}</p></div></div></div>`
  }).join('')}
  <a class="package-fit" href="#packages"><span>Suggested package</span><b>${plans[tier].title}</b></a>
  <a class="btn primary" href="#${goal.target}" ${goal.target==='journey'?`data-jump="${step}"`:''}>${pathCTA}</a>
  <button class="text-link all-topics" aria-controls="browse-options" aria-expanded="false">All tools</button>
 </div>`
 $$('.tip button').forEach(b=>b.onclick=()=>{
  const on=b.getAttribute('aria-expanded')!=='true'
  b.setAttribute('aria-expanded',on)
  b.nextElementSibling.setAttribute('aria-hidden',!on)
 })
 $('.all-topics').onclick=()=>$('#browse-options').hidden?browseTopics():backToPlan()
 if(id==='inventory'){
  showUnit([0,1,2,2,2][q2])
  requestAnimationFrame(()=>alignUnit(true))
 }
}
function browseTopics(){
 if(!profile){goSection('solutions');$('#priority-head').focus({preventScroll:true});return}
 $('#browse-options').hidden=false
 $('.all-topics').setAttribute('aria-expanded','true')
 $('.all-topics').textContent='Hide tools'
 $('#browse-options').scrollIntoView({block:'start',behavior:'instant'})
 $('#priority-head').focus({preventScroll:true})
 mobileState()
}
function backToPlan(){
 $('#browse-options').hidden=true
 $('.all-topics').setAttribute('aria-expanded','false')
 $('.all-topics').textContent='All tools'
 goSection('solutions')
 $('#result-title').focus({preventScroll:true})
 mobileState()
}
function clearPlan(){profile=null;choose()}
$('.choices').innerHTML=goals.map(g=>`<button data-goal="${g.id}"><span class="choice-icon">${icon(g.symbol)}</span><span class="choice-text"><strong>${g.tool}</strong></span></button>`).join('')
function choose(selected,initial=false){
  goal=selected
  if(!goal||profile?.id!==goal.id)profile=null
  if(!initial){
    plan=null
    assigned=false
    booked=false
    formMode()
    if(query.has('goal')&&location.protocol!=='file:'){
      const url=new URL(location.href)
      url.searchParams.delete('goal')
      if(url.hash==='#aging')url.hash='solutions'
      history.replaceState({},'',url)
    }
  }
  $$('[data-goal]').forEach(el=>el.setAttribute('aria-current',el.dataset.goal===goal?.id?'true':'false'))
  $('#clear').hidden=!goal
  $('#aging').hidden=goal?.id!=='inventory'
  buildReport()
  if(goal?.id==='inventory'&&!profile)requestAnimationFrame(()=>alignUnit(true))
  $('#demo-prompt').textContent=goal?.prompt||'Explore your options with RV Trader.'
  if(!initial||goal?.target==='journey')paintStage(goal?.target==='journey'?profile?.step??goal.step:0)
  renderPlans()
  update()
}
$$('[data-goal]').forEach((el,i)=>el.onclick=()=>{
  const target=goals[i]
  if(!profile)choose(target)
  if(target.target==='aging'){
    $('#aging').hidden=false
    showUnit(unit)
    requestAnimationFrame(()=>alignUnit(true))
  }
  if(target.target==='journey'){
    assigned=false
    booked=false
    paintStage(target.step)
  }
  goSection(target.target)
  $('#'+target.target+' h2').focus({preventScroll:true})
  mobileState()
})
$('#clear').onclick=()=>{
 if(profile){backToPlan();return}
 clearPlan()
 $('[data-goal]').focus({preventScroll:true})
}
// Each stage is addressed directly. Scrolling never changes the example.
const moments=[
 ['9:07 PM','Search','search','Taylor finds your RV.','Your Wildwood fits Taylor’s $35,000 budget.','Open listing'],
 ['9:12 PM','Listing','trailer','A closer look.','Taylor checks the interior and saves the listing.','Read inquiry'],
 ['9:14 PM','Inquiry','message','A buyer reaches out.','The inquiry includes your stock number.','Open inbox'],
 ['8:30 AM','Follow-up','person','Who will reply?','Assign the inquiry to a sales rep.','Assign to Sales'],
 ['9:02 AM','Appointment','calendar','Visit confirmed.','Taylor is coming in at 10:30.','See the visit'],
 ['10:30 AM','Visit','pin','Taylor arrives.','The team can link this visit to Friday’s inquiry.','Ad calculator']
]
const photos=['listing','interior','twilight']
const alt=['Exterior of the travel trailer','Dining area and kitchen','Trailer lights at dusk']
let stage=0,photo=0,saved=false,assigned=false,booked=false
const steps=$('#steps'),panel=$('#step-panel'),next=$('#next')
steps.innerHTML=moments.map(([time,title,symbol],i)=>`<button data-step="${i}" aria-label="Step ${i+1}, ${title}, ${time}"><span>${icon(symbol)}</span><b>${title}</b></button>`).join('')
const mini=`<div class="mini"><img src="assets/thumb.webp" alt=""><div><b>${listing}</b><small>Travel trailer · Stock #214</small></div></div>`
const message=`<div class="buyer"><span class="monogram">TM</span><strong>Taylor Morgan</strong><small>9:14 PM</small></div><blockquote>“${inquiry}”</blockquote>`
function paintStage(i){
 stage=i
 $('#journey').dataset.moment=i
 const [time,title,symbol,headline,story,cta]=moments[i]
 const routed=i===3&&assigned
 const invite=i===4&&!booked
 $$('#steps button').forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);b.classList.toggle('reached',j<i)})
 steps.style.setProperty('--progress',(i/5)*100+'%')
 $('.story-copy').innerHTML=`<div class="timestamp">${icon('clock')}${i<=2?'Friday':'Saturday'} · ${time}<small>Step ${i+1} of 6</small></div>
     <h3>${routed?'Alex has the lead.':invite?'Confirm the visit.':headline}</h3>
     <p>${routed?'Alex suggests a Saturday visit.':invite?'Taylor can come in at 10:30.':story}</p>`
 next.textContent=routed?'Read reply':invite?'Confirm visit':cta
 $('#back').hidden=i===0
 $('#back').textContent=i===5?'Replay journey':'Back'
 const top=`<div class="mock-top"><b>${i===3?'TraderTraxx':i===4?'Sales inbox':'RV Trader'}</b><small>${['Search results','Listing details','Inquiry sent','New lead','Appointment'][i]||''}</small></div>`
 let shot=''
 if(i===0)shot=`<div class="filters">${icon('search')} Travel trailers <span>Under $35,000</span></div><button class="hit" data-open aria-label="View the 2025 Forest River Wildwood listing"><img class="shot" src="assets/listing.webp" alt="${alt[0]}"><span class="hit-body"><b>${listing}</b><strong>$29,900</strong></span><span class="hit-caption">Travel trailer · Stock #214</span></button>`
 if(i===1)shot=`<div class="gallery"><button class="zoom" aria-label="Enlarge photo"><img class="shot" src="assets/${photos[photo]}.webp" alt="${alt[photo]}"><span>${icon('expand')}</span></button><button id="save" aria-label="Save listing" aria-pressed="${saved}">${icon('heart')} ${saved?'Saved':'Save'}</button></div><div class="photo-tabs">${photos.map((p,j)=>`<button data-photo="${j}" aria-label="Show ${alt[j]}" aria-pressed="${j===photo}"><img src="assets/${p}.webp" alt=""></button>`).join('')}<small>${photo+1} / 3</small></div><div class="hit-body"><b>${listing}</b><strong>$29,900</strong></div><small>Travel trailer · Stock #214</small>`
 if(i===2)shot=`${mini}${message}<div class="sent">${icon('checkcircle')} Inquiry sent</div>`
 if(i===3)shot=`${mini}<div class="lead"><b>Taylor Morgan</b><span class="flag ${routed?'routed':''}">${routed?'Assigned to Sales':'Awaiting response'}</span></div><dl class="lead-details"><div><dt>Lead source</dt><dd>RV Trader</dd></div><div><dt>Inquiry type</dt><dd>Availability</dd></div><div><dt>Owner</dt><dd>${routed?'<span class="rep">AK</span> Alex Kim':'Unassigned'}</dd></div></dl><blockquote>“${inquiry}”</blockquote>`
 if(i===4)shot=`${mini}<div class="reply"><small>Sales · 8:52 AM</small><p>Yes, it’s available. Does 10:30 today work?</p></div><div class="reply received"><small>Taylor · 9:02 AM</small><p>Perfect. See you then!</p></div><div class="sent ${booked?'confirmed-time':''}">${icon(booked?'checkcircle':'calendar')} ${booked?'Confirmed · Saturday 10:30 AM':'Saturday at 10:30 AM · Pending'}</div>`
 panel.innerHTML=i===5?`<div class="arrival"><img src="assets/morning.webp" alt="A couple walking on the dealership lot in the morning"><div>${icon('pin')}<span><b>Dealership visit</b><small>${listing} · Stock #214</small></span></div></div>`:`<div class="mock ${booked?'booked':''}">${top}${shot}</div>`
}
function advance(i,position=true){
 paintStage(i)
 if(position&&(narrow.matches||$('.story-copy').getBoundingClientRect().top<70))steps.scrollIntoView({block:'start'})
}
$$('[data-step]').forEach((b,i)=>b.onclick=()=>advance(i))
function changePhoto(i){
 photo=(i+photos.length)%photos.length
 const shot=$('.gallery .shot')
 shot.src=`assets/${photos[photo]}.webp`
 shot.alt=alt[photo]
 if(!reduced.matches)shot.animate([{opacity:.5,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}],{duration:280})
 $$('[data-photo]').forEach((el,j)=>el.setAttribute('aria-pressed',j===photo))
 $('.photo-tabs small').textContent=`${photo+1} / 3`
}
panel.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-open')){advance(1);next.focus({preventScroll:true})}
 else if(b.hasAttribute('data-photo'))changePhoto(Number(b.dataset.photo))
 else if(b.id==='save'){
  saved=!saved
  b.setAttribute('aria-pressed',saved)
  b.innerHTML=icon('heart')+(saved?' Saved':' Save')
 }else if(b.matches('.zoom')){
  showModal(alt[photo],`<img class="full-photo" src="assets/${photos[photo]}.webp" alt="${alt[photo]}"><div class="row zoom-actions"><button class="text-link" id="prev-photo">Previous</button><span>${photo+1} / 3</span><button class="text-link" id="next-photo">Next</button></div>`,'gallery-dialog')
  const movePhoto=d=>{
    if(!modal.open)return
    changePhoto(photo+d)
    $('.full-photo').src=`assets/${photos[photo]}.webp`
    $('.full-photo').alt=$('#dialog-title').textContent=alt[photo]
    $('.zoom-actions span').textContent=`${photo+1} / 3`
  }
  $('#prev-photo').onclick=()=>movePhoto(-1)
  $('#next-photo').onclick=()=>movePhoto(1)
  swipe($('.full-photo'),d=>movePhoto(d))
 }
}
function swipe(root,action){
 let origin=null,swiped=0
 root.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0)origin={x:e.clientX,y:e.clientY,id:e.pointerId,gallery:e.target.closest('.gallery,.photo-tabs')}
 })
 root.addEventListener('pointercancel',()=>{origin=null})
 root.addEventListener('pointerup',e=>{
  if(!origin||origin.id!==e.pointerId)return
  const dx=e.clientX-origin.x,dy=e.clientY-origin.y
  if(Math.abs(dx)>44&&Math.abs(dx)>1.35*Math.abs(dy)){
    swiped=Date.now()
    action(dx<0?1:-1,!!origin.gallery)
  }
  origin=null
 })
 root.addEventListener('click',e=>{if(Date.now()-swiped<220){e.stopPropagation();e.preventDefault()}},true)
}
swipe($('.scene'),(d,inside)=>{
 if(stage===1&&inside){changePhoto(photo+d);return}
 if(d>0&&stage<5)advance(stage+1)
 else if(d<0&&stage>0)advance(stage-1)
})
next.onclick=()=>{
 if(stage===3&&!assigned){assigned=true;advance(3,false);return}
 if(stage===4&&!booked){booked=true;advance(4,false);return}
 if(stage===5){goSection('calculator');return}
 advance(stage+1)
}
$('#back').onclick=()=>{
 if(stage===5){assigned=false;booked=false;photo=0;saved=false}
 advance(stage===5?0:stage-1)
 if(!stage)next.focus({preventScroll:true})
}
paintStage(0)
const fmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2})
const usd=v=>(v<0?'−':'')+'$'+fmt.format(Math.abs(v))
let liveTimer
for(const [i,[id,label,min,max,step,start]] of params.entries()){
 const value=prefs.values?.[id]
 const initial=id==='leads'&&query.get('leads')==='10'?10:(Number.isInteger(value)&&value>=min&&value<=max&&value%step===0?value:start)
 $(i<2?'#ranges':'#extra').insertAdjacentHTML('beforeend',`<div class="range"><div class="row"><label for="${id}">${label}</label><output id="${id}-out" for="${id}"></output></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${initial}"></div>`)
 $('#'+id).oninput=()=>{
   if(id==='leads'&&query.has('leads')&&location.protocol!=='file:'){
     const url=new URL(location.href)
     url.searchParams.delete('leads')
     history.replaceState({},'',url)
   }
   adjusted=true
   update()
 }
}
function expandModel(visible){
 $('#extra').hidden=$('#model').hidden=!visible
 $('#advanced').innerHTML=`<span>${visible?'Hide ROI':'Estimate ROI'}</span>${icon(visible?'minus':'plus')}`
 $('#advanced').setAttribute('aria-expanded',visible)
}
expandModel(prefs.advanced===true||query.get('leads')==='10')
$('#advanced').onclick=()=>{expandModel($('#extra').hidden);update()}
$('#reset').onclick=()=>{
 params.forEach(([id,,,,,start])=>$('#'+id).value=start)
 adjusted=false
 update()
}
function update(){
 const [cost,profit,leads,pct]=params.map(([id])=>{
   const el=$('#'+id),v=el.valueAsNumber
   const value=id==='rate'?v+'%':id==='leads'?String(v):usd(v)
   $('#'+id+'-out').textContent=value
   el.setAttribute('aria-valuetext',value)
   el.style.setProperty('--fill',(v-el.min)/(el.max-el.min)*100+'%')
   return v
 })
 const breakeven=Math.ceil(cost/profit),balance=breakeven*profit-cost
 const saleText=`${breakeven} additional sale${breakeven>1?'s':''}`
 const sales=leads*pct/100,gross=profit*leads*pct/100,net=gross-cost,roi=Math.round(net/cost*1000)/10
 const results={units:fmt.format(sales),gross:usd(gross),net:usd(net),expense:usd(cost),roi:fmt.format(roi)+'%'}
 for(const [id,v] of Object.entries(results))if(id!=='net')$('#'+id).textContent=v
 rolling($('#net'),net,v=>usd(Math.round(v*100)/100))
 const share=Math.min(profit/cost*100,100)
 $('#fill-dial').style.strokeDashoffset=100-share
 rolling($('#gauge-value'),share,n=>Math.floor(n)+'%')
 $('#covered').textContent=share>=100?'One sale covers your ads.':'Share of ad spend covered by one sale.'
 if($('#sales').textContent!==saleText+'.'){
   $('#sales').textContent=saleText+'.'
   if(!reduced.matches)$('#sales').animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:260})
 }
 rolling($('#remaining b'),balance,v=>usd(Math.round(v)))
 $('#model').classList.toggle('loss',net<0)
 const top=Math.max(gross,cost)
 $('#grossbar').style.width=gross/top*100+'%'
 $('#spendbar').style.width=cost/top*100+'%'
 clearTimeout(liveTimer)
 liveTimer=setTimeout(()=>$('#calc-live').textContent=`${saleText} to cover ad spend. ${usd(balance)} remaining.`+($('#extra').hidden?'':` ${results.units} expected sales. ${results.net} after ads. ROI ${results.roi}.`),320)
 const showBudget=adjusted||!$('#extra').hidden||goal?.id==='performance'
 const items=[
  ...(goal?[['Goal',goal.issue,'solutions']]:[]),
  ...(profile?[['First step',suggestions[profile.actions[0]][1],'solutions']]:[]),
  ...(showBudget?[['Monthly budget',usd(cost),'calculator'],['Break-even',saleText,'calculator']]:[]),
  ...($('#extra').hidden?[]:[['Estimated ROI',results.roi,'calculator']]),
  ...(pickedPlan()?[[plan==null?'Suggested package':'Package',pickedPlan().title,'packages']]:[])
 ]
 $('#recap').hidden=items.length===0
 $('#context').innerHTML=items.map(([k,v,to])=>`<div><dt>${k}</dt><dd><a href="#${to}" aria-label="Change ${k.toLowerCase()}, currently ${v}">${v}</a></dd></div>`).join('')
 remember()
 mobileState()
}
$('#calc-info').onclick=()=>showModal('How it works',`<ul><li><b>Break-even</b> is ad spend divided by gross profit per RV, rounded up.</li><li><b>Expected sales</b> are extra leads multiplied by your close rate.</li><li><b>Gross profit after ads</b> is gross profit on those sales minus ad spend.</li><li><b>ROI</b> is that difference divided by ad spend, as a percentage.</li></ul><p>Assumes extra sales come from ads. Excludes overhead and taxes.</p>`)
// Only the selected package is expanded. Comparison stays available on demand.
const picker=$('.package-picker')
picker.innerHTML=plans.map((p,i)=>`<button type="button" aria-controls="package-cards" data-tier="${i}">${p.title}</button>`).join('')
function renderPlans(current=plan??suggestedTier()??0){
 const tier=suggestedTier(),p=plans[current]
 $('#see-plans').textContent='View packages'
 $$('[data-tier]').forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',current===i)
   btn.setAttribute('aria-label',plans[i].title+(tier===i?', suggested for you':''))
 })
 $('#package-cards').innerHTML=`<article class="package">
   <div class="package-intro">
    <div class="tier-name"><span class="tier-icon" aria-hidden="true">${[0,1,2].map(j=>`<i class="${current>=j?'active':''}"></i>`).join('')}</span>
    ${p.title}${current===tier?`<span class="pick-hint">${icon('checkcircle')} Suggested</span>`:''}</div>
    <h3>${p.focus}</h3>
   </div>
   <ul>${p.tools.map(t=>`<li>${icon('check')}${t}</li>`).join('')}</ul>
   <a href="#demo" class="btn primary" data-plan="${current}">Discuss ${p.title}</a>
 </article>`
}
$$('[data-tier]').forEach((el,i)=>el.onclick=()=>{
  plan=i
  renderPlans()
  update()
})
$('#compare').onclick=()=>showModal('Compare packages',`<div class="comparison">${plans.map((p,i)=>`<div><h4>${p.title}</h4><b>${p.focus}</b><ul>${p.tools.map(t=>`<li>${t}</li>`).join('')}</ul><p>Ask your rep</p><span>${p.question}</span><p>Track</p><span>${p.measure}</span><a href="#demo" class="btn primary" data-plan="${i}">Discuss ${p.title}</a></div>`).join('')}</div><p class="fine package-foot">Confirm features and pricing with RV Trader.</p>`,'compare-modal')
function formMode(){
 $('#confirmed').hidden=true
 $('#demo-form').hidden=false
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 if(link.hasAttribute('data-jump')){
   if(link.classList.contains('inquiry')){assigned=false;booked=false}
   paintStage(Number(link.dataset.jump))
   if(innerWidth<761){
     e.preventDefault()
     if(location.hash!=='#journey'&&location.protocol!=='file:')history.pushState({},'','#journey')
     steps.scrollIntoView({block:'start'})
     $('#steps [aria-pressed=true]').focus({preventScroll:true})
   }
 }
 if(link.getAttribute('href')==='#demo')formMode()
 if(link.matches('.package-fit')&&profile){
   plan=null
   renderPlans()
   update()
 }
 if(link.hasAttribute('data-plan')){
  plan=Number(link.dataset.plan)
  renderPlans()
  update()
  if(modal.open)modal.close()
 }
})
$('#sample-data').onclick=()=>{
 $('#fullname').value='Alex Kim'
 $('#email').value='alex@example.com'
 $('#company').value='Lakeview RV'
}
$('#demo-form').onsubmit=e=>{
 e.preventDefault()
 e.target.reset()
 e.target.hidden=true
 $('#confirmed-topic').textContent=[goal?.issue,pickedPlan()?.title].filter(Boolean).join(' · ')||'RV Trader dealer tools'
 $('#confirmed').hidden=false
 if(!reduced.matches)$('#confirmed').animate([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:350})
 $('#confirmed').focus({preventScroll:true})
 $('#confirmed').scrollIntoView({block:'center'})
 mobileState()
}
$('#again').onclick=()=>{formMode();$('#fullname').focus()}
addEventListener('pagehide',()=>$('#demo-form').reset())
const bar=$('#mobile-bar'),action=$('a',bar)
function mobileState(){
 if(innerWidth>740||$('#explore').getBoundingClientRect().bottom>62||$('#demo').getBoundingClientRect().top<innerHeight-90){
  bar.hidden=true
  return
 }
 const choices=$('.choices').getBoundingClientRect()
 const scene=$('.scene').getBoundingClientRect()
 const discuss=$('#discuss').getBoundingClientRect()
 const packages=$('#packages').getBoundingClientRect().top<innerHeight-40
 const viewingStory=scene.top<innerHeight*.8&&scene.bottom>80
 const viewingResults=$('#sales').getBoundingClientRect().top<innerHeight&&discuss.bottom>65
 const choosing=choices.top<innerHeight*.7&&choices.bottom>110
 if(packages||viewingStory||viewingResults||choosing||profile&&$('#report').getBoundingClientRect().bottom>100||!$('#aging').hidden&&$('#stock').getBoundingClientRect().bottom>100){
   bar.hidden=true
   return
 }
 let [label,url]=['Get my sales plan','finder']
 if(adjusted&&$('#calculator').getBoundingClientRect().top<innerHeight*.6) [label,url]=['Discuss results','demo']
 else if(goal) [label,url]=['View packages','packages']
 if(action.textContent!==label)action.textContent=label
 if(action.getAttribute('href')!=='#'+url)action.setAttribute('href','#'+url)
 bar.hidden=false
}
addEventListener('scroll',mobileState,{passive:true})
addEventListener('resize',mobileState)
addEventListener('pageshow',mobileState)
choose(goal,true)
