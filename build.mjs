// Builds team.thevale.eu into ./public from the JSON files in ./content.
// No dependencies: run `node build.mjs`, then serve ./public with any static server.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = dirname(new URL(import.meta.url).pathname);
const OUT = join(ROOT, 'public');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const json = p => JSON.parse(read(p));

const site = json('content/site.json');
const projects = json('content/projects.json');
const roles = json('content/roles.json');
const archive = json('content/archive.json');
const scene = read('src/partials/scene.svg');
const css = read('src/base.css') + '\n' + read('src/styles.css');

const projectById = Object.fromEntries(projects.map(p => [p.id, p]));
const openProjects = projects.filter(p => p.status === 'open');
const rolesOf = id => roles.filter(r => r.project === id);

// ---------- helpers ----------
const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Bold a short "Label:" at the start of a bullet, the way the old calls wrote them
const item = s => {
  const m = /^([^:]{3,38}):\s+(.+)$/.exec(s);
  return m ? `<strong>${esc(m[1])}:</strong> ${esc(m[2])}` : esc(s);
};
const mail = (subject) => `mailto:${site.contact}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
const projectPath = p => `/${p.id}/`;
const rolePath = r => `/${r.project}/${r.id}/`;
const archivePath = a => `/archive/${a.slug}/`;
const countWord = n => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? String(n);

// A closed project's roles move into the archive automatically
const archived = [
  ...archive,
  ...projects.filter(p => p.status === 'closed').flatMap(p => rolesOf(p.id).map(r => ({
    slug: `${p.id}-${r.id}`,
    project: p.id,
    role: r.title,
    summary: r.teaser,
    deadline: p.deadlineLabel,
    intro: r.intro,
    sections: [
      ...r.responsibilities.map(g => ({ title: `What you would do · ${g.title}`, items: g.items })),
      { title: 'Who we were looking for', items: [...r.profile, ...(r.bonus || []).map(b => `Bonus: ${b}`)] },
    ],
    source: { kind: 'This site', label: 'team.thevale.eu' },
  }))),
];

// ---------- icons ----------
const rings = (n = 3) => `<svg class="rings" viewBox="0 0 120 120" aria-hidden="true">
  ${[52, 38, 24].slice(0, n).map((r, i) => `<circle class="r r${i + 1}" cx="60" cy="60" r="${r}"/>`).join('')}
  <circle class="dot" cx="60" cy="60" r="11"/></svg>`;
const icons = {
  spark: rings(3),
  compass: `<svg class="rings" viewBox="0 0 120 120" aria-hidden="true"><circle class="r r1" cx="60" cy="60" r="52"/><path class="r r2" d="M60 18v18M60 84v18M18 60h18M84 60h18"/><path class="dot" d="M60 34l10 26-10 26-10-26z"/></svg>`,
  wave: `<svg class="rings" viewBox="0 0 120 120" aria-hidden="true"><circle class="r r1" cx="60" cy="60" r="52"/><path class="r r2" d="M26 52c8-8 16-8 24 0s16 8 24 0 16-8 24 0"/><path class="r r3" d="M26 72c8-8 16-8 24 0s16 8 24 0 16-8 24 0"/><circle class="dot" cx="60" cy="30" r="8"/></svg>`,
};
const arrow = '<span aria-hidden="true">→</span>';

// ---------- layout ----------
const nav = () => `
  <a class="skip" href="#main">Skip to content</a>
  <header class="nav">
    <a class="brand" href="/" aria-label="The VALE team home">
      <img src="/assets/vale-mark.png" alt="" width="36" height="38">
      <span>The VALE <em>Team</em></span>
    </a>
    <nav class="nav__links" aria-label="Main">
      <a href="/#open">Open roles</a>
      <a href="/archive/">Archive</a>
      <a href="https://www.thevale.eu">thevale.eu</a>
    </nav>
    <a class="btn btn--small" href="/#open">Join us</a>
  </header>`;

const footer = () => `
  <footer class="footer">
    <div class="footer__brand">
      <img src="/assets/vale-mark.png" alt="" width="28" height="29">
      <span>The Value-driven Advanced Leadership (The VALE) Association</span>
    </div>
    <p>Non-profit registered in Sweden · Org. no. 802542-5888</p>
    <nav aria-label="Elsewhere">
      <a href="https://www.thevale.eu">thevale.eu</a>
      <a href="https://partners.thevale.eu">Partners</a>
      <a href="https://www.linkedin.com/company/69831953">LinkedIn</a>
      <a href="https://www.instagram.com/thevalecourse/">Instagram</a>
      <a href="https://www.thevale.eu/privacy-policy">Privacy</a>
    </nav>
  </footer>`;

const page = ({ path, title, description, body, bodyClass = '' }) => `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${site.domain}${path}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${site.domain}${path}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${site.domain}/assets/mountains.jpg">
  <meta name="theme-color" content="#94DED8">
  <link rel="icon" href="/assets/vale-mark.png">
  <link rel="preload" href="/assets/fonts/roboto-condensed-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/fonts.css">
  <link rel="stylesheet" href="/styles.css">
