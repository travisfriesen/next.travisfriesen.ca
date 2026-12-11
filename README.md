# travisfriesen.ca

Personal site, laid out as a rack of servers. Vite, React, TypeScript, React Router and MDX. It builds to static files and runs on any static host.

```sh
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # typecheck, validate content, write dist/
pnpm preview      # serve dist/
pnpm lint
pnpm tokens       # regenerate src/styles/tokens.css from design/tokens.json
```

`npm run <script>` works too. The lockfile is for pnpm.

## How it is put together

- `design/` holds the approved mock (`G5.html`) and `tokens.json`.
- `src/styles/tokens.css` is generated from `design/tokens.json` (light and dark). `src/styles/base.css` adds the few values the design uses that are not tokens (rack hardware, code blocks, status colours). Components use custom properties only.
- `content/` is everything you edit. `src/content/` loads and validates it.
- The theme is set by an inline script in `index.html` before first paint. It follows the system setting until you pick one, then remembers your choice.

## Content model

```
content/
  profile.mdx        name, role, intro, links[]; body = About text
  work/*.mdx         title, org, role, start, end?, summary, order?
  education/*.mdx    same fields as work
  projects/*.mdx     title, status (active|wip|shipped|archived), repo, summary, tags[], order?
  skills/*.mdx       title, items[], summary?, role?, usedIn[], order?
  posts/*.mdx        id (AN-001), title, date, abstract, tags[], draft, applies?, revision?
  changelog/*.mdx    scope (work|education|project|homelab), ref?, date, subject, body?, kind
  homelab.json       gateway, zones[], nodes[], links[], sample
```

The file name is the slug and the URL: `content/work/rbc.mdx` is `/work/rbc`. The schemas live in `src/content/schemas.ts`.

Frontmatter is checked with zod during `pnpm dev` and `pnpm build`. A bad file fails the build and names the file and the field. Quote dates in YAML so they stay strings.

Changelog entries belong to a page through `ref` (the slug of a work or project file). `homelab` entries need no `ref`. `kind` is one of `release`, `fix`, `incident`, `counter`, `planned`, `redacted`. Planned entries sort first and get a dashed dot. The entries shipped here are placeholder copy: keep them free of real hostnames, versions and internal details.

Skills can list `usedIn` slugs of work or project files, or `homelab`.

## Add a post

1. Create `content/posts/an-004.mdx`:

   ```mdx
   ---
   id: "AN-004"
   title: "What the note is about"
   date: "2026-11-02"
   abstract: "One or two sentences on what a reader can do afterwards."
   tags: ["kubernetes"]
   draft: true
   applies: "Tools or hardware it covers"
   ---

   ## Overview

   Text, with ordinary markdown.
   ```

2. It appears at `/posts/an-004` and in the index, newest id first.
3. Set `draft: true` while writing. Drafts show up (tagged `draft`) in `pnpm dev`. In `pnpm build` they are removed from the bundle, so their text never ships. Remove the line, or set it to `false`, to publish.

Inside posts you can use fenced code blocks (highlighted with Shiki at build time) and these components:

```mdx
<Figure caption="Figure 1. What the picture shows."><ClusterDiagram /></Figure>

<SpecTable head={["Part", "Role"]} rows={[["Cilium", "Pod networking"]]} />
```

Plain markdown tables are not enabled (that needs `remark-gfm`). Use `SpecTable`. To add your own component, export it from `src/components/mdx.tsx`.

## Contact form

The form posts `name`, `email`, `message` (plus the reCAPTCHA token, if any) as `multipart/form-data` to `VITE_CONTACT_ENDPOINT`, with `Accept: application/json`. Any 2xx response counts as sent. A filled honeypot field (`website`) is dropped on the client without sending.

If `VITE_CONTACT_ENDPOINT` is not set, submitting shows the error state. No email address appears anywhere in the site or its source.

Environment (copy to `.env.local`, or set in your host):

