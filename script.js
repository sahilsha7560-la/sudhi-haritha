/* Sudhi & Haritha · wedding reception invitation */
'use strict';

/* =====================================================================
   SETTINGS
   ===================================================================== */

// Photos for "Our Beautiful Moments". Put the files in assets/gallery/ and list them:
// const GALLERY = ['assets/gallery/1.jpg', 'assets/gallery/2.jpg'];
const GALLERY = [];

// Wishes wall. Paste your Firebase web app configuration here to switch it on:
// const FIREBASE = { apiKey: '…', authDomain: '…', projectId: '…', appId: '…' };
const FIREBASE = null;
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';

const MUSIC_FILE = 'assets/music.mp3';
const MUSIC_VOLUME = 0.7;

const WEDDING = Date.parse('2027-01-24T11:00:00+05:30');      // muhurtham
const DAY_AFTER = Date.parse('2027-01-25T00:00:00+05:30');

/* ===================================================================== */

const $ = id => document.getElementById(id);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Opening screen ----------
   A tap or a swipe anywhere on it opens the invitation, and the music begins with it */
{
  const doors = $('doors'), behind = document.querySelectorAll('#main, #next, #music');
  behind.forEach(el => { el.inert = true; });
  if (!location.hash) history.scrollRestoration = 'manual';          // always open on the first page
  const open = () => {
    if (doors.classList.contains('open')) return;
    doors.classList.add('open');
    behind.forEach(el => { el.inert = false; });
    setTimeout(() => root.classList.remove('shut'), calm ? 0 : 500);  // the ribbon falls as the halves part
    setTimeout(() => doors.remove(), calm ? 0 : 1900);
  };
  ['click', 'touchmove', 'wheel'].forEach(t => doors.addEventListener(t, open, { passive: true }));
}

/* ---------- Page turn: the calendar page stays put while the cover slides over it ---------- */
const video = $('couple');
const datePage = $('date');
function setPageTurn() {
  datePage.style.setProperty('--stick', Math.min(0, innerHeight - datePage.offsetHeight) + 'px');
}
setPageTurn();
addEventListener('resize', setPageTurn);
addEventListener('load', setPageTurn);

/* ---------- Reveals ---------- */
{
  const items = document.querySelectorAll('.rv, .ink, .fl');
  if (!('IntersectionObserver' in window)) items.forEach(el => el.classList.add('in'));
  else {
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
    }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
    items.forEach(el => seen.observe(el));

    // The video starts loading as the guest approaches it, and rests when out of view
    const watchVideo = new IntersectionObserver(([e]) => e.isIntersecting ? video.play().catch(() => {}) : video.pause(), { rootMargin: '60% 0px' });
    watchVideo.observe(video);

    // Pages that are out of view stop their small animations
    const watchPages = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle('rest', !e.isIntersecting)));
    document.querySelectorAll('main section').forEach(s => watchPages.observe(s));
  }
}

// A few petals, kept to the outer margins and behind the text and portrait
function addPetals() {
  if (calm) return;
  document.querySelectorAll('.petals').forEach(box => {
    for (let i = 0; i < 6; i++) {
      const p = document.createElement('i');
      const left = i % 2 === 0;
      const time = 20 + i * 2.3;
      p.style.cssText = `left:${left ? 1 + i : 97 - i}%;--dx:${left ? 14 : -14}px;--fall:${box.offsetHeight + 40}px;` +
        `animation-duration:${time}s;animation-delay:${-i * 4.1}s;scale:${.75 + (i % 3) * .2}`;
      box.append(p);
    }
  });
}

addEventListener('load', addPetals);

/* ---------- Scroll line and gold sheen ---------- */
const goldBands = document.querySelectorAll('.kasavu');
const next = $('next'), cover = $('hero');

// The arrow first shows the rest of the calendar page (the countdown), then goes on to the couple's page
next.querySelector('a').addEventListener('click', e => {
  e.preventDefault();
  const rest = datePage.offsetHeight - innerHeight;
  const top = rest > 60 && scrollY < rest - 40 ? rest : cover.offsetTop;
  scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
});
function updateArrow() {
  const rest = Math.max(0, datePage.offsetHeight - innerHeight);
  next.classList.toggle('at-top', rest > 60 && scrollY < rest - 40);        // soft fade over the text still to come
  next.classList.toggle('gone', scrollY > rest + innerHeight * .18);
}
updateArrow();
addEventListener('resize', updateArrow);
addEventListener('load', updateArrow);

