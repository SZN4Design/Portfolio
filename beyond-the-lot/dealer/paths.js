'use strict'
// Each dealer goal has five context options and four outcomes.
const topics={
 inventory:{
  q2:"How long has your oldest RV been in stock?",q3:"How’s that listing doing?",
  options:[
   ["Under 30 days","calendar","Check new listings this week.","baseline"],
   ["30–59 days","clock","Compare interest with newer RVs.","trend"],
   ["60–89 days","timer","Check similar RVs nearby.","price"],
   ["90+ days","trailer","Focus on RVs at 90+ days.","triage"],
   ["Not sure","help","Start by checking arrival dates.","dates"]
  ],
  findings:[
   ["Few views","eye","Get found in search.","search","thumbnail",1,0],
   ["Views but few inquiries","message","Turn views into inquiries.","photos","price",1,1],
   ["Inquiries but no visits","pin","Turn inquiries into visits.","visit","owner",2,3],
   ["We don’t track it","chart","Track one RV first.","tracking","baseline",0,0]
  ]
 },
 leads:{
  q2:"Where do most leads come from?",q3:"What do buyers see online?",
  options:[
   ["Our website","desktop","Check your site on a phone.","website"],
   ["Marketplaces","layers","Compare your marketplace listings.","compare"],
   ["Social media or ads","mobile","Follow one ad to its listing.","match"],
   ["Walk-ins or referrals","people","Ask visitors how they found you.","walkin"],
   ["Not sure","help","Record where each lead came from.","source"]
  ],
  findings:[
   ["Missing RVs","trailer","Get all your RVs online.","feed","search",0,0],
   ["We rarely show up","search","Show up in more searches.","search","thumbnail",1,0],
   ["Views but few leads","eye","Make it easier to get in touch.","contact","photos",0,1],
   ["Not sure","help","Try a buyer’s search.","search","contact",0,0]
  ]
 },
 conversion:{
  q2:"How fast do you reply?",q3:"Who gets a new inquiry?",
  options:[
   ["Within 15 minutes","timer","Check what your first reply says.","quality"],
   ["Within an hour","clock","Compare replies across shifts.","pace"],
   ["Later that day","calendar","Flag unanswered leads before closing.","notify"],
   ["Next day or later","moon","Check overnight leads at opening.","night"],
   ["We don’t track it","help","Time the first personal reply.","speed"]
  ],
  findings:[
   ["A shared inbox","mail","Assign every lead.","owner","notify",2,3],
   ["A rep picks it up","person","Make ownership clear.","owner","visit",2,3],
   ["Our CRM assigns it","layers","Make the first reply count.","quality","visit",2,4],
   ["It varies","people","Set a follow-up routine.","owner","quality",2,3]
  ]
 },
 performance:{
  q2:"Where do you spend the most?",q3:"What do you track?",
  options:[
   ["Marketplace listings","layers","Compare ads for similar RVs.","compare"],
   ["Paid search or social","search","Track each paid campaign.","tags"],
   ["Local or offline ads","pin","Ask visitors which ad they saw.","walkin"],
   ["Evenly across channels","chart","Break down spending by channel.","split"],
   ["Not sure","help","Gather last month’s ad invoices.","budget"]
  ],
  findings:[
   ["Views and clicks","eye","Connect clicks to leads.","tracking","source",1,0],
   ["Inquiries and calls","message","Track visits from leads.","funnel","sold",1,3],
   ["Sales by source","cash","Find your break-even point.","profit","incremental",1,5],
   ["No regular tracking","help","Set a monthly sales target.","profit","source",0,0]
  ]
 },
}
const suggestions={
 baseline:["chart","Save this week’s numbers","Compare views and inquiries again in seven days."],
 trend:["chart","Compare daily views","Check a newer RV against an older one at a similar price."],
 price:["cash","Compare prices","Check three RVs with similar age, condition and floor plans."],
 triage:["clock","Test one change","Update the oldest RV first. Check inquiries next week."],
 dates:["calendar","Sort by arrival date","Use the original arrival date, even if the RV was relisted."],
 search:["search","Test search filters","Filter by price, year and type. Check those fields on missing RVs."],
 thumbnail:["album","Check the cover photo","Use a daylight exterior shot. Preview it on a phone."],
 photos:["album","Refresh the first 3 photos","Show the exterior, floor plan and living area."],
 visit:["calendar","Offer a visit","Confirm availability. Ask “Does Saturday at 10:30 work?”"],
 owner:["person","Assign a sales rep","Send a test inquiry and check who receives it."],
 tracking:["chart","Track each RV","Log views, leads and visits by stock number each week."],
 website:["desktop","Test the listing link","Check that the link opens the right RV at the advertised price."],
 compare:["compare","Compare lead rates","Compare leads per 100 views for similar RVs over the same dates."],
 match:["mobile","Match the ad to the listing","Check that the photo, price and model match on mobile."],
 walkin:["pin","Ask walk-ins","Record where each visitor first saw the RV."],
 source:["list","Log each lead source","Keep the original source in your CRM through to sale."],
 feed:["trailer","Check the inventory feed","Match stock numbers to live listings. Check sync errors for missing RVs."],
 contact:["message","Test the contact form","Submit from a phone. Check the stock number in your CRM."],
 quality:["message","Review five replies","Did each answer the buyer’s question and offer a next step?"],
 pace:["timer","Compare shifts","Look for longer waits during busy hours."],
 notify:["clock","Set a reminder","Flag unanswered leads and name a backup rep."],
 night:["moon","Cover after-hours leads","Assign one rep to check overnight messages at opening."],
 speed:["timer","Time the first reply","Track human replies separately from automated messages."],
 tags:["search","Tag paid links","Check that campaign names reach your CRM."],
 split:["layers","Compare ad costs","Check cost per qualified lead for each channel. Remove duplicates."],
 budget:["cash","Add up ad costs","Include fees and campaign costs for the same month."],
 funnel:["calendar","Compare visits to bookings","Check inquiries, bookings and visits by source for one month."],
 sold:["trailer","Match visits to sales","Use the buyer’s record to check which RV they bought."],
 profit:["cash","Calculate break-even","Divide ad spend by gross profit per RV. Round up."],
 incremental:["chart","Check for extra sales","Compare similar months and allow for seasonal demand."],
}
function getAdvice(id,q2,q3){
 const topic=topics[id]
 if(!topic||!Number.isInteger(q2)||!Number.isInteger(q3))return null
 const context=topic.options[q2],finding=topic.findings[q3]
 if(!context||!finding)return null
 const [answer,,headline,first,second,tier,step]=finding
 const actions=[...new Set([first,second,context[3],{inventory:'contact',leads:'tracking',conversion:'tracking',performance:'baseline'}[id]])].slice(0,3)
 return {id,q2,q3,headline,answer,tier,step,context:context[2],actions}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const meters=new WeakMap()
function rolling(el,end,format,begin){
 const prev=meters.get(el)
 if(prev)cancelAnimationFrame(prev.raf)
 const start=begin??prev?.value??end
 const track={value:start}
 meters.set(el,track)
 const t0=performance.now()
 function tick(t){
  const r=reduced.matches||start===end?1:Math.min(1,Math.max(0,(t-t0)/300))
  track.value=r===1?end:start+(end-start)*(1-(1-r)**3)
  el.textContent=format(track.value)
  if(r<1)track.raf=requestAnimationFrame(tick)
 }
 tick(t0)
}
function goSection(id){
 if(location.protocol!=='file:'&&location.hash!=='#'+id)history.pushState({},'','#'+id)
 $('#'+id).scrollIntoView({block:'start',behavior:'instant'})
}