</head>
<body class="${bodyClass}">
${nav()}
  <main id="main">
${body}
  </main>
${footer()}
  <script src="/script.js" defer></script>
</body>
</html>
`;

// ---------- shared blocks ----------
const roleCard = (r, { compact = false } = {}) => {
  const p = projectById[r.project];
  return `
        <article class="role reveal">
          ${icons[r.icon] || rings()}
          <p class="role__count">${r.positions === 1 ? 'One position' : `${countWord(r.positions)[0].toUpperCase()}${countWord(r.positions).slice(1)} positions`}</p>
          <h3><a href="${rolePath(r)}">${esc(r.title)}</a></h3>
          <p class="role__teaser">${esc(r.teaser)}</p>
          ${compact ? '' : `<p class="role__meta"><span>${esc(p.name)}</span><span class="pill" data-deadline="${p.deadline}">Apply by ${esc(p.deadlineLabel)}</span></p>`}
          <a class="link-arrow" href="${rolePath(r)}">Read the call</a>
        </article>`;
};

const facts = list => `
        <dl class="facts">
          ${list.map(f => `<div class="fact"><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('\n          ')}
        </dl>`;

const offerGrid = () => `
    <section class="offer">
      <div class="section-head reveal">
        <p class="eyebrow">What’s in it for you</p>
        <h2>You give your time. <span class="outline">You get a lot back.</span></h2>
      </div>
      <ul class="offer__grid" role="list">
        ${site.offer.map((o, i) => `<li class="reveal"><span class="offer__num">0${i + 1}</span><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></li>`).join('\n        ')}
      </ul>
    </section>`;

const steps = () => `
    <section class="why" id="how">
      <div class="section-head reveal">
        <p class="eyebrow">How it works</p>
        <h2>From reading a call to <span class="mark">joining a team</span></h2>
      </div>
      <ol class="why__list why__list--4" role="list">
        ${site.steps.map((s, i) => `<li class="reveal"><span class="why__num">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('\n        ')}
      </ol>
    </section>`;

const faq = () => `
    <section class="faq">
      <div class="section-head reveal">
        <p class="eyebrow">Good questions</p>
        <h2>Before you apply</h2>
      </div>
      <div class="faq__list">
        ${site.faq.map(f => `<details class="reveal"><summary>${esc(f.q)}</summary><p>${esc(f.a).replace(esc(site.contact), `<a href="${mail()}">${esc(site.contact)}</a>`)}</p></details>`).join('\n        ')}
      </div>
    </section>`;

const cta = ({ title = 'Don’t see your role?', text = 'We’re always happy to meet people who want to build something with us. Tell us who you are and what you’d love to do, and we’ll keep you in mind for the next project.', button = 'Write to us', subject = 'I’d like to join The VALE team' } = {}) => `
    <section class="talk">
      <div class="talk__inner reveal">
        <h2>${esc(title)}</h2>
        <p>${esc(text)}</p>
        <a class="btn btn--big" href="${mail(subject)}">${esc(button)}</a>
        <p class="talk__who"><a href="${mail()}">${esc(site.contact)}</a></p>
      </div>
    </section>`;

// ---------- home ----------
const archiveYears = (() => {
  const by = {};
  archived.forEach(a => { const y = projectById[a.project].year; by[y] = (by[y] || 0) + 1; });
  return Object.entries(by).sort((a, b) => b[0] - a[0]);
})();

const home = () => page({
  path: '/',
  title: 'Join The VALE team',
  description: 'Open positions and past calls at The VALE: volunteer team roles on our leadership courses, symposia, and forums for young leaders across Europe.',
  body: `
    <section class="hero">
      <div class="hero__copy">
        <p class="eyebrow reveal">Join The VALE team</p>
        <h1 class="reveal">Build the course that changes <span class="mark">someone</span></h1>
        <p class="lede reveal">Every VALE project is made by a small, international team of volunteers. We recruit a new one for each project. <strong>Here’s who we’re looking for now</strong>, and everyone we’ve looked for before.</p>
        <div class="hero__actions reveal">
          <a class="btn" href="#open">See open roles</a>
          <a class="link-arrow" href="/archive/">Browse past calls</a>
        </div>
      </div>
      <div class="hero__art" aria-hidden="true">
        ${scene}
      </div>
    </section>

    <section class="open" id="open">
      <div class="section-head reveal">
        <p class="eyebrow">Open now</p>
        <h2>${openProjects.length ? 'We’re recruiting' : 'No open calls right now'}</h2>
      </div>
      ${openProjects.length ? openProjects.map(p => `
      <article class="project reveal">
        <div class="project__head">
          <div>
            ${p.codename ? `<p class="project__code">${esc(p.codename)}</p>` : ''}
            <h3><a href="${projectPath(p)}">${esc(p.name)}</a></h3>
            <p class="project__tagline">${esc(p.tagline)}</p>
          </div>
          <div class="project__deadline">
            <span class="pill pill--big" data-deadline="${p.deadline}">Open</span>
            <span>Apply by <strong>${esc(p.deadlineLabel)}</strong></span>
          </div>
        </div>
        <p class="project__summary">${esc(p.summary)}</p>
        ${facts(p.facts)}
        <div class="roles">
          ${rolesOf(p.id).map(r => roleCard(r, { compact: true })).join('')}
        </div>
        <a class="link-arrow" href="${projectPath(p)}">About the project</a>
      </article>`).join('') : `
      <p class="empty reveal">Follow <a href="https://www.instagram.com/thevalecourse/">@thevalecourse</a> to hear about the next call first, or browse the <a href="/archive/">archive</a> to see what our teams do.</p>`}
    </section>
${steps()}
${offerGrid()}

    <section class="past">
      <div class="past__inner">
        <div class="section-head reveal">
          <p class="eyebrow eyebrow--light">The archive</p>
          <h2>${archived.length} calls since ${archiveYears.at(-1)[0]}</h2>
          <p class="past__lede">Trainers, house masters, interns, and co-organisers. Every team we’ve built, and what we asked of them.</p>
        </div>
        <ol class="years reveal" role="list">
          ${archiveYears.map(([y, n]) => `<li><a href="/archive/#y${y}"><span class="years__y">${y}</span><span class="years__n">${n} call${n > 1 ? 's' : ''}</span></a></li>`).join('\n          ')}
        </ol>
        <a class="btn btn--ghost reveal" href="/archive/">Explore the archive</a>
      </div>
    </section>
${faq()}
${cta()}`,
});

// ---------- project ----------
const projectPage = p => page({
  path: projectPath(p),
  title: `${p.name} – Join the team`,
  description: `${p.tagline}. We’re recruiting ${rolesOf(p.id).map(r => r.title.toLowerCase()).join(', ')}. Apply by ${p.deadlineLabel}.`,
  body: `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Team</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <section class="hero hero--project">
      <div class="hero__copy">
        <p class="eyebrow reveal">Now recruiting · Apply by ${esc(p.deadlineLabel)}</p>
        <h1 class="reveal">${esc(p.name.replace(/ \d{4}$/, ''))} <span class="mark">${p.year}</span></h1>
        ${p.codename ? `<p class="project__code reveal">${esc(p.codename)}</p>` : ''}
        <p class="lede reveal">${esc(p.summary)}</p>
        <div class="hero__actions reveal">
          <a class="btn" href="#roles">See the roles</a>
          <span class="pill pill--big" data-deadline="${p.deadline}">Open</span>
        </div>
      </div>
      <div class="hero__art" aria-hidden="true">${scene}</div>
    </section>

    <section class="band">
      <div class="band__inner">${facts(p.facts)}</div>
    </section>

    <section class="prose-sec">
      <div class="prose reveal">
        <p class="eyebrow">About the project</p>
        ${p.about.map(x => `<p>${esc(x)}</p>`).join('\n        ')}
      </div>
    </section>

    <section class="open open--project" id="roles">
      <div class="section-head reveal">
        <p class="eyebrow">The team</p>
        <h2>${(w => w[0].toUpperCase() + w.slice(1))(countWord(rolesOf(p.id).reduce((n, r) => n + r.positions, 0)))} seats at the table</h2>
        <p class="section-head__lede">${esc(p.team)}</p>
      </div>
      <div class="roles roles--wide">
        ${rolesOf(p.id).map(r => roleCard(r)).join('')}
      </div>
    </section>

    <section class="timeline-sec">
      <div class="section-head reveal">
        <p class="eyebrow">Timeline</p>
        <h2>The year ahead</h2>
      </div>
      <ol class="timeline" role="list">
        ${p.timeline.map(t => `<li class="reveal"><span class="timeline__when">${esc(t.when)}</span><h3>${esc(t.what)}</h3><p>${esc(t.note)}</p></li>`).join('\n        ')}
      </ol>
    </section>
${offerGrid()}
${faq()}
${cta({ title: 'Questions first?', text: 'If you’re curious about the project, ask us anything. We’d be delighted to tell you more, by email or on a call.', button: 'Ask us', subject: `Question about ${p.name}` })}`,
});

// ---------- role ----------
const rolePage = r => {
  const p = projectById[r.project];
  const others = rolesOf(p.id).filter(x => x.id !== r.id);
  const embed = r.tally
    ? `<div class="form-frame">
          <iframe data-tally-src="https://tally.so/embed/${r.tally}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1&ref=team.thevale.eu" loading="lazy" width="100%" height="900" frameborder="0" marginheight="0" marginwidth="0" title="Application form: ${esc(r.title)}, ${esc(p.name)}"></iframe>
          <noscript><p>The form needs JavaScript. <a href="https://tally.so/r/${r.tally}">Open the application form</a>.</p></noscript>
        </div>
        <p class="form-alt">Trouble with the form? <a href="https://tally.so/r/${r.tally}?ref=team.thevale.eu" target="_blank" rel="noopener">Open it in a new tab</a>.</p>`
    : `<div class="form-frame form-frame--soon"><p>The application form opens soon. Until then, send us a short email about yourself and why this role.</p><a class="btn" href="${mail(`Application: ${r.title}, ${p.name}`)}">Apply by email</a></div>`;
  return page({
    path: rolePath(r),
    title: `${r.title} – ${p.name}`,
    description: `${r.teaser} Join the team of ${p.name}. Apply by ${p.deadlineLabel}.`,
    body: `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Team</a><span>/</span><a href="${projectPath(p)}">${esc(p.name)}</a><span>/</span><span aria-current="page">${esc(r.title)}</span></nav>
    <section class="hero hero--role">
      <div class="hero__copy">
        <p class="eyebrow reveal">Call for ${r.positions > 1 ? `${countWord(r.positions)} ` : 'a '}${esc(r.title.toLowerCase())}${r.positions > 1 ? 's' : ''} · ${esc(p.name)}</p>
        <h1 class="reveal">${esc(r.title)}</h1>
        <p class="lede reveal">${esc(r.teaser)}</p>
        <div class="hero__actions reveal">
          <a class="btn" href="#apply">Apply now</a>
          <span class="pill pill--big" data-deadline="${p.deadline}">Open</span>
          <span class="hero__by">Apply by <strong>${esc(p.deadlineLabel)}</strong></span>
        </div>
      </div>
      <div class="hero__badge reveal" aria-hidden="true">${icons[r.icon] || rings()}</div>
    </section>

    <div class="call">
      <aside class="call__aside">
        <div class="card">
          <p class="card__title">${esc(p.name)}${p.codename ? ` · ${esc(p.codename)}` : ''}</p>
          ${facts([{ label: 'Apply by', value: p.deadlineLabel }, ...r.facts, ...p.facts.filter(f => f.label === 'When')])}
          <a class="btn btn--full" href="#apply">Apply now</a>
          <a class="card__link" href="${projectPath(p)}">About the project</a>
        </div>
      </aside>

      <article class="call__main">
        <section class="block reveal">
          <p class="eyebrow">The role</p>
          ${r.intro.map(x => `<p>${esc(x)}</p>`).join('\n          ')}
        </section>

        <section class="block reveal">
          <p class="eyebrow">What you’ll do</p>
          <div class="duties">
            ${r.responsibilities.map(g => `<div class="duty">
              <h3>${esc(g.title)}${g.share ? ` <span class="duty__share">${esc(g.share)}</span>` : ''}</h3>
              <ul>${g.items.map(i => `<li>${item(i)}</li>`).join('')}</ul>
            </div>`).join('\n            ')}
          </div>
        </section>

        <section class="block reveal">
          <p class="eyebrow">Are you our missing puzzle piece?</p>
          <h2 class="block__h">You might be, if you bring…</h2>
          <ul class="checks">${r.profile.map(i => `<li>${item(i)}</li>`).join('')}</ul>
          ${r.bonus?.length ? `<p class="bonus__t">Bonus points for</p><ul class="checks checks--bonus">${r.bonus.map(i => `<li>${item(i)}</li>`).join('')}</ul>` : ''}
          <p class="note">The right attitude beats skills every day of the week. If you’re excited to stretch yourself and grow into this role, we want to hear from you.</p>
        </section>

        <section class="block reveal">
          <p class="eyebrow">What’s in it for you</p>
          <ul class="mini-offer">${site.offer.map(o => `<li><strong>${esc(o.title)}.</strong> ${esc(o.text)}</li>`).join('')}</ul>
        </section>

        <section class="block reveal">
          <p class="eyebrow">Timeline</p>
          <ol class="timeline timeline--compact" role="list">
            ${p.timeline.map(t => `<li><span class="timeline__when">${esc(t.when)}</span><h3>${esc(t.what)}</h3><p>${esc(t.note)}</p></li>`).join('\n            ')}
          </ol>
        </section>
      </article>
    </div>

    <section class="apply" id="apply">
      <div class="apply__inner">
        <div class="apply__head reveal">
          <p class="eyebrow">Ready to join?</p>
          <h2>Apply to be our ${esc(r.title.toLowerCase())}</h2>
          <p>If you’ve read this call all the way to here, that’s a great sign you should apply. It takes about 15 minutes. Apply by <strong>${esc(p.deadlineLabel)}</strong>.</p>
          <p class="apply__q">Questions? Write to <a href="${mail(`Question: ${r.title}, ${p.name}`)}">${esc(site.contact)}</a>. If you’d rather talk, leave your number and we’ll gladly call you.</p>
        </div>
        ${embed}
      </div>
    </section>

    ${others.length ? `<section class="open open--others">
      <div class="section-head reveal">
        <p class="eyebrow">Also on this team</p>
        <h2>Other open roles</h2>
      </div>
      <div class="roles">${others.map(x => roleCard(x)).join('')}</div>
    </section>` : ''}`,
  });
};

// ---------- archive ----------
const archiveGroups = (() => {
  const ids = [...new Set(archived.map(a => a.project))];
  return ids.map(id => projectById[id])
    .sort((a, b) => b.year - a.year || a.kind.localeCompare(b.kind))
    .map(p => ({ p, calls: archived.filter(a => a.project === p.id) }));
})();
const kinds = [...new Set(archiveGroups.map(g => g.p.kind))];

const archiveIndex = () => page({
  path: '/archive/',
  title: 'Archive of past calls – The VALE team',
  description: `Every team call The VALE has published since ${archiveYears.at(-1)[0]}: trainers, house masters, interns, and co-organisers for our courses, symposia, and forums.`,
  body: `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Team</a><span>/</span><span aria-current="page">Archive</span></nav>
    <section class="hero hero--archive">
      <div class="hero__copy">
        <p class="eyebrow reveal">The archive</p>
        <h1 class="reveal">Every team we’ve <span class="mark">ever built</span></h1>
        <p class="lede reveal">${archived.length} calls across ${archiveGroups.length} projects since ${archiveYears.at(-1)[0]}. A record of what it takes to run The VALE, and a good way to see what our teams actually do.</p>
      </div>
    </section>

    <section class="archive">
      <div class="filters reveal" role="group" aria-label="Filter by type of project">
        <button type="button" data-filter="all" aria-pressed="true">All</button>
        ${kinds.map(k => `<button type="button" data-filter="${k}" aria-pressed="false">${k === 'Organisation' ? 'The VALE itself' : `${k}s`}</button>`).join('\n        ')}
      </div>
      ${archiveGroups.map(({ p, calls }, gi) => {
        const firstOfYear = gi === 0 || archiveGroups[gi - 1].p.year !== p.year;
        return `
      <div class="agroup" data-kind="${p.kind}"${firstOfYear ? ` id="y${p.year}"` : ''}>
        <header class="agroup__head reveal">
          <span class="agroup__year">${p.year}</span>
          <div>
            <h2>${esc(p.name)}</h2>
            <p>${esc(p.summary)}${p.url ? ` <a href="${p.url}">About the project</a>` : ''}</p>
          </div>
        </header>
        <ul class="acalls" role="list">
          ${calls.map(a => `<li class="acall reveal">
            <a href="${archivePath(a)}">
              ${a.image ? `<img class="acall__img" src="${a.image}" alt="" loading="lazy">` : ''}
              <span class="acall__tag">Closed${a.deadline ? ` · ${esc(a.deadline)}` : ''}</span>
              <h3>${esc(a.role)}</h3>
              ${a.role_note ? `<p class="acall__note">${esc(a.role_note)}</p>` : ''}
              <p>${esc(a.summary)}</p>
              <span class="link-arrow">Read the call</span>
            </a>
          </li>`).join('\n          ')}
        </ul>
      </div>`;
      }).join('')}
      <p class="archive__missing reveal">Missing a call? We’re still filling gaps in the archive. If you have an old call in your inbox, <a href="${mail('A call for the archive')}">send it our way</a>.</p>
    </section>
${cta({ title: 'Inspired?', text: 'The archive is history. The next team is being built right now.', button: 'See open roles', subject: '' }).replace(`href="${mail('')}"`, 'href="/#open"')}`,
});

const archivePage = a => {
  const p = projectById[a.project];
  const fl = [
    a.deadline && { label: 'Deadline', value: a.deadline },
    a.dates && { label: 'Dates', value: a.dates },
    a.location && { label: 'Location', value: a.location },
    a.commitment && { label: 'Commitment', value: a.commitment },
  ].filter(Boolean);
  return page({
    path: archivePath(a),
    title: `${a.role} – ${p.name} (closed call)`,
    description: a.summary,
    body: `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Team</a><span>/</span><a href="/archive/">Archive</a><span>/</span><span aria-current="page">${esc(a.role)}, ${p.year}</span></nav>
    <section class="hero hero--role hero--closed">
      <div class="hero__copy">
        <p class="eyebrow reveal">${esc(p.name)} · Closed call</p>
        <h1 class="reveal">${esc(a.role)}</h1>
        ${a.role_note ? `<p class="hero__note reveal">${esc(a.role_note)}</p>` : ''}
        <p class="lede reveal">${esc(a.summary)}</p>
      </div>
      ${a.image
        ? `<figure class="hero__cover reveal"><img src="${a.image}" alt="The original ${esc(a.role)} call, ${p.year}"><span class="stamp" aria-hidden="true">Closed</span></figure>`
        : '<div class="hero__badge hero__badge--closed reveal" aria-hidden="true"><span>Closed</span></div>'}
    </section>

    <div class="call">
      <aside class="call__aside">
        <div class="card card--muted">
          <p class="card__title">${esc(p.name)}</p>
          ${fl.length ? facts(fl) : ''}
          <a class="btn btn--full" href="/#open">See open roles</a>
          ${p.url ? `<a class="card__link" href="${p.url}">About the project</a>` : ''}
        </div>
      </aside>
      <article class="call__main">
        ${a.intro?.length ? `<section class="block reveal">${a.intro.map(x => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
        ${a.quote ? `<figure class="aquote reveal"><blockquote><p>${esc(a.quote.text)}</p></blockquote><figcaption>${esc(a.quote.by)}</figcaption></figure>` : ''}
        ${a.sections.map(s => `<section class="block reveal">
          <p class="eyebrow">${esc(s.title)}</p>
          <ul class="checks">${s.items.map(i => `<li>${item(i)}</li>`).join('')}</ul>
        </section>`).join('\n        ')}
        ${a.partial ? `<section class="block reveal"><p class="note">Only the short description of this call survived. If you have the full call, <a href="${mail(`Full call: ${a.role}, ${p.name}`)}">send it to us</a> and we’ll add it here.</p></section>` : ''}
        <p class="source reveal">${a.source.kind === 'PDF' && a.source.url ? `<a class="btn btn--ghost btn--small" href="${a.source.url}" download>Download the original call (PDF)</a>` : `Source: ${a.source.url ? `<a href="${a.source.url}">${esc(a.source.label)}</a>` : esc(a.source.label)}. Lightly edited for the archive.`}</p>
        <a class="link-arrow reveal" href="/archive/">Back to the archive</a>
      </article>
    </div>`,
  });
};

