const crypto = require("node:crypto");

const COOKIE_NAME = "velix_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  return process.env.SESSION_SECRET || "";
}
function sign(value) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}
function encodeSession(user) {
  const payload = Buffer.from(JSON.stringify({
    sub: String(user.id),
    login: user.login,
    name: user.name || user.login,
    avatar_url: user.avatar_url || "",
    exp: Math.floor(Date.now() / 1000) + MAX_AGE
  })).toString("base64url");
  return payload + "." + sign(payload);
}
function readSession(req) {
  if (!secret()) return null;
  const raw = (req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE_NAME + "="));
  if (!raw) return null;
  const token = decodeURIComponent(raw.slice(COOKIE_NAME.length + 1));
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const expected = Buffer.from(sign(parts[0]));
  const actual = Buffer.from(parts[1]);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}
function cookieOptions(maxAge) {
  const secure = process.env.NODE_ENV === "development" ? "" : "; Secure";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}
function setSessionCookie(res, user) {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${encodeURIComponent(encodeSession(user))}; ${cookieOptions(MAX_AGE)}`);
}
function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${cookieOptions(0)}`);
}
function requireSession(req, res) {
  const user = readSession(req);
  if (!user) {
    res.status(401).json({ error: "unauthorized", message: "Silakan login dengan GitHub." });
    return null;
  }
  return user;
}
module.exports = { readSession, setSessionCookie, clearSessionCookie, requireSession };