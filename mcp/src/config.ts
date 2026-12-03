function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} manquant`);
  return value;
}

const port = Number(process.env.PORT ?? 8001);
const publicUrl = (process.env.MCP_PUBLIC_URL ?? `http://localhost:${port}`).replace(/\/+$/, "");
const siteUrl = (process.env.SOLEA_SITE_URL ?? "https://solea.boldys.ai").replace(/\/+$/, "");

export const config = {
  port,
  publicUrl,
  siteUrl,
  apiUrl: (process.env.SOLEA_API_URL ?? siteUrl).replace(/\/+$/, ""),
  apiSecret: required("MCP_API_SECRET"),
  databaseUrl: required("DATABASE_URL"),
  scope: "admin",
  redirectHosts: ["claude.ai", "claude.com"],
  appName: "Soléa Longevity",
  maxUploadBytes: 8 * 1024 * 1024,
};

if (config.apiSecret.length < 32) throw new Error("MCP_API_SECRET doit compter au moins 32 caractères");
