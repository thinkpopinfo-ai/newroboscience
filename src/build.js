/* newroboscience site builder — runs in Node (writes ./dist) and in a browser (window.NRS.build).
   Input: posts array (oldest first, as stored in _source/posts.json) + asset texts.
   Output: { "path": "file contents", ... } for the whole site. */
(function (root) {
  const SITE = "https://newroboscience.com";
  const AUTHOR = "Viraj Gajera";
  const ROLE = "Research and Development Manager";
  const EMAIL = "virajgajera5@gmail.com";
  const PLACE = "New York, USA";
  const ORCID = "https://orcid.org/0009-0003-5123-7729";
  const BRAND = "newroboscience";
  const TAGLINE = "Signals from the frontier of robotics, aerospace and biotech";
  const FIELDS = {
    robotics: { name: "Robotics", color: "#ffb547", glyph: "◆", orbit: 1 },
    aerospace: { name: "Aerospace", color: "#5cd3ff", glyph: "▲", orbit: 2 },
    biotech: { name: "Biotech", color: "#79f2b0", glyph: "●", orbit: 3 },
  };
  // Featured press: Viraj's article in the Chicago Business newspaper (Dec 22, 2026)
  const PRESS = {
    slug: "ai-boom-hidden-bill-is-heat",
    title: "The AI Boom's Hidden Bill Is Heat",
    seoTitle: "The AI Boom's Hidden Bill Is Heat | Viraj Gajera in Chicago Business",
    desc: "In the Chicago Business newspaper, engineer Viraj C. Gajera explains why AI data centers are really giant cooling plants, and the three questions investors should ask before the money moves.",
    date: "2026-12-22",
    outlet: "Chicago Business",
    origUrl: "https://www.chicagobusiness.com/opinion/commentary/ccb-data-centers-heat-oped-20261222/",
    pdf: "/press/viraj-gajera-ai-boom-hidden-bill-is-heat.pdf",
    img: "/press/ai-boom-hidden-bill-is-heat.jpg",
    share: "/press/ai-boom-hidden-bill-is-heat-share.jpg",
    portrait: "/press/viraj-gajera.jpg",
    preprint: "https://doi.org/10.2139/ssrn.7655918",
  };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
  const fmtDate = d => { const [y, m, dd] = d.split("-").map(Number); return `${MONTHS[m - 1]} ${dd}, ${y}`; };
  const rfcDate = d => { const [y, m, dd] = d.split("-").map(Number); const w = new Date(Date.UTC(y, m - 1, dd)).getUTCDay(); return `${DAYS[w]}, ${String(dd).padStart(2, "0")} ${MONTHS[m - 1].slice(0, 3)} ${y} 12:00:00 +0000`; };

  function rng(str) { // FNV-1a seed + mulberry32
    let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f0 = n => Math.round(n);

  function coverSvg(p, w = 800, h = 450) {
    const r = rng(p.slug), c = FIELDS[p.field].color, pick = a => a[Math.floor(r() * a.length)];
    const P = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">`, `<rect width="${w}" height="${h}" fill="#070b14"/>`];
    for (let x = 0; x < w; x += 40) P.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${c}" stroke-opacity=".06"/>`);
    for (let y = 0; y < h; y += 40) P.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${c}" stroke-opacity=".06"/>`);
    const cx = w * (0.45 + r() * 0.1), cy = h * 0.5;
    if (p.field === "aerospace") {
      for (let i = 0; i < 7; i++) {
        const rx = 60 + i * 48 + r() * 20, ry = 20 + i * 16 + r() * 10, rot = (r() * 50 - 25).toFixed(1);
        P.push(`<ellipse cx="${f0(cx)}" cy="${f0(cy)}" rx="${f0(rx)}" ry="${f0(ry)}" fill="none" stroke="${c}" stroke-opacity="${(0.15 + i * 0.08).toFixed(2)}" stroke-dasharray="${pick(["0", "4 6", "1 5"])}" transform="rotate(${rot} ${f0(cx)} ${f0(cy)})"/>`);
        const a = r() * Math.PI * 2;
        P.push(`<circle cx="${f0(cx + rx * Math.cos(a))}" cy="${f0(cy + ry * Math.sin(a))}" r="${pick([2, 3, 4])}" fill="${c}"/>`);
      }
      P.push(`<circle cx="${f0(cx)}" cy="${f0(cy)}" r="26" fill="${c}" fill-opacity=".9"/><circle cx="${f0(cx)}" cy="${f0(cy)}" r="44" fill="none" stroke="${c}" stroke-opacity=".35"/>`);
    } else if (p.field === "biotech") {
      const n = 26;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), x = 90 + t * (w - 180), ph = t * Math.PI * 2 * 2.2 + r() * 0.2;
        const y1 = cy + 90 * Math.sin(ph), y2 = cy - 90 * Math.sin(ph), k = Math.abs(Math.cos(ph));
        P.push(`<line x1="${f0(x)}" y1="${f0(y1)}" x2="${f0(x)}" y2="${f0(y2)}" stroke="${c}" stroke-opacity=".25"/>`);
        for (const yy of [y1, y2]) P.push(`<circle cx="${f0(x)}" cy="${f0(yy)}" r="${(4 + 3 * k).toFixed(1)}" fill="${c}" fill-opacity="${(0.4 + 0.6 * k).toFixed(2)}"/>`);
      }
      for (let i = 0; i < 14; i++) P.push(`<circle cx="${f0(r() * w)}" cy="${f0(r() * h)}" r="${f0(8 + r() * 32)}" fill="none" stroke="${c}" stroke-opacity=".12"/>`);
    } else {
      let x = 120, y = h - 70, ang = -Math.PI / 2 + (r() * 0.8 - 0.4);
      const pts = [[x, y]];
      for (let i = 0; i < 6; i++) {
        const L = 60 + r() * 50; ang += r() * 2 - 1;
        x = Math.min(Math.max(x + L * Math.cos(ang), 40), w - 40); y = Math.min(Math.max(y + L * Math.sin(ang), 40), h - 40);
        pts.push([x, y]);
      }
      for (let i = 0; i < pts.length - 1; i++) P.push(`<line x1="${f0(pts[i][0])}" y1="${f0(pts[i][1])}" x2="${f0(pts[i + 1][0])}" y2="${f0(pts[i + 1][1])}" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-opacity=".85"/>`);
      pts.forEach(([px, py], i) => {
        P.push(`<circle cx="${f0(px)}" cy="${f0(py)}" r="${i === 0 ? 13 : 9}" fill="#070b14" stroke="${c}" stroke-width="3"/>`);
        P.push(`<circle cx="${f0(px)}" cy="${f0(py)}" r="${30 + i * 6}" fill="none" stroke="${c}" stroke-opacity=".1" stroke-dasharray="3 6"/>`);
      });
      const [ex, ey] = pts[pts.length - 1];
      P.push(`<path d="M${f0(ex - 14)} ${f0(ey - 18)} L${f0(ex)} ${f0(ey)} L${f0(ex + 14)} ${f0(ey - 18)}" fill="none" stroke="${c}" stroke-width="4"/>`);
    }
    P.push(`<text x="24" y="${h - 22}" font-family="IBM Plex Mono, monospace" font-size="15" fill="${c}" fill-opacity=".8">${p.tx} · ${FIELDS[p.field].name.toUpperCase()}</text>`);
    P.push(`<text x="${w - 24}" y="34" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" fill="#ffffff" fill-opacity=".45">${BRAND.toUpperCase()} / ${AUTHOR.toUpperCase()}</text></svg>`);
    return P.join("");
  }

  let ASSET_V = "1";
  // Keep <title> within ~70 characters (Bing flags longer ones); og:title keeps the full text
  function fitTitle(t) {
    if (t.length <= 70) return t;
    const base = t.split(" | ")[0];
    if (base.length <= 70) return base;
    return base.slice(0, 68).replace(/[\s,:;–-]+\S*$/, "") + "…";
  }
  function head(title, desc, path, extraLd, ogType = "website", ogImage, extraHead = "") {
    const url = SITE + path;
    if (desc.length > 158) { desc = desc.slice(0, 155).replace(/\s+\S*$/, "") + "…"; }
    const ld = [
      { "@context": "https://schema.org", "@type": "Person", "@id": SITE + "/#viraj", name: AUTHOR, url: SITE + "/about/", jobTitle: ROLE, alumniOf: [{ "@type": "CollegeOrUniversity", name: "Nirma University", address: "Ahmedabad, India" }], email: "mailto:" + EMAIL, address: { "@type": "PostalAddress", addressLocality: "New York", addressRegion: "NY", addressCountry: "US" }, ...(ORCID ? { sameAs: [ORCID, "https://nyit.academia.edu/VirajGajera", "https://sciprofiles.com/profile/viraj_gajera", "https://www.quora.com/profile/Viraj-Gajera", "https://www.linkedin.com/in/viraj-gajera"], subjectOf: [{ "@type": "NewsArticle", headline: "The AI boom's hidden bill is heat", url: "https://www.chicagobusiness.com/opinion/commentary/ccb-data-centers-heat-oped-20261222/", publisher: { "@type": "NewsMediaOrganization", name: "Chicago Business" } }, { "@type": "Article", name: "Engineering Innovation Through AI, Simulation and Quality-Driven Design", url: "https://www.manufacturingtomorrow.com/article/2026/06/engineering-innovation-through-ai-simulation-and-quality-driven-design/27843", publisher: { "@type": "Organization", name: "ManufacturingTomorrow" } }], identifier: ORCID } : {}), knowsAbout: ["Computational multiphysics", "Aerospace propulsion", "Thermal protection systems", "Physics-informed prognostics", "Additive manufacturing", "Biomedical engineering", "Hydrocephalus biomechanics", "Humanoid robotics", "Quality engineering", "Robotics", "Aerospace engineering", "Biotechnology"] },
      { "@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#org", name: "NewRoboScience", alternateName: [BRAND, "New Robo Science"], url: SITE + "/", logo: SITE + "/favicon.svg", founder: { "@id": SITE + "/#viraj" }, description: TAGLINE, knowsAbout: ["Robotics", "Humanoid robotics", "Aerospace engineering", "Space exploration", "Biotechnology", "Artificial intelligence", "Mechanical engineering", "AI data center cooling"] },
      { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#website", name: "NewRoboScience", alternateName: [BRAND, "New Robo Science"], url: SITE + "/", author: { "@id": SITE + "/#viraj" }, publisher: { "@id": SITE + "/#org" }, description: TAGLINE, inLanguage: "en-US" },
    ];
    // BreadcrumbList for every page below the homepage (only links to pages that exist)
    if (path !== "/") {
      const seg = path.split("/").filter(Boolean), items = [{ "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" }];
      const SECTIONS = { research: ["Research", "/research/"], ideas: ["Ideas Lab", "/ideas/"] };
      if (seg.length > 1 && SECTIONS[seg[0]]) items.push({ "@type": "ListItem", position: 2, name: SECTIONS[seg[0]][0], item: SITE + SECTIONS[seg[0]][1] });
      items.push({ "@type": "ListItem", position: items.length + 1, name: title.split(" | ")[0], item: url });
      ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items });
    }
    if (extraLd) ld.push(extraLd);
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<script>if(/\.netlify\.app$/.test(location.hostname)){location.replace("https://newroboscience.com"+location.pathname+location.search+location.hash)}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-site-verification" content="sJZBIUXRuYw5B9NfWr0sqYLYEgLSaDkHnseAfYERJiU">
<meta name="google-site-verification" content="aAx_V0ukO6pmtKq9Jmc_pFkkkq-ecz4CJ6ffCnDBWhk">
<title>${esc(fitTitle(title))}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${AUTHOR}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${url}">${ogImage ? `\n<meta property="og:image" content="${esc(ogImage)}">` : ""}
<meta name="twitter:card" content="${ogImage ? "summary_large_image" : "summary"}">
<meta name="theme-color" content="#05080f">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${BRAND} by ${AUTHOR}" href="/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;700&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css?v=${ASSET_V}">${extraHead}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <a class="logo" href="/" aria-label="${BRAND} home"><span class="logo-dot"></span>${BRAND}</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><span class="menu-ic" aria-hidden="true"></span><span class="menu-tx">Menu</span></button>
  <nav id="site-nav" aria-label="Main">
    <a class="nav-cos" href="/cosmos/">Cosmos Live</a>
    <a href="/#log">Transmissions</a>
    <a href="/live/">Live Radar</a>
    <a href="/ideas/">Ideas Lab</a>
    <a href="/research/">Research</a>
    <a href="/viraj-lab/">Viraj's Lab</a>
    <a href="/about/">Meet Viraj</a>
    <a href="/about/#contact">Contact</a>
    <a class="nav-sub" href="/subscribe/">Subscribe</a>
  </nav>
  <span class="live"><i></i>LIVE · <time id="utc">--:--</time> <span class="tz-l">New York</span><span class="tz-s">NY</span></span>
</header>
`;
  }

  const subForm = (id) => `<form class="sub-form" name="newsletter" method="POST" action="/subscribed/" data-netlify="true" netlify-honeypot="bot-field">
    <input type="hidden" name="form-name" value="newsletter">
    <p class="hp" hidden style="display:none" aria-hidden="true"><label>Do not fill this in <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
    <label class="sr" for="${id}-name">Your name</label>
    <input id="${id}-name" type="text" name="name" placeholder="Enter name" autocomplete="name" maxlength="80">
    <label class="sr" for="${id}">Email address</label>
    <input id="${id}" type="email" name="email" required placeholder="Enter email" autocomplete="email">
    <button class="btn" type="submit">Subscribe</button>
  </form>`;

  const subBand = () => `
<section class="sub-band wrap" aria-labelledby="sub-h">
  <div>
    <p class="kicker">The newroboscience letter</p>
    <h2 id="sub-h">New research, in your inbox every Monday and Thursday</h2>
    <p>Monday and Thursday mornings, New York time: the newest posts from ${BRAND}, fresh papers from around the world, and new open ideas from ${AUTHOR}. Free, and you can unsubscribe anytime.</p>
  </div>
  ${subForm("sub-email-band")}
</section>`;

  const foot = year => subBand() + `
<footer class="foot">
  <div>
    <p class="foot-brand">${BRAND}</p>
    <p>Written and curated by <a href="/about/">${AUTHOR}</a>. Every transmission credits the scientists and sources behind the research it covers.</p>
  </div>
  <div class="foot-links"><a href="mailto:${EMAIL}">${EMAIL}</a><a href="/cosmos/">Cosmos Live</a><a href="/live/">Live Research Radar</a><a href="/ideas/">Ideas Lab</a><a href="/research/">Research</a><a href="/about/#contact">Contact</a><a href="/subscribe/">Newsletter</a><a href="/feed.xml">RSS feed</a><a href="/about/">About</a><a href="/#log">All transmissions</a></div>
  <p class="foot-copy">© ${year} ${AUTHOR}. Cover art is generated uniquely for each post; photos are credited to their owners.</p>
</footer>
<script src="/assets/app.js?v=${ASSET_V}" defer></script>
</body></html>`;

  const art = (p, w, h) => p.image
    ? `<img src="${esc(p.image.url)}" alt="${esc(p.image.alt || p.title)}" loading="lazy">`
    : `<img src="/covers/${p.slug}${w ? "-wide" : ""}.svg" alt="Cover art for ${esc(p.title)}" loading="lazy" width="${w || 800}" height="${h || 450}">`;

  function card(p, big) {
    const f = FIELDS[p.field];
    return `<article class="card${big ? " card-big" : ""}" data-field="${p.field}" style="--c:${f.color}">
  <a href="${p.url}" class="card-link">
    <div class="card-art">${art(p)}</div>
    <div class="card-body">
      <p class="meta"><span class="tx">${p.tx}</span><span class="pill">${f.glyph} ${f.name}</span><time datetime="${p.date}">${fmtDate(p.date)}</time></p>
      <h3>${esc(p.title)}</h3>
      <p class="dek">${esc(p.dek)}</p>
      <p class="byline">by ${AUTHOR} · ${p.minutes} min read</p>
    </div>
  </a>
</article>`;
  }

  function renderIndex(posts, ideas, year) {
    const latest = posts[0];
    const counts = Object.fromEntries(Object.keys(FIELDS).map(k => [k, posts.filter(p => p.field === k).length]));
    const orbit = JSON.stringify(posts.slice(0, 40).map(p => ({ t: p.title, u: p.url, f: p.field, tx: p.tx, c: FIELDS[p.field].color, o: FIELDS[p.field].orbit }))).replace(/</g, "\\u003c");
    const fieldCards = Object.entries(FIELDS).map(([k, v]) => `<button class="field" data-filter="${k}" style="--c:${v.color}">
      <span class="field-glyph">${v.glyph}</span><span class="field-name">${v.name}</span>
      <span class="field-count">${String(counts[k]).padStart(2, "0")} transmissions</span></button>`).join("");
    const tick = posts.slice(0, 12);
    const desc = `${BRAND} by ${AUTHOR}: research briefings on robotics, aerospace and biotech every two days, explained clearly and credited to the scientists behind them.`;
    return head(`${BRAND} by ${AUTHOR} | Robotics, Aerospace & Biotech`, desc, "/") + `
<main id="main">
<section class="hero">
  <canvas id="orbits" aria-hidden="true"></canvas>
  <div class="hero-copy">
    <p class="kicker">Deep-field research observatory</p>
    <h1><span class="h1-brand">${BRAND}</span><span class="h1-by">by ${AUTHOR}</span></h1>
    <p class="lede">Every day, one new signal from the edge of science. Robots, rockets and living code, decoded into stories anyone can follow.</p>
    <div class="hero-cta">
      <a class="btn" href="${latest.url}">Read today's transmission</a>
      <a class="btn ghost" href="#log">Open the log</a>
    </div>
    <p class="hint">Each light in orbit is a post. Hover to read its signal, click to open it.</p>
  </div>
  <div id="orbit-tip" role="status"></div>
  <script>window.ORBIT=${orbit};</script>
</section>

<section class="cos-banner wrap" aria-labelledby="cos-h">
  <div>
    <p class="kicker"><i></i>New · Cosmos Live by ${AUTHOR}</p>
    <h2 id="cos-h"><a href="/cosmos/">Watch space, live</a></h2>
    <p>Earth from the space station, NASA's antennas talking to distant spacecraft, today's Sun, fresh photos from Mars and the asteroids passing this week, on one page.</p>
    <a class="btn" href="/cosmos/">Watch NASA feeds on Cosmos Live</a>
  </div>
  <ul><li>Space station cameras</li><li>Deep Space Network</li><li>3D solar system</li><li>The Sun today</li><li>Mars photos</li><li>Asteroid passes</li></ul>
</section>

<section class="press-banner wrap" aria-label="In the press">
  <a class="press-img" href="/press/${PRESS.slug}/"><img src="${PRESS.img}" width="900" height="1125" alt="Viraj C. Gajera, author of The AI Boom's Hidden Bill Is Heat in the Chicago Business newspaper" loading="lazy"></a>
  <div class="press-copy">
    <p class="kicker">In the press · Chicago Business</p>
    <h2><a href="/press/${PRESS.slug}/">${PRESS.title}</a></h2>
    <p>Every chatbot answer ends up as heat inside a chip. In the Chicago Business newspaper, whose website draws more than 1.8 million page views a month, ${AUTHOR} argues that before billions more go into new AI data centers, investors, lenders and local officials should ask for proof that the cooling can keep up.</p>
    <div class="hero-cta"><a class="btn" href="${PRESS.origUrl}" target="_blank" rel="noopener">Read the full article</a><a class="btn ghost" href="${PRESS.pdf}" target="_blank" rel="noopener">Author's copy (PDF)</a><a class="btn ghost" href="/press/${PRESS.slug}/">Why it matters</a></div>
  </div>
</section>

<section class="ticker" aria-label="Latest headlines"><div class="ticker-track">${tick.concat(tick).map(p => `<a href="${p.url}"><b style="color:${FIELDS[p.field].color}">${p.tx}</b> ${esc(p.title)}</a>`).join("")}</div></section>

<section class="featured wrap" aria-labelledby="ft">
  <h2 id="ft" class="sec-title"><span>Incoming</span> Latest transmission</h2>
  ${card(latest, true)}
</section>

<section id="fields" class="wrap">
  <h2 class="sec-title"><span>Tune in</span> Three frequencies</h2>
  <div class="fields">${fieldCards}</div>
</section>

<section id="log" class="wrap">
  <h2 class="sec-title"><span>Archive</span> Transmission log <button class="clear" data-filter="all">Show all</button></h2>
  <div class="grid">${posts.map(p => card(p)).join("")}</div>
</section>

<section class="wrap" id="radar-home">
  <h2 class="sec-title"><span>Live · updates itself</span> World research radar <a class="clear" href="/live/">Open full radar</a></h2>
  <div id="radar" class="radar radar-mini" data-mini="1" aria-live="polite"><p class="radar-msg">Scanning the world's research…</p></div>
</section>

<section class="wrap">
  <h2 class="sec-title"><span>Ideas Lab</span> Open concepts by ${AUTHOR} <a class="clear" href="/ideas/">All ideas</a></h2>
  <div class="grid">${ideas.slice(0, 3).map(ideaCard).join("")}</div>
</section>

<section class="about-strip wrap">
  <div class="sig">VG</div>
  <div>
    <h2>Who's on the other end of the signal</h2>
    <p><strong>${AUTHOR}</strong> is a ${ROLE} in ${PLACE} working on computational multiphysics, aerospace propulsion, physics-informed prognostics, biomedical engineering and intelligent manufacturing. On ${BRAND} he turns frontier research into clear explainers, always crediting the original researchers, and shares open ideas for others to build on.</p>
    <a class="btn ghost" href="/about/">Meet Viraj</a>
  </div>
</section>
</main>` + foot(year);
  }

  function renderPost(p, posts, year) {
    const f = FIELDS[p.field];
    const body = p.body.map(([k, t]) => k === "h2" ? `<h2>${esc(t)}</h2>` : k === "take" ? `<aside class="take"><p class="take-label">Viraj's take</p><p>${esc(t)}</p></aside>` : `<p>${esc(t)}</p>`).join("");
    const sources = p.sources.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a></li>`).join("");
    const same = posts.filter(q => q.slug !== p.slug && q.field === p.field), other = posts.filter(q => q.slug !== p.slug && q.field !== p.field);
    const more = same.slice(0, 2).concat(other).slice(0, 3);
    const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.dek, datePublished: p.date, dateModified: p.date, author: { "@type": "Person", "@id": SITE + "/#viraj", name: AUTHOR, url: SITE + "/about/" }, publisher: { "@id": SITE + "/#org" }, mainEntityOfPage: SITE + p.url, keywords: p.tags.join(", "), articleSection: f.name, inLanguage: "en-US" };
    ld.image = p.image ? p.image.url : `${SITE}/covers/${p.slug}-wide.svg`;
    const hero = p.image
      ? `<figure class="post-art"><img src="${esc(p.image.url)}" alt="${esc(p.image.alt || p.title)}"><figcaption>${esc(p.image.credit || "")}</figcaption></figure>`
      : `<figure class="post-art"><img src="/covers/${p.slug}-wide.svg" alt="Generative cover art for ${esc(p.title)}" width="1200" height="520"></figure>`;
    return head(`${p.title} | ${BRAND} by ${AUTHOR}`, p.dek, p.url, ld, "article", p.image && p.image.url) + `
<div class="progress" style="--c:${f.color}"><span id="bar"></span></div>
<main id="main" class="post" style="--c:${f.color}">
  <header class="post-head wrap-narrow">
    <p class="meta"><span class="tx">${p.tx}</span><span class="pill">${f.glyph} ${f.name}</span><time datetime="${p.date}">${fmtDate(p.date)}</time></p>
    <h1>${esc(p.title)}</h1>
    <p class="post-dek">${esc(p.dek)}</p>
    <p class="byline">Written by <a href="/about/">${AUTHOR}</a> · ${p.minutes} min read</p>
  </header>
  ${hero}
  <article class="prose wrap-narrow">
    ${body}
    <section class="credits">
      <h2>Credit where it's due</h2>
      <p>${esc(p.credit)}</p>
      <h3>Sources</h3>
      <ol>${sources}</ol>
      <p class="tags">${p.tags.map(t => `<span>#${esc(t)}</span>`).join("")}</p>
    </section>
    <div class="share">
      <span>Share this signal</span>
      <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${encodeURIComponent(SITE + p.url)}&amp;text=${encodeURIComponent(p.title)}">X</a>
      <a target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SITE + p.url)}">LinkedIn</a>
      <button data-copy="${esc(SITE + p.url)}">Copy link</button>
    </div>
  </article>
  <section class="wrap more"><h2 class="sec-title"><span>Keep listening</span> More transmissions</h2><div class="grid">${more.map(q => card(q)).join("")}</div></section>
