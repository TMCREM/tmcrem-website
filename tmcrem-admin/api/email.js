// "Email subscribers" for the admin site (page: /email.html).
// Adejare opens the page, sees what is new on the website since the last email, adds an optional
// note, and presses Send. Nothing is ever sent automatically.
//
// Who may use it: only someone signed in to the admin site whose GitHub account can edit
// TMCREM/tmcrem-website (checked with GitHub on every request).
//
// Needs, in the tmcrem-admin Vercel project (Settings > Environment Variables):
//   MAILERLITE_API_KEY  - from MailerLite > Integrations > API (keep private)
// Optional: MAILERLITE_FROM (sender email verified in MailerLite; default = the MailerLite account's own email),
// MAIL_FROM_NAME (default "TMCREM"). MAIL_FROM is the church Gmail used by the forms and is not used here,
// because MailerLite does not accept Gmail addresses as a sender.
//
// MailerLite groups used: "Website subscribers" (everyone) and "Test" (just the church's own email, for trying it out).

const REPO = "TMCREM/tmcrem-website";
const SITE = "https://www.themissionofchristredeemerministry.online";
const ML = "https://connect.mailerlite.com/api";
const GROUPS = { all: "Website subscribers", test: "Test" };

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const en = o => (o == null ? "" : typeof o === "string" ? o : o.en || o.yo || "");

/* ---------- GitHub: who is asking, and what is new ---------- */
const gh = async (token, path) => {
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "tmcrem-admin", Authorization: `Bearer ${token}` }
  });
  if (!r.ok) { const e = new Error(`GitHub ${r.status}`); e.status = r.status; throw e; }
  return r.json();
};
const canEdit = async (token) => {
  try { const repo = await gh(token, ""); return !!(repo.permissions && (repo.permissions.push || repo.permissions.admin)); }
  catch (e) { return false; }
};
const content = async (token, sha, file) => {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/tmcrem-website/content/${file}.json?ref=${sha}`, {
    headers: { Accept: "application/vnd.github.raw", "User-Agent": "tmcrem-admin", Authorization: `Bearer ${token}` }
  });
  if (r.status === 404) return {};
  if (!r.ok) throw new Error(`GitHub ${r.status} reading ${file}`);
  return r.json();
};

// What counts as "the same item" when comparing before and after.
const LISTS = {
  announcements: { get: d => d.announcements || [], id: a => JSON.stringify([en(a.title), a.date || ""]) },
  events: { get: d => d.events || [], id: e => JSON.stringify([en(e.title), e.date || ""]) },
  sermons: { get: d => d.sermons || [], id: s => JSON.stringify([s.title || "", s.date || "", s.videoUrl || ""]) },
  gallery: { get: d => ((d.gallery || {}).photos || []).filter(p => p && p.image), id: p => p.image }
};

const findNew = async (token, sinceISO) => {
  const commits = await gh(token, `/commits?sha=main&since=${encodeURIComponent(sinceISO)}&path=tmcrem-website/content&per_page=100`);
  if (!commits.length) return { found: {}, count: 0 };
  const head = commits[0].sha;
  const oldest = await gh(token, `/commits/${commits[commits.length - 1].sha}`);
  const base = oldest.parents && oldest.parents[0] ? oldest.parents[0].sha : null;
  const found = {}; let count = 0;
  for (const [file, spec] of Object.entries(LISTS)) {
    const after = spec.get(await content(token, head, file));
    const before = base ? new Set(spec.get(await content(token, base, file)).map(spec.id)) : new Set();
    const added = after.filter(x => !before.has(spec.id(x)));
    if (added.length) { found[file] = added; count += added.length; }
  }
  return { found, count };
};

/* ---------- The email ---------- */
const fmtDate = d => { try { return d ? new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }) : ""; } catch (e) { return d || ""; } };
const section = (title, link, body) => `
<tr><td style="padding:22px 28px 6px"><h2 style="margin:0 0 10px;font:700 20px Georgia,serif;color:#0B1F5B">${title}</h2>${body}
<p style="margin:10px 0 0"><a href="${SITE}/${link}" style="color:#123BC5;font-weight:600">See it on the website &rarr;</a></p></td></tr>`;

const buildEmail = (found, note) => {
  const parts = [];
  if (found.announcements) parts.push(section("Announcements", "#home", found.announcements.map(a =>
    `<p style="margin:0 0 10px"><b>${esc(en(a.title))}</b>${a.date ? ` <span style="color:#667085">(${esc(fmtDate(a.date))})</span>` : ""}<br>${esc(en(a.body))}</p>`).join("")));
  if (found.events) parts.push(section("Events", "#events", found.events.map(e =>
    `<p style="margin:0 0 10px"><b>${esc(en(e.title))}</b><br>${esc(fmtDate(e.date))}${e.start ? `, ${esc(e.start)}${e.end ? `&ndash;${esc(e.end)}` : ""} (Ibadan time)` : ""}${e.location ? `<br>${esc(e.location)}` : ""}${en(e.description) ? `<br>${esc(en(e.description))}` : ""}</p>`).join("")));
  if (found.sermons) parts.push(section("New messages", "#sermons", found.sermons.map(s =>
    `<p style="margin:0 0 10px"><b>${esc(s.title)}</b>${s.speaker ? ` &middot; ${esc(s.speaker)}` : ""}${s.videoUrl ? `<br><a href="${esc(s.videoUrl)}" style="color:#123BC5">Watch</a>` : ""}</p>`).join("")));
  if (found.gallery) parts.push(section("New photos", "#gallery", `<p style="margin:0 0 8px">${found.gallery.length} new photo${found.gallery.length > 1 ? "s" : ""} in the gallery.</p>` +
    found.gallery.slice(0, 4).map(p => `<img src="${SITE}${esc(p.image)}" alt="${esc(en(p.caption))}" width="250" style="width:250px;max-width:100%;border-radius:8px;margin:0 8px 8px 0;display:inline-block">`).join("")));
  const intro = note ? `<p style="margin:0">${esc(note).replace(/\r?\n/g, "<br>")}</p>` : `<p style="margin:0">Here is what's new on the church website.</p>`;
  return `<!DOCTYPE html><html><body style="margin:0;background:#F1F5FF;font:16px/1.5 Arial,sans-serif;color:#101828">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5FF"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0B1F5B;padding:22px 28px;border-bottom:4px solid #D4AF37">
<p style="margin:0;font:700 24px Georgia,serif;color:#D4AF37">TMCREM</p>
<p style="margin:4px 0 0;color:#fff;font-size:14px">The Mission Of Christ Redeemer Ministry Int'l &middot; WORSHIP | WORD | POWER</p></td></tr>
<tr><td style="padding:22px 28px 0">${intro}</td></tr>
${parts.join("")}
<tr><td style="padding:22px 28px 0"><p style="margin:0"><a href="${SITE}" style="color:#123BC5;font-weight:600">Visit the TMCREM website</a></p></td></tr>
<tr><td style="padding:24px 28px;color:#667085;font-size:13px">
No. 2 Najimudeen Street, behind Dewise Hotel, Odo Ona Elewe, Ibadan.<br>
You get this because you signed up on the TMCREM website. <a href="{$unsubscribe}" style="color:#667085">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`;
};