let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = root.scrollHeight - innerHeight;
    $('progress').style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    const sheen = (scrollY * .12 % 200).toFixed(1) + '%';            // light moving across the gold
    goldBands.forEach(b => b.style.setProperty('--sheen', sheen));
    updateArrow();
    ticking = false;
  });
}, { passive: true });

/* ---------- January 2027 ---------- */
(function buildCalendar() {
  const box = $('calendar');
  const cell = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    el.textContent = text;
    box.append(el);
    return el;
  };
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(d => cell('span', 'dow', d));
  const first = new Date(Date.UTC(2027, 0, 1)).getUTCDay();        // Friday = 5
  const days = new Date(Date.UTC(2027, 1, 0)).getUTCDate();        // 31
  for (let i = 0; i < first; i++) cell('span', '', '');
  for (let d = 1; d <= days; d++) {
    if (d !== 24) { cell('span', '', d); continue; }
    const heart = cell('a', 'heart', '');
    heart.href = 'assets/calendar/sudhi-haritha-wedding-day.ics';
    heart.setAttribute('aria-label', 'Sunday 24 January 2027. Save the date to your calendar');
    heart.innerHTML = '<svg aria-hidden="true"><use href="#i-heart"/></svg><b>24</b>';
  }
})();

/* ---------- Countdown ---------- */
(function countdown() {
  const units = {};
  document.querySelectorAll('[data-u]').forEach(el => units[el.dataset.u] = el);
  const pad = n => String(n).padStart(2, '0');
  let timer;
  function tick() {
    const now = Date.now(), left = Math.floor((WEDDING - now) / 1000);
    if (left <= 0) {
      $('count-row').hidden = true;
      $('countdown').classList.add('done');
      $('count-title').textContent = now >= DAY_AFTER ? 'Forever Begins' : 'Our Special Day Is Here';
      if (now >= DAY_AFTER) clearInterval(timer);
      return;
    }
    units.d.textContent = pad(Math.floor(left / 86400));
    units.h.textContent = pad(Math.floor(left / 3600) % 24);
    units.m.textContent = pad(Math.floor(left / 60) % 60);
    units.s.textContent = pad(left % 60);
  }
  timer = setInterval(tick, 1000);
  tick();
})();

/* ---------- Optional artwork: shown only if the file exists ---------- */
document.querySelectorAll('[data-optional]').forEach(img => {
  img.addEventListener('load', () => { img.hidden = false; });
  img.src = img.dataset.optional;
});

/* ---------- Music ----------
   Plays by itself where the browser allows it. Most phones block sound until the guest
   touches the page, so otherwise it begins with their first tap anywhere.
   The level is set inside the file, because iPhones ignore the volume set here. */
{
  const music = new Audio();
  const button = $('music'), hint = $('music-hint');
  const touches = ['pointerup', 'touchend', 'click', 'keydown'];
  let wanted = true;                                      // false once the guest mutes it

  music.loop = true;
  music.volume = MUSIC_VOLUME;
  music.preload = 'metadata';

  const load = () => { if (!music.src) music.src = MUSIC_FILE; };
  const play = () => { load(); return music.play().catch(() => {}); };
  const onTouch = e => { if (wanted && !e.target.closest?.('#music')) play(); };
  const stopWaiting = () => { touches.forEach(t => removeEventListener(t, onTouch, true)); hint.hidden = true; };
  const show = () => {
    button.setAttribute('aria-pressed', !music.paused);
    button.setAttribute('aria-label', music.paused ? 'Play music' : 'Mute music');
  };

  music.addEventListener('playing', () => { button.hidden = false; show(); stopWaiting(); });
  music.addEventListener('pause', show);
  music.addEventListener('error', () => { button.hidden = true; stopWaiting(); });   // no music file
  music.addEventListener('loadedmetadata', () => { button.hidden = false; });
  touches.forEach(t => addEventListener(t, onTouch, { capture: true, passive: true }));

  button.addEventListener('click', () => {
    wanted = music.paused;
    wanted ? play() : music.pause();
    stopWaiting();
  });
  document.addEventListener('visibilitychange', () => {   // silent when the phone is locked or the tab is left
    if (document.hidden) music.pause(); else if (wanted && music.currentTime > 0) play();
  });

  // The page itself loads first, then the song
  addEventListener('load', () => {
    root.classList.contains('shut') ? load() : play();    // behind the opening screen it waits for the guest
    setTimeout(() => {
      if (!music.paused || !wanted || button.hidden) return;
      hint.hidden = false;
      setTimeout(() => { hint.hidden = true; }, 9000);
    }, 3600);
  });
}

