/* TMCREM website: renders pages from the content/*.json files (edited in the separate TMCREM admin site, folder tmcrem-admin/)
   and the interface words in js/strings.js. No build step needed. */
const CONTENT_FILES = ["general", "services", "about", "visit", "departments", "events", "sermons", "announcements", "live", "giving", "gallery", "devotions", "popup", "push"];
const startSite = () => {
const S = window.SITE, STR = window.STRINGS;
const LANG_KEY = "tmcrem-lang";
let lang = "en";
try { lang = localStorage.getItem(LANG_KEY) || (navigator.language || "").toLowerCase().startsWith("yo") && "yo" || "en"; } catch (e) {}
if (!STR[lang]) lang = "en";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = k => esc(STR[lang][k] ?? STR.en[k] ?? k);
const L = o => esc(o == null ? "" : typeof o === "string" ? o : (o[lang] || o.en || ""));
const ext = (href, text, cls = "chip") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
const pending = key => `<div class="pending"><strong>${t("pendingTitle")}</strong><p>${t(key)}</p></div>`;
const demoTag = () => `<span class="badge-demo">${t("demoBadge")}</span>`;
const has = v => !!v && (typeof v === "string" ? v.trim() !== "" : !!((v.en || "").trim() || (v.yo || "").trim()));
const orPending = (val, key) => has(val) ? `${val.demo ? demoTag() : ""}<p>${L(val)}</p>` : pending(key);

/* Ibadan time helpers. Dates/times in content are already Ibadan local time. */
const TZ = S.church.timeZone;
const locale = () => (lang === "yo" ? "yo-NG" : "en-NG");
const toDate = (d, tm = "00:00") => new Date(`${d}T${tm}:00+01:00`);
const fmtDate = (d, tm) => { try { return toDate(d, tm).toLocaleDateString(locale(), { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }); } catch (e) { return d; } };
const fmtTime = tm => { try { return toDate("2026-01-01", tm).toLocaleTimeString(locale(), { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }) + " WAT"; } catch (e) { return tm + " WAT"; } };
const fmtRange = (a, b) => {
  const x = fmtTime(a);
  if (!b) return x;
  const y = fmtTime(b), sa = x.replace(/ WAT$/, ""), m = sa.match(/\s(\S+)$/), n = y.replace(/ WAT$/, "").match(/\s(\S+)$/);
  return `${m && n && m[1] === n[1] ? sa.slice(0, -m[0].length) : sa} – ${y}`;
};

const pin = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" fill="#D4AF37"/></svg>`;

/* Illustration: sunrise over Ibadan's rooftops, with a cross. Decorative. */
const heroArt = `<svg viewBox="0 0 640 430" role="img" aria-label="Illustration: sunrise over the rooftops of Ibadan with a cross on a hill">
<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1F5B"/><stop offset=".55" stop-color="#123BC5"/><stop offset="1" stop-color="#e9c75a"/></linearGradient>
 <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6"/><stop offset=".6" stop-color="#D4AF37"/><stop offset="1" stop-color="#D4AF37" stop-opacity="0"/></radialGradient>
<clipPath id="clip"><rect width="640" height="430" rx="28"/></clipPath>
</defs><g clip-path="url(#clip)">
<rect width="640" height="430" fill="url(#sky)"/>
<g fill="#fff" opacity=".7"><circle cx="70" cy="60" r="1.6"/><circle cx="150" cy="38" r="1.2"/><circle cx="520" cy="50" r="1.5"/><circle cx="590" cy="96" r="1.1"/><circle cx="420" cy="30" r="1.2"/></g>
<g stroke="#f6e3a1" stroke-width="3" opacity=".35">${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i + 1) / 12; return `<line x1="${320 - Math.cos(a) * 120}" y1="${300 - Math.sin(a) * 120}" x2="${320 - Math.cos(a) * 300}" y2="${300 - Math.sin(a) * 300}"/>`; }).join("")}</g>
<circle cx="320" cy="300" r="120" fill="url(#sun)"/>
<path d="M0 300 Q160 230 320 250 T640 280 V430 H0Z" fill="#1a3a9e" opacity=".75"/>
<path d="M250 262 Q320 200 390 262Z" fill="#0f2a78"/>
<rect x="314" y="150" width="12" height="80" rx="2" fill="#D4AF37"/><rect x="294" y="172" width="52" height="11" rx="2" fill="#D4AF37"/>
<path d="M314 150h4v80h-4z" fill="#fff6d6" opacity=".7"/>
<g>
${[[0, 330, 90, 40], [80, 320, 110, 50], [180, 340, 80, 34], [250, 326, 120, 46], [360, 336, 90, 38], [440, 318, 110, 52], [540, 334, 100, 40]].map(([x, y, w, h]) => `
 <path d="M${x} ${y + 18} L${x + w / 2} ${y - 10} L${x + w} ${y + 18}Z" fill="#8a5a2b"/>
 <path d="M${x + w / 2} ${y - 10} L${x + w} ${y + 18} L${x + w / 2} ${y + 18}Z" fill="#6b4220"/>
 <rect x="${x + 6}" y="${y + 18}" width="${w - 12}" height="${h + 60}" fill="#0B1F5B"/>
 <rect x="${x + 6}" y="${y + 18}" width="${w - 12}" height="5" fill="#D4AF37" opacity=".55"/>
 <rect x="${x + w / 2 - 9}" y="${y + 36}" width="18" height="18" rx="2" fill="#f6e3a1" opacity=".85"/>`).join("")}
</g>
<path d="M0 404 H640 V430 H0Z" fill="#081845"/>
</g></svg>`;

/* Gallery: newest first; photos without a picture are skipped. */
const galleryPhotos = () => ((S.gallery && S.gallery.photos) || []).filter(p => p && p.image)
  .map((p, i) => ({ ...p, _i: i })).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || a._i - b._i);
let lbIndex = 0;
const showPhoto = (i) => {
  const photos = galleryPhotos(), d = document.getElementById("lightbox");
  if (!photos.length || !d) return;
  lbIndex = (i + photos.length) % photos.length;
  const p = photos[lbIndex], img = document.getElementById("lb-img");
  const cap = p.caption == null ? "" : typeof p.caption === "string" ? p.caption : (p.caption[lang] || p.caption.en || "");
  img.src = p.image; img.alt = cap;
  document.getElementById("lb-cap").textContent = [cap, p.album].filter(Boolean).join(" · ") + ` (${lbIndex + 1}/${photos.length})`;
  if (!d.open) d.showModal();
};

/* Email updates signup (MailerLite form "Website signup", double opt-in). No password or key here: this is the form's public address. */
const ML_ACTION = "https://assets.mailerlite.com/jsonp/2872395/forms/207012197828658527/subscribe";
const ML_RECAPTCHA = "6Lf1KHQUAAAAAFNKEX1hdSWCS3mRMv4FlFaNslaD";
let capWidget = null, capLoading = false;
const loadCaptcha = () => {
  if (capWidget !== null || capLoading) return;
  capLoading = true;
  window.tmcremCaptchaReady = () => {
    const box = document.getElementById("sub-captcha");
    if (box && window.grecaptcha) capWidget = window.grecaptcha.render(box, { sitekey: ML_RECAPTCHA });
  };
  const sc = document.createElement("script");
  sc.src = "https://www.google.com/recaptcha/api.js?onload=tmcremCaptchaReady&render=explicit&hl=" + (lang === "yo" ? "yo" : "en");
  sc.async = true; document.head.appendChild(sc);
};
const signupBox = () => `<section class="signup" aria-labelledby="sub-h"><div>
  <div><h2 id="sub-h">${t("subTitle")}</h2><p>${t("subText")}</p></div>
  <form id="sub-form" novalidate>
    <label for="sub-email">${t("subLabel")}</label>
    <div class="sub-row"><input id="sub-email" name="email" type="email" autocomplete="email" inputmode="email" required>
    <button class="btn" type="submit">${t("subButton")}</button></div>
    <label class="sub-consent"><input type="checkbox" id="sub-ok" required><span>${t("subConsent")} <a href="#privacy">${t("nav_privacy")}</a></span></label>
    <div id="sub-captcha"></div>
    <p id="sub-msg" class="sub-msg" role="status" aria-live="polite"></p>
  </form>
  <div id="push-box" class="push-box" hidden></div></div></section>`;
