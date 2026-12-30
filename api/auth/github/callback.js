const { setSessionCookie } = require("../../_lib/session");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  const cookies = Object.fromEntries((req.headers.cookie || "").split(";").map(v => v.trim()).filter(Boolean).map(v => {
    const i = v.indexOf("="); return [v.slice(0, i), decodeURIComponent(v.slice(i + 1))];
  }));
  const state = req.query.state;
  if (!state || !cookies.velix_oauth_state || state !== cookies.velix_oauth_state) {
    res.setHeader("Set-Cookie", "velix_oauth_state=; Path=/api/auth/github; HttpOnly; SameSite=Lax; Max-Age=0");
    return res.status(400).json({ error: "invalid_oauth_state", message: "Verifikasi OAuth gagal. Silakan coba login kembali." });
  }
  res.setHeader("Set-Cookie", "velix_oauth_state=; Path=/api/auth/github; HttpOnly; SameSite=Lax; Max-Age=0");
  if (req.query.error) { res.writeHead(302, { Location: "/?auth=cancelled", "Cache-Control": "no-store" }); return res.end(); }
  const code = req.query.code;
  if (!code || !process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.SESSION_SECRET) {
    return res.status(503).json({ error: "oauth_not_configured", message: "Konfigurasi GitHub OAuth belum lengkap." });
  }
  try {
    const callback = process.env.GITHUB_CALLBACK_URL || `${req.headers["x-forwarded-proto"] || "https"}://${req.headers.host}/api/auth/github/callback`;
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code, redirect_uri: callback })
    });
    const token = await tokenResponse.json();
    if (!tokenResponse.ok || !token.access_token) throw new Error("GitHub token exchange failed");
    const userResponse = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${token.access_token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "Velix-Cloud-RDP" }
    });
    if (!userResponse.ok) throw new Error("GitHub profile request failed");
    const profile = await userResponse.json();
    setSessionCookie(res, { id: profile.id, login: profile.login, name: profile.name, avatar_url: profile.avatar_url });
    res.writeHead(302, { Location: "/?auth=success", "Cache-Control": "no-store" }); return res.end();
  } catch (error) {
    console.error("GitHub OAuth callback failed:", error.message);
    res.writeHead(302, { Location: "/?auth=failed", "Cache-Control": "no-store" }); return res.end();
  }
};