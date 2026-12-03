const colors = {blue: "#1F4E79", blueDeep: "#173B5C", ink: "#2A2A28", muted: "#5C5850", clay: "#B5552B", ivory: "#FBF8F2", sand: "#F3EBDD", line: "#E2D8C6"};

export function escape(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export const pageHeaders = (nonce?: string) => ({
  "Content-Type": "text/html; charset=utf-8",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  // No form-action: Chrome applies it to the redirect that follows the form, towards the assistant's return URL.
  "Content-Security-Policy": [
    "default-src 'none'",
    "style-src 'unsafe-inline'",
    nonce ? `script-src 'nonce-${nonce}'` : "",
    nonce ? "connect-src 'self'" : "",
    nonce ? "img-src blob:" : "",
    "frame-ancestors 'none'",
    "base-uri 'none'",
  ]
    .filter(Boolean)
    .join("; "),
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
});

export function page(title: string, body: string, script = "", nonce = "") {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escape(title)} | Soléa Longevity</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 16px;
    background: ${colors.sand}; color: ${colors.ink};
    font: 18px/1.6 "Source Sans 3", "Source Sans Pro", system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { width: 100%; max-width: 460px; background: ${colors.ivory}; border-top: 4px solid ${colors.blue}; padding: 36px 28px; }
  .brand { font-family: "Playfair Display", Georgia, serif; font-size: 30px; color: ${colors.blue}; margin: 0; }
  .kicker { font-size: 14px; letter-spacing: .2em; font-weight: 600; color: ${colors.muted}; margin: 0 0 24px; }
  h1 { font-family: "Playfair Display", Georgia, serif; font-weight: 400; font-size: 26px; line-height: 1.25; color: ${colors.blue}; margin: 0 0 12px; }
  p { margin: 0 0 16px; }
  .client { border-left: 3px solid ${colors.clay}; padding: 4px 0 4px 14px; margin: 0 0 24px; }
  label { display: block; font-weight: 600; margin: 0 0 6px; }
  input[type=password], input[type=file] { width: 100%; min-height: 52px; border: 1px solid #8A8378; background: #fff; padding: 10px 12px; font: inherit; }
  input:focus-visible, button:focus-visible { outline: 3px solid ${colors.blue}; outline-offset: 2px; }
  button { width: 100%; min-height: 52px; margin-top: 20px; border: 0; background: ${colors.blue}; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  button:hover { background: ${colors.blueDeep}; }
  button[disabled] { opacity: .6; cursor: progress; }
  .error { border-left: 3px solid ${colors.clay}; background: ${colors.sand}; padding: 10px 14px; }
  .note { font-size: 16px; color: ${colors.muted}; margin-top: 20px; }
  progress { width: 100%; height: 14px; margin-top: 16px; accent-color: ${colors.blue}; }
  img { max-width: 100%; margin-top: 16px; }
</style>
</head>
<body><main>
<p class="brand">Soléa</p><p class="kicker">LONGEVITY</p>
${body}
</main>${script ? `<script nonce="${nonce}">${script}</script>` : ""}</body>
</html>`;
}
