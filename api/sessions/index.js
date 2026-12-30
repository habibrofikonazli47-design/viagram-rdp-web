const { requireSession } = require("../_lib/session");

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const user = requireSession(req, res);
  if (!user) return;
  if (req.method === "GET") {
    return res.status(200).json({ sessions: [], providerConfigured: Boolean(process.env.RDP_PROVIDER_URL && process.env.RDP_PROVIDER_TOKEN), message: "Belum ada sesi RDP yang dibuat." });
  }
  if (req.method === "POST") {
    if (!process.env.RDP_PROVIDER_URL || !process.env.RDP_PROVIDER_TOKEN) {
      return res.status(503).json({ error: "provider_not_configured", message: "Provider VM belum dikonfigurasi. Tidak ada mesin RDP yang dibuat." });
    }
    return res.status(501).json({ error: "provider_adapter_missing", message: "Kredensial provider terdeteksi, tetapi adapter provider belum diimplementasikan. Pembuatan VM dinonaktifkan agar tidak membuat resource yang salah." });
  }
  return res.status(405).json({ error: "method_not_allowed" });
};