</main>` + foot(year);
  }

  const doiUrl = d => "https://doi.org/" + d;
  const venue = d => d.startsWith("10.21203/") ? "Research Square preprint" : d.startsWith("10.5281/zenodo") ? "Zenodo" : "Research record";

  function renderAbout(posts, ideas, prof, year) {
    const works = prof.research;
    const ld = [{ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: { "@id": SITE + "/#viraj" }, description: prof.headline }]
      .concat(works.map(w => ({ "@context": "https://schema.org", "@type": "ScholarlyArticle", name: w.title, author: { "@id": SITE + "/#viraj", "@type": "Person", name: AUTHOR }, about: w.area, ...(w.doi ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: w.doi }, url: doiUrl(w.doi), sameAs: doiUrl(w.doi) } : {}) })));
    const ldOne = { "@context": "https://schema.org", "@graph": ld.map(({ "@context": _, ...x }) => x) };
    return head(`Meet ${AUTHOR}: ${ROLE} | ${BRAND}`, `${AUTHOR} is a ${ROLE} in New York working on computational multiphysics, aerospace propulsion, physics-informed prognostics, biomedical engineering and intelligent manufacturing.`, "/about/", ldOne, "profile") + `
<main id="main" class="about-page">
  <section class="profile-hero wrap">
    <div class="sig big">VG</div>
    <div>
      <p class="kicker">Meet the author</p>
      <h1>${AUTHOR}</h1>
      <p class="role">${ROLE} · ${PLACE}</p>
      <p class="post-dek">${esc(prof.headline)}</p>
      <div class="hero-cta"><a class="btn" href="mailto:${EMAIL}">Email Viraj</a><a class="btn ghost" href="#research">View research</a><a class="btn ghost" href="/ideas/">Ideas Lab</a></div>
    </div>
  </section>

  <section class="wrap-narrow prose">
    <h2>Introduction</h2>
    ${prof.intro.map(t => `<p>${esc(t)}</p>`).join("")}
  </section>

  <section class="wrap">
    <h2 class="sec-title"><span>Expertise</span> Focus areas</h2>
    <div class="focus">${prof.focus.map(([t, d], i) => `<div class="focus-card"><span class="focus-n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
  </section>

  <section class="wrap" id="education">
    <h2 class="sec-title"><span>Training</span> Education</h2>
    <div class="edu">${prof.education.map(([deg, where]) => `<div class="edu-row"><h3>${esc(deg)}</h3><p>${esc(where)}</p></div>`).join("")}</div>
  </section>

  <section class="wrap" id="research">
    <h2 class="sec-title"><span>Publications</span> Research by ${AUTHOR}</h2>
    <ol class="pubs">${works.map((w, i) => `<li><span class="pub-n">${String(i + 1).padStart(2, "0")}</span><div><p class="pub-area">${esc(w.area)}</p><h3>${w.slug ? `<a href="/research/${w.slug}/">${esc(w.title)}</a>` : w.doi ? `<a href="${doiUrl(w.doi)}" target="_blank" rel="noopener">${esc(w.title)}</a>` : esc(w.title)}</h3><p class="pub-meta">${AUTHOR}${w.doi ? ` · ${venue(w.doi)} · DOI <a href="${doiUrl(w.doi)}" target="_blank" rel="noopener">${esc(w.doi)}</a>` : " · Completed research study"}</p></div></li>`).join("")}</ol>
  </section>

  <section class="wrap">
    <h2 class="sec-title"><span>Open concepts</span> From the Ideas Lab</h2>
    <div class="grid">${ideas.slice(0, 3).map(ideaCard).join("")}</div>
  </section>

  <section class="wrap-narrow prose">
    <h2>About newroboscience</h2>
    <p>${BRAND} is Viraj's public research notebook. It publishes clear explainers on new work in robotics, aerospace and biotechnology, always crediting the original researchers, alongside a live radar of newly published studies and an Ideas Lab of open concepts. ${posts.length} transmissions and ${ideas.length} open ideas published so far.</p>
    <h2 id="contact">Contact and collaboration</h2>
    <p>Viraj welcomes conversations with researchers, engineers, students and organisations who want to explore these ideas further, collaborate on research, or discuss consulting and speaking.</p>
    <ul class="contact">
      <li><span>Email</span><a href="mailto:${EMAIL}">${EMAIL}</a></li>
      <li><span>Location</span>${PLACE}</li>
      <li><span>Role</span>${ROLE}</li>${ORCID ? `\n      <li><span>ORCID</span><a href="${ORCID}" rel="me noopener" target="_blank">${ORCID.replace("https://orcid.org/", "")}</a></li>` : ""}
    </ul>
  </section>
</main>` + foot(year);
  }

  /* Research: profile.json (hand-curated titles + areas) merged with content/research.json
     (written weekly from ORCID by scripts/orcid_sync.py). Matched by DOI; works found only on
     ORCID are added. Each work gets /research/<slug>/ with Google Scholar citation tags. */
  function researchWorks(prof, synced) {
    const norm = d => String(d || "").toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "");
    const byDoi = new Map((synced || []).filter(s => s.doi).map(s => [norm(s.doi), s]));
    const used = new Set(), slugs = new Set();
    const slugOf = t => {
      let s = t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-[^-]*$/, "") || "paper", k = s, n = 2;
      while (slugs.has(k)) k = `${s}-${n++}`; slugs.add(k); return k;
    };
    const merge = (base, s) => ({ ...base, abstract: (s && s.abstract) || base.abstract || "", date: (s && s.date) || base.date || "",
      venue: (s && s.venue) || (base.doi ? venue(base.doi) : ""), authors: (s && s.authors && s.authors.length ? s.authors : [AUTHOR]),
      audiences: (s && s.audiences) || [], type: (s && s.type) || "" });
    const works = (prof.research || []).map(w => { const s = byDoi.get(norm(w.doi)); if (s) used.add(norm(w.doi)); return merge({ ...w, doi: norm(w.doi) }, s); });
    const key = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    for (const s of synced || []) {
      if (s.doi && used.has(norm(s.doi))) continue;
      // Same paper posted in two places (e.g. Research Square + Zenodo): keep one page
      if (works.some(w => key(w.title) === key(s.title))) continue;
      works.push(merge({ title: s.title, area: (s.audiences && s.audiences[0]) || "Research", doi: norm(s.doi) }, s));
    }
    return works.map(w => ({ ...w, slug: slugOf(w.title) }));
  }

  function renderResearch(works, year) {
    const out = {};
    const ld = { "@context": "https://schema.org", "@type": "CollectionPage", name: `Research by ${AUTHOR}`, url: SITE + "/research/", author: { "@id": SITE + "/#viraj" },
      hasPart: works.map(w => ({ "@type": "ScholarlyArticle", name: w.title, url: `${SITE}/research/${w.slug}/`, author: { "@id": SITE + "/#viraj" }, ...(w.doi ? { sameAs: doiUrl(w.doi) } : {}) })) };
    out["research/index.html"] = head(`Research by ${AUTHOR} | ${BRAND}`, `Peer-reviewable research by ${AUTHOR} (ORCID 0009-0003-5123-7729) on rocket propulsion, additive-manufacturing reliability, intelligent manufacturing and biomedical engineering.`, "/research/", ld) + `
<main id="main" class="wrap-narrow about">
  <p class="kicker">Research</p>
  <h1>Research by ${AUTHOR}</h1>
  <p class="post-dek">Papers and preprints on aerospace propulsion, reliability of additively manufactured rocket hardware, intelligent manufacturing and biomedical engineering. Every work is linked to ORCID <a href="${ORCID}" rel="me noopener" target="_blank">${ORCID.replace("https://orcid.org/", "")}</a>, and this list updates itself from it every week.</p>
  <ol class="pubs">${works.map((w, i) => `<li><span class="pub-n">${String(i + 1).padStart(2, "0")}</span><div><p class="pub-area">${esc(w.area)}</p><h3><a href="/research/${w.slug}/">${esc(w.title)}</a></h3><p class="pub-meta">${esc(w.authors.join(", "))}${w.venue ? ` · ${esc(w.venue)}` : ""}${w.date ? ` · ${esc(w.date.slice(0, 4))}` : ""}${w.doi ? ` · DOI <a href="${doiUrl(w.doi)}" target="_blank" rel="noopener">${esc(w.doi)}</a>` : ""}</p></div></li>`).join("")}</ol>
  <aside class="take" style="--c:var(--cyan)"><p class="take-label">For space agencies and industry</p><p>Engineers at agencies, launch providers and space startups are welcome to use, test or build on this work. To collaborate, request data or discuss an application, email <a href="mailto:${EMAIL}?subject=Research%20collaboration">${EMAIL}</a>.</p></aside>
</main>` + foot(year);

    for (const w of works) {
      const path = `/research/${w.slug}/`, d = w.date ? w.date.replace(/-/g, "/") : "";
      const isJournal = w.type === "journal-article";
      const meta = [`<meta name="citation_title" content="${esc(w.title)}">`]
        .concat(w.authors.map(a => `<meta name="citation_author" content="${esc(a)}">`))
        .concat(d ? [`<meta name="citation_publication_date" content="${esc(d)}">`] : [])
        .concat(w.doi ? [`<meta name="citation_doi" content="${esc(w.doi)}">`] : [])
        .concat(w.venue ? [`<meta name="${isJournal ? "citation_journal_title" : "citation_publisher"}" content="${esc(w.venue)}">`] : [])
        .concat([`<meta name="citation_abstract_html_url" content="${SITE}${path}">`]);
      const art = { "@context": "https://schema.org", "@type": "ScholarlyArticle", headline: w.title.slice(0, 110), name: w.title, url: SITE + path,
        author: w.authors.map(a => a === AUTHOR ? { "@id": SITE + "/#viraj", "@type": "Person", name: AUTHOR, sameAs: ORCID } : { "@type": "Person", name: a }),
        about: [w.area].concat(w.audiences), ...(w.date ? { datePublished: w.date } : {}), ...(w.abstract ? { abstract: w.abstract } : {}),
        ...(w.venue ? { publisher: { "@type": "Organization", name: w.venue } } : {}),
        ...(w.doi ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: w.doi }, sameAs: doiUrl(w.doi) } : {}) };
      const cite = `${w.authors.join(", ")} (${w.date ? w.date.slice(0, 4) : "n.d."}). ${w.title}. ${w.venue ? w.venue + ". " : ""}${w.doi ? doiUrl(w.doi) : ""}`;
      out[`research/${w.slug}/index.html`] = head(`${w.title} | ${AUTHOR}`, w.abstract || `${w.area} research by ${AUTHOR}.`, path, art, "article", undefined, "\n" + meta.join("\n")) + `
<main id="main" class="wrap-narrow about">
  <p class="kicker"><a href="/research/">Research</a> · ${esc(w.area)}</p>
  <h1>${esc(w.title)}</h1>
  <p class="role">${esc(w.authors.join(", "))}${w.venue ? ` · ${esc(w.venue)}` : ""}${w.date ? ` · ${esc(w.date.slice(0, 4))}` : ""}</p>
  ${w.abstract ? `<div class="prose"><h2>Abstract</h2><p>${esc(w.abstract)}</p></div>` : `<p class="post-dek">${esc(w.area)} research by ${AUTHOR}.${w.doi ? " The full paper is available at the DOI below." : " A completed study; contact the author for the full text."}</p>`}
  ${w.audiences.length ? `<p class="meta">${w.audiences.map(a => `<span class="pill" style="--c:var(--cyan)">${esc(a)}</span>`).join(" ")}</p>` : ""}
  <div class="hero-cta">${w.doi ? `<a class="btn" href="${doiUrl(w.doi)}" target="_blank" rel="noopener">Read the full paper</a>` : ""}<a class="btn ghost" href="mailto:${EMAIL}?subject=${encodeURIComponent("Research: " + w.title.slice(0, 80))}">Discuss with Viraj</a></div>
  <div class="contact-block"><ul class="contact">
    ${w.doi ? `<li><span>DOI</span><a href="${doiUrl(w.doi)}" target="_blank" rel="noopener">${esc(w.doi)}</a></li>` : ""}
    <li><span>ORCID</span><a href="${ORCID}" rel="noopener" target="_blank">${ORCID.replace("https://orcid.org/", "")}</a></li>
    <li><span>Cite</span>${esc(cite)}</li>
  </ul></div>
</main>` + foot(year);
    }
    return out;
  }

  function ideaCard(d) {
    const f = FIELDS[d.field];
    return `<article class="card idea-card" style="--c:${f.color}"><a class="card-link" href="/ideas/#${d.slug}"><div class="card-body">
      <p class="meta"><span class="pill">${f.glyph} ${f.name}</span><span class="tx">Open concept</span></p>
      <h3>${esc(d.title)}</h3><p class="dek">${esc(d.summary)}</p><p class="byline">Proposed by ${AUTHOR}</p></div></a></article>`;
  }

  function renderIdeas(ideas, year) {
    const ld = { "@context": "https://schema.org", "@type": "CollectionPage", name: "Ideas Lab", author: { "@id": SITE + "/#viraj" },
      hasPart: ideas.map(d => ({ "@type": "CreativeWork", name: d.title, abstract: d.summary, author: { "@type": "Person", name: AUTHOR }, datePublished: d.date, url: SITE + "/ideas/#" + d.slug })) };
    return head(`Ideas Lab: open concepts by ${AUTHOR} | ${BRAND}`, `Open research concepts proposed by ${AUTHOR} across robotics, aerospace and biotech, shared for anyone to think about, challenge and build on.`, "/ideas/", ld) + `
<main id="main" class="wrap-narrow about">
  <p class="kicker">Ideas Lab</p>
  <h1>Open concepts to think on</h1>
  <p class="post-dek">These are early-stage ideas from ${AUTHOR}: not finished results, but starting points. Read them, challenge them, and build on them. If you want to go deeper or collaborate, <a href="mailto:${EMAIL}?subject=Ideas%20Lab">reach out</a>.</p>
  ${ideas.map(d => { const f = FIELDS[d.field]; return `<article class="idea" id="${d.slug}" style="--c:${f.color}">
    <p class="meta"><span class="pill">${f.glyph} ${f.name}</span><time datetime="${d.date}">${fmtDate(d.date)}</time></p>
    <h2>${esc(d.title)}</h2>
    <p class="idea-sum">${esc(d.summary)}</p>
    <div class="prose">${d.concept.map(t => `<p>${esc(t)}</p>`).join("")}</div>
    <h3>Open questions</h3>
    <ul class="qs">${d.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ul>
    ${(d.post || (d.sources && d.sources.length)) ? `<p class="idea-src"><strong>Sparked by:</strong> ${[d.post ? `<a href="/posts/${esc(d.post)}/">the newroboscience explainer</a>` : ""].concat((d.sources || []).filter(([, u]) => /^https:\/\//.test(u)).map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`)).filter(Boolean).join(" · ")}</p>` : ""}
    <a class="btn ghost" href="mailto:${EMAIL}?subject=${encodeURIComponent("Idea: " + d.title)}">Discuss this idea with Viraj</a>
  </article>`; }).join("")}
  <aside class="take" style="--c:var(--cyan)"><p class="take-label">Have more questions?</p><p>Need more innovative ideas or deeper knowledge on any of these topics? Feel free to reach out at <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></aside>
