// Daily email summary for subscribers (MailerLite group "Website subscribers").
// Vercel runs this once a day (see vercel.json "crons"). It looks at what changed on the website
// in the last 24 hours and, if there is a NEW announcement, event, sermon or gallery photo, it
// emails one summary to the group. Small edits (typos, times) send nothing.
//
// Needs, in the tmcrem-admin Vercel project (Settings > Environment Variables):
//   MAILERLITE_API_KEY  - from MailerLite > Integrations > API (keep private)
//   MAIL_FROM           - the sender email that MailerLite has verified for the account
//   CRON_SECRET         - any long random text; Vercel sends it with the daily run
// Optional: MAIL_FROM_NAME (default "TMCREM"), GITHUB_TOKEN (only raises GitHub's rate limit).
//
// Manual use (add ?key=CRON_SECRET):
//   ?mode=preview&hours=720  show the email for the last 30 days, sends nothing
//   ?mode=check              make a draft in MailerLite to check the setup, then delete it; sends nothing
//   ?mode=test&hours=720     send the summary ONLY to a MailerLite group named "Test"

const REPO = "TMCREM/tmcrem-website";
const SITE = "https://tmcrem-website-tmcrem-website.vercel.app";
const ML = "https://connect.mailerlite.com/api";
const SUBSCRIBERS_GROUP = "Website subscribers";
const TEST_GROUP = "Test";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const en = o => (o == null ? "" : typeof o === "string" ? o : o.en || o.yo || "");

