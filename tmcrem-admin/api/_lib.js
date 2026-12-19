// Shared helpers for the TMCREM server functions: Supabase (database + private file storage) and
// email through the church Gmail. The same file is kept in tmcrem-website/api and tmcrem-admin/api.
//
// Vercel Environment Variables used:
//   SUPABASE_URL         - e.g. https://xxxx.supabase.co
//   SUPABASE_SECRET_KEY  - Supabase secret key (or the older service_role key). Keep private.
//   MAIL_FROM            - the church Gmail address that sends emails
//   GMAIL_APP_PASSWORD   - 16-letter Google app password for that Gmail. Keep private.
//   MAIL_FROM_NAME       - optional, default "TMCREM"

const SITE = "https://www.themissionofchristredeemerministry.online/";

const sbReady = () => !!(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
const sbHeaders = (extra = {}) => {
  const key = process.env.SUPABASE_SECRET_KEY;
  const h = { apikey: key, ...extra };
  if (/^eyJ/.test(key)) h.Authorization = `Bearer ${key}`; // older JWT-style keys
  return h;
};
const sbBase = () => process.env.SUPABASE_URL.replace(/\/+$/, "");
const sbFail = async (r, what) => {
  const txt = await r.text().catch(() => "");
  const e = new Error(`Storage error while ${what} (${r.status}). ${txt.slice(0, 200)}`);
  e.status = r.status; throw e;
};
// Database (PostgREST)
const db = async (method, path, body, prefer) => {
  const r = await fetch(`${sbBase()}/rest/v1/${path}`, {
    method, headers: sbHeaders({ "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }),
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) await sbFail(r, method === "GET" ? "reading" : "saving");
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
};
// Private file storage (bucket "receipts")
const putFile = async (path, buf, type) => {
  const r = await fetch(`${sbBase()}/storage/v1/object/receipts/${path}`, {
    method: "POST", headers: sbHeaders({ "Content-Type": type, "x-upsert": "false" }), body: buf
  });
  if (!r.ok) await sbFail(r, "uploading the receipt");
};
const fileLink = async (path) => {
  const r = await fetch(`${sbBase()}/storage/v1/object/sign/receipts/${path}`, {
    method: "POST", headers: sbHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ expiresIn: 900 })
  });
  if (!r.ok) await sbFail(r, "opening the receipt");
  const j = await r.json();
  return `${sbBase()}/storage/v1${j.signedURL || j.signedUrl}`;
};
const deleteFile = async (path) => {
  const r = await fetch(`${sbBase()}/storage/v1/object/receipts`, {
    method: "DELETE", headers: sbHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ prefixes: [path] })
  });
  if (!r.ok) await sbFail(r, "deleting the receipt");
};

// Email through Gmail. Returns false (instead of failing) when email is not set up yet.
// Tidy what was pasted into Vercel: spaces, quotes, or "Name <address>" around the Gmail address,
// and spaces or quotes in the app password (Google shows it as four groups of four letters).
const mailUser = () => { const v = String(process.env.MAIL_FROM || "").trim().replace(/^["']|["']$/g, ""); const m = v.match(/<([^>]+)>/); return (m ? m[1] : v).trim().toLowerCase(); };
const mailPass = () => String(process.env.GMAIL_APP_PASSWORD || "").replace(/[\s"'\u00a0\u200b-]+/g, "");
const mailReady = () => !!(mailUser() && mailPass());
// Safe facts about the setup (no secrets), shown when Gmail refuses the login.
const mailHint = () => { const u = mailUser(); return { domain: u.split("@")[1] || "(no @)", passLength: mailPass().length }; };
let transport = null;
const sendMail = async ({ to, subject, text, html, replyTo }) => {
  if (!mailReady() || !to) return false;
  if (!transport) {
    const nodemailer = require("nodemailer");
    transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: mailUser(), pass: mailPass() } });
  }
  await transport.sendMail({ from: `"${process.env.MAIL_FROM_NAME || "TMCREM"}" <${mailUser()}>`, to, subject, text, html, replyTo });
  return true;
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Simple branded email body
const emailHtml = (title, paragraphs, rows) => `<!doctype html><html><body style="margin:0;background:#F1F5FF;font-family:Arial,Helvetica,sans-serif;color:#101828">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0B1F5B;border-bottom:4px solid #D4AF37;padding:18px 22px;color:#fff;font-size:20px;font-weight:bold">TMCREM</td></tr>
<tr><td style="padding:22px"><h1 style="font-size:20px;margin:0 0 12px;color:#0B1F5B">${esc(title)}</h1>
${paragraphs.map(p => `<p style="margin:0 0 12px;line-height:1.5">${esc(p)}</p>`).join("")}
${rows && rows.length ? `<table role="presentation" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;margin-top:8px">${rows.map(([k, v]) => `<tr><td style="color:#475467;border-top:1px solid #e4e9f5;width:40%">${esc(k)}</td><td style="border-top:1px solid #e4e9f5">${esc(v)}</td></tr>`).join("")}</table>` : ""}
<p style="margin:18px 0 0"><a href="${SITE}" style="color:#123BC5;font-weight:bold">Visit the TMCREM website</a></p></td></tr>
<tr><td style="background:#F1F5FF;padding:14px 22px;font-size:12px;color:#475467">The Mission Of Christ Redeemer Ministry Int'l, Odo Ona Elewe, Ibadan.</td></tr>
</table></td></tr></table></body></html>`;
const emailText = (title, paragraphs, rows) => [title, "", ...paragraphs, "", ...(rows || []).map(([k, v]) => `${k}: ${v}`), "", SITE].join("\n");

module.exports = { SITE, sbReady, db, putFile, fileLink, deleteFile, mailReady, mailUser, mailHint, sendMail, emailHtml, emailText, esc };
