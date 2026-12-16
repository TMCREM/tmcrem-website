// Admin sign-in step 1: send the person to Google to sign in with their Gmail.
// Needs GOOGLE_CLIENT_ID set in the tmcrem-admin Vercel project's Environment Variables.
const crypto = require("crypto");

module.exports = (req, res) => {
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id) {
    res.statusCode = 302;
    res.setHeader("Location", "/?error=not_set_up");
    return res.end();
  }
  const state = crypto.randomBytes(16).toString("hex");
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const redirect = `https://${host}/api/callback`;
  res.setHeader("Set-Cookie", `tmcrem_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.setHeader("Cache-Control", "no-store");
  const q = new URLSearchParams({
    client_id: id,
    redirect_uri: redirect,
    response_type: "code",
    scope: "openid email",
    state,
    prompt: "select_account"
  });
  res.statusCode = 302;
  res.setHeader("Location", `https://accounts.google.com/o/oauth2/v2/auth?${q}`);
  res.end();
};
