// The portfolio remains navigable without JavaScript. Motion is an enhancement.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const header = document.querySelector('.portfolio-nav');
  const cards = [...document.querySelectorAll('.project-card')];
  const shade = () => header.classList.toggle('scrolled', scrollY > 6);
  shade();
  addEventListener('scroll', shade, {passive:true});
  addEventListener('pageshow', shade);

  // On small screens the secondary links collapse only after the button works.
  const toggle = header.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 760px)');
  const closeMenu = (restoreFocus = false) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    toggle.setAttribute('aria-expanded','false');
    if (restoreFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') closeMenu();
    else toggle.setAttribute('aria-expanded','true');
  });
  header.addEventListener('click', event => { if (event.target.closest('a')) closeMenu() });
  document.addEventListener('pointerdown', event => { if (!header.contains(event.target)) closeMenu() });
  document.addEventListener('focusin', event => { if (!header.contains(event.target)) closeMenu() });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true) });
  mobile.addEventListener?.('change', () => closeMenu());
  addEventListener('pageshow', () => closeMenu());
  toggle.hidden = false;
  if (!cards.length) return;

  // Short, silent demonstrations of the sample data used by each case study.
  const factors = [['Budget',82],['Reliability',88],['Lifestyle',85],['Usage',79],['Resale',90]];
  const forecast = [['Toyota RAV4 Hybrid',94],['Honda CR-V',91],['Hyundai Tucson',88],['Tesla Model Y',86]];
  const improvements = ['Add interior photos','Include the trim','Review the price'];
  const meter = (start, label) => `
    <div class="meter">
      <svg viewBox="0 0 120 120" fill="none" stroke-width="7" aria-hidden="true">
        <circle cx="60" cy="60" r="54" class="track"/>
        <circle cx="60" cy="60" r="54" class="value" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="${100-start}"/>
      </svg>
      <div><strong class="score">${start}</strong><small>/ 100</small></div>
    </div>
    <span>${label}</span>`;
  const demos = {
    rv: () => `<video muted playsinline preload="none" disablepictureinpicture tabindex="-1" src="/assets/portfolio/rv-spin.mp4"></video>
      <div class="tour-kicker">360° RV tour</div><span class="tour-caption">Your lot closes.</span>`,
    listiq: () => `
      <div class="demo-heading"><b>List<span>IQ</span></b><span>Listing assistant</span></div>
      <div class="score-layout">
        <div class="gauge">${meter(54,'Listing quality')}</div>
        <div class="checklist">
          <b>3 quick wins</b>
          ${improvements.map(t=>`<div class="improvement"><i></i>${t}</div>`).join('')}
        </div>
      </div>
      <small class="demo-note">Sample listing</small>`,
    crvnchmode: () => `
      <div class="demo-heading"><b>CRVNCH<span>MODE</span></b><span>Vehicle match</span></div>
      <div class="score-layout">
        <div class="gauge">${meter(0,'CrunchScore™')}</div>
        <div class="factors">${factors.map(([name,value])=>`
          <div><span>${name}</span><i><b style="--amount:${value}%"></b></i><strong>${value}</strong></div>`).join('')}
        </div>
      </div>
      <small class="demo-note">Sample match</small>`,
    forecaster: () => `
      <div class="demo-heading"><b>Market Demand</b><span>Toronto, ON</span></div>
      <div class="forecast">
        <b>Chance of sale in 30 days</b>
        ${forecast.map(([name,value])=>`
          <div><span>${name}</span><i><b style="--amount:${value}%"></b></i><strong>${value}%</strong></div>`).join('')}
      </div>
      <small class="demo-note">Sample forecast</small>`
  };

  let active;
  let hoverTimer;
  const cancelHover = () => { clearTimeout(hoverTimer); hoverTimer = undefined };
  const clamp = t => Math.min(1, Math.max(t, 0));
  function stop() {
    cancelHover();
    if (!active) return;
    const {card,button,stage,frame,video} = active;
    active = undefined;
    cancelAnimationFrame(frame);
    if (video) video.pause();
    card.classList.remove('is-playing');
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label', button.dataset.label);
    button.querySelector('span').textContent = button.dataset.caption;
    stage.remove();
  }

  function start(card, automatic) {
    stop();
    const id = card.dataset.project;
    const stage = document.createElement('div');
    stage.className = 'demo';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = demos[id]();
    const button = card.querySelector('.preview-control');
    const video = stage.querySelector('video');
    const session = active = {card,button,stage,video,automatic};
    card.querySelector('.project-art').append(stage);
    card.classList.add('is-playing');
    button.setAttribute('aria-pressed','true');
    button.setAttribute('aria-label', 'Close ' + card.querySelector('.project-title').textContent + ' preview');
    button.querySelector('span').textContent = 'Close';

    if (video) {
      const caption = stage.querySelector('.tour-caption');
      video.muted = true;
      video.addEventListener('timeupdate', () => {
        caption.textContent = video.currentTime < 3.15 ? 'Your lot closes.' : 'The tour continues.';
      });
      video.addEventListener('playing', () => stage.classList.add('ready'));
      video.addEventListener('ended', () => { if (session === active) stop() });
      video.play().catch(() => {
        if (session !== active) return;
        stop();
        if (!automatic) location.assign(card.querySelector('.project-link').href + '#media');
      });
      return;
    }

    // Apply the same timing to the meter and the numeric score.
    const value = stage.querySelector('.value');
    const number = stage.querySelector('.score');
    const changes = [...stage.querySelectorAll('.improvement')];
    const bars = [...stage.querySelectorAll('i b')];
    const advance = t => 1 - Math.pow(1-clamp(t),3);
    const startTime = performance.now();
    function draw(now) {
      if (active !== session) return;
      const ms = reduced.matches ? 5000 : now-startTime;
      let score = 0;
      if (id === 'listiq') {
        let applied=0;
        changes.forEach((item,i) => {
          const elapsed = ms - 640*(i+1);
          item.classList.toggle('checked',elapsed>=0);
          applied+=advance(elapsed/540);
        });
        score = Math.round(54 + (82-54)*applied/3);
        stage.classList.toggle('improved',ms>1550);
      } else if (id === 'crvnchmode') {
        score = Math.round(87*advance((ms-120)/1740));
      }
      if (value) {
        value.setAttribute('stroke-dashoffset',100-score);
        number.textContent = score;
      }
      bars.forEach((bar,i) => {
        bar.style.transform = 'scaleX(' + advance((ms-120-i*155)/1100) + ')';
      });
      if (ms<2600) session.frame=requestAnimationFrame(draw);
    }
    draw(startTime);
  }

  for (const card of cards) {
    const button = card.querySelector('.preview-control');
    if (!button) continue;
    const art = card.querySelector('.project-art');
    button.dataset.label = button.getAttribute('aria-label');
    button.dataset.caption = button.querySelector('span').textContent;
    button.hidden = false;
    art.addEventListener('pointermove', event => {
      if (hoverTimer !== undefined || event.pointerType !== 'mouse' || !hover.matches || reduced.matches ||
          navigator.connection?.saveData || active?.card === card || active?.automatic === false) return;
      hoverTimer = setTimeout(() => {
        hoverTimer=undefined;
        if (art.matches(':hover') && !reduced.matches && !document.hidden) start(card,true);
      }, 750);
    });
    art.addEventListener('pointerleave', cancelHover);
    card.addEventListener('pointerleave', () => {
      cancelHover();
      if (active?.card===card && active.automatic) stop();
    });
    button.addEventListener('click', () => {
      if (active?.card===card) stop();
      else start(card,false);
    });
    card.addEventListener('focusout', event => {
      if (active?.card===card && !card.contains(event.relatedTarget)) stop();
    });
  }

  addEventListener('scroll',cancelHover,{passive:true});
  document.addEventListener('keydown', e => { if (e.key==='Escape') stop() });
  document.addEventListener('pointerdown', e => { if (active && !active.card.contains(e.target)) stop() });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() });
  addEventListener('pagehide',stop);
  reduced.addEventListener?.('change',stop);
  if ('IntersectionObserver' in window) {
    const observe = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting && active?.card===entry.target) stop();
      }
    });
    cards.forEach(card=>observe.observe(card));
  }
})();