/* Phone alerts (web push) through OneSignal. Nothing loads until the church's OneSignal App ID is in content/push.json.
   New posts are sent to phones by the GitHub Action in .github/workflows/push-notify.yml. */
const PUSH_APP_ID = () => ((S.push || {}).appId || "").trim();
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let pushReady = null, pushOS = null, pushOn = false, pushBusy = false;
const loadPush = () => pushReady || (pushReady = new Promise(resolve => {
  const done = v => { pushOS = v; resolve(v); };
  setTimeout(() => done(null), 15000); // never leave the button waiting on a slow network
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(async OneSignal => {
    try { await OneSignal.init({ appId: PUSH_APP_ID(), safari_web_id: (S.push || {}).safariWebId || undefined, serviceWorkerPath: "OneSignalSDKWorker.js" }); done(OneSignal); }
    catch (e) { done(null); }
  });
  const sc = document.createElement("script");
  sc.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"; sc.defer = true;
  sc.onerror = () => done(null);
  document.head.appendChild(sc);
}));
const pushState = () => {
  if (isIOS() && !isStandalone()) return "ios";
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return "nosupport";
  if (Notification.permission === "denied") return "blocked";
  if (pushOn) return "on";
  return "off";
};
const pushInner = () => {
  const st = pushState(), head = `<h3>🔔 ${t("pushTitle")}</h3><p>${t("pushText")}</p>`;
  if (st === "ios") return head + `<p class="push-ios">${t("pushIOS")}</p>`;
  if (st === "nosupport") return head + `<p class="push-msg">${isIOS() ? t("pushOldIOS") : t("pushNoSupport")}</p>`;
  if (st === "blocked") return head + `<p class="push-msg">${t("pushBlocked")}</p>`;
  if (st === "on") return head + `<p class="push-msg">✓ ${t("pushOn")}</p><button type="button" class="btn ghost push-off"${pushBusy ? " disabled" : ""}>${t("pushOffBtn")}</button>`;
  return head + `<button type="button" class="btn push-btn"${pushBusy ? " disabled" : ""}>${pushBusy ? t("subSending") : t("pushButton")}</button><p class="push-msg" role="status" aria-live="polite"></p>`;
};
// Shows the alerts box straight away (footer and the Phone alerts page), then checks with OneSignal in the background.
const renderPush = () => {
  if (!PUSH_APP_ID()) return;
  document.querySelectorAll(".push-box").forEach(b => { b.hidden = false; b.innerHTML = pushInner(); });
  if (pushState() === "off" && Notification.permission === "granted" && !pushReady) syncPush();
};
const syncPush = async () => {
  const OS = await loadPush();
  try { pushOn = !!(OS && OS.User.PushSubscription.optedIn); } catch (e) {}
  if (OS && !syncPush.watch) { syncPush.watch = 1; try { OS.User.PushSubscription.addEventListener("change", () => { pushOn = !!OS.User.PushSubscription.optedIn; renderPush(); }); } catch (e) {} }
  renderPush();
};
const askPush = async () => {
  // Ask the phone first, right inside the tap (iPhone only shows the question during a tap).
  let perm;
  try { perm = await Notification.requestPermission(); } catch (e) { perm = Notification.permission; }
  if (perm !== "granted") { renderPush(); return; }
  pushBusy = true; renderPush();
  const OS = await loadPush();
  try { if (OS) { await OS.User.PushSubscription.optIn(); pushOn = !!OS.User.PushSubscription.optedIn; } } catch (e) {}
  pushBusy = false; renderPush();
  if (!pushOn) document.querySelectorAll(".push-box .push-msg").forEach(m => { m.textContent = t("pushRetry"); });
};
const stopPush = async () => {
  pushBusy = true; renderPush();
  const OS = await loadPush();
  try { if (OS) { await OS.User.PushSubscription.optOut(); pushOn = !!OS.User.PushSubscription.optedIn; } } catch (e) {}
  pushBusy = false; renderPush();
  if (!pushOn) document.querySelectorAll(".push-box .push-msg").forEach(m => { m.textContent = t("pushOffDone"); });
};
const subMsg = (k, bad) => { const m = document.getElementById("sub-msg"); m.textContent = t(k); m.classList.toggle("bad", !!bad); };
const submitSignup = async (form) => {
  const email = form.querySelector("#sub-email").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return subMsg("subBadEmail", true);
  if (!form.querySelector("#sub-ok").checked) return subMsg("subNeedConsent", true);
  loadCaptcha();
  const token = capWidget !== null && window.grecaptcha ? window.grecaptcha.getResponse(capWidget) : "";
  if (!token) return subMsg("subNeedCaptcha", true);
  const btn = form.querySelector("button[type=submit]"); btn.disabled = true; subMsg("subSending");
  const fd = new FormData();
  fd.append("fields[email]", email); fd.append("ml-submit", "1"); fd.append("anticsrf", "true"); fd.append("g-recaptcha-response", token);
  let ok = true;
  try {
    const r = await fetch(ML_ACTION, { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    if (j && j.success === false) ok = false;
  } catch (e) {
    // The browser may hide MailerLite's reply; the signup itself is still sent.
  }
  btn.disabled = false;
  if (ok) { form.reset(); subMsg("subDone"); } else subMsg("subError", true);
  try { window.grecaptcha.reset(capWidget); } catch (e) {}
};

/* Daily devotion: today's (Ibadan date) or the most recent one before today. Future-dated ones stay hidden until their day. */
const lagosToday = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
const devotionList = () => (S.devotions || []).filter(d => d && d.date && has(d.title) && d.date <= lagosToday())
  .sort((a, b) => b.date.localeCompare(a.date));
const devotionView = (d, full) => `<article class="devo${full ? " full" : ""}">
  <p class="kicker">${esc(fmtDate(d.date))}</p><h2>${L(d.title)}</h2>
  ${d.scripture || has(d.verse) ? `<blockquote>${has(d.verse) ? `<p>${L(d.verse)}</p>` : ""}${d.scripture ? `<cite>${esc(d.scripture)}</cite>` : ""}</blockquote>` : ""}
  ${full ? `${has(d.body) ? `<div class="devo-body">${L(d.body).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("")}</div>` : ""}
  ${has(d.prayer) ? `<div class="devo-prayer"><h3>${t("devoPrayer")}</h3><p>${L(d.prayer)}</p></div>` : ""}
  ${d.author ? `<p class="small">— ${esc(d.author)}</p>` : ""}` : `<a class="btn sm" href="#devotion">${t("devoRead")}</a>`}
</article>`;
const devotionTeaser = () => {
  const d = devotionList()[0];
  return d ? `<section class="band alt devo-teaser"><div><h2>${t("devoToday")}</h2>${devotionView(d, false)}</div></section>` : "";
};

/* Announcement pop-up (set in the admin site under "Pop-up announcement"). Shown once per visit, per version. */
const popupKey = p => { let h = 0; const str = JSON.stringify(p); for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return "tmcrem-popup-" + h; };
const popupLive = () => {
  const p = S.popup;
  if (!p || !p.enabled || !has(p.title)) return null;
  const today = lagosToday();
  if (p.showFrom && today < p.showFrom) return null;
  if (p.showUntil && today > p.showUntil) return null;
  return p;
};
/* Automatic "What's new" pop-up: when the manual pop-up is off, show the newest things Adejare posted
   (announcements, coming events, new sermons, today's devotion). Can be switched off in the admin site. */
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const shortDate = iso => { try { return new Date(iso + "T12:00:00Z").toLocaleDateString(locale(), { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }); } catch (e) { return iso; } };
const latestUpdates = () => {
  const today = lagosToday(), recent = addDays(today, -14), soon = addDays(today, 30), items = [];
  (S.announcements || []).filter(a => has(a.title) && (!a.until || a.until >= today) && (!a.date || a.date >= recent) && (!a.date || a.date <= today))
    .forEach(a => items.push({ when: a.date || today, label: t("announcements"), title: L(a.title), link: "#home" }));
  (S.events || []).filter(e => has(e.title) && e.date && e.date >= today && e.date <= soon)
    .forEach(e => items.push({ when: e.date, label: t("nav_events") + " · " + shortDate(e.date), title: L(e.title) + (e.start ? ` · ${fmtTime(e.start)}` : ""), link: "#events", upcoming: true }));
  (S.sermons || []).filter(x => x.title && x.date && x.date >= recent && x.date <= today)
    .forEach(x => items.push({ when: x.date, label: t("nav_sermons"), title: esc(x.title), link: "#sermons" }));
  const dv = devotionList()[0];
  if (dv && dv.date === today) items.push({ when: today, label: t("devoToday"), title: L(dv.title), link: "#devotion" });
  // Today's and coming events first by date, then the newest posts.
  return items.sort((a, b) => (a.upcoming ? 0 : 1) - (b.upcoming ? 0 : 1) || (a.upcoming ? a.when.localeCompare(b.when) : b.when.localeCompare(a.when))).slice(0, 3);
};
const autoPopup = () => {
  const cfg = S.popup || {};
  if (cfg.autoLatest === false) return null;
  const items = latestUpdates();
  if (!items.length) return null;
  return { auto: true, items };
};
const showPopup = () => {
  const p = popupLive() || autoPopup();
  if (!p) return;
  const key = popupKey(p.auto ? p.items.map(i => i.label + i.title) : p);
  try { if (sessionStorage.getItem(key)) return; } catch (e) {}
  const d = document.createElement("dialog");
  d.id = "promo"; d.setAttribute("aria-labelledby", "promo-h");
  d.innerHTML = p.auto ? `<div class="promo-card">
    <button type="button" class="promo-x" aria-label="${t("galleryClose")}">×</button>
    <h2 id="promo-h">${t("whatsNew")}</h2>
    ${p.items.map(i => `<a class="promo-slot" href="${i.link}"><b>${esc(i.label)}</b><span>${i.title}</span></a>`).join("")}
    <a class="promo-btn" href="${p.items[0].link}">${t("seeMore")}</a>
  </div>` : `<div class="promo-card"${p.image ? ` style="--promo-bg:url('${esc(p.image)}')"` : ""}>
    <button type="button" class="promo-x" aria-label="${t("galleryClose")}">×</button>
    <h2 id="promo-h">${L(p.title)}</h2>
    ${has(p.text) ? `<p class="promo-text">${L(p.text)}</p>` : ""}
    ${(p.slots || []).filter(x => has(x.label) || has(x.detail)).map(x => `<div class="promo-slot"><b>${L(x.label)}</b><span>${L(x.detail)}</span></div>`).join("")}
    ${has(p.buttonText) && p.buttonLink ? `<a class="promo-btn" href="${esc(p.buttonLink)}"${/^https?:/.test(p.buttonLink) ? ' target="_blank" rel="noopener"' : ""}>${L(p.buttonText)}</a>` : ""}
    ${has(p.footnote) ? `<p class="promo-foot">${L(p.footnote)}</p>` : ""}
  </div>`;
  document.body.appendChild(d);
  const close = () => { try { sessionStorage.setItem(key, "1"); } catch (e) {} d.close(); d.remove(); };
  d.addEventListener("click", e => { if (e.target === d || e.target.closest(".promo-x") || e.target.closest(".promo-btn") || e.target.closest("a.promo-slot")) close(); });
  d.addEventListener("cancel", e => { e.preventDefault(); close(); });
  d.showModal();
};

/* Navigation */
const NAV = ["home", "about", "services", "visit", "devotion", "departments", "events", "gallery", "sermons", "live", "give", "contact"];
const ROUTES = [...NAV, "search", "privacy", "alerts", "join"];

const socialsChips = () => S.socials.map(s => ext(s.url, `${esc(s.label)} <span class="small" style="color:inherit;opacity:.8">${esc(s.handle)}</span>`)).join("");

const servicesList = () => S.services.length
  ? `<div class="svc">${S.services.map(s => `<div><b>${L(s.name)}</b><span>${L(s.day)} · ${fmtRange(s.start, s.end)}${s.end && s.end < s.start ? " (" + t("overnight") + ")" : ""}</span></div>`).join("")}</div><p class="small" style="margin-top:10px">${t("timeNote")} ${t("pending_sunday")}</p>`
  : pending("pending_services");

const contactBlock = () => {
  const c = S.contact;
  if (!c.phone && !c.whatsapp) return pending("pending_phone");
  return `<div class="actions">
    ${c.phone ? `<a class="btn" href="tel:${esc(c.phone.replace(/\s/g, ""))}">${t("callPastor")}: ${esc(c.phone)}</a>` : ""}
    ${c.whatsapp ? ext("https://wa.me/" + c.whatsapp, `${t("whatsapp")}: ${esc(c.phone || "+" + c.whatsapp)}`, "btn ghost") : ""}
  </div>${c.email ? `<p>Email: ${esc(c.email)}</p>` : ""}`;
};

const announcements = () => {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: TZ });
  const list = S.announcements.filter(a => !a.until || a.until >= today);
  return list.length ? `<section class="band alt" aria-labelledby="ann-h"><div><h2 id="ann-h">${t("announcements")}</h2><div class="grid">${list.map(a => `<article class="card"><span class="date">${esc(fmtDate(a.date))}</span><h3 style="margin-top:10px">${L(a.title)}</h3><p>${L(a.body)}</p></article>`).join("")}</div></div></section>` : "";
};

