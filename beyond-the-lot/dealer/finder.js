'use strict'
const finder=$('#finder'),question=$('#question'),landscape=$('#landscape')
const qBack=$('#q-back'),qClose=$('#q-close'),qSkip=$('#q-skip')
landscape.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 480 180" fill="none" xmlns="http://www.w3.org/2000/svg" class="rv-road">
<defs>
 <linearGradient id="skyline" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bbd9ff"/><stop offset="1" stop-color="#e9f4ff"/></linearGradient>
 <linearGradient id="chrome" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dbeaff"/></linearGradient>
 <linearGradient id="glass" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#1352bb"/><stop offset="1" stop-color="#478dff"/></linearGradient>
 <g id="pine" fill="currentColor"><path d="M0 0-10 22h4l-9 14h6l-10 16H19L9 36h6L6 22h4Z"/><path d="M-2 49h4v12h-4Z"/></g>
 <g id="tire"><circle r="14" fill="#102d50"/><circle r="8.2" fill="#bfd6f5"/><circle r="4.5" fill="#4574a3"/><circle r="2.7" fill="white"/></g>
</defs>
<circle class="rv-sun" cx="122" cy="72" r="37" fill="#ffc263"/>
<g class="clouds" fill="white"><path d="M19 63q2-10 15-10 9-24 31-10 4 2 5 9 19-2 23 11z"/><path d="M231 34q2-7 14-7 6-18 24-9 6 3 6 9 13-1 15 7Z"/></g>
<g class="ridges">
 <path d="M-140 103 65 73 113 100 185 39 277 96 329 65 396 94 460 46 610 100V152H-140Z" fill="url(#skyline)"/>
 <path d="M151 68 185 39 229 66 199 59 189 64 177 56 169 64Z" fill="white"/>
 <path d="M-140 121 97 90 144 125 270 74 348 112 423 80 630 109V152H-140Z" fill="#98c1f5"/>
 <path d="M-140 111Q87 98 133 127T257 122T400 121L630 94V152H-140Z" fill="#699dea"/>
</g>
<g color="#336ccc"><use href="#pine" transform="translate(28 88)"/><use href="#pine" transform="translate(450 60) scale(1.5)"/><use href="#pine" transform="translate(393 93) scale(.9)"/></g>
<g color="#123e78"><use href="#pine" transform="translate(54 62) scale(1.5)"/><use href="#pine" transform="translate(94 102) scale(.8)"/><use href="#pine" transform="translate(416 81) scale(1.2)"/></g>
<path fill="#d7e8ff" d="M-140 146Q110 137 240 145T620 145V155H-140Z"/>
<path d="M-140 153H620" stroke="#457abc" stroke-width="2"/>
<ellipse cx="250" cy="158" rx="125" ry="5" fill="#3e6bad" opacity=".16"/>
<g class="trailer-art">
 <path d="M135 131h221v7H135zM190 51v-6q0-6 6-6h30q7 0 8 12" fill="#203f6c"/>
 <path d="M333 135h35l8-3" stroke="#203f6c" stroke-width="5" stroke-linecap="round"/>
 <path d="M141 51h143q45 0 52 43l5 25q3 14-13 14H135q-8 0-8-10V65q0-14 14-14Z" fill="url(#chrome)" stroke="#133b73" stroke-width="3"/>
 <path d="M129 112q69 24 150-4l56-11 4 22q1 12-12 12H135q-6 0-6-8Z" fill="#1667e7"/>
 <path d="M130 105q52 13 120-2l84-11" stroke="#508ffa" stroke-width="3"/>
 <path d="M141 57h150" stroke="#112e52" stroke-width="4" stroke-linecap="round"/>
 <rect x="145" y="69" width="74" height="31" rx="5" fill="url(#glass)" stroke="#0d2d57" stroke-width="3"/>
 <path d="M157 98l24-27h12l-23 27zm22 0 23-27h6l-23 27Z" fill="white" opacity=".29"/>
 <path d="M185 70v28" stroke="#143862" stroke-width="3"/>
 <rect x="241" y="65" width="38" height="68" rx="6" fill="white" stroke="#123666" stroke-width="2.5"/>
 <rect x="249" y="72" width="22" height="21" rx="3" fill="url(#glass)" stroke="#103461" stroke-width="2"/>
 <path d="M247 104h6m-105 17h19" stroke="#163d74" stroke-width="3" stroke-linecap="round"/>
 <path d="M294 69h15q11 3 15 20l-30 2Z" fill="#ffbd5a" stroke="#143866" stroke-width="2.5"/>
 <rect x="133" y="62" width="5" height="5" rx="2" fill="#ff9b2a"/>