/* ---------- MailerLite ---------- */
const ml = async (method, path, body) => {
  const r = await fetch(ML + path, {
    method,
    headers: { Authorization: `Bearer ${process.env.MAILERLITE_API_KEY}`, "Content-Type": "application/json", Accept: "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let data; try { data = text ? JSON.parse(text) : {}; } catch (e) { data = { raw: text }; }
  if (!r.ok) { const err = new Error(`MailerLite said: ${data.message || text.slice(0, 300)}`); err.details = data.errors; throw err; }
  return data;
};
const group = async (name) => {
  const g = await ml("GET", `/groups?filter[name]=${encodeURIComponent(name)}&limit=25`);
  const hit = (g.data || []).find(x => String(x.name).trim().toLowerCase() === name.toLowerCase());
  if (!hit) throw new Error(`There is no MailerLite group called "${name}". Please create it in MailerLite > Subscribers > Groups.`);
  return hit;
};
const lastSent = async () => {
  try {
    const c = await ml("GET", "/campaigns?filter[status]=sent&limit=10");
    const times = (c.data || []).map(x => x.finished_at || x.scheduled_for || x.created_at).filter(Boolean).map(t => new Date(t.replace(" ", "T") + (/[zZ+]/.test(t.slice(10)) ? "" : "Z")));
    return times.length ? new Date(Math.max(...times)) : null;
  } catch (e) { return null; }
};
const sender = async () => {
  if (process.env.MAILERLITE_FROM) return process.env.MAILERLITE_FROM;
  const me = await ml("GET", "/account").catch(() => null);
  const email = me && me.data && (me.data.sender && me.data.sender.email || me.data.email);
  if (!email) throw new Error("Please add MAILERLITE_FROM (a sender email verified in MailerLite) in Vercel.");
  return email;
};

/* ---------- Handler ---------- */
module.exports = async (req, res) => {
  const reply = (code, obj) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(obj)); };
  if (req.method !== "POST") return reply(405, { error: "Use the Email subscribers page in the admin site." });
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token || !(await canEdit(token))) return reply(401, { error: "Please sign in to the admin site first." });
  if (!process.env.MAILERLITE_API_KEY) return reply(500, { error: "MAILERLITE_API_KEY is not set in Vercel yet." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const action = body.action || "preview";
  const note = String(body.note || "").slice(0, 2000).trim();
  const subjectIn = String(body.subject || "").slice(0, 150).trim();

  try {
    const days = Number(body.days) || 0;
    let since;
    if (days > 0) since = new Date(Date.now() - Math.min(days, 90) * 864e5);
    else since = (await lastSent()) || new Date(Date.now() - 7 * 864e5);
    const { found, count } = await findNew(token, since.toISOString());
    const html = buildEmail(found, note);
    const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
    const subject = subjectIn || `New at TMCREM: ${today}`;

    if (action === "preview") {
      const all = await group(GROUPS.all).catch(e => ({ error: e.message }));
      return reply(200, { since: since.toISOString(), count, html, subject, subscribers: all.active_count != null ? all.active_count : null, groupError: all.error || null });
    }
    if (action !== "test" && action !== "send") return reply(400, { error: "Unknown action" });
    if (!count && !note) return reply(400, { error: "There is nothing new to send. Add a note, or choose a longer period." });
    const g = await group(action === "test" ? GROUPS.test : GROUPS.all);
    const c = await ml("POST", "/campaigns", {
      name: `${action === "test" ? "TEST " : ""}${subject}`, type: "regular", groups: [g.id],
      emails: [{ subject: (action === "test" ? "[TEST] " : "") + subject, from_name: process.env.MAIL_FROM_NAME || "TMCREM", from: await sender(), content: html }]
    });
    await ml("POST", `/campaigns/${c.data.id}/schedule`, { delivery: "instant" });
    return reply(200, { sent: true, to: g.name, people: g.active_count != null ? g.active_count : null });
  } catch (e) {
    return reply(500, { error: String(e.message || e), details: e.details || null });
  }
};
