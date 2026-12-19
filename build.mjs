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
// The design is Bold (chosen December 2026): a stylesheet scoped to html[data-theme="bold"],
// layered on top of the base components.
const css = [read('src/base.css'), read('src/styles.css'), read('src/themes/bold.css')].join('\n');
// thevale.eu, where the team page sits in the menu as "Join"
const MAIN = 'https://www.thevale.eu';

const projectById = Object.fromEntries(projects.map(p => [p.id, p]));
const openProjects = projects.filter(p => p.status === 'open');
const rolesOf = id => roles.filter(r => r.project === id);

// ---------- helpers ----------
const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const item = esc;
const mail = (subject, to = site.contact) => `mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
const contactOf = p => p?.contact || site.contact;
const offerOf = p => p?.offer || site.offer;
const projectPath = p => `/${p.id}/`;
const rolePath = r => `/${r.project}/${r.id}/`;

// The record of past calls. A closed project's roles join it automatically.
// The site only shows each call's role name; the full texts stay in content/archive.json as our backlog.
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

// The people organising a project, as round photos
const faces = (p, { size = 'm' } = {}) => p.organisers?.length ? `<ul class="faces faces--${size}" role="list">
  ${p.organisers.map(o => `<li class="face"><img src="${o.photo}" alt="" width="96" height="96" loading="lazy"><span class="face__name">${esc(o.name.split(' ')[0])}</span></li>`).join('')}