| Variable | Purpose |
| --- | --- |
| `VITE_CONTACT_ENDPOINT` | Where the form posts |
| `VITE_RECAPTCHA_SITE_KEY` | Public reCAPTCHA v2 (checkbox) site key. Without it the slot shows a placeholder |
| `VITE_STATUS_URL` | Live status feed (see below) |

### Option A: Cloudflare Pages Function

Set `VITE_CONTACT_ENDPOINT=/api/contact`. Add `functions/api/contact.ts`:

```ts
interface Env {
  RECAPTCHA_SECRET: string;
  RESEND_API_KEY: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
}

export const onRequestPost: PagesFunction<Env> = async ({request, env}) => {
  const form = await request.formData();
  if (form.get("website")) return Response.json({ok: true}); // honeypot

  const check = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    body: new URLSearchParams({
      secret: env.RECAPTCHA_SECRET,
      response: String(form.get("g-recaptcha-response") ?? ""),
      remoteip: request.headers.get("CF-Connecting-IP") ?? "",
    }),
  });
  if (!(await check.json<{success: boolean}>()).success) {
    return Response.json({ok: false}, {status: 400});
  }

  const send = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json"},
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO,
      reply_to: String(form.get("email")),
      subject: `Site message from ${String(form.get("name"))}`,
      text: String(form.get("message")),
    }),
  });
  return Response.json({ok: send.ok}, {status: send.ok ? 200 : 502});
};
```

Set `RECAPTCHA_SECRET`, `RESEND_API_KEY`, `CONTACT_TO` and `CONTACT_FROM` as encrypted environment variables in the Pages project. Resend is one example; any HTTP mail API works the same way. The recipient stays in the environment, not in the repo.

### Option B: Formspree

Create a form in Formspree and set `VITE_CONTACT_ENDPOINT=https://formspree.io/f/<your-form-id>`. Formspree replies to the `email` field and applies its own spam filtering. Check Formspree's current docs on whether it verifies reCAPTCHA tokens. If it does not, the widget only gates the form on the page and does not protect the endpoint.

## Status lights

`useStatus()` (`src/hooks/useStatus.ts`) returns the state of every node in `content/homelab.json`.

- With no `VITE_STATUS_URL` it returns sample data from the `sample` block of `homelab.json`. Preview a state with `?status=allUp`, `?status=mixed` or `?status=incident`. The choice sticks for the browser session.
- With `VITE_STATUS_URL` set it fetches that URL every 60 seconds and shows `unknown` for any node the feed does not mention. If a poll fails it keeps the last known state and says so on the page. `?status=` still overrides it, for previews.

Expected response (`statusKey` is set per node in `homelab.json`):

```json
{
  "statuses": {
    "nas": "up",
    "cp-1": "up",
    "w-4": "degraded",
    "remote": "down"
  }
}
```

Values are `up`, `degraded` or `down`. The endpoint must allow cross-origin requests from the site.

Uptime Kuma does not return this shape directly. Its status-page heartbeat endpoint reports numeric states per monitor id, so put a small adapter in front (a Cloudflare Worker works) that maps monitors to `statusKey` and states to the three words above.

Every light also prints its state as text, and each shape differs (filled, half, crossed, dotted), so colour is never the only cue.

## Deploying

`pnpm build` writes `dist/`. Upload it anywhere that serves static files. Because the routes are client-side, the host must fall back to `index.html` for unknown paths. `public/_redirects` does this on Cloudflare Pages and Netlify. Other hosts need the equivalent rule.

The footer shows the build date and the short git hash, both injected by Vite at build time. Builds outside a git checkout show `[commit hash]`.

## Social tags and icon

`index.html` has Open Graph and Twitter tags, and the favicon is `public/favicon.svg`. The share image is `public/travis.jpg`. Open Graph prefers an absolute image URL, so set the full site URL in `og:image` once the domain is final.
