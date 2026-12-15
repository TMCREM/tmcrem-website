/* Home page layouts for the five design options. Each receives H (helpers and content from app.js).
   The design is chosen by <html data-design="..."> in index.html. */
window.HOMES = {};
{
const words = H => (H.S.church.tagline[H.lang] || H.S.church.tagline.en).split("|").map(w => w.trim());
const time = (H, s) => H.fmtRange(s.start, s.end);
const tel = H => H.S.contact.phone ? `tel:${H.esc(H.S.contact.phone.replace(/\s/g, ""))}` : "#contact";
const wa = H => H.S.contact.whatsapp ? `https://wa.me/${H.esc(H.S.contact.whatsapp)}` : "#contact";
const svcNote = H => `<p class="small" style="margin-top:14px">${H.t("timeNote")} ${H.t("pending_sunday")}</p>`;
const logo = (cls, size = 360) => `<img class="${cls}" src="images/logo-360.webp" width="${size}" height="${size}" alt="TMCREM logo: a white dove over the globe">`;
const ctas = H => `<a class="btn gold" href="#visit">${H.t("ctaVisit")}</a><a class="btn" href="#live">${H.t("ctaWatch")}</a><a class="btn ghost" href="#give">${H.t("ctaGive")}</a>`;
const tickets = H => H.S.services.length ? `<div class="tickets">${H.S.services.map(s => `<article class="ticket"><span class="d">${H.L(s.tag) || H.L(s.day)}</span><h3>${H.L(s.name)}</h3><p>${H.L(s.day)}</p><span class="tm">${time(H, s)}</span></article>`).join("")}</div>${svcNote(H)}` : H.servicesList();

/* 1. Adire and gold */
HOMES.adire = H => {
  const w = words(H), S = H.S;
  const ring = "THE MISSION OF CHRIST REDEEMER MINISTRY INT'L · IBADAN · " + S.church.tagline.en.replace(/\s*\|\s*/g, " · ") + " · ";
  return `
  <section class="hero" aria-labelledby="h1"><div class="in">
    <div>
      <p class="kicker rise">${H.t("welcome")}</p>
      <h1 id="h1" class="rise">${H.L(S.church.name)}</h1>
      <p class="lead rise">${H.t("heroLead")}</p>
      <p class="addr rise">${H.pin}<span>${H.esc(S.church.address)}</span></p>
      <div class="actions rise">${ctas(H)}</div>
    </div>
    <div class="seal"><div class="halo"></div>
      <svg class="ring" viewBox="0 0 460 460" aria-hidden="true"><defs><path id="ringpath" d="M230,230 m-206,0 a206,206 0 1,1 412,0 a206,206 0 1,1 -412,0"/></defs>
        <circle cx="230" cy="230" r="224" fill="none" stroke="#D4AF37" stroke-width="1.5" stroke-dasharray="2 7"/>
        <text><textPath href="#ringpath" textLength="1290" lengthAdjust="spacing">${H.esc(ring)}</textPath></text></svg>
      ${logo("")}</div>
  </div></section>
  <div class="ribbon" aria-hidden="true"><div class="track">${Array(8).fill(w).flat().map(x => `<span>${H.esc(x)}</span>`).join("")}</div></div>
  ${H.announcements()}
  <section class="band alt" aria-labelledby="svc-h"><div>
    <div class="head"><h2 id="svc-h">${H.t("servicesTitle")}</h2><a class="btn ghost sm" href="#services">${H.t("seeAll")} →</a></div>${tickets(H)}</div></section>
  <section class="pillars" aria-label="${H.L(S.church.tagline)}">
    <a class="pillar" href="#services"><b>${H.esc(w[0])}</b><span>${H.t("pillarWorship")}</span></a>
    <a class="pillar" href="#sermons"><b>${H.esc(w[1])}</b><span>${H.t("pillarWord")}</span></a>
    <a class="pillar" href="#contact"><b>${H.esc(w[2])}</b><span>${H.t("pillarPower")}</span></a>
  </section>
  <section class="band" aria-labelledby="find-h"><div class="landmark">
    <div><p class="kicker" style="color:var(--blue)">${H.t("findUs")}</p><h2 id="find-h" class="big">${H.L(S.church.landmark)}</h2></div>
    <div><p class="lead" style="color:var(--ink)">${H.esc(S.church.address)}</p>
      <div class="actions">${H.ext(S.church.mapsUrl, H.t("directions"), "btn")}<a class="btn ghost" href="${tel(H)}">${H.t("callPastor")}: ${H.esc(S.contact.phone)}</a></div></div>
  </div></section>
  <section class="band giveband" aria-labelledby="give-h"><div class="two" style="align-items:center">
    <div><h2 id="give-h">${H.t("giveTitle")}</h2><p>${H.t("giveText")}</p></div>
    <div><p style="margin:0;font-weight:700">${H.esc(S.giving.method)} · ${H.esc(S.giving.accountName)}</p><span class="num">${H.esc(S.giving.accountNumber)}</span>
      <div class="actions"><a class="btn" href="#give">${H.t("giveHow")}</a></div></div>
  </div></section>
  <section class="band navy" aria-labelledby="fol-h"><div class="two" style="align-items:center">
    <div><h2 id="fol-h">${H.t("watchTitle")}</h2><p class="lead">${H.t("watchText")}</p></div><div class="chips">${H.socialsChips()}</div></div></section>`;
};

/* 2. Editorial: a Sunday paper */
HOMES.editorial = H => {
  const w = words(H), S = H.S;
  return `
  <section class="ed-hero" aria-labelledby="h1"><div class="ed-wrap">
    <div class="ed-dateline"><span>${H.L(S.church.landmark)}, Ibadan</span><span>${H.L(S.church.tagline)}</span><a href="${tel(H)}">${H.esc(S.contact.phone || "")}</a></div>
    <h1 id="h1" class="ed-title rise">${H.L(S.church.name)}</h1>
    <div class="ed-cols">
      <div class="ed-intro rise"><p class="ed-drop">${H.t("heroLead")}</p><p>${H.esc(S.church.address)}</p><div class="actions">${ctas(H)}</div></div>
      <figure class="ed-fig rise">${logo("ed-logo")}<figcaption>${H.t("founders")}: ${H.L(S.church.founders)}</figcaption></figure>
      <aside class="ed-side rise" aria-labelledby="wk-h"><h2 id="wk-h">${H.t("weekTitle")}</h2>
        ${S.services.length ? `<ol class="ed-times">${S.services.map(s => `<li><b>${H.L(s.name)}</b><span>${H.L(s.day)}</span><span>${time(H, s)}</span></li>`).join("")}</ol>` : H.servicesList()}
        <p class="small">${H.t("timeNote")}</p></aside>
    </div>
  </div></section>
  <section class="ed-quote" aria-label="${H.L(S.church.tagline)}"><div class="ed-wrap">${w.map(x => `<span>${H.esc(x)}.</span>`).join("")}</div></section>
  ${H.announcements()}
  <section class="band" aria-labelledby="dp-h"><div>
    <div class="head"><h2 id="dp-h">${H.t("deptTitle")}</h2><a class="btn ghost sm" href="#departments">${H.t("seeAll")} →</a></div>
    <div class="ed-depts">${S.departments.map(d => `<article><h3>${H.L(d.name)}</h3>${H.has(d.description) ? `<p>${H.L(d.description)}</p>` : ""}<a href="#departments">${H.t("getInvolved")} →</a></article>`).join("")}</div>
    <p class="small"><span class="badge-demo">${H.t("demoBadge")}</span></p></div></section>
  <section class="band alt"><div class="ed-split">
    <div><h2>${H.t("findUs")}</h2><p class="lead" style="color:var(--ink)">${H.esc(S.church.address)}</p>${H.ext(S.church.mapsUrl, H.t("directions"), "btn")}</div>
    <div><h2>${H.t("giveTitle")}</h2><p>${H.t("giveText")}</p><p class="ed-acct"><span>${H.esc(S.giving.method)}</span><b>${H.esc(S.giving.accountNumber)}</b><span>${H.esc(S.giving.accountName)}</span></p><a class="btn" href="#give">${H.t("giveHow")}</a></div>
    <div><h2>${H.t("watchTitle")}</h2><p>${H.t("watchText")}</p><div class="chips">${H.socialsChips()}</div></div>
  </div></section>`;
};

/* 3. Sunrise: radiant light over Ibadan */
HOMES.sunrise = H => {
  const S = H.S;
  const next = S.services[0];
  return `
  <section class="sr-hero" aria-labelledby="h1">
    <div class="sr-rays" aria-hidden="true"></div>
    <div class="sr-in">
      <div class="sr-logo rise">${logo("")}</div>
      <p class="sr-tag rise">${H.L(S.church.tagline)}</p>
      <h1 id="h1" class="rise">${H.L(S.church.name)}</h1>
      <p class="lead rise">${H.t("heroLead")}</p>
      <div class="actions rise" style="justify-content:center">${ctas(H)}</div>
    </div>
    <svg class="sr-hill" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true"><path d="M0 140V80C240 20 480 0 720 34S1200 104 1440 46V140Z" fill="#fff"/><path d="M0 140V104C300 60 560 56 760 76S1180 120 1440 90V140Z" fill="#F1F5FF" opacity=".6"/></svg>
  </section>
  <section class="sr-float" aria-label="${H.t("ctaVisit")}"><div class="sr-cards">
    <a class="sr-card" href="#services"><small>${H.t("servicesTitle")}</small><b>${next ? H.L(next.name) : H.t("servicesTitle")}</b><span>${next ? H.L(next.day) + " · " + time(H, next) : ""}</span></a>
    <a class="sr-card" href="#live"><small>${H.t("watchTitle")}</small><b>YouTube · Facebook</b><span>${H.t("nav_live")} →</span></a>
    <a class="sr-card" href="#give"><small>${H.t("giveTitle")} · ${H.esc(S.giving.method)}</small><b>${H.esc(S.giving.accountNumber)}</b><span>${H.esc(S.giving.accountName)}</span></a>
    <a class="sr-card" href="${tel(H)}"><small>${H.t("phoneLabel")}</small><b>${H.esc(S.contact.phone || "")}</b><span>${H.t("callPastor")} →</span></a>
  </div></section>
  ${H.announcements()}
  <section class="band" aria-labelledby="svc-h"><div>
    <h2 id="svc-h" style="text-align:center">${H.t("weekTitle")}</h2>
    <ol class="sr-line">${S.services.map(s => `<li><span class="sr-day">${H.L(s.tag)}</span><b>${H.L(s.name)}</b><span>${H.L(s.day)}</span><span class="sr-tm">${time(H, s)}</span></li>`).join("")}</ol>
    <p class="small" style="text-align:center">${H.t("timeNote")} ${H.t("pending_sunday")}</p></div></section>
  <section class="band alt" aria-labelledby="dp-h"><div>
    <h2 id="dp-h" style="text-align:center">${H.t("deptLead")}</h2>
    <div class="grid">${S.departments.map(d => `<article class="card sr-dept"><h3>${H.L(d.name)}</h3>${H.has(d.description) ? `<p>${H.L(d.description)}</p>` : ""}<a class="btn sm ghost" href="#departments">${H.t("getInvolved")}</a></article>`).join("")}</div>
    <p class="small" style="text-align:center;margin-top:12px"><span class="badge-demo">${H.t("demoBadge")}</span></p></div></section>
  <section class="band sr-cta"><div style="text-align:center">
    <h2>${H.t("visitTitle")}</h2><p class="lead" style="margin-inline:auto">${H.esc(S.church.address)}</p>
    <div class="actions" style="justify-content:center">${H.ext(S.church.mapsUrl, H.t("directions"), "btn")}<a class="btn ghost" href="${wa(H)}" target="_blank" rel="noopener">${H.t("whatsapp")}</a></div></div></section>`;
};

/* 4. Bold blocks: a poster grid */
HOMES.blocks = H => {
  const w = words(H), S = H.S;
  return `
  <section class="bk-grid" aria-labelledby="h1">
    <div class="bk bk-name"><p class="bk-k">${H.t("welcome")}</p><h1 id="h1">${H.L(S.church.name)}</h1><div class="actions">${ctas(H)}</div></div>
    <div class="bk bk-logo">${logo("")}</div>
    <a class="bk bk-w1" href="#services"><b>${H.esc(w[0])}</b><span>${H.t("pillarWorship")} →</span></a>
    <a class="bk bk-w2" href="#sermons"><b>${H.esc(w[1])}</b><span>${H.t("pillarWord")} →</span></a>
    <a class="bk bk-w3" href="#contact"><b>${H.esc(w[2])}</b><span>${H.t("pillarPower")} →</span></a>
    <div class="bk bk-addr"><p class="bk-k">${H.t("findUs")}</p><p class="bk-big">${H.L(S.church.landmark)}</p><p>${H.esc(S.church.address)}</p>${H.ext(S.church.mapsUrl, H.t("directions"), "btn")}</div>
    <a class="bk bk-call" href="${tel(H)}"><p class="bk-k">${H.t("phoneLabel")}</p><b>${H.esc(S.contact.phone || "")}</b></a>
    <a class="bk bk-give" href="#give"><p class="bk-k">${H.t("giveTitle")} · ${H.esc(S.giving.method)}</p><b>${H.esc(S.giving.accountNumber)}</b><span>${H.esc(S.giving.accountName)}</span></a>
  </section>
  ${H.announcements()}
  <section class="band" aria-labelledby="svc-h"><div>
    <h2 id="svc-h" class="bk-h">${H.t("servicesTitle")}</h2>
    <div class="bk-rows">${S.services.map((s, i) => `<div class="bk-row"><span class="bk-day">${H.L(s.tag)}</span><span><b>${H.L(s.name)}</b><br>${H.L(s.day)}</span><span class="bk-tm">${time(H, s)}</span></div>`).join("")}</div>
    ${svcNote(H)}</div></section>
  <section class="band bk-socials"><div class="two" style="align-items:center"><h2 class="bk-h" style="margin:0">${H.t("watchTitle")}</h2><div class="chips">${H.socialsChips()}</div></div></section>`;
};

/* 5. Night vigil: candlelight on deep navy */
HOMES.night = H => {
  const S = H.S;
  return `
  <section class="nv-hero" aria-labelledby="h1">
    <div class="nv-stars" aria-hidden="true"></div>
    <div class="nv-in">
      <div class="nv-glow rise">${logo("")}</div>
      <div>
        <p class="kicker rise">${H.L(S.church.tagline)}</p>
        <h1 id="h1" class="rise">${H.L(S.church.name)}</h1>
        <p class="lead rise">${H.t("heroLead")}</p>
        <div class="actions rise">${ctas(H)}</div>
      </div>
    </div>
  </section>
  ${H.announcements()}
  <section class="band nv-week" aria-labelledby="svc-h"><div class="two">
    <div><p class="kicker">${H.t("servicesTitle")}</p><h2 id="svc-h">${H.t("weekTitle")}</h2><p class="lead">${H.t("timeNote")} ${H.t("pending_sunday")}</p></div>
    <ol class="nv-line">${S.services.map(s => `<li><b>${H.L(s.name)}</b><span>${H.L(s.day)}</span><span class="nv-tm">${time(H, s)}</span></li>`).join("")}</ol>
  </div></section>
  <section class="band nv-pray" aria-labelledby="pr-h"><div class="two" style="align-items:center">
    <div><p class="kicker">${H.esc(words(H)[2])}</p><h2 id="pr-h">${H.t("formPrayer")}</h2></div>
    <div class="actions"><a class="btn gold" href="#contact">${H.t("formPrayer")}</a><a class="btn ghost" href="${wa(H)}" target="_blank" rel="noopener">${H.t("whatsapp")}: ${H.esc(S.contact.phone || "")}</a></div>
  </div></section>
  <section class="band nv-give" aria-labelledby="give-h"><div class="nv-acct">
    <p class="kicker">${H.t("giveTitle")} · ${H.esc(S.giving.method)}</p><h2 id="give-h">${H.esc(S.giving.accountNumber)}</h2><p class="lead">${H.esc(S.giving.accountName)}</p>
    <a class="btn gold" href="#give">${H.t("giveHow")}</a></div></section>
  <section class="band nv-find" aria-labelledby="find-h"><div class="two" style="align-items:center">
    <div><h2 id="find-h">${H.L(S.church.landmark)}</h2><p class="lead">${H.esc(S.church.address)}</p>${H.ext(S.church.mapsUrl, H.t("directions"), "btn")}</div>
    <div class="chips">${H.socialsChips()}</div></div></section>`;
};
}
