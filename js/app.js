'use strict';

/* The gallery catalog is the single place to add or edit a visual. */
const media = [
  {id:'crimson-veil', name:'Crimson Veil', kind:'image', category:'Nebula', tags:['nebula','red','orange','stellar','cloud'], description:'Layers of warm crimson and amber light drifting through an immense, dark starfield.', resolution:'1800 × 1013'},
  {id:'electric-cosmos', name:'Electric Cosmos', kind:'image', category:'Nebula', tags:['nebula','blue','cyan','purple','stellar','cloud'], description:'Electric blue clouds and bursts of violet trace a brilliant field of distant stars.', resolution:'1800 × 1200'},
  {id:'cosmic-motion', name:'Cosmic Motion', kind:'video', category:'Motion', tags:['nebula','video','purple','red','cinematic','starfield'], description:'A fifteen-second cinematic journey through glowing cosmic clouds and countless stars.', resolution:'1280 × 720 · 15 seconds'},
  {id:'blue-horizon', name:'Blue Horizon', kind:'image', category:'Planet', tags:['planet','world','blue','horizon','stars'], description:'A luminous blue planetary horizon against the vast darkness of a distant starfield.', resolution:'2400 × 1350'},
  {id:'violet-drift', name:'Violet Drift', kind:'image', category:'Nebula', tags:['nebula','purple','pink','magenta','stellar'], description:'Deep violet tones give way to a brilliant ribbon of pink dust and starlight.', resolution:'1800 × 1013'},
  {id:'solar-embers', name:'Solar Embers', kind:'image', category:'Nebula', tags:['nebula','solar','orange','red','yellow','stellar'], description:'A golden glow illuminates crimson and violet dust in a distant cosmic cloud.', resolution:'1800 × 1013'},
  {id:'stellar-beacon', name:'Stellar Beacon', kind:'image', category:'Starfield', tags:['star','starfield','blue','cyan','light','stellar'], description:'A single radiant source of blue light shines through a nearly endless starfield.', resolution:'1800 × 1013'},
  {id:'violet-orbit', name:'Violet Orbit', kind:'image', category:'Planet', tags:['planet','world','purple','pink','orbit','nebula'], description:'A violet world suspended in the soft glow of pink cosmic clouds.', resolution:'1800 × 1200'}
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const storage = {
  get(key, fallback) {
    try { const value = localStorage.getItem('nebula.' + key); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('nebula.' + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
};
const savedData = storage.get('favorites', []);
let favorites = new Set(Array.isArray(savedData) ? savedData.filter(id => media.some(item => item.id === id)) : []);
let filter = 'all', query = '', savedOnly = false, expanded = false, currentId = null;
let billing = 'monthly', request = {type:'brief', label:'Project inquiry'};
let toastTimer, lastFocused, lastFocusedMediaId, latestRequest = null;
const mediaGrid = $('#media-grid');
const mediaDialog = $('#media-dialog');
const requestDialog = $('#request-dialog');
const showToast = message => {
  const el = $('#toast');
  el.textContent = message; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
};
const getItem = id => media.find(item => item.id === id);
const imagePath = (id, thumbnail = false) => 'assets/images/' + id + (thumbnail ? '-thumb' : '') + '.webp';
const icon = (name, style = 'solid') => '<i class="fa-' + style + ' fa-' + name + '" aria-hidden="true"></i>';
function filteredMedia() {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return media.filter(item =>
    (filter === 'all' || item.kind === filter || (filter !== 'video' && filter !== 'image' && item.category.toLowerCase() === filter)) &&
    (!savedOnly || favorites.has(item.id)) &&
    terms.every(term => [item.name, item.kind, item.category, item.description, ...item.tags].join(' ').toLowerCase().includes(term))
  );
}
function updateFavoriteUI() {
  const count = $('#fav-count');
  count.textContent = favorites.size; count.hidden = !favorites.size;
  $('#header-favorites').setAttribute('aria-label', 'View saved visuals' + (favorites.size ? ' (' + favorites.size + ')' : ''));
  $('#saved-filter').setAttribute('aria-pressed', String(savedOnly));
  $('#saved-filter').innerHTML = icon('heart', savedOnly ? 'solid' : 'regular');
  if (currentId !== null && mediaDialog.open) {
    const active = favorites.has(currentId);
    const button = $('#preview-save');
    button.innerHTML = icon('heart', active ? 'solid' : 'regular') + (active ? ' Saved' : ' Save visual');
    button.setAttribute('aria-pressed', String(active));
  }
}
function renderGallery() {
  const list = filteredMedia();
  const visible = expanded ? list : list.slice(0,6);
  mediaGrid.innerHTML = visible.map(item => {
    const saved = favorites.has(item.id);
    const video = item.kind === 'video';
    return '<article class="media-card" data-id="' + item.id + '">' +
      '<div class="media-image-wrap"><button class="media-image" type="button" data-open-media="' + item.id + '" aria-label="Preview ' + item.name + '">' +
      '<img src="' + imagePath(item.id, true) + '" alt="' + item.description + '" width="900" height="550" loading="lazy" decoding="async">' +
      '<span class="media-badge">' + icon(video ? 'film' : 'image', video ? 'solid' : 'regular') + (video ? 'Video · 15s' : 'Image') + '</span>' +
      (video ? '<span class="card-play">' + icon('play') + '</span>' : '') +
      '</button><button class="save-btn" type="button" data-save="' + item.id + '" aria-pressed="' + saved + '" aria-label="' + (saved ? 'Remove ' : 'Save ') + item.name + '">' + icon('heart', saved ? 'solid' : 'regular') + '</button></div>' +
      '<div class="media-info"><div><h3>' + item.name + '</h3><p>' + item.category + ' · ' + (video ? 'HD footage' : 'Space imagery') + '</p></div><button type="button" class="media-open" data-open-media="' + item.id + '" aria-label="Open ' + item.name + '">' + icon('arrow-up-right-from-square') + '</button></div></article>';
  }).join('');
  $('#result-count').textContent = (savedOnly ? 'Saved visuals · ' : '') + (list.length ? visible.length + ' of ' + list.length + ' visuals' : '0 visuals');
  $('#empty-state').hidden = list.length !== 0;
  $('#gallery-more').hidden = list.length <= 6 || expanded;
  $('#clear-filters').hidden = filter === 'all' && !query && !savedOnly;
  $$('.filter').forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  updateFavoriteUI();
}
function setFilter(value) { filter = value; expanded = false; renderGallery(); }
function resetFilters() {
  filter = 'all'; query = ''; savedOnly = false; expanded = false;
  $('#media-search').value = ''; renderGallery();
}
function toggleFavorite(id) {
  if (!getItem(id)) return;
  const removed = favorites.delete(id);
  if (!removed) favorites.add(id);
  const persisted = storage.set('favorites', [...favorites]);
  const active = document.activeElement;
  const cardButton = active?.getAttribute('data-save') === id;
  renderGallery();
  if (cardButton) {
    const next = mediaGrid.querySelector('[data-save="' + id + '"]');
    (next || $('#saved-filter')).focus();
  }
  showToast((removed ? 'Removed from saved visuals' : 'Added to saved visuals') + (persisted ? '' : ' (this session only)'));
}
function goToCollection(focusSearch = false) {
  $('#collection').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
  if (focusSearch) $('#media-search').focus({preventScroll:true});
}
$$('.filter').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
$('#media-search').addEventListener('input', event => { query = event.target.value; expanded = false; renderGallery(); });
$('#saved-filter').addEventListener('click', () => { savedOnly = !savedOnly; expanded = false; renderGallery(); });
$('#header-favorites').addEventListener('click', () => {
  resetFilters(); savedOnly = true; renderGallery(); goToCollection();
});
$('#header-search').addEventListener('click', () => { resetFilters(); goToCollection(true); });
$('#clear-filters').addEventListener('click', resetFilters);
$('#empty-reset').addEventListener('click', resetFilters);
$('#show-more').addEventListener('click', () => { expanded = true; renderGallery(); mediaGrid.children[6]?.querySelector('button')?.focus({preventScroll:true}); });

/* Native modal dialogs: keyboard focus, Escape and outside-click dismissal. */
function showDialog(dialog) {
  if (dialog.open) return;
  lastFocused = document.activeElement;
  lastFocusedMediaId = lastFocused?.getAttribute('data-open-media');
  dialog.showModal(); document.body.classList.add('dialog-open');
  dialog.querySelector('.close-dialog')?.focus();
}
function closeDialog(dialog) { if (dialog.open) dialog.close(); }
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close-dialog').addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog(dialog);
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (dialog === mediaDialog) {
      $('#preview-media').replaceChildren();
      currentId = null;
    }
    if (lastFocused?.isConnected) lastFocused.focus({preventScroll:true});
    else if (lastFocusedMediaId) {
      const replacement = mediaGrid.querySelector('[data-open-media="' + lastFocusedMediaId + '"]');
      (replacement || $('#media-search')).focus({preventScroll:true});
    }
  });
});
function openMedia(id) {
  const item = getItem(id);
  if (!item) return;
  currentId = id;
  const preview = $('#preview-media');
  preview.replaceChildren();
  if (item.kind === 'video') {
    const video = document.createElement('video');
    video.src = 'assets/video/cosmic-motion.mp4'; video.poster = imagePath(id); video.controls = true;
    video.playsInline = true; video.preload = 'metadata'; video.setAttribute('aria-label', item.name);
    preview.append(video);
  } else {
    const img = document.createElement('img'); img.src = imagePath(id); img.alt = item.description; preview.append(img);
  }
  $('#preview-category').textContent = item.category.toUpperCase() + ' / ' + (item.kind === 'image' ? 'IMAGE' : 'VIDEO');
  $('#preview-title').textContent = item.name;
  $('#preview-description').textContent = item.description;
  $('#preview-meta').textContent = item.resolution;
  showDialog(mediaDialog);
  updateFavoriteUI();
}
function nextMedia(direction = 1) {
  const list = filteredMedia();
  const available = list.some(item => item.id === currentId) && list.length > 1 ? list : media;
  const index = available.findIndex(item => item.id === currentId);
  openMedia(available[(index + direction + available.length) % available.length].id);
}
$('#preview-next').addEventListener('click', () => nextMedia());
$('#preview-save').addEventListener('click', () => currentId && toggleFavorite(currentId));
mediaDialog.addEventListener('keydown', event => {
  if (event.target.closest('video, input, textarea')) return;
  if (event.key === 'ArrowRight') { event.preventDefault(); nextMedia(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); nextMedia(-1); }
});
document.addEventListener('click', event => {
  const open = event.target.closest('[data-open-media]');
  const save = event.target.closest('[data-save]');
  const browse = event.target.closest('[data-browse]');
  const plan = event.target.closest('[data-plan]');
  const custom = event.target.closest('[data-open-request]');
  if (open) openMedia(open.dataset.openMedia);
  if (save) toggleFavorite(save.dataset.save);
  if (browse) { resetFilters(); setFilter(browse.dataset.browse); }
  if (plan) openRequest({type:'plan', label:plan.dataset.plan, price:Number(plan.dataset.planPrice)});
  if (custom) openRequest({type:'brief', label:custom.dataset.openRequest});
});

