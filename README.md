# Nuxt repro: `page:finish` completes before the `page:start` hook chain — pairing broken

Reproduction for [nuxt/nuxt#35348](https://github.com/nuxt/nuxt/issues/35348).

## TL;DR

`<NuxtPage>` fires `page:start` from Suspense `onPending` **without awaiting it**. Hookable runs hook callbacks serially with `await`, so a single async `page:start` callback delays every callback registered after it. If the incoming page resolves quickly (e.g. `useFetch` hitting the payload cache), `page:finish` is emitted **and fully processed** while the `page:start` chain is still in flight.

Any module/plugin that pairs state across `page:start`/`page:finish` breaks. The built-in `nuxt:head` plugin is one of them: it sets `pauseDOMUpdates = true` on `page:start` and only clears it on `page:finish`. When a module plugin (registered before `nuxt:head`, as module plugins are) holds the chain — exactly what `@nuxtjs/supabase` does with `await client.auth.getClaims()` in its `page:start` hook — the pause lands **after** the unpause and head DOM updates (title, meta, and `useScript` script tags) stay frozen. In our production app this silently broke Cloudflare Turnstile: its `<script>` was never injected after a client-side navigation.

This repro uses a local module with a 150ms async `page:start` hook to make the race deterministic — no Supabase needed.

## Setup

```bash
pnpm install
pnpm dev
```

## Steps

1. Open http://localhost:3000 (fresh load).
2. Click the `go` link (client-side navigation to `/about`).
3. Check the browser console.

## Actual output

```
[hook] 35362ms page:finish
[hook] 35512ms page:start    ← logged 150ms later, after page:finish completed
```

The hook-logger plugin is registered *after* the slow module plugin, so its `page:start` callback runs only once the 150ms hook resolves — `page:finish` has already been emitted and fully processed by then. Any `page:start` side effect registered behind the slow callback (e.g. `nuxt:head`'s `pauseDOMUpdates = true`) is applied after its `page:finish` counterpart, leaving permanently inconsistent state.

## Expected

Either `page:finish` waits for the `page:start` chain to settle, or paired consumers (like `nuxt:head`) are made resilient to overlapping emissions.

## Ingredients

- `modules/slow/` — module-registered, `enforce: 'pre'` client plugin with an async `page:start` hook (150ms). This mimics `@nuxtjs/supabase`, which does `await client.auth.getClaims()` in a `page:start` hook from a pre-enforced module plugin.
- Two pages that `await useFetch('/api/flag', { key: 'shared' })` with the same key — on navigation the data resolves instantly from the payload cache, so Suspense resolves within ~1 tick.
- `app/plugins/hook-logger.client.ts` — logs `page:start` / `page:finish`.

Notes:
- Reproduces **with or without** `experimental.viewTransition` (the original report involved view transitions; they just amplify the window).
- Nuxt 4.4.2 (`page:start` emission unchanged in 4.4.8).