</g>
<use href="#tire" x="189" y="139"/><use href="#tire" x="219" y="139"/>
<path d="M48 166h68m28 0h25m177 0h37m7 0h50" stroke="#bad6ff" stroke-width="2" stroke-linecap="round"/>
</svg>`)
const badge=$('#signal'), progress=$('.trip-progress')
let page=0,draft=[],editing=false,locked=false,timer=0
function setLevel(level){
 progress.setAttribute('aria-valuenow',level)
 $('span',progress).style.width=`${level/3*100}%`
}
function showSignal(key,count){
 badge.className=key?'on':''
 badge.innerHTML=key==='calendar'?`<div class="cal-top"></div><b>${count||icon('calendar')}</b>`:key?icon(key):''
 badge.dataset.symbol=key
 if(count==='90+'){
   badge.classList.add('warm')
   rolling($('b',badge),90,v=>Math.round(v)+'+',0)
 }
}
function focusQuestion(){
 $('.find-inner').scrollTop=0
 $('#q-title').focus({preventScroll:true})
}
function paintQuestion(i,back=false){
 clearTimeout(timer)
 locked=false
 page=i
 const selected=goals[draft[0]],branch=topics[selected?.id]
 const [title,opts]=!i?['What’s your goal?',goals.map(g=>[g.issue,g.symbol])]:i===1?[branch.q2,branch.options]:[branch.q3,branch.findings]
 const age=['<30','30+','60+','90+','?'][draft[1]]
 landscape.dataset.lane=i
 if(!i)showSignal('')
 else if(selected.id==='inventory')showSignal('calendar',i===2?age:'')
 else showSignal(selected.symbol)
 qBack.hidden=i===0&&!editing
 qBack.textContent=editing?'Review':'Back'
 qSkip.hidden=false
 setLevel(i+1)
 finder.className='quiz-screen'
 question.innerHTML=`<div class="question-in ${back?'reverse':''}">
  <div class="question-top"><span>${i+1} of 3</span>${i?`<span>${selected.label}</span>`:''}</div>
  <h2 tabindex="-1" id="q-title"><span class="sr-only">Question ${i+1} of 3. </span>${title}</h2>
  <div class="answers" role="group" aria-labelledby="q-title">${opts.map(([line,sign],index)=>`<button data-option="${index}" aria-pressed="${index===draft[i]}"><span class="ans-pic">${icon(sign)}</span><span>${line}</span><span class="ans-tick">${icon('check')}</span></button>`).join('')}</div>
 </div>`
 focusQuestion()
}
function showReview(){
 locked=false
 editing=true
 page=3
 finder.className='quiz-screen reviewing'
 qBack.hidden=qSkip.hidden=true
 setLevel(3)
 showSignal('list')
 const group=topics[goals[draft[0]].id]
 const rows=[['Goal',goals[draft[0]].issue],[group.q2,group.options[draft[1]][0]],[group.q3,group.findings[draft[2]][0]]]
 question.innerHTML=`<div class="question-in"><h2 id="q-title" tabindex="-1">Edit answers</h2><div class="answers review-answers">${rows.map(([key,val],n)=>`<button data-revise="${n}"><span><small>${key}</small><strong>${val}</strong></span>${icon('edit')}</button>`).join('')}</div><button class="btn primary" id="apply-review">Update plan</button></div>`
 focusQuestion()
}
function openQuiz(review=false){
 if(finder.open)return
 draft=review&&profile?[goals.findIndex(g=>g.id===profile.id),profile.q2,profile.q3]:[]
 editing=!!draft.length
 finder.showModal()
 if(editing)showReview()
 else paintQuestion(0)
}
function leaveQuiz(){
 clearTimeout(timer)
 locked=false
 finder.close()
 if(location.hash==='#finder'&&location.protocol!=='file:')history.replaceState({},'',location.pathname+location.search+'#top')
}
function previous(){
 if(locked)return
 if(page===3||page===0&&!editing){leaveQuiz();return}
 if(editing)showReview()
 else paintQuestion(page-1,true)
}
qClose.onclick=leaveQuiz
qBack.onclick=previous
finder.oncancel=e=>{e.preventDefault();if(locked)leaveQuiz();else previous()}
qSkip.onclick=()=>{
 leaveQuiz()
 browseTopics()
}
function finishQuiz(){
 locked=true
 const pick=goals[draft[0]],result=getAdvice(pick.id,draft[1],draft[2])
 if(!result){paintQuestion(0);return}
 profile=result
 choose(pick)
 leaveQuiz()
 goSection('solutions')
 $('#result-title').focus({preventScroll:true})
}
question.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||locked)return
 if(button.hasAttribute('data-revise')){paintQuestion(Number(button.dataset.revise),true);return}
 if(button.id==='apply-review'){finishQuiz();return}
 const n=Number(button.dataset.option)
 if(!Number.isInteger(n))return
 locked=true
 if(page===0&&n!==draft[0]){draft=[];editing=false}
 draft[page]=n
 $$('[data-option]',question).forEach(b=>b.setAttribute('aria-pressed',b===button))
 button.classList.add('confirmed')
 if(page===1&&draft[0]===0)showSignal('calendar',['<30','30+','60+','90+','?'][n])
 timer=setTimeout(()=>{
  if(!finder.open)return
  if(editing)showReview()
  else if(page===2)finishQuiz()
  else paintQuestion(page+1)
 },reduced.matches?0:300)
})
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href="#finder"],[data-quiz]')
 if(!link||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
 e.preventDefault()
 setMenu(false)
 openQuiz(link.dataset.quiz==='edit')
})
if(location.hash==='#finder')openQuiz()
addEventListener('hashchange',()=>{if(location.hash==='#finder'&&!finder.open)openQuiz()})
