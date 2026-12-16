// Admin sign-in step 2: GitHub sends the person back here. Swap the code for a token and
// hand it to the admin page (the window that opened this pop-up).
// Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET set in Vercel.
const page = (status, content) => `<!DOCTYPE html><html><body><p>${status === "success" ? "Signed in. You can close this window." : "Sign-in failed. Close this window and try again."}</p>
<script>
(function () {
  var msg = "authorization:github:${status}:" + ${JSON.stringify(JSON.stringify(content))};
  function receive(e) { window.opener.postMessage(msg, e.origin); window.removeEventListener("message", receive, false); }
  window.addEventListener("message", receive, false);
  if (window.opener) window.opener.postMessage("authorizing:github", "*");
})();
</script></body></html>`;

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  const url = new URL(req.url, "https://x");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookie = (req.headers.cookie || "").split(/;\s*/).find(c => c.startsWith("tmcrem_oauth_state="));
  res.setHeader("Set-Cookie", "tmcrem_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  if (!code || !state || !cookie || cookie.split("=")[1] !== state) {
    return res.end(page("error", { provider: "github", error: "Sign-in check failed. Please try again." }));
  }
  try {
    const r = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code })
    });
    const data = await r.json();
    if (!data.access_token) throw new Error(data.error_description || "No token");
    res.end(page("success", { provider: "github", token: data.access_token }));
  } catch (e) {
    res.end(page("error", { provider: "github", error: String(e.message || e) }));
  }
};
