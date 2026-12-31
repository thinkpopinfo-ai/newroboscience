// Cosmos Live: channel switching and public space data, fetched in the visitor's browser
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TZ = "America/New_York";
  const when = (d, o) => new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short", day: "numeric", hour: "numeric", minute: "2-digit", ...o }).format(d) + " New York time";
  // NOAA and NeoWs times are UTC but carry no zone
  const utc = s => new Date(/Z$|[+-]\d\d:?\d\d$/.test(s) ? s : s.replace(" ", "T") + "Z");
  const store = { get(k, age) { try { const v = JSON.parse(localStorage.getItem(k)); return v && Date.now() - v.t < age ? v.d : null; } catch (e) { return null; } }, set(k, d) { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch (e) {} } };
  async function get(url) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
  }

  // Channels
  const chans = [...document.querySelectorAll(".cos-chan button")];
  chans.forEach(b => b.addEventListener("click", () => {
    chans.forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    const old = $("cos-if"), f = old.cloneNode(false), title = b.querySelector("b").textContent;
    f.src = b.dataset.src + (b.dataset.src.includes("youtube.com") ? "&autoplay=1&mute=1" : ""); f.title = title; old.replaceWith(f);
    $("cos-title").textContent = title; $("cos-desc").textContent = b.dataset.desc; $("cos-src").href = b.dataset.link;
    $("cos-tag").textContent = b.dataset.tag; $("cos-tag").classList.toggle("live-t", b.dataset.tag.startsWith("Live"));
    $("cos-frame").classList.toggle("tall", !b.dataset.src.includes("youtube.com"));
    if (innerWidth < 900) $("cos-frame").scrollIntoView({ behavior: "smooth", block: "center" });
  }));
  const fr = $("cos-frame");
  if (fr.requestFullscreen) $("cos-full").addEventListener("click", () => fr.requestFullscreen().catch(() => {})); else $("cos-full").hidden = true;

  // Upcoming broadcasts disappear once they are over
  const nx = $("cos-next");
  nx.querySelectorAll("li").forEach(li => { if (Date.now() > Date.parse(li.dataset.end)) li.remove(); });
  nx.hidden = !nx.querySelector("li");

  // Run each data section only when it comes near the screen
  const lazy = (id, fn) => {
    const el = $(id);
    if (!("IntersectionObserver" in window)) return fn();
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: "400px" });
    io.observe(el);
  };

  // Space station globe
  lazy("iss", () => {
    const cv = $("iss-globe"), ctx = cv.getContext("2d"), rad = Math.PI / 180;
    let land = [], path = [], pos = null, visible = true;
    const proj = (lon, lat, R, c) => {
      const l = (lon - pos.longitude) * rad, p = lat * rad, p0 = pos.latitude * 0.6 * rad;
      const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
      return [c + R * Math.cos(p) * Math.sin(l), c - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), z];
    };
    function draw() {
      if (!pos) return;
      const s = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 2);
      cv.width = cv.height = s * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const c = s / 2, R = s * 0.45;
      const g = ctx.createRadialGradient(c - R * .4, c - R * .4, R * .1, c, c, R);
      g.addColorStop(0, "#16406b"); g.addColorStop(1, "#081426");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fill(); ctx.strokeStyle = "#5cd3ff66"; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.clip();
      ctx.fillStyle = "#2f7a5c"; ctx.strokeStyle = "#79f2b0aa"; ctx.lineWidth = .7;
      for (const poly of land) {
        const pts = poly.map(q => proj(q[0], q[1], R, c));
        if (!pts.some(q => q[2] > 0)) continue;
        ctx.beginPath();
        // Points behind the globe are pushed out to its edge so shapes close cleanly
        pts.forEach((q, i) => { let x = q[0], y = q[1]; if (q[2] < 0) { const h = Math.hypot(x - c, y - c) || 1; x = c + (x - c) / h * R; y = c + (y - c) / h * R; } i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#ffb547";
      path.forEach(q => { const p = proj(q.longitude, q.latitude, R * 1.03, c); if (p[2] > 0) { ctx.beginPath(); ctx.arc(p[0], p[1], 2, 0, 7); ctx.fill(); } });
      const p = proj(pos.longitude, pos.latitude, R * 1.03, c);
      ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.font = "600 13px system-ui"; ctx.fillText("ISS", p[0] + 11, p[1] + 4);
    }
    // Fill the gaps between the ten known points by moving along the globe between them
    const xyz = q => { const a = q.latitude * rad, b = q.longitude * rad; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
    function smooth(pts) {
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = xyz(pts[i]), b = xyz(pts[i + 1]), w = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
        for (let k = 0; k < 8; k++) { const t = k / 8, u = w ? Math.sin((1 - t) * w) / Math.sin(w) : 1, v = w ? Math.sin(t * w) / Math.sin(w) : 0, m = a.map((n, j) => n * u + b[j] * v); out.push({ latitude: Math.asin(m[2]) / rad, longitude: Math.atan2(m[1], m[0]) / rad }); }
      }
      return out;
    }
    async function track() {
      const now = Math.floor(Date.now() / 1000), ts = Array.from({ length: 10 }, (_, i) => now + i * 600).join(",");
      try { path = smooth(await get("https://api.wheretheiss.at/v1/satellites/25544/positions?timestamps=" + ts)); draw(); } catch (e) {}
    }
    async function tick() {
      if (document.hidden || !visible) return;
      try {
        pos = await get("https://api.wheretheiss.at/v1/satellites/25544");
        const la = pos.latitude, lo = pos.longitude;
        $("iss-pos").textContent = `${Math.abs(la).toFixed(1)}° ${la < 0 ? "S" : "N"}, ${Math.abs(lo).toFixed(1)}° ${lo < 0 ? "W" : "E"}`;
        $("iss-alt").textContent = `${Math.round(pos.altitude)} km (${Math.round(pos.altitude * .621371)} mi)`;
        $("iss-vel").textContent = `${Math.round(pos.velocity).toLocaleString("en-US")} km/h (${Math.round(pos.velocity * .621371).toLocaleString("en-US")} mph)`;
        $("iss-vis").textContent = pos.visibility === "daylight" ? "Sunlight" : "Earth's shadow";
        draw();
      } catch (e) { if (!pos) $("iss-pos").textContent = "Position unavailable right now"; }
    }
    fetch("/assets/land.json").then(r => r.json()).then(j => { land = j; draw(); }).catch(() => {});
    if ("IntersectionObserver" in window) new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; }).observe(cv);
    tick().then(track); setInterval(tick, 10000); setInterval(track, 600000); addEventListener("resize", draw);
  });

  // Sun
  const sunImg = $("sun-img");
  const setSun = b => {
    document.querySelectorAll("[data-sun]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    sunImg.src = `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_1024_${b.dataset.sun}.jpg?t=${Math.floor(Date.now() / 9e5)}`;
    $("sun-t").textContent = b.dataset.t; $("sun-48").href = "https://sdo.gsfc.nasa.gov/data/latest48.php?q=" + (/^\d/.test(b.dataset.sun) ? b.dataset.sun : "0171");
  };
  document.querySelectorAll("[data-sun]").forEach(b => b.addEventListener("click", () => setSun(b)));
  sunImg.addEventListener("error", () => { $("sun-cap").innerHTML = 'The latest image is unavailable right now. See it at <a href="https://sdo.gsfc.nasa.gov/data/" target="_blank" rel="noopener">NASA SDO</a>.'; });
  lazy("sun", async () => {
    get("https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json").then(j => {
      const r = Array.isArray(j) ? j[j.length - 1] : j, v = +(r.proton_speed ?? r.WindSpeed);
      $("wind").textContent = v > 0 ? `${v} km/s` : "Unavailable";
      if (v > 0 && r.time_tag) $("wind").title = "Measured " + when(utc(r.time_tag));
    }).catch(() => { $("wind").textContent = "Unavailable"; });
    try {
      let j = await get("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json");
      const rows = (Array.isArray(j[0]) ? j.slice(1).map(r => ({ time_tag: r[0], Kp: r[1] })) : j).filter(r => r.Kp != null && isFinite(+r.Kp)).slice(-32);
      const last = rows[rows.length - 1], k = +last.Kp;
      $("kp").textContent = `${k.toFixed(1)}, ${k >= 5 ? "storm" : k >= 4 ? "active" : "quiet to unsettled"}`;
      $("kp-chart").innerHTML = rows.map(r => `<i class="${+r.Kp >= 5 ? "s" : +r.Kp >= 4 ? "a" : ""}" style="height:${Math.max(4, +r.Kp / 9 * 100)}%" title="Kp ${(+r.Kp).toFixed(1)}, ${esc(when(utc(r.time_tag)))}"></i>`).join("") + `<span>${esc(when(utc(rows[0].time_tag), { hour: undefined, minute: undefined }).replace(" New York time", ""))}</span><span>Latest reading</span>`;
    } catch (e) { $("kp").textContent = "Unavailable"; }
  });

  // Mars
  lazy("mars", async () => {
    try {
      const j = await get("https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020&feedtype=json&num=60&page=0&order=sol+desc");
      const NAMES = [[/^NAVCAM/, "Navigation camera"], [/^MCZ/, "Mastcam-Z"], [/^SUPERCAM/, "SuperCam"], [/HAZCAM/, "Hazard camera"], [/^SHERLOC|WATSON/, "SHERLOC / WATSON"], [/^SKYCAM/, "Sky camera"], [/^PIXL/, "PIXL"], [/^CACHECAM/, "Cache camera"], [/HELI/, "Ingenuity helicopter"]];
      const seen = {}, pick = [];
      for (const im of j.images || []) {
        const inst = (im.camera && im.camera.instrument) || "", u = im.image_files && (im.image_files.medium || im.image_files.small);
        if (!/^https:\/\/mars\.nasa\.gov\//.test(u || "") || (im.sample_type && im.sample_type !== "Full")) continue;
        // One frame per camera and moment, at most three per camera
        const key = inst + "|" + im.date_taken_utc; if (seen[key] || (seen[inst] || 0) >= 3) continue;
        seen[key] = 1; seen[inst] = (seen[inst] || 0) + 1; pick.push({ u, inst, im }); if (pick.length === 8) break;
      }
      if (!pick.length) throw new Error("none");
      $("mars-grid").innerHTML = pick.map(({ u, inst, im }) => { const n = (NAMES.find(x => x[0].test(inst)) || [0, inst])[1], full = /^https:\/\//.test(im.link || "") ? im.link : u; return `<a href="${esc(full)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Mars, seen by Perseverance's ${esc(n)}" loading="lazy" referrerpolicy="no-referrer"><span><b>${esc(n)}</b>Sol ${esc(im.sol)} · ${esc(when(utc(im.date_taken_utc)))}</span></a>`; }).join("");
      $("mars-note").textContent = `Raw photos from the Perseverance rover, as they reach Earth. The newest are from Martian day (sol) ${pick[0].im.sol}.`;
    } catch (e) { $("mars-grid").innerHTML = '<p class="radar-msg">The photo feed is unavailable right now. Use the link below to see the newest images at NASA.</p>'; }
  });

  // Asteroids (cached for the day; the public key allows only a few requests per visitor)
  lazy("asteroids", async () => {
    const day = d => d.toISOString().slice(0, 10), a = new Date(), b = new Date(+a + 6 * 864e5), key = "neo-" + day(a);
    try {
      let list = store.get(key, 12 * 36e5);
      if (!list) {
        const j = await get(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${day(a)}&end_date=${day(b)}&api_key=DEMO_KEY`);
        list = Object.values(j.near_earth_objects).flat().map(n => { const c = n.close_approach_data[0], m = n.estimated_diameter.meters; return { n: n.name, u: n.nasa_jpl_url, t: +c.epoch_date_close_approach, ld: +c.miss_distance.lunar, km: +c.miss_distance.kilometers, v: +c.relative_velocity.kilometers_per_second, lo: m.estimated_diameter_min, hi: m.estimated_diameter_max }; });
        store.set(key, list);
      }
      const rows = list.filter(n => n.t > Date.now() - 36e5 && isFinite(n.ld)).sort((x, y) => x.ld - y.ld).slice(0, 8).sort((x, y) => x.t - y.t);
      if (!rows.length) throw new Error("none");
      const km = x => x >= 1e6 ? (x / 1e6).toFixed(1) + " million km" : Math.round(x / 1000) * 1000 >= 1e6 ? "1.0 million km" : (Math.round(x / 1000) * 1000).toLocaleString("en-US") + " km";
      $("neo").innerHTML = `<table><thead><tr><th>Asteroid</th><th>Closest pass</th><th>Distance</th><th>Estimated size</th><th>Speed</th></tr></thead><tbody>` + rows.map(n => `<tr><th scope="row"><a href="${/^https?:\/\/ssd\.jpl\.nasa\.gov\//.test(n.u) ? esc(n.u) : "https://cneos.jpl.nasa.gov/ca/"}" target="_blank" rel="noopener">${esc(n.n.replace(/^\((.*)\)$/, "$1"))}</a></th><td data-l="Closest pass">${esc(when(new Date(n.t)))}</td><td data-l="Distance">${n.ld.toFixed(1)} LD (${km(n.km)})</td><td data-l="Estimated size">${Math.round(n.lo)}–${Math.round(n.hi)} m</td><td data-l="Speed">${n.v.toFixed(1)} km/s</td></tr>`).join("") + "</tbody></table>";
    } catch (e) { $("neo").innerHTML = '<p class="radar-msg">Asteroid data is unavailable right now. See the official table at <a href="https://cneos.jpl.nasa.gov/ca/" target="_blank" rel="noopener">NASA/JPL CNEOS</a>.</p>'; }
  });

  // Earth
  lazy("earth", () => {
    get("https://epic.gsfc.nasa.gov/api/natural").then(j => {
      const e = j[j.length - 1], [y, m, d] = e.date.slice(0, 10).split("-"), img = $("epic");
      img.onerror = () => { img.hidden = true; $("epic-cap").textContent = "The full-Earth photo is unavailable right now."; };
      img.src = `https://epic.gsfc.nasa.gov/archive/natural/${y}/${m}/${d}/jpg/${encodeURIComponent(e.image)}.jpg`; img.hidden = false;
      $("epic-cap").textContent = `The whole sunlit Earth from about 1.5 million km away, taken ${when(utc(e.date), { year: "numeric" })}. NASA EPIC team / DSCOVR. New photos usually arrive a day or more later.`;
    }).catch(() => { $("epic-cap").textContent = "The full-Earth photo is unavailable right now."; });
    get("https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=14&limit=120").then(j => {
      const by = {};
      (j.events || []).forEach(e => { const c = e.categories[0], g = e.geometry[e.geometry.length - 1]; if (c && g) (by[c.title] = by[c.title] || []).push({ t: e.title, d: utc(g.date), u: e.sources && e.sources[0] && e.sources[0].url }); });
      // Storms and volcanoes first, then up to three from each remaining group
      const order = ["Severe Storms", "Volcanoes"], names = Object.keys(by).sort((a, b) => (order.indexOf(b) - order.indexOf(a)) || a.localeCompare(b));
      const li = names.flatMap(n => by[n].sort((a, b) => b.d - a.d).slice(0, n === "Wildfires" ? 3 : 4).map(e => `<li><b>${esc(e.t)}</b><span>${esc(n)} · ${esc(when(e.d, { hour: undefined, minute: undefined }).replace(" New York time", ""))}</span></li>`)).slice(0, 10);
      $("eonet").innerHTML = li.join("") || "<li>No new events in the last two weeks.</li>";
    }).catch(() => { $("eonet").innerHTML = "<li>The event list is unavailable right now.</li>"; });
  });
})();
