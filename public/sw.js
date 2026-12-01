/* Service worker di Little Explorer: rende l'app usabile offline.
 *
 * - File statici (JS/CSS di Next, illustrazioni, audio, icone): cache-first. Hanno nomi stabili
 *   o con hash, quindi una copia salvata resta valida.
 * - Pagine: network-first. Online si vede sempre la versione aggiornata (e la si salva);
 *   offline si usa l'ultima copia, oppure /offline.html se la pagina non è mai stata aperta.
 * - API e richieste RSC di Next: sempre alla rete. Le partite giocate offline restano in coda
 *   nel browser (vedi gamification-provider) e partono quando torna la connessione.
 *
 * Messaggi dalla pagina:
 * - { type: "prepare-offline", pages, assets }: scarica tutto in anticipo, rispondendo con l'avanzamento.
 * - { type: "clear-pages" }: all'uscita dall'account cancella le pagine salvate (contengono i progressi).
 */

const VERSION = "v1";
const STATIC_CACHE = `little-explorer-static-${VERSION}`;
// JS e CSS di Next cambiano nome a ogni deploy: cache a parte, con un tetto, così i file
// delle versioni vecchie non si accumulano per sempre.
const NEXT_CACHE = `little-explorer-next-${VERSION}`;
const NEXT_CACHE_LIMIT = 400;
const PAGES_CACHE = `little-explorer-pages-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const CURRENT_CACHES = [STATIC_CACHE, NEXT_CACHE, PAGES_CACHE];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("little-explorer-") && !CURRENT_CACHES.includes(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/illustrations/") ||
    url.pathname.startsWith("/audio/") ||
    url.pathname.startsWith("/icon") ||
    url.pathname.startsWith("/apple-icon") ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === OFFLINE_URL
  );
}

function isRscRequest(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
}

function cacheable(response) {
  return response && response.ok && response.status === 200 && response.type === "basic";
}

/** Risponde a una richiesta con Range (l'audio) ritagliando la copia completa salvata. */
async function rangeResponse(request, full) {
  const range = request.headers.get("Range");
  if (!range) return full;
  const match = /bytes=(\d*)-(\d*)/.exec(range);
  if (!match) return full;
  const body = await full.clone().arrayBuffer();
  const size = body.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": full.headers.get("Content-Type") || "application/octet-stream",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

function cacheNameFor(url) {
  return url.pathname.startsWith("/_next/static/") ? NEXT_CACHE : STATIC_CACHE;
}

/** Toglie i file di Next più vecchi oltre il tetto (le chiavi sono in ordine di inserimento). */
async function trimNextCache() {
  const cache = await caches.open(NEXT_CACHE);
  const keys = await cache.keys();
  const excess = keys.length - NEXT_CACHE_LIMIT;
  if (excess > 0) await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

async function putStatic(url, response) {
  const name = cacheNameFor(url);
  const cache = await caches.open(name);
  await cache.put(url.href, response);
  if (name === NEXT_CACHE) await trimNextCache();
}

async function cacheFirst(request, url) {
  // La chiave è l'URL senza Range: si salva sempre il file intero.
  const cached = await caches.match(url.href);
  if (cached) return rangeResponse(request, cached);

  const response = await fetch(url.href);
  if (cacheable(response)) {
    await putStatic(url, response.clone());
    return rangeResponse(request, response);
  }
  return response;
}

const GAME_PAGE = /^\/[a-z]+\/play\/[^/]+$/;

/**
 * Salvando la pagina di un gioco salva anche quella dei risultati: offline, a fine partita,
 * l'app la apre con un caricamento completo e deve trovarla in cache.
 */
async function cacheResultPage(cache, url) {
  if (!GAME_PAGE.test(url.pathname)) return;
  // Sempre riscaricata (in background): dopo un deploy la copia vecchia citerebbe file JS non più validi.
  const resultUrl = `${url.origin}${url.pathname}/result`;
  try {
    const response = await fetch(resultUrl, { credentials: "same-origin" });
    if (cacheable(response) && !response.redirected) await cache.put(resultUrl, response);
  } catch {
    // Offline o errore: ci si riproverà alla prossima visita del gioco.
  }
}

async function networkFirstPage(event, url) {
  const { request } = event;
  const cache = await caches.open(PAGES_CACHE);
  // ?subito=1 e simili non cambiano la pagina: una sola copia per percorso.
  const key = url.origin + url.pathname;
  try {
    const response = await fetch(request);
    if (cacheable(response) && !response.redirected) {
      await cache.put(key, response.clone());
      event.waitUntil(cacheResultPage(cache, url));
    }
    return response;
  } catch {
    const cached = await cache.match(key);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    return offline || Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/webpack-hmr")) return;
  if (isRscRequest(request, url)) return;

  // Prima i file statici, anche quando sono aperti come pagina (per esempio un'icona).
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request, url));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(event, url));
  }
});

/** Gli URL di JS e CSS citati da una pagina: servono per aprirla offline. */
function assetsInHtml(html) {
  const found = new Set();
  for (const match of html.matchAll(/["'(](\/(?:_next\/static|illustrations)\/[^"')\s]+)/g)) {
    found.add(match[1].replace(/\\u0026/g, "&"));
  }
  return [...found];
}

async function prepareOffline({ pages = [], assets = [] }, report) {
  const pagesCache = await caches.open(PAGES_CACHE);
  const queue = [...assets];
  let done = 0;
  let failed = 0;
  let total = pages.length + queue.length;

  for (const page of pages) {
    try {
      const response = await fetch(page, { credentials: "same-origin" });
      if (cacheable(response) && !response.redirected) {
        await pagesCache.put(new URL(page, self.location.origin).href, response.clone());
        const extra = assetsInHtml(await response.text()).filter((asset) => !queue.includes(asset));
        queue.push(...extra);
        total += extra.length;
      } else {
        failed += 1;
      }
    } catch {
      failed += 1;
    }
    done += 1;
    report({ done, total, failed });
  }

  // Qualche download in parallelo: abbastanza veloce, senza saturare la connessione del tablet.
  let next = 0;
  async function worker() {
    while (next < queue.length) {
      const asset = queue[next];
      next += 1;
      const url = new URL(asset, self.location.origin);
      try {
        if (!(await caches.match(url.href))) {
          const response = await fetch(url.href);
          if (cacheable(response)) await putStatic(url, response);
          else failed += 1;
        }
      } catch {
        failed += 1;
      }
      done += 1;
      if (done % 10 === 0 || done === total) report({ done, total, failed });
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  report({ done: total, total, failed, finished: true });
}

self.addEventListener("message", (event) => {
  const data = event.data || {};
  const port = event.ports && event.ports[0];
  const reply = (message) => port && port.postMessage(message);

  if (data.type === "prepare-offline") {
    event.waitUntil(prepareOffline(data, reply).catch(() => reply({ error: true, finished: true })));
  } else if (data.type === "clear-pages") {
    event.waitUntil(caches.delete(PAGES_CACHE).then(() => reply({ finished: true })));
  }
});