const gh = async (path) => {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "tmcrem-digest" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, { headers });
  if (!r.ok) throw new Error(`GitHub ${r.status} for ${path}`);
  return r.json();
};
const content = async (sha, file) => {
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${sha}/tmcrem-website/content/${file}.json`);
  if (r.status === 404) return {};
  if (!r.ok) throw new Error(`raw ${r.status} for ${file}`);
  return r.json();
};

// What counts as "the same item" when comparing before and after.
const LISTS = {
  announcements: { get: d => d.announcements || [], id: a => JSON.stringify([en(a.title), a.date || ""]) },
  events: { get: d => d.events || [], id: e => JSON.stringify([en(e.title), e.date || ""]) },
  sermons: { get: d => d.sermons || [], id: s => JSON.stringify([s.title || "", s.date || "", s.videoUrl || ""]) },
  gallery: { get: d => ((d.gallery || {}).photos || []).filter(p => p && p.image), id: p => p.image }
};

const findNew = async (hours) => {
  const since = new Date(Date.now() - hours * 3600e3).toISOString();
  const commits = await gh(`/commits?sha=main&since=${since}&path=tmcrem-website/content&per_page=100`);
  if (!commits.length) return { found: {}, count: 0 };
  const head = commits[0].sha;
  const oldest = await gh(`/commits/${commits[commits.length - 1].sha}`);
  const base = oldest.parents && oldest.parents[0] ? oldest.parents[0].sha : null;
  const found = {}; let count = 0;
  for (const [file, spec] of Object.entries(LISTS)) {
    const after = spec.get(await content(head, file));
    const before = base ? new Set(spec.get(await content(base, file)).map(spec.id)) : new Set();
    const added = after.filter(x => !before.has(spec.id(x)));
    if (added.length) { found[file] = added; count += added.length; }
  }
  return { found, count };
};

const fmtDate = d => { try { return d ? new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }) : ""; } catch (e) { return d || ""; } };

const section = (title, link, body) => `
<tr><td style="padding:22px 28px 6px"><h2 style="margin:0 0 10px;font:700 20px Georgia,serif;color:#0B1F5B">${title}</h2>${body}
<p style="margin:10px 0 0"><a href="${SITE}/${link}" style="color:#123BC5;font-weight:600">See it on the website &rarr;</a></p></td></tr>`;

const buildEmail = (found) => {
  const parts = [];
  if (found.announcements) parts.push(section("Announcements", "#home", found.announcements.map(a =>
    `<p style="margin:0 0 10px"><b>${esc(en(a.title))}</b>${a.date ? ` <span style="color:#667085">(${esc(fmtDate(a.date))})</span>` : ""}<br>${esc(en(a.body))}</p>`).join("")));
  if (found.events) parts.push(section("Events", "#events", found.events.map(e =>
    `<p style="margin:0 0 10px"><b>${esc(en(e.title))}</b><br>${esc(fmtDate(e.date))}${e.start ? `, ${esc(e.start)}${e.end ? `&ndash;${esc(e.end)}` : ""} (Ibadan time)` : ""}${e.location ? `<br>${esc(e.location)}` : ""}${en(e.description) ? `<br>${esc(en(e.description))}` : ""}</p>`).join("")));
  if (found.sermons) parts.push(section("New messages", "#sermons", found.sermons.map(s =>
    `<p style="margin:0 0 10px"><b>${esc(s.title)}</b>${s.speaker ? ` &middot; ${esc(s.speaker)}` : ""}${s.videoUrl ? `<br><a href="${esc(s.videoUrl)}" style="color:#123BC5">Watch</a>` : ""}</p>`).join("")));
  if (found.gallery) parts.push(section("New photos", "#gallery", `<p style="margin:0 0 8px">${found.gallery.length} new photo${found.gallery.length > 1 ? "s" : ""} in the gallery.</p>` +
    found.gallery.slice(0, 4).map(p => `<img src="${SITE}${esc(p.image)}" alt="${esc(en(p.caption))}" width="250" style="width:250px;max-width:100%;border-radius:8px;margin:0 8px 8px 0;display:inline-block">`).join("")));
  return `<!DOCTYPE html><html><body style="margin:0;background:#F1F5FF;font:16px/1.5 Arial,sans-serif;color:#101828">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5FF"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0B1F5B;padding:22px 28px;border-bottom:4px solid #D4AF37">
<p style="margin:0;font:700 24px Georgia,serif;color:#D4AF37">TMCREM</p>
<p style="margin:4px 0 0;color:#fff;font-size:14px">The Mission Of Christ Redeemer Ministry Int'l &middot; WORSHIP | WORD | POWER</p></td></tr>
<tr><td style="padding:22px 28px 0"><p style="margin:0">Here is what's new on the church website.</p></td></tr>
${parts.join("")}
<tr><td style="padding:24px 28px;color:#667085;font-size:13px;border-top:1px solid #e4e7ec">
No. 2 Najimudeen Street, behind Dewise Hotel, Odo Ona Elewe, Ibadan.<br>
You get this because you signed up on the TMCREM website. <a href="{$unsubscribe}" style="color:#667085">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>`;
};

const ml = async (method, path, body) => {
  const r = await fetch(ML + path, {
    method,
    headers: { Authorization: `Bearer ${process.env.MAILERLITE_API_KEY}`, "Content-Type": "application/json", Accept: "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let data; try { data = text ? JSON.parse(text) : {}; } catch (e) { data = { raw: text }; }
  if (!r.ok) { const err = new Error(`MailerLite ${r.status}: ${data.message || text.slice(0, 300)}`); err.details = data.errors; throw err; }
  return data;
};
const groupId = async (name) => {
  const g = await ml("GET", `/groups?filter[name]=${encodeURIComponent(name)}&limit=25`);
  const hit = (g.data || []).find(x => x.name.trim().toLowerCase() === name.toLowerCase());
  if (!hit) throw new Error(`No MailerLite group called "${name}"`);
  return hit.id;
};
const makeCampaign = (name, subject, html, group) => ml("POST", "/campaigns", {
  name, type: "regular", groups: [group],
  emails: [{ subject, from_name: process.env.MAIL_FROM_NAME || "TMCREM", from: process.env.MAIL_FROM, content: html }]
});

module.exports = async (req, res) => {
  const send = (code, obj, type = "application/json") => {
    res.statusCode = code; res.setHeader("Content-Type", type + "; charset=utf-8"); res.setHeader("Cache-Control", "no-store");
    res.end(type === "application/json" ? JSON.stringify(obj, null, 2) : obj);
  };
  const url = new URL(req.url, "https://x");
  const secret = process.env.CRON_SECRET;
  const given = (req.headers.authorization || "").replace(/^Bearer\s+/i, "") || url.searchParams.get("key");
  if (!secret || given !== secret) return send(401, { error: "Not allowed" });

  const mode = url.searchParams.get("mode") || "daily";
  const hours = Math.min(Math.max(Number(url.searchParams.get("hours")) || 24, 1), 24 * 60);
  try {
    if (mode === "check") {
      if (!process.env.MAILERLITE_API_KEY || !process.env.MAIL_FROM) return send(500, { ok: false, error: "MAILERLITE_API_KEY or MAIL_FROM is missing in Vercel" });
      const group = await groupId(SUBSCRIBERS_GROUP);
      const c = await makeCampaign("Setup check (draft, never sent)", "Setup check", buildEmail({ announcements: [{ title: "Setup check", body: "This draft is deleted straight away." }] }), group);
      await ml("DELETE", `/campaigns/${c.data.id}`);
      return send(200, { ok: true, message: "MailerLite accepted a draft with our email design, then it was deleted. Nothing was sent." });
    }
    const { found, count } = await findNew(hours);
    if (mode === "preview") return send(200, count ? buildEmail(found) : `<p>Nothing new in the last ${hours} hours.</p>`, "text/html");
    if (!count) return send(200, { sent: false, reason: `Nothing new in the last ${hours} hours` });
    const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Africa/Lagos" });
    const group = await groupId(mode === "test" ? TEST_GROUP : SUBSCRIBERS_GROUP);
    const c = await makeCampaign(`${mode === "test" ? "TEST " : ""}Website update ${today}`, `New at TMCREM: ${today}`, buildEmail(found), group);
    await ml("POST", `/campaigns/${c.data.id}/schedule`, { delivery: "instant" });
    return send(200, { sent: true, to: mode === "test" ? TEST_GROUP : SUBSCRIBERS_GROUP, items: count });
  } catch (e) {
    return send(500, { ok: false, error: String(e.message || e), details: e.details });
  }
};
