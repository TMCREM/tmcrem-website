// Receives the two website forms and keeps them privately in the church's Supabase:
//   kind "application" - Church unit application  -> table applications
//   kind "receipt"     - Donation receipt upload   -> table receipts + file in private bucket "receipts"
// Then emails the person a confirmation and tells the church (from/to MAIL_FROM), if email is set up.
// Only the admin site can read what is stored. See _lib.js for the Vercel settings needed.
const crypto = require("crypto");
const { sbReady, db, putFile, sendMail, emailHtml, emailText, mailReady, mailUser, mailHint } = require("./_lib");

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "application/pdf": "pdf" };
const MAX_FILE = 3.2 * 1024 * 1024;
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const okDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d + "T00:00:00Z"));

module.exports = async (req, res) => {
  const reply = (code, obj) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(obj)); };
  if (req.method !== "POST") return reply(405, { error: "Use the form on the website." });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.website) return reply(200, { ok: true }); // honeypot field: a bot filled it in
  if (!sbReady()) return reply(503, { error: "not_ready" });

  try {
    if (b.kind === "application") {
      const row = {
        full_name: clean(b.name, 120), phone: clean(b.phone, 40), email: clean(b.email, 160).toLowerCase(),
        unit: clean(b.unit, 80), experience: clean(b.experience, 2000), reason: clean(b.reason, 2000)
      };
      if (!row.full_name || !row.phone || !okEmail(row.email) || !row.unit || !row.reason) return reply(400, { error: "missing" });
      const [saved] = await db("POST", "applications", row, "return=representation");
      const rows = [["Unit", row.unit], ["Name", row.full_name], ["Phone", row.phone], ["Email", row.email]];
      const msg = ["Thank you for applying to serve in the " + row.unit + " unit at TMCREM. We have received your application.", "A church admin will review it and get back to you. You will receive an email when your application status changes."];
      let emailed = false, mail = mailReady() ? "sent" : "not_set";
      try {
        emailed = await sendMail({ to: row.email, subject: "TMCREM: we received your application", html: emailHtml("Application received", msg, rows), text: emailText("Application received", msg, rows) });
        await sendMail({ to: mailUser(), replyTo: row.email, subject: `New unit application: ${row.full_name} (${row.unit})`, html: emailHtml("New unit application", ["Open the admin site > Forms to review it."], [...rows, ["Experience", row.experience || "-"], ["Reason", row.reason]]), text: emailText("New unit application", ["Open the admin site > Forms to review it."], [...rows, ["Reason", row.reason]]) });
      } catch (e) { console.error("email failed", e.message); mail = "failed: " + String(e.code || "error") + " " + String(e.responseCode || "") + (e.code === "EAUTH" ? " " + JSON.stringify(mailHint()) + " " + String(e.response || "").slice(0, 60) : ""); }
      return reply(200, { ok: true, ref: saved.id.slice(0, 8).toUpperCase(), emailed, mail });
    }

    if (b.kind === "receipt") {
      const row = {
        full_name: clean(b.name, 120), email: clean(b.email, 160).toLowerCase(),
        amount: Number(String(b.amount || "").replace(/[^0-9.]/g, "")), paid_on: clean(b.date, 10), purpose: clean(b.purpose, 500)
      };
      if (!row.full_name || !okEmail(row.email) || !(row.amount > 0 && row.amount < 1e10) || !okDate(row.paid_on) || !row.purpose) return reply(400, { error: "missing" });
      const type = clean(b.fileType, 40).toLowerCase();
      if (!TYPES[type] || typeof b.file !== "string") return reply(400, { error: "file_type" });
      const buf = Buffer.from(b.file, "base64");
      if (!buf.length || buf.length > MAX_FILE) return reply(400, { error: "file_size" });
      const path = `${row.paid_on.slice(0, 7)}/${crypto.randomUUID()}.${TYPES[type]}`;
      await putFile(path, buf, type);
      row.file_path = path; row.file_name = clean(b.fileName, 120);
      const [saved] = await db("POST", "receipts", row, "return=representation");
      const amount = "₦" + row.amount.toLocaleString("en-NG");
      const rows = [["Amount", amount], ["Payment date", row.paid_on], ["Purpose", row.purpose], ["Reference", saved.id.slice(0, 8).toUpperCase()]];
      const msg = [`Thank you, ${row.full_name}. We have received your proof of payment.`, "A church admin will check it against the church account and you will get an email once it is confirmed. God bless you."];
      let emailed = false, mail = mailReady() ? "sent" : "not_set";
      try {
        emailed = await sendMail({ to: row.email, subject: "TMCREM: we received your payment receipt", html: emailHtml("Receipt received", msg, rows), text: emailText("Receipt received", msg, rows) });
        await sendMail({ to: mailUser(), replyTo: row.email, subject: `New donation receipt: ${amount} from ${row.full_name}`, html: emailHtml("New donation receipt", ["Open the admin site > Forms to check and approve it."], [["Name", row.full_name], ["Email", row.email], ...rows]), text: emailText("New donation receipt", ["Open the admin site > Forms to check it."], rows) });
      } catch (e) { console.error("email failed", e.message); mail = "failed: " + String(e.code || "error") + " " + String(e.responseCode || "") + (e.code === "EAUTH" ? " " + JSON.stringify(mailHint()) + " " + String(e.response || "").slice(0, 60) : ""); }
      return reply(200, { ok: true, ref: saved.id.slice(0, 8).toUpperCase(), emailed, mail });
    }
    return reply(400, { error: "unknown" });
  } catch (e) {
    console.error(e);
    // A short reason (no secrets) so setup problems can be seen, e.g. "Storage error while saving (401)".
    return reply(500, { error: "server", detail: String(e.message || e).slice(0, 240) });
  }
};