/* ---------- WhatsApp sharing ---------- */
{
  const page = location.protocol.startsWith('http') ? '\n\n' + location.href.split(/[?#]/)[0] : '';
  $('share').href = 'https://wa.me/?text=' + encodeURIComponent(
    'With love and joy, we invite you to celebrate the wedding reception of Sudhi & Haritha on Sunday, 24 January 2027.' + page);
}

/* ---------- Gallery ---------- */
if (GALLERY.length) {
  const reel = $('reel'), dots = $('dots'), box = $('lightbox'), big = box.querySelector('img');
  $('gallery').hidden = false;
  GALLERY.forEach((src, i) => {
    const slide = document.createElement('button');
    slide.type = 'button';
    slide.setAttribute('aria-label', `Open photo ${i + 1} of ${GALLERY.length}`);
    const img = new Image();
    img.loading = 'lazy'; img.alt = ''; img.src = src;
    slide.append(img);
    slide.addEventListener('click', () => { big.src = src; box.showModal(); });
    reel.append(slide);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show photo ${i + 1}`);
    dot.addEventListener('click', () => go(i));
    dots.append(dot);
  });
  let current = 0;
  const go = i => {
    const s = reel.children[Math.max(0, Math.min(GALLERY.length - 1, i))];
    reel.scrollTo({ left: s.offsetLeft - (reel.clientWidth - s.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  const mark = () => {
    const mid = reel.scrollLeft + reel.clientWidth / 2;
    const gap = s => Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
    current = [...reel.children].reduce((best, s, i, all) => gap(s) < gap(all[best]) ? i : best, 0);
    [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === current));
  };
  reel.addEventListener('scroll', mark, { passive: true });
  reel.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
  });
  box.addEventListener('click', () => box.close());
  mark();
}

/* ---------- Wishes wall (Firestore) ---------- */
if (FIREBASE) startWishes().catch(err => console.error('Wishes wall could not start:', err));

async function startWishes() {
  const [{ initializeApp }, fs] = await Promise.all([
    import(FIREBASE_SDK + 'firebase-app.js'),
    import(FIREBASE_SDK + 'firebase-firestore.js')
  ]);
  const wishes = fs.collection(fs.getFirestore(initializeApp(FIREBASE)), 'wishes');
  const form = $('wish-form'), note = $('wish-note'), wall = $('wall'), send = form.querySelector('[type=submit]');
  const loadedAt = Date.now();
  const WAIT = 60000;                                  // one wish a minute from each phone
  const last = { get() { try { return +localStorage.getItem('wishSentAt') || 0; } catch { return 0; } },
                 set() { try { localStorage.setItem('wishSentAt', Date.now()); } catch {} } };
  $('wishes').hidden = false;
  wall.textContent = 'Loading wishes…';

  fs.onSnapshot(fs.query(wishes, fs.orderBy('createdAt', 'desc'), fs.limit(60)), snap => {
    wall.replaceChildren(...snap.docs.map(doc => {
      const { name, message } = doc.data();
      const item = document.createElement('article');
      const text = document.createElement('p'), who = document.createElement('h3');
      text.textContent = message;                      // textContent: never read as HTML
      who.textContent = name;
      item.append(text, who);
      return item;
    }));
    if (snap.empty) wall.textContent = 'Be the first to bless the couple.';
  }, () => { wall.textContent = 'Wishes could not be loaded. Check your connection and refresh the page.'; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name.value.trim(), message = form.elements.message.value.trim();
    if (form.elements.site.value || Date.now() - loadedAt < 3000) return;      // bots
    if (name.length < 2) { note.textContent = 'Enter your name.'; form.elements.name.focus(); return; }
    if (message.length < 2) { note.textContent = 'Write your wishes for the couple.'; form.elements.message.focus(); return; }
    if (/https?:|www\./i.test(name + message)) { note.textContent = 'Remove the web link to send your wishes.'; return; }
    if (Date.now() - last.get() < WAIT) { note.textContent = 'You have just sent a wish. Wait a minute to send another.'; return; }
    send.disabled = true;
    note.textContent = 'Sending…';
    try {
      await fs.addDoc(wishes, { name: name.slice(0, 60), message: message.slice(0, 500), createdAt: fs.serverTimestamp() });
      last.set();
      form.reset();
      note.textContent = 'Your wishes have been sent. Thank you.';
    } catch {
      note.textContent = 'Your wishes were not sent. Check your connection and try again.';
    } finally {
      send.disabled = false;
    }
  });
}
