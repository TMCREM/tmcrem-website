// Admin sign-in step 1: send the person to GitHub to approve access.
// Needs GITHUB_CLIENT_ID set in the Vercel project's Environment Variables.
const crypto = require("crypto");

module.exports = (req, res) => {
  const id = process.env.GITHUB_CLIENT_ID;
  if (!id) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Admin sign-in is not set up yet: GITHUB_CLIENT_ID is missing in Vercel.");
  }
  const state = crypto.randomBytes(16).toString("hex");
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const redirect = `https://${host}/api/callback`;
  res.setHeader("Set-Cookie", `tmcrem_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.statusCode = 302;
  res.setHeader("Location", `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(id)}&scope=repo,user&state=${state}&redirect_uri=${encodeURIComponent(redirect)}`);
  res.end();
};
