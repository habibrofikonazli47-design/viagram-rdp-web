module.exports = function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  return res.status(200).json({
    ok: true,
    service: "velix-cloud-rdp-api",
    oauthConfigured: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET && process.env.SESSION_SECRET),
    rdpProviderConfigured: Boolean(process.env.RDP_PROVIDER_URL && process.env.RDP_PROVIDER_TOKEN)
  });
};