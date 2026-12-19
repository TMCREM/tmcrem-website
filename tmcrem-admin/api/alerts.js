// "Phone alerts" for the admin site (page: /alerts.html).
// Adejare writes a short alert (Bible verse, devotion, prayer reminder or announcement) and sends it
// to every phone/browser that turned on alerts on the website, now or at a chosen time.
//
// Who may use it: only someone signed in to the admin site whose GitHub account can edit
// TMCREM/tmcrem-website (checked with GitHub on every request).
//
// Needs, in the tmcrem-admin Vercel project (Settings > Environment Variables):
//   ONESIGNAL_API_KEY - the same OneSignal App API key saved in GitHub (keep private)
// Optional: ONESIGNAL_APP_ID (defaults to the church's app below).

const REPO = "TMCREM/tmcrem-website";
const SITE = "https://www.themissionofchristredeemerministry.online/";
const APP_ID = process.env.ONESIGNAL_APP_ID || "5a0e2f5b-fbe7-48f3-a158-ab53e741a0a4";
const OS = "https://api.onesignal.com";
const KINDS = { verse: "Bible verse", devotion: "Devotion", prayer: "Prayer reminder", announcement: "Announcement" };
const PAGES = ["", "#devotion", "#events", "#sermons", "#live", "#give", "#services", "#contact", "#gallery"];

const canEdit = async (token) => {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: "application/vnd.github+json", "User-Agent": "tmcrem-admin", Authorization: `Bearer ${token}` } });
    if (!r.ok) return false;
    const repo = await r.json();
    return !!(repo.permissions && (repo.permissions.push || repo.permissions.admin));
  } catch (e) { return false; }
};
const os = async (method, path, body) => {
  const r = await fetch(OS + path, {
    method, headers: { "Content-Type": "application/json", Authorization: `Key ${process.env.ONESIGNAL_API_KEY}` },
    body: body ? JSON.stringify(body) : undefined
  });
  const txt = await r.text(); let j = {}; try { j = JSON.parse(txt); } catch (e) {}
  if (!r.ok || (j.errors && !j.id)) {
    const msg = Array.isArray(j.errors) ? j.errors.join(" ") : (j.errors && JSON.stringify(j.errors)) || txt.slice(0, 200);
    throw new Error(`OneSignal said: ${msg || r.status}`);
  }
  return j;
};

module.exports = async (req, res) => {
  const reply = (code, obj) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(obj)); };
  if (req.method !== "POST") return reply(405, { error: "Use the Phone alerts page in the admin site." });
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token || !(await canEdit(token))) return reply(401, { error: "Please sign in to the admin site first." });
  if (!process.env.ONESIGNAL_API_KEY) return reply(500, { error: "ONESIGNAL_API_KEY is not set in the tmcrem-admin Vercel project yet." });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  try {
    if (body.action === "list") {
      const j = await os("GET", `/notifications?app_id=${APP_ID}&limit=15`);
      const items = (j.notifications || []).map(n => ({
        id: n.id, title: (n.headings || {}).en || "", text: (n.contents || {}).en || "",
        sendAfter: n.send_after ? n.send_after * 1000 : null, canceled: !!n.canceled,
        delivered: n.successful != null ? n.successful : null, clicked: n.converted != null ? n.converted : null,
        scheduled: !n.canceled && n.send_after * 1000 > Date.now() && !(n.completed_at)
      }));
      return reply(200, { items });
    }
    if (body.action === "cancel") {
      if (!/^[0-9a-f-]{36}$/i.test(body.id || "")) return reply(400, { error: "Unknown alert" });
      await os("DELETE", `/notifications/${body.id}?app_id=${APP_ID}`);
      return reply(200, { canceled: true });
    }
    if (body.action !== "send") return reply(400, { error: "Unknown action" });

    const kind = KINDS[body.kind] ? body.kind : "announcement";
    const title = String(body.title || "").trim().slice(0, 80);
    const message = String(body.message || "").trim().slice(0, 300);
    if (!message) return reply(400, { error: "Please write the message." });
    const page = PAGES.includes(body.page) ? body.page : "";
    const payload = {
      app_id: APP_ID, target_channel: "push", included_segments: ["Total Subscriptions"],
      headings: { en: title || `TMCREM: ${KINDS[kind]}` }, contents: { en: message },
      url: SITE + page, chrome_web_icon: SITE + "images/logo-192.png"
    };
    if (body.when) {
      // "2026-12-18T06:00" typed in Ibadan time (UTC+1)
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(body.when)) return reply(400, { error: "Please pick a valid date and time." });
      const at = new Date(body.when + ":00+01:00");
      if (at.getTime() < Date.now() + 60e3) return reply(400, { error: "Please pick a time in the future (or leave it empty to send now)." });
      if (at.getTime() > Date.now() + 29 * 864e5) return reply(400, { error: "You can schedule up to 29 days ahead." });
      payload.send_after = at.toISOString();
    }
    const j = await os("POST", "/notifications?c=push", payload);
    return reply(200, { sent: true, id: j.id, scheduled: !!payload.send_after, recipients: j.recipients != null ? j.recipients : null });
  } catch (e) {
    return reply(500, { error: String(e.message || e) });
  }
};
