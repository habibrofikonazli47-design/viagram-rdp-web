const { readSession } = require("./_lib/session");

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  const user = readSession(req);
  if (!user) return res.status(200).json({ authenticated: false, user: null });
  return res.status(200).json({ authenticated: true, user: { id: user.sub, login: user.login, name: user.name, avatar_url: user.avatar_url } });
};