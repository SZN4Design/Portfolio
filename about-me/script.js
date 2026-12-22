(() => {
  // FormSubmit redirects back here after an inquiry.
  if (new URLSearchParams(location.search).get('sent') === '1') {
    const receipt = document.getElementById('formSuccess');
    receipt.hidden = false;
    history.replaceState(history.state, '', location.pathname + '#contact');
    receipt.scrollIntoView({block:'center', behavior:'instant'});
  }

  // On phones the photo strip works with a swipe, arrow buttons or a keyboard.
  const album = document.getElementById('album');
  const photos = Array.from(album.children);
  const controls = document.querySelector('.controls');
  const [previous, next] = controls.querySelectorAll('button');
  const status = document.getElementById('album-status');
  const narrow = matchMedia('(max-width: 760px)');
  let current = -1;

  function updatePhoto() {
    if (!narrow.matches) return;
    const center = album.scrollLeft + album.clientWidth / 2;
    const distances = photos.map(photo => Math.abs(photo.offsetLeft + photo.offsetWidth / 2 - center));
    const index = distances.indexOf(Math.min(...distances));
    if (current === index) return;
    current = index;
    photos.forEach((photo, i) => photo.classList.toggle('adjacent', i !== current));
    previous.disabled = index === 0;
    next.disabled = index === photos.length - 1;
    status.textContent = (index + 1) + ' of ' + photos.length + ', ' + photos[index].querySelector('h3').textContent;
  }

  function move(step) {
    const index = Math.max(0, Math.min(photos.length - 1, current + step));
    const left = photos[index].offsetLeft - photos[0].offsetLeft;
    album.scrollTo({left});
  }

  function layout() {
    controls.hidden = !narrow.matches;
    if (narrow.matches) {
      album.tabIndex = 0;
      updatePhoto();
    } else {
      album.removeAttribute('tabindex');
      status.textContent = '';
      current = -1;
    }
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  album.addEventListener('keydown', event => {
    if (!narrow.matches || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  album.addEventListener('scroll', updatePhoto, {passive:true});
  window.addEventListener('resize', layout, {passive:true});
  layout();
})();