/* The original plan prices are retained; yearly examples use a 20% discount. */
const money = amount => '$' + Number(amount.toFixed(2)).toFixed(Number.isInteger(Number(amount.toFixed(2))) ? 0 : 2);
function billingAmount(price) { return billing === 'yearly' ? price * 0.8 : price; }
function setBilling(value) {
  billing = value;
  $$('[data-billing]').forEach(button => {
    const active = button.dataset.billing === billing;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
  $$('.price-value').forEach(node => node.textContent = money(billingAmount(Number(node.dataset.price))));
  $$('.bill-note').forEach(node => {
    const price = Number(node.dataset.bill);
    node.textContent = !price ? 'Always free' : billing === 'yearly' ? money(billingAmount(price) * 12) + ' billed yearly' : 'Billed monthly';
  });
}
$$('[data-billing]').forEach(button => button.addEventListener('click', () => setBilling(button.dataset.billing)));
function openRequest(options) {
  request = options;
  $('#request-form').reset();
  $('#request-status').textContent = '';
  $('#draft-tools').hidden = true;
  latestRequest = null;
  const stored = storage.get('latest-request', null);
  if (stored && stored.type === request.type && stored.label === request.label) {
    $('#request-name').value = String(stored.name || '');
    $('#request-email').value = String(stored.email || '');
    if (stored.type === 'brief') $('#request-brief').value = String(stored.brief || '');
    latestRequest = stored;
    $('#draft-tools').hidden = false;
    $('#request-status').textContent = 'Your local saved details have been restored.';
  }
  const isPlan = request.type === 'plan';
  $('#request-title').textContent = isPlan ? 'Explore ' + request.label : 'Start a project';
  $('#request-description').textContent = isPlan ?
    request.label + ' · ' + money(billingAmount(request.price)) + '/month' + (billing === 'yearly' && request.price ? ', ' + money(billingAmount(request.price) * 12) + ' billed yearly.' : '.') + ' Save your interest in this example plan.' :
    'Tell us about your ' + (request.label === 'Custom visuals' ? 'custom space visuals' : 'next creative project') + '. Save a local brief to keep your ideas together.';
  $('#brief-field').hidden = isPlan;
  $('#request-brief').required = !isPlan;
  $('#request-submit').innerHTML = (isPlan ? 'Save plan interest' : 'Save brief') + ' ' + icon('arrow-right');
  showDialog(requestDialog);
}
$('#request-form').addEventListener('submit', event => {
  event.preventDefault();
  const record = {
    type:request.type, label:request.label,
    name:$('#request-name').value.trim(), email:$('#request-email').value.trim(),
    date:new Date().toISOString(),
    ...(request.type === 'plan' ? {billing, monthlyPrice:billingAmount(request.price)} : {brief:$('#request-brief').value.trim()})
  };
  if (!record.name || (record.type === 'brief' && !record.brief)) {
    $('#request-status').textContent = 'Please enter your name and project details.'; return;
  }
  const persisted = storage.set('latest-request', record);
  latestRequest = record;
  $('#draft-tools').hidden = false;
  $('#request-status').textContent = persisted ?
    'Saved on this device. Nothing was sent or charged.' :
    'Local storage is unavailable. You can still export your details below.';
});
$('#download-request').addEventListener('click', () => {
  if (!latestRequest) return;
  const record = latestRequest;
  const lines = ['Nebula — local project / plan draft', 'Type: ' + record.label, 'Name: ' + record.name, 'Email: ' + record.email,
    record.type === 'plan' ? 'Billing: ' + record.billing + ' | Example rate: ' + money(record.monthlyPrice) + '/month' : 'Creative brief: ' + record.brief,
    'Date: ' + record.date, '', 'This is a concept-site draft. Nothing has been submitted or paid.'];
  const url = URL.createObjectURL(new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = 'nebula-project-draft.txt';
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#newsletter-form').addEventListener('submit', event => {
  event.preventDefault();
  const email = $('#newsletter-email').value.trim();
  const ok = storage.set('newsletter-interest', {email, date:new Date().toISOString()});
  $('#newsletter-status').textContent = ok ? 'Interest saved locally. No email will be sent.' : 'Your browser blocked local storage. Please try another browser.';
  if (ok) event.target.reset();
});
$('#open-credits').addEventListener('click', () => {
  $('#data-status').textContent = ''; showDialog($('#credits-dialog'));
});
$('#clear-local-data').addEventListener('click', () => {
  try {
    for (const key of ['favorites','latest-request','newsletter-interest']) localStorage.removeItem('nebula.' + key);
    favorites.clear(); latestRequest = null; renderGallery();
    $('#newsletter-status').textContent = '';
    $('#request-form').reset();
    $('#data-status').textContent = 'Nebula local records have been removed.';
  } catch {
    $('#data-status').textContent = 'Local storage could not be cleared.';
  }
});

/* Responsive navigation and active section markers. */
const menuToggle = $('#menu-toggle'), nav = $('#main-nav');
function setMenu(isOpen) {
  nav.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  menuToggle.innerHTML = icon(isOpen ? 'xmark' : 'bars');
}
menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('.nav-link').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuToggle.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('#header') && nav.classList.contains('open')) setMenu(false); });
matchMedia('(max-width:680px)').addEventListener('change', () => setMenu(false));
let scrollBusy = false;
function syncNav() {
  const sections = ['home','collection','services','about','pricing','contact'];
  const offset = window.scrollY + Math.min(window.innerHeight / 3, 215);
  let active = 'home';
  for (const id of sections) if (document.getElementById(id).offsetTop <= offset) active = id;
  $$('.nav-link').forEach(link => {
    const selected = link.getAttribute('href') === '#' + active;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
  });
  scrollBusy = false;
}
window.addEventListener('scroll', () => { if (!scrollBusy) { requestAnimationFrame(syncNav); scrollBusy = true; } }, {passive:true});
$('#year').textContent = new Date().getFullYear();
renderGallery(); syncNav();