const DESIGN = document.documentElement.dataset.design || "";
const PAGES = {
  home: () => (window.HOMES && HOMES[DESIGN] ? HOMES[DESIGN](H) : PAGES.classic()) + devotionTeaser(),
  classic: () => `
  <section class="hero" aria-labelledby="h1">
    <div class="in">
      <div class="text">
        <p class="welcome">${t("welcome")}</p>
        <h1 id="h1">${L(S.church.name)}</h1>
        <p class="tag">${L(S.church.tagline)}</p>
        <p class="lead">${t("heroLead")}</p>
        <p class="addr">${pin}<span>${esc(S.church.address)}</span></p>
        <div class="actions">
          <a class="btn gold" href="#visit">${t("ctaVisit")}</a>
          <a class="btn" href="#live">${t("ctaWatch")}</a>
          <a class="btn ghost" href="#give">${t("ctaGive")}</a>
          <a class="btn ghost" href="#contact">${t("ctaContact")}</a>
        </div>
      </div>
      <div class="art">${heroArt}</div>
    </div>
  </section>
  ${announcements()}
  <section class="band alt" aria-labelledby="svc-h">
    <div class="two">
      <div><h2 id="svc-h">${t("servicesTitle")}</h2>${servicesList()}</div>
      <div><h2>${t("findUs")}</h2><p>${esc(S.church.address)}</p><p class="small">${L(S.church.landmark)}</p>
        <div class="actions">${ext(S.church.mapsUrl, t("directions"), "btn")}<a class="btn ghost" href="#visit">${t("nav_visit")}</a></div></div>
    </div>
  </section>
  <section class="band" aria-label="${t("watchTitle")}, ${t("deptTitle")}, ${t("giveTitle")}">
    <div class="grid">
      <article class="card"><h3>${t("watchTitle")}</h3><p>${t("watchText")}</p><a class="btn sm" href="#live">${t("nav_live")}</a> <a class="btn sm ghost" href="#sermons">${t("nav_sermons")}</a></article>
      <article class="card"><h3>${t("deptTitle")}</h3><p>${t("deptText")}</p><a class="btn sm" href="#departments">${t("getInvolved")}</a></article>
      <article class="card"><h3>${t("giveTitle")}</h3><p>${t("giveText")}</p><a class="btn sm" href="#give">${t("ctaGive")}</a></article>
    </div>
  </section>
  <section class="band navy" aria-labelledby="fol-h"><div><h2 id="fol-h">${t("followUs")}</h2><div class="chips">${socialsChips()}</div></div></section>`,

  about: () => `
  <section class="band"><div class="two">
    <div><h1>${t("aboutTitle")}</h1><p class="lead">${L(S.church.name)}. <span lang="en">${esc(S.church.tagline.en)}</span>.</p>
      <h2>${t("mission")}</h2>${orPending(S.about.mission, "pending_mission")}</div>
    ${has(S.about.churchPhoto) ? `<img src="${esc(S.about.churchPhoto)}" alt="TMCREM church" loading="lazy" style="width:100%;border-radius:var(--r);object-fit:cover;aspect-ratio:4/3">` : `<div style="text-align:center"><img src="images/logo-360.webp" width="320" height="320" alt="TMCREM logo: a white dove over the globe, inside a ring reading The Mission of Christ Redeemer Ministry Int'l" loading="lazy"></div>`}
  </div></section>
  <section class="band alt"><div><h2>${t("beliefs")}</h2>
    ${(S.about.beliefs || []).filter(has).length ? `${S.about.beliefs.some(b => b.demo) ? demoTag() : ""}<ul>${S.about.beliefs.filter(has).map(b => `<li>${L(b)}</li>`).join("")}</ul>` : pending("pending_beliefs")}</div></section>
  <section class="band"><div class="two">
    ${has(S.about.foundersPhoto) ? `<img src="${esc(S.about.foundersPhoto)}" alt="${L(S.church.founders)}" loading="lazy" style="width:100%;border-radius:var(--r);object-fit:cover;aspect-ratio:4/3">` : `<div class="photo">${t("photoSoon")}</div>`}
    <div><h2>${t("leadership")}</h2><p class="small">${t("founders")}</p><h3>${L(S.church.founders)}</h3>${orPending(S.about.foundersBio, "pending_bio")}</div>
  </div></section>
  <section class="band alt"><div><h2>${t("history")}</h2>${orPending(S.about.history, "pending_history")}</div></section>`,

  services: () => `
  <section class="band"><div class="two">
    <div><h1>${t("servicesTitle")}</h1>${servicesList()}</div>
    <div class="card"><h2>${t("findUs")}</h2><p>${esc(S.church.address)}</p><p class="small">${L(S.church.landmark)}</p>
      <div class="actions">${ext(S.church.mapsUrl, t("directions"), "btn")}</div>
      <h3 style="margin-top:24px">${t("contactTitle")}</h3>${contactBlock()}</div>
  </div></section>
  <section class="band alt"><div class="grid">
    <div><h3>${t("parking")}</h3>${orPending(S.visit.parking, "pending_parking")}</div>
    <div><h3>${t("access")}</h3>${orPending(S.visit.accessibility, "pending_access")}</div>
  </div></section>`,

  visit: () => `
  <section class="band"><div class="two">
    <div><h1>${t("visitTitle")}</h1><p class="lead">${t("visitLead")}</p>
      <p class="addr" style="display:flex;gap:10px">${pin}<span><b>${esc(S.church.address)}</b><br><span class="small">${L(S.church.landmark)}</span></span></p>
      <div class="actions">${ext(S.church.mapsUrl, t("directions"), "btn")}<a class="btn ghost" href="#contact">${t("ctaContact")}</a></div></div>
    <div><h2>${t("servicesTitle")}</h2>${servicesList()}</div>
  </div></section>
  <section class="band alt"><div class="grid">
    <div class="card"><h3>${t("expect")}</h3>${orPending(S.visit.whatToExpect, "pending_expect")}</div>
    <div class="card"><h3>${t("children")}</h3>${orPending(S.visit.children, "pending_children")}</div>
    <div class="card"><h3>${t("parking")}</h3>${orPending(S.visit.parking, "pending_parking")}</div>
    <div class="card"><h3>${t("access")}</h3>${orPending(S.visit.accessibility, "pending_access")}</div>
  </div></section>`,

  departments: () => `
  <section class="band"><div><h1>${t("deptTitle")}</h1><p class="lead">${t("deptText")}</p>
    <div class="grid" style="margin-top:20px">${S.departments.map(d => `
      <article class="card" id="dept-${esc(d.id)}"><h2 style="font-size:24px">${L(d.name)}</h2>${orPending(d.description, "pending_dept")}
        <div class="actions" style="margin-top:14px"><a class="btn sm" href="#join" data-dept="${esc(d.id)}">${t("interestBtn")}</a></div></article>`).join("")}
    </div></div></section>`,

  events: () => {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: TZ });
    const up = S.events.filter(e => (e.endDate || e.date) >= today).sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")));
    return `<section class="band"><div><h1>${t("eventsTitle")}</h1><p class="small">${t("timeNote")}</p>
      ${up.length ? up.map(e => `<article class="item"><span><span class="date">${esc(fmtDate(e.date, e.start))}</span></span>
        <h2 style="font-size:24px;margin-top:6px">${L(e.title)}</h2>
        <p class="meta">${e.start ? fmtRange(e.start, e.end) : ""}${e.location ? " · " + esc(e.location) : ""}</p>
        ${e.description ? `<p>${L(e.description)}</p>` : ""}${e.registerUrl ? ext(e.registerUrl, t("register"), "btn sm") : ""}</article>`).join("")
      : `<div class="empty"><p>${t("eventsEmpty")}</p><div class="chips" style="justify-content:center">${socialsChips()}</div></div>`}</div></section>`;
  },

  devotion: () => {
    const list = devotionList(), d = list[0];
    return `<section class="band"><div><h1>${t("devoTitle")}</h1>
      ${d ? devotionView(d, true) : `<div class="empty"><p>${t("devoEmpty")}</p></div>`}
      ${list.length > 1 ? `<h2 style="margin-top:40px">${t("devoEarlier")}</h2><ul class="devo-list">${list.slice(1, 15).map((x, i) => `<li><details><summary><span class="small">${esc(fmtDate(x.date))}</span> ${L(x.title)}</summary>${devotionView(x, true)}</details></li>`).join("")}</ul>` : ""}
    </div></section>`;
  },

  gallery: () => {
    const g = S.gallery || {}, photos = galleryPhotos();
    return `
  <section class="band"><div><h1>${t("galleryTitle")}</h1>
    ${has(g.intro) ? `<p>${L(g.intro)}</p>` : ""}
    ${photos.length ? `<ul class="gallery">${photos.map((p, i) => `<li><button type="button" data-photo="${i}" aria-label="${L(p.caption) || t("galleryOpen")}">
      <img src="${esc(p.image)}" alt="${L(p.caption)}" loading="lazy"></button>${has(p.caption) || p.album ? `<p class="small">${has(p.caption) ? L(p.caption) : ""}${p.album ? `<span class="album">${esc(p.album)}</span>` : ""}</p>` : ""}</li>`).join("")}</ul>`
      : `<div class="empty"><p>${t("galleryEmpty")}</p></div>`}
  </div></section>
  <dialog id="lightbox" aria-label="${t("galleryTitle")}"><figure><img id="lb-img" alt=""><figcaption id="lb-cap"></figcaption></figure>
    <div class="lb-bar"><button type="button" class="btn sm ghost" data-lb="-1">‹ ${t("galleryPrev")}</button><button type="button" class="btn sm" data-lb="close">${t("galleryClose")}</button><button type="button" class="btn sm ghost" data-lb="1">${t("galleryNext")} ›</button></div></dialog>`;
  },

  sermons: () => `
  <section class="band"><div><h1>${t("sermonsTitle")}</h1>
    ${S.sermons.length ? `<label for="sq">${t("sermonSearch")}</label><input id="sq" type="search" autocomplete="off"><div id="slist" aria-live="polite"></div>`
      : `<div class="empty"><p>${t("sermonsEmpty")}</p>${ext(S.live.youtube, t("openYoutube"), "btn")}</div>`}
  </div></section>`,

  live: () => `
  <section class="band"><div class="two">
    <div><h1>${t("liveTitle")}</h1>
      <p><span class="dot ${S.live.isLive ? "on" : ""}"></span><b>${S.live.isLive ? t("liveOn") : t("liveOff")}</b></p>
      ${S.live.isLive ? "" : `<p>${t("liveOffText")}</p>`}
      <div class="actions">${ext(S.live.youtube, t("openYoutube"), "btn")}${ext(S.live.facebook, t("openFacebook"), "btn ghost")}</div>
      <p class="small" style="margin-top:16px">${t("liveData")}</p></div>
    <div class="live-box">${S.live.isLive && S.live.embedUrl
      ? `<iframe src="${esc(S.live.embedUrl)}" title="${t("liveTitle")}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
      : `<div><p style="font-family:var(--serif);font-size:28px;color:#D4AF37;margin:0 auto 8px">${L(S.church.tagline)}</p><p style="margin:auto">${t("liveOff")}</p></div>`}</div>
  </div></section>
  <section class="band alt"><div><h2>${t("servicesTitle")}</h2>${servicesList()}</div></section>`,

  give: () => {
    const g = S.giving;
    return `<section class="band"><div class="two">
      <div><h1>${t("giveTitle")}</h1><p class="lead">${t("giveLead")}</p>
        <h2 style="font-size:24px">${t("giveHow")}</h2>
        <ol class="steps"><li>${t("giveStep1")}</li><li>${t("giveStep2")}</li><li>${t("giveStep3")}</li><li>${t("giveStep4")}</li></ol></div>
      <div class="acct" role="group" aria-label="${t("acctNumber")}">
        <dl>
          <div><dt>${t("bank")}</dt><dd class="nm">${esc(g.method)}</dd></div>
          <div><dt>${t("acctNumber")}</dt><dd><span class="num" id="acct-num">${esc(g.accountNumber)}</span><button class="copy" type="button" data-copy="${esc(g.accountNumber)}">${t("copy")}</button></dd></div>
          <div><dt>${t("acctName")}</dt><dd><span class="nm">${esc(g.accountName)}</span><button class="copy" type="button" data-copy="${esc(g.accountName)}">${t("copy")}</button></dd></div>
        </dl>
        <p class="small" role="status" id="copy-status" style="color:#dbe3ff;margin:14px 0 0"></p>
      </div>
    </div></section>
    <section class="band alt"><div><h2>${t("giveCats")}</h2>
      <div class="grid">${g.categories.map(c => `<article class="card cat"><h3>${L(c.name)}</h3><p class="small">${t("narration")}</p><p><code>${esc(c.narration)}</code></p></article>`).join("")}</div>
      <p class="warn" style="margin-top:20px">${t("giveSafety")}</p></div></section>
    <section class="band" id="receipt"><div class="narrow"><h2>${t("rcTitle")}</h2><p class="lead">${t("rcLead")}</p><div class="card" id="rc-wrap"></div></div></section>`;
  },

  contact: () => `
  <section class="band"><div class="two">
    <div><h1>${t("contactTitle")}</h1>${contactBlock()}
      <h2 style="margin-top:28px;font-size:24px">${t("findUs")}</h2><p>${esc(S.church.address)}</p>${ext(S.church.mapsUrl, t("directions"), "btn sm")}
      <h2 style="margin-top:28px;font-size:24px">${t("followUs")}</h2><div class="chips">${socialsChips()}</div></div>
    <div class="card">
      <div class="tabs" role="tablist" aria-label="${t("contactTitle")}">
        ${["contact", "prayer"].map((f, i) => `<button type="button" role="tab" id="tab-${f}" aria-controls="form-wrap" aria-selected="${i === 0}" data-form="${f}">${t(f === "contact" ? "formContact" : f === "prayer" ? "formPrayer" : "formInterest")}</button>`).join("")}
      </div>
      <div id="form-wrap" role="tabpanel"></div>
    </div>
  </div></section>`,

  search: () => `
  <section class="band"><div><h1>${t("searchTitle")}</h1>
    <label for="q">${t("searchLabel")}</label><input id="q" type="search" autocomplete="off">
    <div id="results" aria-live="polite" style="margin-top:16px"></div></div></section>`,

  privacy: () => lang === "yo"
    ? `<section class="band"><div><h1>${t("privacyTitle")}</h1><p class="small">${t("yoDraft")}</p>
      <p>Nígbà tí o bá fi iṣẹ́ tàbí ìbéèrè àdúrà ránṣẹ́, WhatsApp yóò ṣí pẹ̀lú iṣẹ́ rẹ, ìwọ fúnra rẹ ni yóò tẹ Send sí nọ́mbà pásítọ̀ (+234 803 826 4465). Ojú-ìwé yìí kò tọ́jú ẹ̀dà rẹ̀.</p>
      <p>Ìwé ìbéèrè láti darapọ̀ mọ́ ẹ̀ka àti ìwé ẹ̀rí ọrẹ yàtọ̀: a máa tọ́jú wọn ní ìkọ̀kọ̀ nínú àkójọpọ̀ ìjọ lórí Supabase. Alákòóso ìjọ nìkan ló lè ṣí wọn. A máa fi ìjẹ́rìí ránṣẹ́ sí ímeèlì rẹ láti Gmail ìjọ.</p>
      <p>Pásítọ̀ àti àwọn alákòóso ìjọ nìkan ni yóò rí iṣẹ́ rẹ. A kì yóò fi hàn lórí ojú-ìwé yìí tàbí fún ẹlòmíì. O lè ní kí alákòóso ìjọ pa àlàyé rẹ rẹ́ nígbàkigbà nípa pípè tàbí kíkọ sí +234 803 826 4465 lórí WhatsApp.</p>
      <p>Tí o bá forúkọ sílẹ̀ fún ìròyìn lórí ímeèlì, a máa fi àdírẹ́sì ímeèlì rẹ ránṣẹ́ sí MailerLite, iṣẹ́ ímeèlì tí ìjọ ń lò. Wọn yóò kọ́kọ́ ní kí o jẹ́rìí sí i. Ìlà láti yọ ara rẹ kúrò wà nínú gbogbo ímeèlì. Google reCAPTCHA ni a fi ń dí àwọn ìránṣẹ́ àìfẹ́.</p>
      <p>Tí o bá tan ìkìlọ̀ fóònù, búrọ́wúsà rẹ yóò fún OneSignal, iṣẹ́ ìfitónilétí ìjọ, ní kóòdù àìlórúkọ kí wọ́n lè fi ìkìlọ̀ ránṣẹ́ sí ẹ̀rọ náà. Ìjọ kò ní rí orúkọ tàbí nọ́ńbà fóònù rẹ. O lè pa á nígbàkigbà nínú ètò fóònù tàbí búrọ́wúsà rẹ.</p></div></section>`
    : `<section class="band"><div><h1>${t("privacyTitle")}</h1>
      <p class="lead">Draft notice for TMCREM to review with a qualified adviser.</p>
      <h2 style="font-size:24px">How the forms work</h2>
      <p>When you send a contact message or prayer request, WhatsApp opens on your device with your message ready, addressed to the pastor's number (+234 803 826 4465). Nothing is sent until you press Send in WhatsApp yourself, and the website does not keep a copy. WhatsApp's own privacy terms apply to messages sent there.</p>
      <p>Unit applications and donation receipts are different: what you fill in (and the receipt file you upload) is stored privately in the church's database with Supabase, a secure cloud service. Only the church admin can open them, in the church's private admin site. We email you a confirmation from the church Gmail, and again when your application or receipt is reviewed.</p>
      <p>The site only remembers your language choice (English or Yoruba) in your own browser. There are no analytics, adverts or tracking cookies.</p>
      <ul><li><b>What we receive:</b> your name, any phone number or email you add, and your message or prayer request.</li>
      <li><b>Why:</b> only to respond to you, pray with you, or connect you with a department.</li>
      <li><b>Who can see it:</b> only the pastor and the church's admins. Your details are not shown on the website or shared with anyone else.</li>
      <li><b>How long:</b> to be decided by the church.</li>
      <li><b>Deleting your details:</b> you can ask a church admin to delete your information at any time, for example by calling or sending a WhatsApp message to +234 803 826 4465.</li></ul>
      <h2 style="font-size:24px">Email updates</h2>
      <p>If you sign up for email updates, your email address is sent to MailerLite, the email service the church uses to send updates. You will get an email asking you to confirm first. Every update has an unsubscribe link, and you can also ask a church admin to remove you. The signup box uses Google reCAPTCHA to block spam; it only loads when you start typing your email. MailerLite's and Google's privacy terms apply.</p>
      <p>If you turn on phone alerts, your browser gives the church's notification service, OneSignal, an anonymous code so it can send alerts to that device. The church does not get your name or phone number. You can turn alerts off at any time in your browser or phone settings. OneSignal's privacy terms apply.</p>
      <p class="small">The church should review this notice, including obligations under the Nigeria Data Protection Act 2023, with a qualified adviser. This page does not claim legal compliance.</p></div></section>`,

  alerts: () => `<section class="band"><div class="alerts-page"><h1>${t("nav_alerts")}</h1>
    <div class="push-box push-page" hidden></div>
    <h2>${t("alertsHowTitle")}</h2>
    <ul class="alerts-how"><li>${t("alertsHowAndroid")}</li><li>${t("alertsHowIOS")}</li><li>${t("alertsHowOff")}</li></ul>
    <p>${t("alertsEmail")}</p></div></section>`,
  join: () => `<section class="band"><div class="narrow"><h1>${t("joinTitle")}</h1><p class="lead">${t("joinLead")}</p><div class="card" id="join-wrap"></div></div></section>`,
  notfound: () => `<section class="band"><div><h1>${t("notFound")}</h1><a class="btn" href="#home">${t("backHome")}</a></div></section>`
};

const TITLES = { home: null, services: "nav_services", visit: "nav_visit", about: "nav_about", departments: "nav_departments", events: "nav_events", gallery: "nav_gallery", devotion: "nav_devotion", sermons: "nav_sermons", live: "nav_live", give: "nav_give", contact: "nav_contact", search: "nav_search", privacy: "nav_privacy", alerts: "nav_alerts", join: "joinTitle" };

/* Contact and prayer forms: nothing is stored. A completed form opens WhatsApp with the message ready,
   addressed to the pastor's number, and the visitor presses Send in WhatsApp themselves. */
let prefDept = "";
const field = (id, label, type = "text", req = true) => `<div><label for="${id}">${t(label)}${req ? "" : ` <span class="small">(${t("optional")})</span>`}</label>${type === "textarea" ? `<textarea id="${id}" name="${id}" ${req ? "required" : ""}></textarea>` : `<input id="${id}" name="${id}" type="${type}" ${req ? "required" : ""} autocomplete="${id === "f-name" ? "name" : "off"}">`}</div>`;
const FORM_TITLE = { contact: "formContact", prayer: "formPrayer", interest: "formInterest" };
const renderForm = kind => {
  const wrap = document.getElementById("form-wrap");
  if (!wrap) return;
  document.querySelectorAll("[data-form]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.form === kind)));
  wrap.setAttribute("aria-labelledby", "tab-" + kind);
  const wa = S.contact.whatsapp;
  wrap.innerHTML = `<form id="f" data-kind="${kind}" novalidate>
    <p class="small" style="margin:0">${t("formNote")}</p>
    ${field("f-name", "name")}
    ${field("f-reach", "phoneOrEmail", "text", false)}
    ${kind === "interest" ? `<div><label for="f-dept">${t("department")}</label><select id="f-dept" name="f-dept">${S.departments.map(d => `<option value="${esc(d.id)}" ${d.id === prefDept ? "selected" : ""}>${L(d.name)}</option>`).join("")}</select></div>` : ""}
    ${field("f-msg", kind === "prayer" ? "prayer" : "message", "textarea", kind !== "interest")}
    <div class="hp" aria-hidden="true"><label for="f-web">Website</label><input id="f-web" tabindex="-1" autocomplete="off"></div>
    <label class="check"><input type="checkbox" id="f-consent" required> <span>${t("consent")} <a href="#privacy">${t("nav_privacy")}</a></span></label>
    <div><button class="btn" type="submit" ${wa ? "" : "disabled"}>${t("sendWa")}</button></div>
    <div id="f-status" role="status" aria-live="polite"></div>
  </form>`;
  document.getElementById("f").addEventListener("submit", ev => {
    ev.preventDefault();
    const f = ev.target, st = document.getElementById("f-status");
    if (document.getElementById("f-web").value) return; // honeypot: likely spam
    const ok = [...f.querySelectorAll("[required]")].every(el => el.type === "checkbox" ? el.checked : el.value.trim());
    if (!ok) { st.className = "status err"; st.textContent = STR[lang].required; return; }
    const v = id => (document.getElementById(id)?.value || "").trim();
    const dept = S.departments.find(d => d.id === v("f-dept"));
    const lines = [`TMCREM website: ${STR.en[FORM_TITLE[kind]]}`, `Name: ${v("f-name")}`];
    if (v("f-reach")) lines.push(`Contact: ${v("f-reach")}`);
    if (dept) lines.push(`Department: ${dept.name.en}`);
    if (v("f-msg")) lines.push("", v("f-msg"));
    const url = `https://wa.me/${S.contact.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    st.className = "status";
    st.innerHTML = `<p style="margin:0 0 10px">${t("waReady")}</p><a class="btn gold" href="${esc(url)}" target="_blank" rel="noopener">${t("waOpen")}</a>`;
    try { window.open(url, "_blank", "noopener"); } catch (e) {}
  });
};

