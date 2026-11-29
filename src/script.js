// The VALE – team page interactions: scroll reveals, deadline countdowns, archive filters,
// the Tally embed, the Instagram feed and click ripples. Motion is switched off under prefers-reduced-motion.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sticky nav border once the page moves
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal on scroll, with a small stagger for siblings
  const reveals = document.querySelectorAll('.reveal');
  if (calm || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
        el.style.transitionDelay = `${Math.min(6, Math.max(0, siblings.indexOf(el))) * 70}ms`;
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  }

  // Deadlines: "12 days left", or "Closed" once the date has passed (end of day, Central European time)
  document.querySelectorAll('[data-deadline]').forEach(el => {
    const end = new Date(`${el.dataset.deadline}T23:59:00+01:00`);
    const days = Math.ceil((end - Date.now()) / 86400000);
    if (Number.isNaN(days)) return;
    if (days < 0) {
      el.textContent = 'Closed';
      el.classList.add('is-closed');
    } else if (days === 0) {
      el.textContent = 'Last day to apply';
      el.classList.add('is-urgent');
    } else {
      el.textContent = `${days} day${days === 1 ? '' : 's'} left`;
      if (days <= 7) el.classList.add('is-urgent');
    }
  });

  // Archive filters: show the projects of one kind
  const chips = document.querySelectorAll('[data-filter]');
  const groups = document.querySelectorAll('[data-kind]');
  chips.forEach(chip => chip.addEventListener('click', () => {
    const kind = chip.dataset.filter;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    groups.forEach(g => { g.hidden = kind !== 'all' && g.dataset.kind !== kind; });
  }));

  // Tally: load the embed script once an application form is on the page
  if (document.querySelector('iframe[data-tally-src]')) {
    const load = () => {
      if (typeof window.Tally !== 'undefined') window.Tally.loadEmbeds();
      else document.querySelectorAll('iframe[data-tally-src]:not([src])').forEach(f => { f.src = f.dataset.tallySrc; });
    };
    const s = document.createElement('script');
    s.src = 'https://tally.so/widgets/embed.js';
    s.onload = load;
    s.onerror = load;
    document.body.appendChild(s);
  }

  // Live Instagram: renders posts from a JSON feed (Behold format, v1 array or v2 { posts })
  const feed = document.querySelector('.ig-feed');
  if (feed && feed.dataset.feed) {
    fetch(feed.dataset.feed)
      .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(data => {
        const posts = (Array.isArray(data) ? data : data.posts || []).slice(0, +feed.dataset.limit || 6);
        posts.forEach(p => {
          const src = p.sizes?.medium?.mediaUrl || (p.mediaType === 'VIDEO' ? p.thumbnailUrl : p.mediaUrl);
          if (!src || !p.permalink) return;
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = p.permalink;
          a.target = '_blank';
          a.rel = 'noopener';
          const img = document.createElement('img');
          img.src = src;
          img.loading = 'lazy';
          img.addEventListener('error', () => li.remove());
          img.alt = (p.prunedCaption || p.caption || 'Instagram post by The VALE').slice(0, 140);
          a.appendChild(img);
          li.appendChild(a);
          feed.appendChild(li);
        });
        if (feed.children.length) feed.hidden = false;
      })
      .catch(() => { /* feed unavailable: the follow buttons still stand on their own */ });
  }

  // Every click makes a ripple – small ones, like the ones we hope to start
  if (!calm) {
    document.addEventListener('pointerdown', e => {
      for (let i = 0; i < 2; i++) {
        const r = document.createElement('span');
        r.className = i ? 'click-ripple click-ripple--late' : 'click-ripple';
        r.style.left = `${e.clientX}px`;
        r.style.top = `${e.clientY}px`;
        document.body.appendChild(r);
        r.addEventListener('animationend', () => r.remove());
      }
    });
  }
})();