const notFound = () => page({
  path: '/404',
  title: 'Page not found – The VALE team',
  description: 'This page does not exist.',
  body: `
    <section class="hero hero--archive">
      <div class="hero__copy">
        <p class="eyebrow">404</p>
        <h1>Lost in the <span class="mark">valley</span></h1>
        <p class="lede">This page doesn’t exist, or the call has moved to the archive.</p>
        <div class="hero__actions"><a class="btn" href="/">Open roles</a><a class="link-arrow" href="/archive/">The archive</a></div>
      </div>
    </section>`,
});

// ---------- write ----------
rmSync(OUT, { recursive: true, force: true });
const write = (path, html) => {
  const file = join(OUT, path.endsWith('/') ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
};
const urls = [];
const emit = (path, html) => { write(path, html); urls.push(path); };

emit('/', home());
openProjects.forEach(p => {
  emit(projectPath(p), projectPage(p));
  rolesOf(p.id).forEach(r => emit(rolePath(r), rolePage(r)));
});
emit('/archive/', archiveIndex());
archived.forEach(a => emit(archivePath(a), archivePage(a)));
write('/404.html', notFound());

write('/styles.css', css.replaceAll('url("assets/', 'url("/assets/'));
write('/script.js', read('src/script.js'));
cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });
write('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${site.domain}${u}</loc></url>`).join('\n')}\n</urlset>\n`);

console.log(`Built ${urls.length} pages into public/`);