</ul>` : '';
const organisers = p => p.organisers?.length ? `
    <section class="organisers">
      <div class="organisers__inner reveal">
        <p class="eyebrow">Who you’ll work with</p>
        <h2>${p.organisers.length > 1 ? 'Meet the coordinators' : `Meet ${esc(p.organisers[0].name.split(' ')[0])}`}</h2>
        ${p.organisersNote ? `<p class="section-head__lede">${esc(p.organisersNote)}</p>` : ''}
        <ul class="people" role="list">
          ${p.organisers.map(o => `<li class="person"><img src="${o.photo}" alt="${esc(o.name)}" width="160" height="160"><b>${esc(o.name)}</b><span>${esc(o.role)}</span></li>`).join('\n          ')}
        </ul>
      </div>
    </section>` : '';

// ---------- layout ----------
const nav = () => `
  <a class="skip" href="#main">Skip to content</a>
  <header class="nav">
    <a class="brand" href="/" aria-label="The VALE team home">
      <img src="/assets/vale-mark.png" alt="" width="36" height="38">
      <span>The VALE <em>Team</em></span>
    </a>
    <nav class="nav__links" aria-label="The VALE">
      <a href="${MAIN}/">Home</a>
      <a href="${MAIN}/about">About</a>
      <a href="${MAIN}/projects">Projects</a>
      <a href="/" aria-current="page">Join</a>
    </nav>
    <a class="btn btn--small" href="/#open">Open roles</a>
  </header>`;

const footer = () => `
  <footer class="footer">
    <div class="footer__brand">
      <img src="/assets/vale-mark.png" alt="" width="28" height="29">
      <span>The Value-driven Advanced Leadership (The VALE) Association</span>
    </div>
    <p>Non-profit registered in Sweden · Org. no. 802542-5888</p>
    <nav aria-label="Elsewhere">
      <a href="${MAIN}/">thevale.eu</a>
      <a href="${MAIN}/about">About us</a>
      <a href="${MAIN}/projects">Our projects</a>
      <a href="https://partners.thevale.eu">Partners</a>
      <a href="https://www.linkedin.com/company/69831953">LinkedIn</a>
      <a href="https://www.instagram.com/thevalecourse/">Instagram</a>
      <a href="https://www.thevale.eu/privacy-policy">Privacy</a>
    </nav>
  </footer>`;

const page = ({ path, title, description, body, bodyClass = '' }) => `<!doctype html>
<html lang="en-GB" data-theme="bold">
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
  <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
  <script defer src="/_vercel/insights/script.js"></script>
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
          <h3><a href="${rolePath(r)}">${esc(r.title)}</a></h3>
          <p class="role__teaser">${esc(r.teaser)}</p>
          ${compact ? '' : `<p class="role__meta"><span>${esc(p.name)}</span><span class="pill" data-deadline="${p.deadline}">Apply by ${esc(p.deadlineLabel)}</span></p>`}
          <a class="link-arrow" href="${rolePath(r)}">Read the call</a>
        </article>`;
};

const facts = list => `
        <dl class="facts">
          ${list.map(f => `<div class="fact"><dt>${esc(f.label)}</dt><dd>${f.logo ? `<img class="fact__logo" src="${f.logo}" alt="${esc(f.logoAlt || '')}" width="200" height="47">` : ''}${esc(f.value)}</dd></div>`).join('\n          ')}
        </dl>`;

const offerGrid = (p) => `
    <section class="offer">
      <div class="section-head reveal">
        <p class="eyebrow">What’s in it for you</p>
        <h2>You give your time. <span class="outline">You get a lot back.</span></h2>
      </div>
      <ul class="offer__grid" role="list">
        ${offerOf(p).map((o, i) => `<li class="reveal"><span class="offer__num">0${i + 1}</span><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></li>`).join('\n        ')}
      </ul>
    </section>`;

const faq = (p) => `
    <section class="faq">
      <div class="section-head reveal">
        <p class="eyebrow">Good questions</p>
        <h2>Before you apply</h2>
      </div>
      <div class="faq__list">
        ${site.faq.map(f => `<details class="reveal"><summary>${esc(f.q)}</summary><p>${esc(f.a).replace(esc(site.contact), `<a href="${mail('', contactOf(p))}">${esc(contactOf(p))}</a>`)}</p></details>`).join('\n        ')}
      </div>
    </section>`;

const cta = ({ title = 'Don’t see your role?', text = 'We’re always happy to meet people who want to build something with us. Tell us who you are and what you’d love to do, and we’ll keep you in mind for the next project.', button = 'Write to us', subject = 'I’d like to join The VALE team', to = site.contact, id = '' } = {}) => `
    <section class="talk"${id ? ` id="${id}"` : ''}>
      <div class="talk__inner reveal">
        <h2>${esc(title)}</h2>
        <p>${esc(text)}</p>
        <a class="btn btn--big" href="${mail(subject, to)}">${esc(button)}</a>
        <p class="talk__who"><a href="${mail('', to)}">${esc(to)}</a></p>
      </div>
    </section>`;

// ---------- home ----------
// One list, newest first: open projects with their roles as rows, then past projects fading with age.
const pastProjects = projects.filter(p => p.status !== 'open')
  .map((p, i) => ({ p, i })).sort((a, b) => b.p.year - a.p.year || a.i - b.i).map(x => x.p);
const rolesIn = p => archived.filter(a => a.project === p.id).map(a => a.role);

const openRow = (p, i) => `
        <li class="prow prow--open reveal" id="${p.id}">
          <span class="prow__year">${p.year}</span>
          <div class="prow__body">
            <p class="prow__status"><span class="pill" data-deadline="${p.deadline}">Open</span><span>Apply by <strong>${esc(p.deadlineLabel)}</strong></span></p>
            <h2><a href="${projectPath(p)}">${esc(p.name)}</a></h2>
            <p class="prow__tagline">${esc(p.tagline)}</p>
            <ul class="rrows" role="list">
              ${rolesOf(p.id).map(r => `<li><a class="rrow" href="${rolePath(r)}">
                ${icons[r.icon] || rings()}
                <span class="rrow__title">${esc(r.title)}</span>
                <span class="rrow__go">Read the call ${arrow}</span>
              </a></li>`).join('\n              ')}
            </ul>
            <div class="prow__foot">
              <a class="link-arrow" href="${projectPath(p)}">About the project</a>
              ${p.organisers?.length ? `<div class="prow__who"><span>With</span>${faces(p, { size: 's' })}</div>` : ''}
            </div>
          </div>
        </li>`;

// Past projects are tiles that fade with age. One still running (team complete, event ahead) stays at full strength.
const kindLabel = { Organisation: 'Team' };
const pastCard = (p, i, all) => {
  const running = p.status === 'running';
  const older = all.slice(0, i).filter(x => x.status !== 'running').length;
  const roles = rolesIn(p);
  const inner = `
            <p class="pcard__top"><span class="pcard__year">${p.year}</span><span class="pcard__kind">${esc(kindLabel[p.kind] || p.kind)}</span></p>
            <h3>${esc(p.name)}</h3>
            ${running && p.statusLabel ? `<p class="pcard__live">${esc(p.statusLabel)}</p>` : ''}
            <p class="pcard__blurb">${esc(p.blurb || p.summary || '')}</p>
            ${roles.length ? `<ul class="chips" role="list" aria-label="Team roles we recruited">${roles.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}`;
  return `
        <li class="pcard${running ? ' pcard--running' : ''}" style="--fade:${running ? 1 : Math.max(0.45, 0.92 - older * 0.04).toFixed(2)}">
          ${p.url ? `<a class="pcard__in" href="${p.url}">${inner}
          </a>` : `<div class="pcard__in">${inner}
          </div>`}
        </li>`;
};