</main>` + foot(year);
  }

  function renderLive(year) {
    return head(`Live Research Radar | ${BRAND} by ${AUTHOR}`, "A live feed of research papers published around the world in the past two weeks in robotics, aerospace and biotech, refreshed automatically every time you visit.", "/live/") + `
<main id="main" class="wrap live-page">
  <p class="kicker">Live Research Radar</p>
  <h1 class="live-h1">New research from around the world</h1>
  <p class="post-dek">Freshly published studies in robotics, aerospace and biotech, pulled automatically from the open OpenAlex research index every time this page loads. Curated by ${AUTHOR}; every paper belongs to its own authors.</p>
  <div class="tabs" role="tablist">${Object.entries(FIELDS).map(([k, v], i) => `<button role="tab" class="tab${i ? "" : " on"}" data-radar="${k}" style="--c:${v.color}">${v.glyph} ${v.name}</button>`).join("")}</div>
  <div id="radar" class="radar" aria-live="polite"><p class="radar-msg">Scanning the world's research…</p></div>
  <p class="radar-credit">Data: <a href="https://openalex.org" target="_blank" rel="noopener">OpenAlex</a>, an open catalogue of scholarly works. Listings link to the original publishers.</p>
</main>` + foot(year);
  }

  function renderCosmos(html, year) {
    const ld = { "@context": "https://schema.org", "@type": "WebPage", name: "Cosmos Live", url: SITE + "/cosmos/", description: "Live space feeds and near-real-time space data from official public sources.", author: { "@id": SITE + "/#viraj" }, publisher: { "@id": SITE + "/#org" } };
    return head(`Cosmos Live: ISS camera, Sun, Mars and asteroids | ${BRAND}`, `Watch live NASA views of Earth from the space station, the Deep Space Network, today's Sun, new Mars photos and passing asteroids. Put together by ${AUTHOR}.`, "/cosmos/", ld) + "\n" + html + foot(year).replace("</body>", `<script src="/assets/cosmos.js?v=${ASSET_V}" defer></script>\n</body>`);
  }

  function simplePage(path, title, desc, kicker, h1, html, year) {
    return head(`${title} | ${BRAND}`, desc, path) + `
<main id="main" class="wrap-narrow about">
  <p class="kicker">${kicker}</p>
  <h1>${h1}</h1>
  ${html}
</main>` + foot(year);
  }

  function renderPress(year) {
    const path = `/press/${PRESS.slug}/`;
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: PRESS.title, description: PRESS.desc, datePublished: PRESS.date, dateModified: PRESS.date, image: [SITE + PRESS.share, SITE + PRESS.img], author: { "@id": SITE + "/#viraj", "@type": "Person", name: "Viraj C. Gajera", url: SITE + "/about/" }, publisher: { "@type": "Person", name: AUTHOR }, mainEntityOfPage: SITE + path, isBasedOn: { "@type": "NewsArticle", headline: "The AI boom's hidden bill is heat", url: PRESS.origUrl, datePublished: PRESS.date, author: { "@type": "Person", name: "Viraj C. Gajera" }, publisher: { "@type": "NewsMediaOrganization", name: PRESS.outlet, url: "https://www.chicagobusiness.com" } }, associatedMedia: { "@type": "MediaObject", contentUrl: SITE + PRESS.pdf, encodingFormat: "application/pdf", name: "Author's copy (PDF)" }, keywords: "AI data centers, data center cooling, cold plates, AI chips, Chicago, thermal management, Viraj Gajera" };
    return head(PRESS.seoTitle, PRESS.desc, path, ld, "article", SITE + PRESS.share) + `
<main id="main" class="wrap-narrow press-page">
  <p class="kicker">As published in Chicago Business</p>
  <h1>${PRESS.title}</h1>
  <p class="post-dek">Every question you ask a chatbot warms a chip somewhere. Multiply that by billions of questions a day, and cooling becomes one of the biggest bets in the AI economy.</p>
  <p class="press-reach"><b>1.8 million+</b> monthly page views on chicagobusiness.com, where this article was published</p>
  <p class="press-meta"><img src="${PRESS.portrait}" width="48" height="48" alt="Viraj C. Gajera"> By <b>Viraj C. Gajera</b> · Chicago Business · ${fmtDate(PRESS.date)}</p>
  <div class="press-actions"><a class="btn" href="${PRESS.origUrl}" target="_blank" rel="noopener">Read the full article</a><a class="btn ghost" href="${PRESS.pdf}" target="_blank" rel="noopener">Author's copy (PDF)</a></div>
  <figure class="press-figure"><a href="${PRESS.pdf}" target="_blank" rel="noopener"><img src="${PRESS.img}" width="900" height="1125" alt="Viraj C. Gajera: The AI boom's hidden bill is heat, Chicago Business, December 22, 2026"></a></figure>
  <div class="prose">
    <h2>Data centers are cooling plants with computers inside</h2>
    <p>An AI data center sells answers, but what it physically produces is heat. That heat has to be carried away around the clock. When it isn't, the chips slow themselves down to stay safe, and the expensive hardware stops delivering what it was bought for.</p>
    <h2>The quiet cost: stranded capital</h2>
    <p>When cooling falls short, nothing dramatic breaks. Chips throttle, operators add extra fans, water or electricity, or racks sit partly empty. In each case, investors end up paying for computing power that never gets used.</p>
    <h2>Three questions before the money moves</h2>
    <ul>
      <li><b>Measure cooling under peak conditions:</b> a full building, the hottest week of the year and the newest chips the tenant plans to install.</li>
      <li><b>Ask what the models cannot see:</b> a good engineering team can say where its estimates are weakest.</li>
      <li><b>Treat waste heat as an asset:</b> heat that would otherwise be thrown away could warm nearby greenhouses, offices or apartments.</li>
    </ul>
    <h2>The research behind it</h2>
    <p>The article draws on ${AUTHOR}'s own work on heat in hardware, including his preprint on <a href="${PRESS.preprint}" target="_blank" rel="noopener">single-phase direct-to-chip cold plates for AI accelerators</a> and his study of how a prediction model for 3D-printed rocket-engine parts can go blind to defects it was never built to see.</p>
  </div>
  <aside class="take" style="--c:var(--amber)"><p class="take-label">Read the full article</p><p>Open the <a href="${PRESS.pdf}" target="_blank" rel="noopener">author's copy (PDF)</a>, or read it on <a href="${PRESS.origUrl}" target="_blank" rel="noopener">chicagobusiness.com</a>. Want to discuss data-center cooling? Email <a href="mailto:${EMAIL}?subject=Chicago%20Business%20article">${EMAIL}</a>.</p></aside>
</main>` + foot(year);
  }

  function renderSubPages(year) {
    const out = {};
    out["subscribe/index.html"] = simplePage("/subscribe/", "Subscribe to the newsletter", `Get the newroboscience newsletter by ${AUTHOR}: new research in robotics, aerospace and biotech, every Monday and Thursday.`, "Newsletter", "Get new research in your inbox",
      `<p class="post-dek">On Monday and Thursday mornings, New York time, ${AUTHOR} sends a short email with the newest ${BRAND} posts, a handful of freshly published papers from around the world, and new concepts from the Ideas Lab.</p>
  <div class="prose"><ul><li>Free, no spam, usually two emails a week.</li><li>Your email is used only to send this newsletter and is never sold or shared.</li><li>Unsubscribe anytime with one click from any email, or on the <a href="/unsubscribe/">unsubscribe page</a>.</li></ul></div>
  ${subForm("sub-email-page")}`, year);
    out["subscribed/index.html"] = simplePage("/subscribed/", "You're subscribed", "Thanks for subscribing.", "Newsletter", "You're on the list",
      `<p class="post-dek">Thanks for subscribing. Your first newsletter will arrive with the next issue, on a Monday or Thursday morning, New York time. If it doesn't show up, check your spam or promotions folder and mark it as safe.</p><a class="btn" href="/">Back to the observatory</a>`, year);
    out["unsubscribe/index.html"] = simplePage("/unsubscribe/", "Unsubscribe", "Unsubscribe from the newroboscience newsletter.", "Newsletter", "Unsubscribe",
      `<p class="post-dek">Sorry to see you go. Enter the email address you subscribed with and you'll be removed before the next issue.</p>
  <form class="sub-form" name="unsubscribe" method="POST" action="/unsubscribed/" data-netlify="true" netlify-honeypot="bot-field">
    <input type="hidden" name="form-name" value="unsubscribe">
    <p class="hp" hidden style="display:none" aria-hidden="true"><label>Do not fill this in <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
    <label class="sr" for="unsub-email">Email address</label>
    <input id="unsub-email" type="email" name="email" required placeholder="you@example.com" autocomplete="email">
    <button class="btn ghost" type="submit">Unsubscribe</button>
  </form>`, year);
    out["unsubscribed/index.html"] = simplePage("/unsubscribed/", "Unsubscribed", "You have been unsubscribed.", "Newsletter", "You're unsubscribed",
      `<p class="post-dek">You won't receive any more newsletters. Changed your mind? You can <a href="/subscribe/">subscribe again</a> anytime.</p>`, year);
    return out;
  }

  function build(stored, assets) {
    { let h = 2166136261; for (const ch of assets.style + assets.app + (assets.cosmosJs || "")) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } ASSET_V = (h >>> 0).toString(36); }
    if (!Array.isArray(stored) || !stored.length) throw new Error("no posts");
    const seen = new Set();
    const posts = stored.map((p, i) => {
      for (const k of ["slug", "field", "date", "title", "dek", "body", "sources", "credit", "tags"]) if (!p[k]) throw new Error(`post ${i} missing ${k}`);
      if (!FIELDS[p.field]) throw new Error(`post ${p.slug}: bad field ${p.field}`);
      if (seen.has(p.slug)) throw new Error(`duplicate slug ${p.slug}`); seen.add(p.slug);
      const words = p.body.reduce((n, b) => n + b[1].split(/\s+/).length, 0);
      return { ...p, tx: `TX-${String(i + 1).padStart(4, "0")}`, url: `/posts/${p.slug}/`, minutes: Math.max(2, Math.round(words / 210)) };
    }).sort((a, b) => (a.date === b.date ? (a.tx < b.tx ? 1 : -1) : a.date < b.date ? 1 : -1));
    const year = posts[0].date.slice(0, 4);
    const out = {};
    const ideas = (assets.ideas || []).map((d, i) => [d, i]).sort((a, b) => (b[0].date || "").localeCompare(a[0].date || "") || b[1] - a[1]).map(x => x[0]);
    const works = researchWorks(assets.profile, assets.research), prof = { ...assets.profile, research: works };
    Object.assign(out, renderResearch(works, year));
    out["index.html"] = renderIndex(posts, ideas, year);
    out["about/index.html"] = renderAbout(posts, ideas, prof, year);
    out["ideas/index.html"] = renderIdeas(ideas, year);
    out["live/index.html"] = renderLive(year);
    if (assets.cosmos) { out["cosmos/index.html"] = renderCosmos(assets.cosmos, year); out["assets/cosmos.js"] = assets.cosmosJs; }
    Object.assign(out, renderSubPages(year));
    out[`press/${PRESS.slug}/index.html`] = renderPress(year);
    for (const p of posts) {
      out[`posts/${p.slug}/index.html`] = renderPost(p, posts, year);
      out[`covers/${p.slug}.svg`] = coverSvg(p);
      out[`covers/${p.slug}-wide.svg`] = coverSvg(p, 1200, 520);
    }
    out["feed.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>${BRAND} by ${AUTHOR}</title><link>${SITE}/</link><description>${TAGLINE}</description><language>en</language>${posts.slice(0, 30).map(p => `<item><title>${esc(p.title)}</title><link>${SITE}${p.url}</link><guid>${SITE}${p.url}</guid>
<pubDate>${rfcDate(p.date)}</pubDate>
<dc:creator>${AUTHOR}</dc:creator><category>${FIELDS[p.field].name}</category><description>${esc(p.dek)}</description></item>`).join("")}
</channel></rss>`;
    const urls = [["/", posts[0].date], ["/about/", posts[0].date], ["/ideas/", [posts[0].date].concat(ideas.map(d => d.date)).sort().pop()], ["/cosmos/", posts[0].date], ["/live/", posts[0].date], ["/viraj-lab/", posts[0].date], ["/subscribe/", posts[0].date], ["/research/", posts[0].date], [`/press/${PRESS.slug}/`, PRESS.date]].concat(works.map(w => [`/research/${w.slug}/`, /^\d{4}-\d{2}-\d{2}$/.test(w.date) ? w.date : posts[0].date])).concat(posts.map(p => [p.url, p.date]));
    out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(([u, d]) => `<url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod></url>`).join("")}</urlset>`;
    out["5b49c399cb50cf75300218faee9e185b.txt"] = "5b49c399cb50cf75300218faee9e185b"; // IndexNow key (Bing, Yandex, Seznam)
    out["robots.txt"] = `User-agent: *\nAllow: /\nDisallow: /_source/\nSitemap: ${SITE}/sitemap.xml\n`;
    out["404.html"] = head(`Signal lost | ${BRAND}`, "Page not found.", "/404") + `<main id="main" class="wrap-narrow about"><p class="kicker">Error 404</p><h1>Signal lost</h1><p class="post-dek">That page drifted out of range.</p><a class="btn" href="/">Return to the observatory</a></main>` + foot(year);
    // Utility pages (thank-you, unsubscribe, 404) add nothing to search: keep them out of Google's index
    for (const k of ["subscribed/index.html", "unsubscribe/index.html", "unsubscribed/index.html", "404.html"]) {
      out[k] = out[k].replace(/<meta name="robots" content="[^"]*">\n<link rel="canonical" href="[^"]*">/, '<meta name="robots" content="noindex, follow">');
    }
    out["favicon.svg"] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#05080f"/><ellipse cx="16" cy="16" rx="12" ry="5" fill="none" stroke="#5cd3ff" stroke-width="2" transform="rotate(-30 16 16)"/><circle cx="16" cy="16" r="4" fill="#ffb547"/><circle cx="26" cy="10" r="2" fill="#79f2b0"/></svg>`;
    out["netlify.toml"] = `[[headers]]\n  for = "/assets/*"\n  [headers.values]\n    Cache-Control = "public, max-age=3600"\n`;
    out["_redirects"] = `https://newroboscience.netlify.app/* https://newroboscience.com/:splat 301!\nhttp://newroboscience.netlify.app/* https://newroboscience.com/:splat 301!\n`;
    out["assets/style.css"] = assets.style;
    out["assets/app.js"] = assets.app;
    if (assets.virajLab) out["viraj-lab/index.html"] = assets.virajLab;
    out["_source/posts.json"] = JSON.stringify(stored, null, 1);
    return out;
  }

  const api = { build, FIELDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.NRS = api;

  // CLI: node build.js <posts.json> <outDir>
  if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
    const fs = require("fs"), path = require("path"), here = __dirname;
    const [postsPath = path.join(here, "../content/posts.json"), outDir = path.join(here, "../dist")] = process.argv.slice(2);
    const files = build(JSON.parse(fs.readFileSync(postsPath, "utf8")), {
      style: fs.readFileSync(path.join(here, "style.css"), "utf8"), app: fs.readFileSync(path.join(here, "app.js"), "utf8"), profile: JSON.parse(fs.readFileSync(path.join(here, "../content/profile.json"), "utf8")), ideas: JSON.parse(fs.readFileSync(path.join(here, "../content/ideas.json"), "utf8")), research: fs.existsSync(path.join(here, "../content/research.json")) ? JSON.parse(fs.readFileSync(path.join(here, "../content/research.json"), "utf8")) : [], cosmos: fs.readFileSync(path.join(here, "cosmos.html"), "utf8"), cosmosJs: fs.readFileSync(path.join(here, "cosmos.js"), "utf8"), virajLab: fs.readFileSync(path.join(here, "viraj-lab.html"), "utf8"),
    });
    fs.rmSync(outDir, { recursive: true, force: true });
    for (const [rel, txt] of Object.entries(files)) { const p = path.join(outDir, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, txt); }
    const staticDir = path.join(here, "../content/static"); // binary files (PDF, images) copied as-is
    if (fs.existsSync(staticDir)) fs.cpSync(staticDir, outDir, { recursive: true });
    console.log(`Built ${Object.keys(files).length} files into ${outDir}`);
  }
})(typeof window !== "undefined" ? window : globalThis);
