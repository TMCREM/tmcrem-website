// Admin sign-in step 2: Google sends the person back here.
// We check the Gmail address against ADMIN_EMAILS. If it is allowed, the browser is given the
// website's editing key (GITHUB_TOKEN) and the admin page opens. Anyone else is turned away.
// Needs, in the tmcrem-admin Vercel project: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// ADMIN_EMAILS (comma-separated Gmail addresses) and GITHUB_TOKEN (a fine-grained token for
// TMCREM/tmcrem-website with Contents: Read and write).

const back = (res, error) => {
  res.statusCode = 302;
  res.setHeader("Location", `/?error=${encodeURIComponent(error)}`);
  res.end();
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const url = new URL(req.url, "https://x");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = (req.headers.cookie || "").split(/;\s*/).find(c => c.startsWith("tmcrem_oauth_state="));
  res.setHeader("Set-Cookie", "tmcrem_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  if (url.searchParams.get("error")) return back(res, "cancelled");
  if (!code || !state || !cookie || cookie.split("=")[1] !== state) return back(res, "check_failed");

  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMIN_EMAILS, GITHUB_TOKEN } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !ADMIN_EMAILS || !GITHUB_TOKEN) return back(res, "not_set_up");

  try {
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const tr = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: `https://${host}/api/callback`,
        grant_type: "authorization_code"
      })
    });
    const tok = await tr.json();
    if (!tok.access_token) return back(res, "google_failed");
    const ur = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tok.access_token}` }
    });
    const user = await ur.json();
    const email = String(user.email || "").trim().toLowerCase();
    const allowed = ADMIN_EMAILS.split(",").map(e => e.trim().toLowerCase()).filter(Boolean);
    if (!email || user.email_verified !== true || !allowed.includes(email)) return back(res, "not_allowed");

    const account = JSON.stringify({ backendName: "github", token: GITHUB_TOKEN }).replace(/</g, "\\u003c");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(`<!DOCTYPE html><html><head><meta name="robots" content="noindex"></head><body>
<script>localStorage.setItem("sveltia-cms.user", ${JSON.stringify(account)}); location.replace("/");</script>
</body></html>`);
  } catch (e) {
    back(res, "google_failed");
  }
};
