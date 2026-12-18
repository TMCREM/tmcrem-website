// "Forms" in the admin site (page: /forms.html): unit applications and donation receipts sent from the website.
// Adejare can view them, open receipt files, approve / reject (and mark applications "reviewing"),
// add a private note, email the person about the decision, and delete a record when asked.
//
// Who may use it: only someone signed in to the admin site whose GitHub account can edit
// TMCREM/tmcrem-website (checked with GitHub on every request).
// Needs SUPABASE_URL and SUPABASE_SECRET_KEY (and MAIL_FROM + GMAIL_APP_PASSWORD for emails) in Vercel.
const { sbReady, db, fileLink, deleteFile, mailReady, sendMail, emailHtml, emailText } = require("./_lib");

const REPO = "TMCREM/tmcrem-website";
const TABLES = {
  applications: { statuses: ["new", "reviewing", "approved", "rejected"] },
  receipts: { statuses: ["pending", "approved", "rejected"] }
};
const ID = /^[0-9a-f-]{36}$/i;

const canEdit = async (token) => {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: "application/vnd.github+json", "User-Agent": "tmcrem-admin", Authorization: `Bearer ${token}` } });
    if (!r.ok) return false;
    const repo = await r.json();
    return !!(repo.permissions && (repo.permissions.push || repo.permissions.admin));
  } catch (e) { return false; }
};

const naira = n => "₦" + Number(n).toLocaleString("en-NG");
const decisionEmail = (table, row, status, note) => {
  const extra = note ? [`Message from the church: ${note}`] : [];
  if (table === "applications") {
    const m = {
      reviewing: ["Your application is being reviewed", [`Dear ${row.full_name}, thank you for applying to the ${row.unit} unit. Your application is now being reviewed and we will contact you soon.`]],
      approved: ["Your application has been approved", [`Dear ${row.full_name}, we are happy to let you know that your application to serve in the ${row.unit} unit has been approved. Welcome! The unit leader or a church admin will contact you with the next steps.`]],
      rejected: ["About your application", [`Dear ${row.full_name}, thank you for your willingness to serve in the ${row.unit} unit. We are not able to accept your application at this time. Please speak with a church admin if you have any questions.`]]
    }[status];
    return m && { subject: `TMCREM: ${m[0]}`, title: m[0], paras: [...m[1], ...extra] };
  }
  const m = {
    approved: ["Your gift has been confirmed", [`Dear ${row.full_name}, we have confirmed your payment of ${naira(row.amount)} (${row.purpose}) made on ${row.paid_on}. Thank you for your faithful giving. God bless you.`]],
    rejected: ["We could not confirm your payment", [`Dear ${row.full_name}, we could not match your receipt for ${naira(row.amount)} made on ${row.paid_on} with the church account. Please contact a church admin so we can sort it out.`]]
  }[status];
  return m && { subject: `TMCREM: ${m[0]}`, title: m[0], paras: [...m[1], ...extra] };
};

module.exports = async (req, res) => {
  const reply = (code, obj) => { res.statusCode = code; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(obj)); };
  if (req.method !== "POST") return reply(405, { error: "Use the Forms page in the admin site." });
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token || !(await canEdit(token))) return reply(401, { error: "Please sign in to the admin site first." });
  if (!sbReady()) return reply(500, { error: "SUPABASE_URL and SUPABASE_SECRET_KEY are not set in the tmcrem-admin Vercel project yet." });

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const table = TABLES[b.table] ? b.table : null;
  if (!table) return reply(400, { error: "Unknown list" });
  try {
    if (b.action === "list") {
      const st = TABLES[table].statuses.includes(b.status) ? `&status=eq.${b.status}` : "";
      const rows = await db("GET", `${table}?select=*&order=created_at.desc&limit=300${st}`);
      return reply(200, { rows, mail: mailReady() });
    }
    if (!ID.test(b.id || "")) return reply(400, { error: "Unknown record" });
    const [row] = await db("GET", `${table}?id=eq.${b.id}&select=*`);
    if (!row) return reply(404, { error: "This record no longer exists." });

    if (b.action === "file") {
      if (table !== "receipts") return reply(400, { error: "No file" });
      return reply(200, { url: await fileLink(row.file_path) });
    }
    if (b.action === "update") {
      const status = TABLES[table].statuses.includes(b.status) ? b.status : row.status;
      const note = String(b.note == null ? row.admin_note || "" : b.note).trim().slice(0, 1000);
      const [saved] = await db("PATCH", `${table}?id=eq.${b.id}`, { status, admin_note: note || null, reviewed_at: new Date().toISOString() }, "return=representation");
      let emailed = false, emailError = null;
      if (b.notify && status !== row.status) {
        const m = decisionEmail(table, row, status, b.emailNote ? String(b.emailNote).trim().slice(0, 1000) : "");
        if (m) {
          try { emailed = await sendMail({ to: row.email, subject: m.subject, html: emailHtml(m.title, m.paras), text: emailText(m.title, m.paras) }); if (!emailed) emailError = "Email is not set up yet (MAIL_FROM and GMAIL_APP_PASSWORD)."; }
          catch (e) { emailError = "Saved, but the email could not be sent: " + e.message; }
        }
      }
      return reply(200, { row: saved, emailed, emailError });
    }
    if (b.action === "delete") {
      if (table === "receipts" && row.file_path) await deleteFile(row.file_path).catch(() => {});
      await db("DELETE", `${table}?id=eq.${b.id}`);
      return reply(200, { deleted: true });
    }
    return reply(400, { error: "Unknown action" });
  } catch (e) {
    return reply(500, { error: String(e.message || e) });
  }
};
