const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
}
const githubButton = document.getElementById("githubButton");
const userMini = document.querySelector(".user-mini");
const accountStat = document.querySelectorAll(".stat-card")[2];
const accountName = accountStat?.querySelector("strong");
const accountHint = accountStat?.querySelector("small");
const statCards = document.querySelectorAll(".stat-card");

async function loadHealth() {
  const statusPill = document.querySelector(".status-pill");
  const computeValue = statCards[1]?.querySelector("strong");
  const computeHint = statCards[1]?.querySelector("small");
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    if (!response.ok) throw new Error("health unavailable");
    const health = await response.json();
    if (statusPill) statusPill.innerHTML = `<i></i> API ${health.ok ? "online" : "offline"}`;
    if (computeValue) computeValue.textContent = health.rdpProviderConfigured ? "Provider ready" : "Not connected";
    if (!health.oauthConfigured) {
      if (accountHint) accountHint.textContent = "Admin perlu melengkapi konfigurasi GitHub OAuth di Vercel.";
      githubButton.textContent = "GitHub setup required";
      githubButton.onclick = () => notify("Login GitHub belum aktif. Admin perlu mengisi GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, dan SESSION_SECRET di Vercel.");
    }
    if (computeHint) computeHint.textContent = health.rdpProviderConfigured ? "Provider credentials detected; adapter still required" : "Connect a compute provider to continue";
  } catch {
    if (statusPill) statusPill.innerHTML = "<i></i> API unavailable";
    if (computeValue) computeValue.textContent = "Unknown";
    if (computeHint) computeHint.textContent = "Could not read provider status";
  }
}

async function loadAccount() {
  try {
    const response = await fetch("/api/me", { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error("API unavailable");
    const data = await response.json();
    if (data.authenticated && data.user) {
      const user = data.user;
      githubButton.textContent = "↗ " + (user.name || user.login);
      githubButton.onclick = async () => {
        if (!confirm("Keluar dari akun Velix?")) return;
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        location.href = "/";
      };
      if (accountName) accountName.textContent = user.login;
      if (accountHint) accountHint.textContent = "Signed in with GitHub";
      if (userMini) {
        userMini.querySelector(".avatar").textContent = (user.login || "V").slice(0, 1).toUpperCase();
        userMini.querySelector("b").textContent = user.name || user.login;
        userMini.querySelector("small").textContent = "GitHub account";
      }
    } else {
      githubButton.textContent = "↗ Continue with GitHub";
      githubButton.onclick = () => { location.href = "/api/auth/github/start"; };
      if (accountName) accountName.textContent = "Guest";
      if (accountHint) accountHint.textContent = "Sign in with GitHub to continue";
    }
  } catch {
    githubButton.onclick = () => notify("Backend API belum tersedia. Deploy project ke Vercel untuk mengaktifkan endpoint.");
  }
}
githubButton.onclick = () => { location.href = "/api/auth/github/start"; };
document.getElementById("refreshButton").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/sessions", { credentials: "same-origin", cache: "no-store" });
    const data = await response.json();
    if (response.status === 401) return notify("Login dengan GitHub terlebih dahulu.");
    if (!response.ok) return notify(data.message || "Gagal memuat sesi.");
    notify(data.sessions?.length ? `Ditemukan ${data.sessions.length} sesi.` : "Belum ada sesi RDP. Provider VM belum terhubung.");
  } catch {
    notify("Backend API belum tersedia. Deploy project ke Vercel terlebih dahulu.");
  }
});
document.getElementById("setupButton").addEventListener("click", () => {
  document.getElementById("guide").scrollIntoView({behavior:"smooth"});
});
document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
document.querySelectorAll(".nav-item").forEach(link => link.addEventListener("click", () => {
  document.getElementById("sidebar").classList.remove("open");
}));
const authResult = new URLSearchParams(location.search).get("auth");
if (authResult === "success") notify("Login GitHub berhasil.");
if (authResult === "failed") notify("Login GitHub gagal. Silakan coba lagi.");
if (authResult === "cancelled") notify("Login dibatalkan.");
if (authResult) history.replaceState({}, "", location.pathname);
loadHealth().then(loadAccount);
