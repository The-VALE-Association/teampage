// The VALE – team page interactions: scroll reveals, deadline countdowns,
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

  // Stats: Vercel Web Analytics counts page views by itself (cookieless, free on Hobby).
  // The click events below (calls opened, Apply buttons, forms started and sent, emails,
  // links out) are only recorded on Vercel Pro; on Hobby they are dropped, harmlessly.
  // Form views and submissions are also in each Tally form's Insights.
  const track = (name, data = {}) => {
    try { window.va && window.va('event', { name, data: { page: location.pathname, ...data } }); } catch (e) { /* stats are never in the way */ }
  };
  const label = el => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    let url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (href.startsWith('mailto:')) return track('Email click', { to: href.slice(7).split('?')[0] });
    if (url.host === location.host) {
      if (href === '#apply' || href.endsWith('#apply')) return track('Apply click', { where: a.closest('.card') ? 'sidebar' : 'top' });
      if (/^\/[^/]+\/[^/]+\/$/.test(url.pathname)) return track('Call opened', { to: url.pathname, from: a.closest('.prow') ? 'home' : a.closest('.roles') ? 'role cards' : 'other' });
      if (/^\/[^/]+\/$/.test(url.pathname)) return track('Project opened', { to: url.pathname });
      if (url.hash === '#open') return track('Open roles click', { where: a.closest('.nav') ? 'header' : 'page' });
      return;
    }
    if (url.host === 'tally.so') return track('Form in new tab', { form: url.pathname.split('/').pop() });
    track('Link out', { to: url.host + url.pathname, text: label(a) });
  });
  // Tally tells the page when a form is started and sent
  window.addEventListener('message', e => {
    if (typeof e.data !== 'string' || !e.data.includes('Tally.')) return;
    let msg; try { msg = JSON.parse(e.data); } catch (err) { return; }
    const form = msg.payload?.formId || msg.payload?.id;
    if (msg.event === 'Tally.FormPageView' && msg.payload?.page === 2) track('Form started', { form });
    if (msg.event === 'Tally.FormSubmitted') track('Application sent', { form });
  });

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