const home = () => page({
  path: '/',
  title: 'Join The VALE team',
  description: 'Open positions and past calls at The VALE: volunteer team roles on our leadership courses, symposia, and forums for young leaders across Europe.',
  bodyClass: 'home',
  body: `
    <section class="intro">
      <div class="intro__copy">
        <p class="eyebrow">Join The VALE team</p>
        <h1>Build the experience that changes <span class="mark">someone</span></h1>
        <p class="lede">Every VALE project is made by a small, international team of volunteers. We recruit a new one for each project.</p>
      </div>
      <div class="intro__art" aria-hidden="true">${scene}</div>
    </section>

    <section class="board" aria-label="Projects and calls">
      <p class="board__label"><span>Open now</span><b class="board__title">Join our project teams</b><i class="board__note">The calls open right now, and the team behind each project</i></p>
      <ol class="board__list" role="list" id="open">
        ${openProjects.length ? openProjects.map(openRow).join('') : `
        <li class="prow prow--open prow--empty">
          <span class="prow__year">${new Date().getFullYear()}</span>
          <div class="prow__body">
            <h2>No open calls right now</h2>
            <p class="prow__tagline">Follow <a href="https://www.instagram.com/thevalecourse/">@thevalecourse</a> to hear about the next one first.</p>
          </div>
        </li>`}
      </ol>
      <p class="board__more reveal">Can’t find the role you’re looking for? <a href="#more">There are other ways to help&nbsp;→</a></p>
      <p class="board__label board__label--past" id="past"><span>Where we’ve been</span><b class="board__title">Where we’ve been</b><i class="board__note">Every project so far, and the roles that made it happen</i></p>
      <ol class="pgrid" role="list">
        ${pastProjects.map(pastCard).join('')}
      </ol>
    </section>
${cta({ id: 'more', title: 'Can’t find the role you’re looking for?', text: 'There’s more to The VALE than our projects, and lots of ways to help. Write to Trine and tell us who you are and what you’d love to do. We’d be glad to explore the possibilities with you.', button: 'Write to Trine', subject: 'I’d like to help The VALE', to: 'trine@thevale.eu' })}
`,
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
        <h2>Join the team</h2>
        <p class="section-head__lede">${esc(p.team)}</p>
      </div>
      <div class="roles roles--wide">
        ${rolesOf(p.id).map(r => roleCard(r)).join('')}
      </div>
    </section>

${organisers(p)}

    <section class="timeline-sec">
      <div class="section-head reveal">
        <p class="eyebrow">Timeline</p>
        <h2>The year ahead</h2>
      </div>
      <ol class="timeline" role="list">
        ${p.timeline.map(t => `<li class="reveal"><span class="timeline__when">${esc(t.when)}</span><h3>${esc(t.what)}</h3><p>${esc(t.note)}</p></li>`).join('\n        ')}
      </ol>
    </section>
${offerGrid(p)}
${faq(p)}
${cta({ title: 'Questions first?', text: 'If you’re curious about the project, ask us anything. We’d be delighted to tell you more, by email or on a call.', button: 'Ask us', subject: `Question about ${p.name}`, to: contactOf(p) })}`,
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
    : `<div class="form-frame form-frame--soon"><p>The application form opens soon. Until then, send us a short email about yourself and why this role.</p><a class="btn" href="${mail(`Application: ${r.title}, ${p.name}`, contactOf(p))}">Apply by email</a></div>`;
  return page({
    path: rolePath(r),
    title: `${r.title} – ${p.name}`,
    description: `${r.teaser} Join the team of ${p.name}. Apply by ${p.deadlineLabel}.`,
    body: `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Team</a><span>/</span><a href="${projectPath(p)}">${esc(p.name)}</a><span>/</span><span aria-current="page">${esc(r.title)}</span></nav>
    <section class="hero hero--role">
      <div class="hero__copy">
        <p class="eyebrow reveal">Open call · ${esc(p.name)}</p>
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
          ${p.organisers?.length ? `<div class="card__who"><p>You’ll work with</p>${faces(p)}</div>` : ''}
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
          <p class="eyebrow">Who we’re looking for</p>
          <h2 class="block__h">Are you our missing puzzle piece?</h2>
          <p>You might be, if you bring:</p>
          <ul class="checks">${r.profile.map(i => `<li>${item(i)}</li>`).join('')}</ul>
          ${r.bonus?.length ? `<p class="bonus__t">Bonus points for</p><ul class="checks checks--bonus">${r.bonus.map(i => `<li>${item(i)}</li>`).join('')}</ul>` : ''}
          <p class="after-list">Don’t tick every box? Apply anyway. The right attitude matters more to us than a perfect CV, and if you’re excited to grow into this role, we want to hear from you.</p>
        </section>

        <section class="block reveal">
          <p class="eyebrow">What’s in it for you</p>
          <ul class="mini-offer">${offerOf(p).map(o => `<li>${esc(o.text)}</li>`).join('')}</ul>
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
          <p>If you’ve read this call all the way to here, that’s a great sign you should apply. It takes about 10 minutes: short questions, and we get to know each other properly in a conversation. Apply by <strong>${esc(p.deadlineLabel)}</strong>.</p>
          <p class="apply__q">Questions? Write to <a href="${mail(`Question: ${r.title}, ${p.name}`, contactOf(p))}">${esc(contactOf(p))}</a>.${r.form?.phone === false ? '' : ' If you’d rather talk, leave your number and we’ll gladly call you.'}</p>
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

const notFound = () => page({
  path: '/404',
  title: 'Page not found – The VALE team',
  description: 'This page does not exist.',
  body: `
    <section class="hero hero--archive">
      <div class="hero__copy">
        <p class="eyebrow">404</p>
        <h1>Lost in the <span class="mark">valley</span></h1>
        <p class="lede">This page doesn’t exist, or the call has closed.</p>
        <div class="hero__actions"><a class="btn" href="/">Open roles</a><a class="link-arrow" href="/#past">Past projects</a></div>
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
write('/404.html', notFound());

write('/styles.css', css.replaceAll('url("assets/', 'url("/assets/'));
write('/script.js', read('src/script.js'));
cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });
write('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${site.domain}${u}</loc></url>`).join('\n')}\n</urlset>\n`);

console.log(`Built ${urls.length} pages into public/`);
