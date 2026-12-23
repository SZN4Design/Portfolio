/* Small, local interactions. All scenarios use illustrative data. */
(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let interactive = false;
  const flash = node => {
    if (!interactive) return;
    if (!reduced.matches && node.animate) node.animate(
      [{ opacity: .55, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
      { duration: 220, easing: 'ease-out' }
    );
  };
  function score(root, value) {
    const el = $('.story-dial', root);
    el.style.setProperty('--score', value + '%');
    $('strong', el).textContent = value;
  }
  const nav = $('.story-nav');
  const header = $('.portfolio-nav');
  const progress = document.createElement('div');
  progress.className = 'story-progress';
  progress.setAttribute('aria-hidden', 'true');
  header.append(progress);
  const links = $$('#story-chapters a');
  const sections = links.map(link => $(link.hash));
  let picker, active, waiting = false;
  if (nav) {
    picker = $('button', nav);
    picker.hidden = false;
    const close = () => picker.setAttribute('aria-expanded', 'false');
    picker.onclick = () => picker.setAttribute('aria-expanded', picker.getAttribute('aria-expanded') === 'false');
    document.addEventListener('click', e => { if (!picker.contains(e.target)) close(); });
    document.addEventListener('focusin', e => { if (!nav.contains(e.target)) close(); });
    nav.onkeydown = e => {
      if (e.key === 'Escape') { close(); picker.focus({preventScroll: true}); }
    };
    matchMedia('(max-width: 760px)').addEventListener('change', close);
    links.forEach((link,i) => link.addEventListener('click', () => {
      sections[i].tabIndex = -1;
      sections[i].focus({ preventScroll:true });
    }));
  }
  function update() {
    waiting = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(scrollY / Math.max(1,max),1)) + ')';
    if (!nav) return;
    const y = header.offsetHeight + nav.offsetHeight + Math.min(innerHeight * 0.24, 185);
    let index = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) index = i; });
    if (scrollY >= max - 2) index = sections.length - 1;
    if (active === index) return;
    links[active]?.removeAttribute('aria-current');
    active = index;
    links[index].setAttribute('aria-current', 'location');
    $('b', picker).textContent = links[index].textContent;
  }
  function schedule() { if (!waiting) { waiting = true; requestAnimationFrame(update); } }
  ['scroll','pageshow','resize','load'].forEach(t => window.addEventListener(t,schedule,{passive:true}));
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  update();

  // Keep a full-size image viewer on every slide, including the CallFlow dialog.
  const gallery = $('.story-gallery');
  if (gallery) {
    const slides = $$('.story-slide', gallery);
    const tools = $('.sg-tools', gallery);
    const buttons = $$('button', tools);
    let current = 0;
    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach((el,j) => el.hidden = current !== j);
      const slide = slides[current];
      $('p', tools).textContent = String(current + 1).padStart(2,'0') + ' / 0' + slides.length + '  ·  ' + slide.dataset.name;
      flash(slide);
    }
    tools.hidden = false;
    buttons.forEach((b,i) => b.onclick = () => show(current + (i ? 1 : -1)));
    tools.onkeydown = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); show(current + (e.key === 'ArrowLeft' ? -1 : 1));
      }
    };
    show(0);
  }

  const li = $('.li-demo');
  if (li) {
    const fixed = new Set(), wins = $$('.li-win', li);
    const compare = $('[data-compare]',li);
    let original = false;
    function redraw() {
      const preview = original ? new Set() : fixed;
      const count = preview.size;
      score(li, Math.round(54 + 28 * count / 3));
      $('.li-phase',li).textContent = !count ? 'Original listing' : count === 3 ? 'Revised listing' : 'Draft in progress';
      $('.li-summary h3',li).textContent = preview.has('title') ? '2019 Ford F-150 XLT Crew Cab 4×4' : 'Nice truck for sale runs good';
      $('.li-summary p',li).textContent = (preview.has('price') ? '$26,900' : '$28,500') + ' · ' +
        (preview.has('photos') ? 'Seats and dashboard shown' : 'No interior photos');
      wins.forEach(b => {
        const on = fixed.has(b.dataset.win);
        b.setAttribute('aria-pressed',on);
        $('b',b).textContent = on ? 'Undo' : 'Apply';
      });
      $('.story-bottom span',li).textContent = fixed.size + ' of 3 applied';
      compare.disabled = !fixed.size;
      compare.setAttribute('aria-pressed',original);
      compare.textContent = original ? 'See draft' : 'See original';
      flash($('.li-summary',li));
    }
    wins.forEach(b => b.onclick = () => {
      original = false;
      const type = b.dataset.win;
      if (fixed.has(type)) fixed.delete(type); else fixed.add(type);
      redraw();
    });
    compare.onclick = () => {original = !original; redraw();};
    $('[data-reset]',li).onclick = () => { fixed.clear(); original = false; redraw(); };
    redraw();
  }

  const buyer = $('.buyer-demo');
  if (buyer && window.sznBuyerMatch) {
    const val = key => $('input[name="'+key+'"]:checked',buyer).value;
    function choose() {
      const p = val('priority');
      const inputs = [
        ['budget',val('budget')],['driving',val('driving')],['parking',val('driving') === 'city' ? 'street' : 'driveway'],
        ['fuel',p === 'fuel' ? 'hybrid' : 'open'], ['passengers',p === 'space' ? ['kids'] : ['solo']],
        ['winter',p === 'winter' ? 'critical' : 'nice-to-have']
      ];
      const [match] = window.sznBuyerMatch(inputs.map(([questionId,value]) => ({questionId,value})));
      score(buyer, match.crunchScore);
      $('.bm-result h3',buyer).textContent = match.name;
      $('.bm-result p',buyer).textContent = '$'+match.price.toLocaleString('en-CA')+' · '+match.whyItFits;
      $('.bm-warning',buyer).textContent = 'Trade-off · ' + match.redFlags.join(' ');
      $('.bm-points',buyer).replaceChildren(...match.pillars.map(p => {
        const row = document.createElement('div');
        row.textContent = p.name;
        const value = document.createElement('b');
        value.textContent = p.score + '/100';
        row.append(value);
        return row;
      }));
      flash($('.bm-result',buyer));
    }
    buyer.onchange = choose;
    $('[data-reset]',buyer).onclick = () => { $$('input',buyer).forEach(el => el.checked = el.defaultChecked); choose(); };
    choose();
  }

  const market = $('.market-demo');
  if (market) {
    const range = $('#fuel-price');
    function simulate() {
      const gas = Number(range.value);
      range.setAttribute('aria-valuetext',gas + ' percent increase');
      $('#fuel-pct').textContent = (gas ? '+' : '') + gas + '%';
      $$('.md-row',market).forEach((row,i) => {
        const delta = +(gas * [.8,.6,-1.2][i]).toFixed(1);
        $('output',row).textContent = (delta > 0 ? '+' : '') + delta + '%';
        $('i',row).style.width = (Math.abs(delta) / 36 * 50) + '%';
      });
      $('.md-action',market).textContent = gas === 0 ? 'No fuel-price shift. Check current inventory and local inquiries before bidding.' :
        gas < 10 ? 'Small shift towards hybrids. Check recent leads before changing the mix.' :
        'Shortlist the RAV4 Hybrid first. In this scenario fuel costs favour hybrids. Verify local pickup orders before reducing truck stock.';
    }
    range.oninput = simulate;
    $('[data-reset]',market).onclick = () => {range.value = '10'; simulate();};
    simulate();
  }

  // The static content remains available if scripting is disabled.
  function panels(group, list) {
    if (!group) return;
    const controls = $$('button',group);
    const pages = $$(list);
    group.hidden = false;
    function select(i) {
      controls.forEach((b,j) => b.setAttribute('aria-pressed',i===j));
      pages.forEach((el,j) => el.hidden = i!==j);
      const shot = $('.fb-photo div',pages[i]);
      if (shot) shot.scrollTop = 0;
      flash(pages[i]);
    }
    controls.forEach((b,i) => b.onclick = () => select(i));
    const hash = () => {
      const i = pages.findIndex(p => '#'+p.id === location.hash);
      if (i >= 0) {select(i);group.scrollIntoView({block:'start',behavior:'instant'});}
    };
    select(0);
    hash();
    addEventListener('hashchange',hash);
  }
  panels($('.rv-stages'),'.rv-stage');
  panels($('.story-tabs'),'.fb-option');

  const call = $('.cf-demo');
  if (call) {
    let step = 0, choice = '', note = null;
    const topics = {
      amount: ['the amount on my bill','Property Tax Billing'],
      date: ['when my payment is due','Property Tax Due Dates'],
      payment: ['how automatic payments work','Pre-Authorized Payments']
    };
    const task = $('.cf-task',call), next = $('[data-next]',call), back = $('[data-back]',call);
    function show(focus = true) {
      $$('.cf-rail li',call).forEach((item,i) => {
        if (i===step) item.setAttribute('aria-current','step'); else item.removeAttribute('aria-current');
        item.classList.toggle('done',i<step);
      });
      back.disabled = step === 0;
      next.disabled = false;
      next.textContent = ['Start call →','Confirm issue →','Find a guide →','Review notes →','Finish call ✓'][step];
      const content = [
        '<h3>Who’s calling?</h3><blockquote>“Hi, it’s Jordan.”</blockquote><p>Use this fictional name. It stays visible so the agent can keep the conversation personal.</p>',
        '<h3>Listen in the caller’s words.</h3><blockquote>“I need help with my house taxes.”</blockquote><p>Capture the phrase before choosing a service.</p>',
        '<h3>Check your understanding.</h3><blockquote>“Jordan, you’re calling about property taxes. Have I got that right?”</blockquote><p>Jordan confirms. The guide matches “house taxes” to Property Tax Billing.</p>',
        '<h3>What is Jordan asking about?</h3><p>Choose a sample reply to see the next action.</p><div class="cf-replies" role="group" aria-label="Sample reply"><button data-topic="amount">Bill amount</button><button data-topic="date">Due date</button><button data-topic="payment">Auto-pay</button></div><p class="cf-route" aria-live="polite"></p>',
        '<h3>Check the handoff.</h3><p>Before · “Called about taxes.”</p><label for="cf-note">After · Editable practice note</label><textarea id="cf-note" rows="5" maxlength="900"></textarea><p>Only answered prompts appear. Finish to clear this example.</p>'
      ];
      task.innerHTML = content[step];
      if (step===3) {
        const options = $$('.cf-replies button',call);
        function route(key) {
          if (key !== choice) note = null;
          choice = key;
          options.forEach(b => b.setAttribute('aria-pressed',b.dataset.topic===key));
          next.disabled = !choice;
          $('.cf-route',task).textContent = key ? '“I’m asking about ' + topics[key][0] + '.” Open the ' + topics[key][1] + ' guide and review it with Jordan.' : 'Waiting for a reply.';
        }
        options.forEach(b => b.onclick = () => route(b.dataset.topic));
        route(choice);
      } else if (step===4) {
        const area = $('textarea',task);
        const [issue,guide] = topics[choice];
        area.value = note ?? 'Jordan confirmed a property tax question.\nAsked about ' + issue.replace('my ','the ') + '.\nAction · Reviewed the ' + guide + ' guide with Jordan.';
        area.oninput = () => note = area.value;
      }
      if (focus) {
        task.focus({preventScroll:true});
        if (task.getBoundingClientRect().top < header.offsetHeight + (nav?.offsetHeight || 0) ||
            next.getBoundingClientRect().bottom > innerHeight) {
          $('.cf-rail',call).scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
        }
      }
    }
    const restart = () => { step = 0; choice = ''; note = null; show(); };
    $('[data-reset]',call).onclick = restart;
    back.onclick = () => { if (step>0) {step--; show();} };
    next.onclick = () => {
      if (step===4) restart();
      else if (step !== 3 || choice) { step++; show(); }
    };
    show(false);
  }
  interactive = true;
})();
