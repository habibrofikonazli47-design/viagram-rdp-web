module.exports = function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "method_not_allowed" });
  const requiredOAuth = ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "SESSION_SECRET"];
  const missingOAuth = requiredOAuth.filter(key => !process.env[key]);
  const rdpProviderConfigured = Boolean(process.env.RDP_PROVIDER_URL && process.env.RDP_PROVIDER_TOKEN);
  return res.status(200).json({
    ok: true,
    service: "velix-cloud-rdp-api",
    oauthConfigured: missingOAuth.length === 0,
    missingOAuth,
    rdpProviderConfigured
  });
};
