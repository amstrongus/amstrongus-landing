// Contact form → e-mail via Resend (same approach as hiredar.app, as a Cloudflare Worker).
// Route: amstrongus.com/api/contact  (the site itself stays on Firebase Hosting; Cloudflare runs this in front of it).
// Env (Cloudflare → Worker → Settings → Variables and Secrets, never in the repo):
//   RESEND_API_KEY  secret, from resend.com
//   LEADS_TO        the address that receives the messages
//   LEADS_FROM      optional, e.g. "AmStrongus <kontakt@amstrongus.com>" once the domain is verified in Resend;
//                   default "AmStrongus <onboarding@resend.dev>" (Resend then only delivers to the Resend account's own address)
// The page posts the form as multipart form data: name, email, company, message, consent, website (honeypot), t (page load time).
// Message contents are never logged.

const ORIGINS = ["https://amstrongus.com", "https://www.amstrongus.com"];
const MIN_MS = 2500;

const ok = () => json({ ok: true }, 200);
function json(body, status) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
// strip control characters (keep tab and newlines in the message), trim, cap the length
function clean(value, max, multiline = false) {
  const re = multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return String(value ?? "").replace(re, "").trim().slice(0, max);
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    const origin = request.headers.get("Origin");
    if (origin && !ORIGINS.includes(origin)) return json({ ok: false, error: "origin" }, 403);

    let form;
    try { form = await request.formData(); } catch { return json({ ok: false, error: "bad_request" }, 400); }

    // bots: a filled honeypot or a form sent faster than a person can type gets a quiet 200 and nothing is sent
    if (clean(form.get("website"), 200)) return ok();
    const t = Number(form.get("t"));
    if (!t || Date.now() - t < MIN_MS) return ok();

    const name = clean(form.get("name"), 120);
    const email = clean(form.get("email"), 200);
    const company = clean(form.get("company"), 160);
    const message = clean(form.get("message"), 5000, true);
    const consent = form.get("consent");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || !consent) return json({ ok: false, error: "invalid" }, 400);
    if (!env.RESEND_API_KEY || !env.LEADS_TO) return json({ ok: false, error: "not_configured" }, 500);

    const text = [
      `Name: ${name || "-"}`,
      `Email: ${email}`,
      `Company: ${company || "-"}`,
      `Language: ${clean(form.get("lang"), 5) || "en"}`,
      "",
      message,
    ].join("\n");

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.LEADS_FROM || "AmStrongus <onboarding@resend.dev>",
        to: [env.LEADS_TO],
        reply_to: email,
        subject: `amstrongus.com: ${name || email}`,
        text,
      }),
    });
    if (!res.ok) return json({ ok: false, error: "send_failed" }, 502);
    return ok();
  },
};
