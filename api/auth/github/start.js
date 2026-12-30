const crypto = require("node:crypto");

module.exports = function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  const clientId = process.env.GITHUB_CLIENT_ID;
  const sessionSecret = process.env.SESSION_SECRET;
  if (!clientId || !sessionSecret) {
    return res.status(503).json({ error: "oauth_not_configured", message: "Admin perlu mengisi GITHUB_CLIENT_ID dan SESSION_SECRET di environment variables." });
  }
  const state = crypto.randomBytes(24).toString("base64url");
  const secure = process.env.NODE_ENV === "development" ? "" : "; Secure";
  res.setHeader("Set-Cookie", `velix_oauth_state=${state}; Path=/api/auth/github; HttpOnly; SameSite=Lax; Max-Age=600${secure}`);
  const callback = process.env.GITHUB_CALLBACK_URL || `${req.headers["x-forwarded-proto"] || "https"}://${req.headers.host}/api/auth/github/callback`;
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", callback);
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", state);
  res.writeHead(302, { Location: url.toString(), "Cache-Control": "no-store" });
  res.end();
};