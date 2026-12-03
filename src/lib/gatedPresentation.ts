import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * A password-gated meeting presentation whose files live in Vercel Blob, not this
 * public repo. Same design as src/lib/tollPartnership.ts, made reusable:
 *   <PREFIX>_PRIVATE_BASE  index.html and data.js, read only by the route
 *   <PREFIX>_MEDIA_BASE    photos, video, fonts, map; loaded by the browser
 *   <PREFIX>_PASSWORD      the shared password
 * All three are Vercel env vars. The gate fails closed: if any is missing, nobody
 * gets in. Used by /tollbrothers-carolinas-2027. noindex; keep gated presentations
 * out of the sitemap, nav and llms.txt.
 */
export type GateOptions = {
  /** Route path, e.g. "/tollbrothers-carolinas-2027" */
  path: string;
  /** Env var prefix, e.g. "TOLL_CAROLINAS_2027" */
  envPrefix: string;
  /** Cookie name, unique per presentation */
  cookie: string;
  /** Sign-in page copy. Plain text only. */
  title: string;
  eyebrow: [string, string];
  headline: [string, string];
  lead: string;
};

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};

const slash = (u: string) => (u.endsWith("/") ? u : u + "/");

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function createGate(o: GateOptions) {
  const config = () => {
    const password = process.env[`${o.envPrefix}_PASSWORD`];
    const privateBase = process.env[`${o.envPrefix}_PRIVATE_BASE`];
    const mediaBase = process.env[`${o.envPrefix}_MEDIA_BASE`];
    if (!password || !privateBase || !mediaBase) return null;
    return { password, privateBase: slash(privateBase), mediaBase: slash(mediaBase) };
  };

  // The cookie holds an HMAC of the password, so changing the password signs everyone out
  const token = (password: string) => createHmac("sha256", password).update(o.cookie).digest("hex");

  const isSignedIn = (req: NextRequest) => {
    const cfg = config();
    if (!cfg) return false;
    const c = req.cookies.get(o.cookie)?.value;
    return !!c && same(c, token(cfg.password));
  };

  const html = (body: string, status = 200) =>
    new NextResponse(body, { status, headers: { ...privateHeaders, "Content-Type": "text/html; charset=utf-8" } });

  /** Branded sign-in page, styled like the site: charcoal, Cormorant headline, violet pill. */
  const passwordPage = (mediaBase: string | null, error: boolean) => {
    const font = mediaBase
      ? `@font-face{font-family:"Cormorant Garamond";font-weight:400;src:url(${mediaBase}fonts/cormorant-garamond-latin-400-normal.woff2) format("woff2")}
         @font-face{font-family:"Cormorant Garamond";font-weight:600;src:url(${mediaBase}fonts/cormorant-garamond-latin-600-normal.woff2) format("woff2")}
         @font-face{font-family:"Noto Sans";font-weight:400;src:url(${mediaBase}fonts/noto-sans-latin-400-normal.woff2) format("woff2")}
         @font-face{font-family:"Noto Sans";font-weight:700;src:url(${mediaBase}fonts/noto-sans-latin-700-normal.woff2) format("woff2")}`
      : "";
    const logo = mediaBase ? `<img src="${mediaBase}img/dig-paper.png" alt="dig" class="logo">` : `<p class="logo-text">dig</p>`;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${o.title} | Davies Imaging Group</title>
<style>
${font}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#121212;color:#F5F5F5;font-family:"Noto Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
body{display:flex;align-items:center;justify-content:center;padding:24px;position:relative;overflow:hidden}
body::before{content:"";position:absolute;left:-10vw;top:-25vh;width:60vw;height:60vw;border-radius:50%;background:color-mix(in srgb,#6A5ACD 16%,transparent);filter:blur(130px);pointer-events:none}
main{position:relative;width:100%;max-width:440px}
.logo{height:28px;display:block;margin-bottom:48px}
.logo-text{font-weight:700;font-size:24px;margin-bottom:48px}
.eyebrow{font-size:12px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.eyebrow b{color:#857AE0}
h1{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:44px;line-height:1.08;margin:16px 0 0}
h1 strong{font-weight:600}
p.lead{color:rgba(255,255,255,.75);font-size:16px;line-height:1.6;margin-top:16px}
form{margin-top:32px;display:flex;flex-direction:column;gap:12px}
label{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
input{width:100%;height:52px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.04);color:#fff;font:inherit;font-size:16px;padding:0 22px;outline:none}
input:focus{border-color:#6A5ACD}
button{height:52px;border-radius:999px;border:0;background:#6A5ACD;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer;margin-top:8px}
button:hover{background:#5848B5}
.error{color:#E57373;font-size:14px}
.foot{margin-top:40px;font-size:12px;color:rgba(255,255,255,.45)}
.foot a{color:rgba(255,255,255,.7)}
</style></head><body><main>
${logo}
<p class="eyebrow">${o.eyebrow[0]} <span style="color:rgba(255,255,255,.35)">/</span> <b>${o.eyebrow[1]}</b></p>
<h1>${o.headline[0]} <strong>${o.headline[1]}</strong></h1>
<p class="lead">${o.lead}</p>
<form method="post" action="${o.path}">
<label for="pw">Password</label>
<input id="pw" name="password" type="password" autocomplete="current-password" autofocus required>
${error ? `<p class="error">That password did not work. Try again.</p>` : ""}
<button type="submit">View the presentation</button>
</form>
<p class="foot"><a href="https://www.daviesimaging.com">daviesimaging.com</a></p>
</main></body></html>`;
  };

  async function GET(req: NextRequest) {
    const cfg = config();
    if (!cfg || !isSignedIn(req)) return html(passwordPage(cfg?.mediaBase ?? null, false), cfg ? 200 : 503);

    const res = await fetch(cfg.privateBase + "index.html", { cache: "no-store" });
    if (!res.ok) return html("<p>The presentation is not available right now.</p>", 502);
    // Photos, video, fonts and the map load from Blob through <base>; data.js comes back
    // through the route. It needs the full origin, because <base> would otherwise send
    // a root-relative path to Blob as well.
    const page = (await res.text())
      .replace("<head>", `<head>\n<base href="${cfg.mediaBase}">`)
      .replace(/<script src="data\.js[^"]*"><\/script>/, `<script src="${req.nextUrl.origin}${o.path}/data.js"></script>`);
    return html(page);
  }

  async function POST(req: NextRequest) {
    const cfg = config();
    const form = await req.formData().catch(() => null);
    const input = String(form?.get("password") ?? "");
    if (!cfg || !same(input, cfg.password)) return html(passwordPage(cfg?.mediaBase ?? null, true), 401);

    const res = NextResponse.redirect(new URL(o.path, req.url), 303);
    res.cookies.set(o.cookie, token(cfg.password), {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: o.path,
      maxAge: 60 * 60 * 24 * 60, // 60 days
    });
    return res;
  }

  /** The presentation's data file. Signed-in viewers only. */
  async function dataGET(req: NextRequest) {
    const cfg = config();
    if (!cfg || !isSignedIn(req)) return new NextResponse("Not found", { status: 404, headers: privateHeaders });
    const res = await fetch(cfg.privateBase + "data.js", { cache: "no-store" });
    if (!res.ok) return new NextResponse("Not available", { status: 502, headers: privateHeaders });
    return new NextResponse(await res.text(), {
      headers: { ...privateHeaders, "Content-Type": "text/javascript; charset=utf-8" },
    });
  }

  return { GET, POST, dataGET, isSignedIn };
}
