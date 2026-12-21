'use strict'
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)]
const shapes={
 eye:'<path d="M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7-10.5-7-10.5-7Z"/><circle cx="12" cy="12" r="3"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 3 9.3 9.3 0 1 0 20 15Z"/><path d="M17 3v6m-3-3h6"/>',
 cash:'<circle cx="12" cy="12" r="10"/><path d="M15.4 8.1C14 6.8 9 6.8 9 9.6c0 3.5 6 1.2 6 4.8 0 3-5 3.2-6.6 1.5M12 5.5v13"/>',
 timer:'<path d="M10 2h4M12 2v3m6 2 2-2M12 14l4-4"/><circle cx="12" cy="13.5" r="8.5"/>',
 album:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 4-5 5 6"/>',
 people:'<circle cx="9" cy="7.5" r="4"/><path d="M2 20v-1q0-5 7-5t7 5v1M16 4a4 4 0 0 1 0 7m2 3a5.5 5.5 0 0 1 4 6"/>',
 edit:'<path d="m14 6 4 4M4 20l5-1L21 7l-4-4L5 15z"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.5 2.6q-1.5.7-1.5 2.4m0 3v.1"/>',
 list:'<path d="m3 6 1.5 1.5L7 4M10 6h11M3 12l1.5 1.5L7 10M10 12h11M3 18l1.5 1.5L7 16M10 18h11"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 chart:'<path d="M4 20h16M5 16v-5m7 5V4m7 12V8"/>',
 person:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2m0-12 2 2 4-4"/>',
 trailer:'<path d="M3 17V7a2 2 0 0 1 2-2h10q5 0 5 6v6H11m-4 0H3m17 0h2M7 9h4v3H7z"/><circle cx="9" cy="18" r="2"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 menu:'<path d="M3 7h18M3 17h18"/>',close:'<path d="M5 5l14 14M19 5 5 19"/>',
 play:'<path fill="currentColor" d="M7 4.8v14.4a.75.75 0 0 0 1.14.63l11.4-7.2a.75.75 0 0 0 0-1.26L8.14 4.17A.75.75 0 0 0 7 4.8Z" stroke="none"/>',
 message:'<path d="M7 19H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-7l-5 3z"/><path d="M7 9h10M7 13h6"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 heart:'<path d="M12 21 3.6 12.1a5.8 5.8 0 1 1 8.4-8 5.8 5.8 0 1 1 8.4 8Z"/>',
 checkcircle:'<circle cx="12" cy="12" r="9.5"/><path d="m7.8 12 3 3 5.5-6"/>',
 reset:'<path d="M4.5 9A8 8 0 1 1 5 16M4 4v5h5"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5M12 7v.5"/>',
 compare:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 10h18"/>',
 lock:'<rect x="4.5" y="10" width="15" height="11" rx="2"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14v3"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
 pin:'<path d="M12 22S4 14.5 4 9a8 8 0 0 1 16 0c0 5.5-8 13-8 13z"/><circle cx="12" cy="9" r="2.5"/>',
 book:'<path d="M4 21V5q0-2 2-2h14v15H7a3 3 0 0 0-3 3q0 1 2 1h14M8 8h8M8 12h4"/>',
 minus:'<path d="M4 12h16"/>',plus:'<path d="M4 12h16M12 4v16"/>',check:'<path d="m4 12 5 5L20 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3"/>',
 mobile:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 19h2"/>',
 desktop:'<rect x="2" y="3.5" width="20" height="14" rx="2"/><path d="M12 18v3M8 21h8"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
 camera:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 5v14M18 5v14M2 10h4m12 0h4M2 14h4m12 0h4"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18M8 15h2m4 0h2"/>'
}
const icon=name=>`<svg class="ic" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${shapes[name]}</svg>`
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const header=$('#site-nav'),menu=$('.menu'),nav=$('#nav-items')
function headerState(){header.classList.toggle('scrolled',window.scrollY>35)}
headerState()
addEventListener('scroll',headerState,{passive:true})
function setMenu(open){
 header.classList.toggle('opened',open);menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')
 menu.innerHTML=icon(open?'close':'menu')
}
menu.onclick=()=>setMenu(!header.classList.contains('opened'))
document.addEventListener('click',e=>{if(header.classList.contains('opened')&&!e.composedPath().includes(menu))setMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('opened')){setMenu(false);menu.focus()}})
header.addEventListener('focusout',()=>setTimeout(()=>{if(!header.contains(document.activeElement)&&header.classList.contains('opened'))setMenu(false)},0))
const modal=$('#overlay')
function showModal(title,html,cls=''){
 modal.className=cls
 modal.innerHTML=`<div class="dialog-in"><div class="row modal-heading"><h3 id="dialog-title">${title}</h3><button class="iconbutton dismiss" aria-label="Close dialog">${icon('close')}</button></div><div class="modal-main">${html}</div></div>`
 $('.dismiss',modal).onclick=()=>modal.close()
 modal.showModal()
 modal.scrollTop=0
}
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
modal.addEventListener('close',()=>{if(!modal.open){$('video',modal)?.pause();modal.replaceChildren()}})
const videoTag=`<video controls playsinline preload="none" aria-label="Beyond the Lot, 15-second campaign film with music and text" poster="assets/film-poster.jpg"><source src="assets/beyond-the-lot.mp4" type="video/mp4"><source src="assets/beyond-the-lot.webm" type="video/webm"></video>`
const transcript=`<details class="transcript"><summary>Film transcript</summary><p>Music plays. At 6 PM, the lot closes. At 9:12 PM, a couple shops for a travel trailer from home. At 9:14 PM an inquiry arrives about the 2025 Forest River Wildwood. “Is this still available? We’d love to come see it Saturday.” At 10:30 AM on Saturday, the couple arrives. An inquiry becomes a visit. RV Trader. Beyond the Lot. Request a demo.</p></details>`
const tourVideo=`<video controls playsinline preload="none" aria-label="360° RV tour, 10 seconds, with music and text" poster="assets/rv-tour.jpg"><source src="assets/rv-tour.mp4" type="video/mp4"><source src="assets/rv-tour.webm" type="video/webm"><a href="assets/rv-tour.mp4">Watch the 360° tour</a></video>`
const tourTranscript=`<details class="transcript"><summary>Tour transcript</summary><p>Music plays as a silver travel trailer turns through 360°. “Your lot closes. The tour continues.” A chime sounds. At 9:14 PM, a buyer asks, “Can we see it Saturday?” RV Trader. Beyond the Lot. Request a demo.</p></details>`
const films=[
 {label:'360° tour · 0:10',video:tourVideo,transcript:tourTranscript},
 {label:'Campaign film · 0:15',video:videoTag,transcript}
]
$$('[data-film]').forEach(btn=>btn.onclick=()=>{
 const switcher=films.map((f,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+f.label+'</button>').join('')
 showModal('Beyond the Lot','<div class="film-tabs" role="group" aria-label="Choose a film">'+switcher+'</div><div id="player"></div><div class="film-foot"><a href="#journey" data-jump="0" class="text-link" id="follow">Follow the listing</a><a href="#demo" id="ask-demo" class="text-link">Request a demo</a></div><div id="captions"></div>','film')
 const buttons=$$('.film-tabs button',modal)
 function playFilm(index){
   const player=$('#player',modal)
   $('video',player)?.pause()
   buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
   player.innerHTML=films[index].video
   $('#captions',modal).innerHTML=films[index].transcript
   $('video',player).play().catch(()=>{})
 }
 buttons.forEach((el,i)=>el.onclick=()=>playFilm(i))
 $('#follow').onclick=$('#ask-demo').onclick=()=>modal.close()
 playFilm(0)
})