/* Unit application and donation receipt forms: sent to api/submit.js, kept privately in the church's
   Supabase and reviewed in the admin site (Forms). Nothing is shown publicly. */
const inp = (id, label, type = "text", req = true, extra = "") => `<div><label for="${id}">${t(label)}${req ? "" : ` <span class="small">(${t("optional")})</span>`}</label>${type === "textarea"
  ? `<textarea id="${id}" ${req ? "required" : ""} ${extra}></textarea>` : `<input id="${id}" type="${type}" ${req ? "required" : ""} ${extra}>`}</div>`;
const formTail = (btn) => `<div class="hp" aria-hidden="true"><label for="x-web">Website</label><input id="x-web" tabindex="-1" autocomplete="off"></div>
  <label class="check"><input type="checkbox" id="x-consent" required> <span>${t("storeConsent")} <a href="#privacy">${t("nav_privacy")}</a></span></label>
  <div><button class="btn" type="submit">${t(btn)}</button></div><div id="x-status" role="status" aria-live="polite"></div>`;
const xStatus = (msg, bad) => { const st = document.getElementById("x-status"); st.className = "status" + (bad ? " err" : ""); st.innerHTML = msg; };
const xVal = id => (document.getElementById(id)?.value || "").trim();
const xCheck = f => {
  const bad = [...f.querySelectorAll("[required]")].find(el => el.type === "checkbox" ? !el.checked : el.type === "file" ? !el.files.length : !el.value.trim());
  if (bad) { xStatus(t("required"), true); bad.focus(); return false; }
  const em = f.querySelector('input[type="email"]');
  if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) { xStatus(t("subBadEmail"), true); em.focus(); return false; }
  return true;
};
const xSend = async (f, data) => {
  const btn = f.querySelector('button[type="submit"]'); btn.disabled = true; xStatus(t("subSending"));
  try {
    const r = await fetch("/api/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, website: xVal("x-web") }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "server");
    return j;
  } catch (e) {
    const k = { not_ready: "formNotReady", file_type: "rcBadType", file_size: "rcTooBig", missing: "required" }[e.message] || "subError";
    xStatus(t(k), true); btn.disabled = false; return null;
  }
};
const xDone = (wrap, title, j) => { wrap.innerHTML = `<div class="done"><h2>✓ ${t(title)}</h2><p>${t(j.emailed ? "doneEmailed" : "doneSaved")}</p><p class="small">${t("doneRef")} <b>${esc(j.ref)}</b></p><a class="btn sm ghost" href="#home">${t("backHome")}</a></div>`; wrap.scrollIntoView({ block: "center" }); };

const renderJoin = () => {
  const wrap = document.getElementById("join-wrap");
  if (!wrap) return;
  const depts = (S.departments || []).filter(d => has(d.name));
  wrap.innerHTML = `<form id="join-f" novalidate>
    ${inp("j-name", "fullName", "text", true, 'autocomplete="name" maxlength="120"')}
    <div class="two-f">${inp("j-phone", "phone", "tel", true, 'autocomplete="tel" maxlength="40"')}${inp("j-email", "email", "email", true, 'autocomplete="email" maxlength="160"')}</div>
    <div><label for="j-unit">${t("unit")}</label><select id="j-unit" required><option value="">${t("choose")}</option>${depts.map(d => `<option value="${esc(d.name.en)}" ${d.id === prefDept ? "selected" : ""}>${L(d.name)}</option>`).join("")}</select></div>
    ${inp("j-exp", "experience", "textarea", false, 'maxlength="2000"')}
    ${inp("j-reason", "reason", "textarea", true, 'maxlength="2000"')}
    ${formTail("joinSend")}</form>`;
  document.getElementById("join-f").addEventListener("submit", async ev => {
    ev.preventDefault(); const f = ev.target;
    if (!xCheck(f)) return;
    const j = await xSend(f, { kind: "application", name: xVal("j-name"), phone: xVal("j-phone"), email: xVal("j-email"), unit: xVal("j-unit"), experience: xVal("j-exp"), reason: xVal("j-reason") });
    if (j) xDone(wrap, "joinDone", j);
  });
};

// Photos are shrunk on the phone before sending (keeps uploads small on mobile data).
const shrinkImage = file => new Promise((resolve, reject) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    resolve({ data: c.toDataURL("image/jpeg", 0.82).split(",")[1], type: "image/jpeg" });
  };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("file_type")); };
  img.src = url;
});
const readB64 = file => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(",")[1]); r.onerror = reject; r.readAsDataURL(file); });
const renderReceipt = () => {
  const wrap = document.getElementById("rc-wrap");
  if (!wrap) return;
  const cats = ((S.giving || {}).categories || []).map(c => typeof c.name === "string" ? c.name : (c.name || {}).en).filter(Boolean);
  const today = lagosToday();
  wrap.innerHTML = `<form id="rc-f" novalidate>
    ${inp("r-name", "fullName", "text", true, 'autocomplete="name" maxlength="120"')}
    ${inp("r-email", "email", "email", true, 'autocomplete="email" maxlength="160"')}
    <div class="two-f">${inp("r-amount", "rcAmount", "text", true, 'inputmode="decimal" maxlength="15" placeholder="5000"')}${inp("r-date", "rcDate", "date", true, `max="${today}"`)}</div>
    <div><label for="r-purpose">${t("rcPurpose")}</label><input id="r-purpose" required maxlength="500" list="r-cats" placeholder="${esc(cats[0] || "")}"><datalist id="r-cats">${cats.map(c => `<option value="${esc(c)}">`).join("")}</datalist></div>
    <div><label for="r-file">${t("rcFile")}</label><input id="r-file" type="file" accept="image/*,application/pdf" required><p class="small">${t("rcFileHint")}</p></div>
    ${formTail("rcSend")}</form>`;
  document.getElementById("rc-f").addEventListener("submit", async ev => {
    ev.preventDefault(); const f = ev.target;
    if (!xCheck(f)) return;
    const amt = Number(xVal("r-amount").replace(/[^0-9.]/g, ""));
    if (!(amt > 0)) { xStatus(t("rcBadAmount"), true); return; }
    const file = document.getElementById("r-file").files[0];
    let data, type;
    try {
      if (file.type === "application/pdf") { if (file.size > 3e6) throw new Error("file_size"); data = await readB64(file); type = "application/pdf"; }
      else if (/^image\//.test(file.type) || /\.(heic|heif)$/i.test(file.name)) { ({ data, type } = await shrinkImage(file)); }
      else throw new Error("file_type");
    } catch (e) { xStatus(t(e.message === "file_size" ? "rcTooBig" : "rcBadType"), true); return; }
    const j = await xSend(f, { kind: "receipt", name: xVal("r-name"), email: xVal("r-email"), amount: amt, date: xVal("r-date"), purpose: xVal("r-purpose"), file: data, fileType: type, fileName: file.name });
    if (j) xDone(wrap, "rcDone", j);
  });
};

/* Sermon search */
const renderSermons = q => {
  const box = document.getElementById("slist");
  if (!box) return;
  q = (q || "").toLowerCase().trim();
  const list = S.sermons.filter(s => !q || [s.title, s.speaker, s.series].join(" ").toLowerCase().includes(q)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  box.innerHTML = list.length ? list.map(s => `<article class="item"><span><span class="date">${esc(fmtDate(s.date))}</span></span>
    <h2 style="font-size:22px;margin-top:6px">${esc(s.title)}</h2>
    <p class="meta">${s.speaker ? t("speaker") + ": " + esc(s.speaker) : ""}${s.series ? " · " + t("series") + ": " + esc(s.series) : ""}</p>
    <div class="actions">${s.videoUrl ? ext(s.videoUrl, t("watchVideo"), "btn sm") : ""}${s.audioUrl ? ext(s.audioUrl, t("listen"), "btn sm ghost") : ""}</div></article>`).join("")
    : `<p class="empty">${t("sermonsNone")}</p>`;
};

/* Site search: indexes the text of every page in the current language */
const runSearch = q => {
  const box = document.getElementById("results");
  if (!box) return;
  q = (q || "").toLowerCase().trim();
  if (q.length < 2) { box.innerHTML = ""; return; }
  const tmp = document.createElement("div");
  const hits = ROUTES.filter(r => r !== "search").map(r => {
    tmp.innerHTML = PAGES[r]();
    tmp.querySelectorAll("svg").forEach(s => s.remove());
    const text = tmp.textContent.replace(/\s+/g, " ").trim();
    const i = text.toLowerCase().indexOf(q);
    return i < 0 ? null : { r, snip: text.slice(Math.max(0, i - 60), i + 100) };
  }).filter(Boolean);
  box.innerHTML = hits.length ? hits.map(h => `<article class="item"><h2 style="font-size:20px"><a href="#${h.r}">${TITLES[h.r] ? t(TITLES[h.r]) : t("nav_home")}</a></h2><p class="meta">…${esc(h.snip)}…</p></article>`).join("") : `<p>${t("searchNone")}</p>`;
};

/* Shell: nav, footer, notices, language */
const renderNav = route => {
  document.getElementById("nav").innerHTML = `<ul>${NAV.map(r => `<li><a href="#${r}" ${r === route ? 'aria-current="page"' : ""}>${t("nav_" + r)}</a></li>`).join("")}</ul>`;
};
const H = { get lang() { return lang; }, has, S, t, L, esc, ext, pin, heroArt, fmtTime, fmtRange, fmtDate, servicesList, socialsChips, announcements, contactBlock };
const renderFoot = () => {
  capWidget = null; capLoading = false;
  document.getElementById("foot").innerHTML = `${signupBox()}<div class="wrap">
    <div>${DESIGN ? `<img class="seal-f" src="images/logo-96.webp" width="84" height="84" alt="">` : ""}<h2>TMCREM</h2><p style="color:#fff;font-weight:600">${L(S.church.name)}</p><p>${L(S.church.tagline)}</p></div>
    <div><h2>${t("findUs")}</h2><p>${esc(S.church.address)}</p>${ext(S.church.mapsUrl, t("directions"), "")}</div>
    <div><h2>${t("menu")}</h2><ul>${[...NAV.slice(1), "alerts", "privacy"].map(r => `<li><a href="#${r}">${t("nav_" + r)}</a></li>`).join("")}</ul></div>
    <div><h2>${t("followUs")}</h2><ul>${S.socials.map(s => `<li>${ext(s.url, esc(s.label), "")}</li>`).join("")}</ul></div>
  </div><p class="base">© ${new Date().getFullYear()} ${L(S.church.name)}. ${t("footerNote")}</p>`;
  renderPush();
};
const renderNotices = () => {
  const n = [];
  if (lang === "yo") n.push(`<div class="notice">${t("yoDraft")}</div>`);
  if (!navigator.onLine) n.push(`<div class="notice off">${t("offline")}</div>`);
  document.getElementById("notices").innerHTML = n.join("");
};
const applyLang = () => {
  document.documentElement.lang = lang;
  document.querySelectorAll("#lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  document.getElementById("skip").textContent = STR[lang].skip;
  document.getElementById("menu-label").textContent = STR[lang].menu;
  document.getElementById("search-link").setAttribute("aria-label", STR[lang].nav_search);
  document.getElementById("lang").setAttribute("aria-label", STR[lang].langLabel);
  document.getElementById("logo-tag").textContent = S.church.tagline[lang] || S.church.tagline.en;
};

const current = () => { const h = location.hash.slice(1); return h === "" ? "home" : h; };
const render = (focus) => {
  let route = current();
  if (route === "main") return;
  const known = ROUTES.includes(route);
  const main = document.getElementById("main");
  main.innerHTML = (known ? PAGES[route] : PAGES.notfound)();
  if (DESIGN && route !== "home") {
    const h = main.querySelector("h1");
    if (h) {
      const m = document.createElement("header"); m.className = "mast";
      m.innerHTML = `<div><p class="kicker">TMCREM · ${esc(S.church.tagline[lang] || S.church.tagline.en)}</p></div>`;
      m.firstChild.appendChild(h); main.prepend(m);
    }
  }
  renderNav(route); renderNotices();
  document.title = (TITLES[route] ? STR[lang][TITLES[route]] + " | " : "") + "TMCREM | " + S.church.name.en;
  if (route === "contact") renderForm("contact");
  if (route === "join") renderJoin();
  if (route === "give") renderReceipt();
  if (route === "sermons") renderSermons("");
  if (route === "alerts") renderPush();
  document.getElementById("nav").classList.remove("open");
  document.getElementById("menu-btn").setAttribute("aria-expanded", "false");
  if (focus) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
};

document.getElementById("lang").addEventListener("click", e => {
  const b = e.target.closest("[data-lang]");
  if (!b || b.dataset.lang === lang) return;
  lang = b.dataset.lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (err) {}
  applyLang(); renderFoot(); render(false);
});
document.getElementById("menu-btn").addEventListener("click", e => {
  const nav = document.getElementById("nav"), open = !nav.classList.contains("open");
  nav.classList.toggle("open", open);
  e.currentTarget.setAttribute("aria-expanded", String(open));
});
document.getElementById("main").addEventListener("click", e => {
  const ph = e.target.closest("[data-photo]");
  if (ph) { showPhoto(Number(ph.dataset.photo)); return; }
  const lb = e.target.closest("[data-lb]");
  if (lb) { if (lb.dataset.lb === "close") document.getElementById("lightbox").close(); else showPhoto(lbIndex + Number(lb.dataset.lb)); return; }
  if (e.target.id === "lightbox") { e.target.close(); return; }
  const tab = e.target.closest("[data-form]");
  if (tab) { renderForm(tab.dataset.form); return; }
  const d = e.target.closest("[data-dept]");
  if (d) { prefDept = d.dataset.dept; if (current() === "join") renderJoin(); return; }
  const c = e.target.closest("[data-copy]");
  if (c) {
    const st = document.getElementById("copy-status");
    Promise.resolve().then(() => navigator.clipboard.writeText(c.dataset.copy))
      .then(() => { c.textContent = STR[lang].copied; st.textContent = STR[lang].copied + ": " + c.dataset.copy; setTimeout(() => { c.textContent = STR[lang].copy; }, 2000); })
      .catch(() => { st.textContent = STR[lang].copyFail; });
  }
});
document.getElementById("main").addEventListener("input", e => {
  if (e.target.id === "sq") renderSermons(e.target.value);
  if (e.target.id === "q") runSearch(e.target.value);
});
document.getElementById("main").addEventListener("keydown", e => {
  const box = document.getElementById("lightbox");
  if (box && box.open && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { showPhoto(lbIndex + (e.key === "ArrowRight" ? 1 : -1)); return; }
  if (!e.target.matches('[role="tab"]') || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const tabs = [...document.querySelectorAll('[role="tab"]')], i = tabs.indexOf(e.target);
  const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
  n.focus(); renderForm(n.dataset.form);
});
const foot = document.getElementById("foot");
foot.addEventListener("focusin", e => { if (e.target.id === "sub-email" || e.target.id === "sub-ok") loadCaptcha(); });
document.addEventListener("click", e => { if (e.target.closest(".push-btn")) askPush(); if (e.target.closest(".push-off")) stopPush(); });
foot.addEventListener("submit", e => { if (e.target.id === "sub-form") { e.preventDefault(); submitSignup(e.target); } });
window.addEventListener("hashchange", () => { if (current() !== "join") prefDept = ""; render(true); });
window.addEventListener("online", renderNotices);
window.addEventListener("offline", renderNotices);

applyLang(); renderFoot(); render(false);
setTimeout(showPopup, 600);
};

/* Load the church content, then draw the site. */
window.SITE = {};
Promise.all(CONTENT_FILES.map(f => fetch(`content/${f}.json`, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(f); return r.json(); })))
  .then(parts => { parts.forEach(p => Object.assign(window.SITE, p)); startSite(); })
  .catch(() => {
    document.getElementById("main").innerHTML = `<section class="band"><div><h1>TMCREM</h1>
      <p>The website could not load. Please check your connection and refresh the page.</p>
      <p>No. 2 Najimudeen Street, behind Dewise Hotel, Odo Ona Elewe, Ibadan, Nigeria</p></div></section>`;
  });
