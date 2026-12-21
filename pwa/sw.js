/*
 * Luxarna Analytics service worker (built by vite-plugin-pwa, injectManifest).
 *
 * What it does:
 *   - precaches ONLY the built app shell (index.html, JS, CSS, fonts, icons,
 *     the two hotel photos), listed in self.__WB_MANIFEST at build time;
 *   - answers page navigations network-first, and falls back to the
 *     precached index.html only when the network is unreachable (offline), so
 *     a stale shell can never hide a new version;
 *   - never caches data. Every API call, every cross-origin request and every
 *     non-GET request goes straight to the network (NetworkOnly). No tokens
 *     or authenticated responses are stored by the service worker.
 *
 * New versions take over at once (skipWaiting + clientsClaim). The page
 * decides when to reload (src/pwa.ts), never in the middle of use.
 */
import { clientsClaim } from "workbox-core";
import {
  cleanupOutdatedCaches,
  matchPrecache,
  precacheAndRoute,
} from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { NetworkOnly } from "workbox-strategies";

self.skipWaiting();
clientsClaim();

/* 1. API and anything that is not a plain same-origin GET: network only. */
registerRoute(
  ({ url, request }) =>
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.includes("/api/"),
  new NetworkOnly(),
);

/* 2. Navigations: network first, precached index.html only when offline. */
const NETWORK_TIMEOUT_MS = 4000;

registerRoute(
  ({ request }) => request.mode === "navigate",
  async ({ request }) => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);

      try {
        return await fetch(request, { signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
    } catch {
      const shell = await matchPrecache("index.html");

      return shell ?? Response.error();
    }
  },
);

/* 3. Everything else that was precached (hashed assets, fonts, photos). */
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
