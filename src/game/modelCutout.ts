import {arte, CARD_ILLUSTRATIONS} from './artwork';

const modelCache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

/**
 * Extracts a crisp transparent cutout PNG from a white-background sumi-e anime card illustration.
 * Uses edge-connected BFS flood-fill (preserving internal whites like teeth, eyes, and bright runes),
 * removes large trapped white paper pockets between limbs/wings, feathers anti-aliased fringes,
 * and drops tiny disconnected corner ink specks so the floating duel model matches the card art 1:1.
 */
function processImageToCutout(img: HTMLImageElement): string {
  const maxDim = 340;
  const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 300) * ratio));
  const h = Math.max(1, Math.round((img.naturalHeight || 240) * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  const total = w * h;

  const isOuterPaper = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = r > g ? (r > b ? r : b) : g > b ? g : b;
    const min = r < g ? (r < b ? r : b) : g < b ? g : b;
    const sat = max - min;
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum >= 214 && sat <= 30;
  };

  const isPureTrappedPaper = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = r > g ? (r > b ? r : b) : g > b ? g : b;
    const min = r < g ? (r < b ? r : b) : g < b ? g : b;
    const sat = max - min;
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum >= 230 && sat <= 16;
  };

  // Pass 1: Edge BFS flood-fill to mark outer connected white paper
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushIfPaper = (x: number, y: number) => {
    const idx = y * w + x;
    if (bg[idx] || !isOuterPaper(idx)) return;
    bg[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    pushIfPaper(x, 0);
    pushIfPaper(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfPaper(0, y);
    pushIfPaper(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) {
      const n = idx - 1;
      if (!bg[n] && isOuterPaper(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x < w - 1) {
      const n = idx + 1;
      if (!bg[n] && isOuterPaper(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = idx - w;
      if (!bg[n] && isOuterPaper(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y < h - 1) {
      const n = idx + w;
      if (!bg[n] && isOuterPaper(n)) {
        bg[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Pass 2: Remove large enclosed pure-white paper pockets (gaps between wings/arms/brush strokes)
  // Tiny whites (teeth, eyes, specular highlights) stay safely opaque.
  const seenPocket = new Uint8Array(total);
  const comp = new Int32Array(total);
  const pocketThreshold = Math.max(55, Math.round(total * 0.00075));

  for (let i = 0; i < total; i++) {
    if (bg[i] || seenPocket[i] || !isPureTrappedPaper(i)) continue;
    let ch = 0;
    let ct = 0;
    seenPocket[i] = 1;
    comp[ct++] = i;
    while (ch < ct) {
      const idx = comp[ch++];
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) {
        const n = idx - 1;
        if (!bg[n] && !seenPocket[n] && isPureTrappedPaper(n)) {
          seenPocket[n] = 1;
          comp[ct++] = n;
        }
      }
      if (x < w - 1) {
        const n = idx + 1;
        if (!bg[n] && !seenPocket[n] && isPureTrappedPaper(n)) {
          seenPocket[n] = 1;
          comp[ct++] = n;
        }
      }
      if (y > 0) {
        const n = idx - w;
        if (!bg[n] && !seenPocket[n] && isPureTrappedPaper(n)) {
          seenPocket[n] = 1;
          comp[ct++] = n;
        }
      }
      if (y < h - 1) {
        const n = idx + w;
        if (!bg[n] && !seenPocket[n] && isPureTrappedPaper(n)) {
          seenPocket[n] = 1;
          comp[ct++] = n;
        }
      }
    }
    if (ct >= pocketThreshold) {
      for (let k = 0; k < ct; k++) bg[comp[k]] = 1;
    }
  }

  // Pass 3: Remove tiny disconnected ink splatters near corners so the floating standee stays crisp
  const fgSeen = new Uint8Array(total);
  const minFgArea = Math.max(240, Math.round(total * 0.0035));
  for (let i = 0; i < total; i++) {
    if (bg[i] || fgSeen[i]) continue;
    let ch = 0;
    let ct = 0;
    fgSeen[i] = 1;
    comp[ct++] = i;
    while (ch < ct) {
      const idx = comp[ch++];
      const x = idx % w;
      const y = (idx - x) / w;
      if (x > 0) {
        const n = idx - 1;
        if (!bg[n] && !fgSeen[n]) {
          fgSeen[n] = 1;
          comp[ct++] = n;
        }
      }
      if (x < w - 1) {
        const n = idx + 1;
        if (!bg[n] && !fgSeen[n]) {
          fgSeen[n] = 1;
          comp[ct++] = n;
        }
      }
      if (y > 0) {
        const n = idx - w;
        if (!bg[n] && !fgSeen[n]) {
          fgSeen[n] = 1;
          comp[ct++] = n;
        }
      }
      if (y < h - 1) {
        const n = idx + w;
        if (!bg[n] && !fgSeen[n]) {
          fgSeen[n] = 1;
          comp[ct++] = n;
        }
      }
    }
    if (ct < minFgArea) {
      for (let k = 0; k < ct; k++) bg[comp[k]] = 1;
    }
  }

  // Pass 4: Apply transparency + 1px anti-aliased edge fringe feathering
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (bg[i]) {
      data[p + 3] = 0;
      continue;
    }
    const x = i % w;
    const y = (i - x) / w;
    const touchesBg =
      (x > 0 && bg[i - 1]) ||
      (x < w - 1 && bg[i + 1]) ||
      (y > 0 && bg[i - w]) ||
      (y < h - 1 && bg[i + w]);
    if (touchesBg) {
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const max = r > g ? (r > b ? r : b) : g > b ? g : b;
      const min = r < g ? (r < b ? r : b) : g < b ? g : b;
      const sat = max - min;
      const lum = (r * 299 + g * 587 + b * 114) / 1000;
      if (lum > 165 && sat < 34) {
        const alpha = Math.max(0, Math.min(255, Math.round(((228 - lum) / 63) * 255)));
        data[p + 3] = alpha;
      }
    }
  }

  // Crop tightly around non-transparent pixels so the standee scales generously on the board
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    return img.src;
  }

  const pad = 4;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + 1 + pad * 2);
  const ch = Math.min(h - cy, maxY - minY + 1 + pad * 2);

  const cropped = document.createElement('canvas');
  cropped.width = cw;
  cropped.height = ch;
  const cctx = cropped.getContext('2d');
  if (!cctx) return canvas.toDataURL('image/png');
  cctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
  return cropped.toDataURL('image/png');
}

export function isRasterCard(id: string): boolean {
  return Boolean(CARD_ILLUSTRATIONS[id]);
}

export function getCachedModelSrc(id: string): {src: string; isCutoutReady: boolean; isRaster: boolean} {
  const rasterUrl = CARD_ILLUSTRATIONS[id];
  if (!rasterUrl) {
    return {src: arte(id, false), isCutoutReady: true, isRaster: false};
  }
  const cached = modelCache.get(id);
  if (cached) {
    return {src: cached, isCutoutReady: true, isRaster: true};
  }
  return {src: rasterUrl, isCutoutReady: false, isRaster: true};
}

export function resolveCardModel(id: string): Promise<string> {
  const rasterUrl = CARD_ILLUSTRATIONS[id];
  if (!rasterUrl) {
    return Promise.resolve(arte(id, false));
  }
  const cached = modelCache.get(id);
  if (cached) return Promise.resolve(cached);

  const pending = inflight.get(id);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const out = processImageToCutout(img);
        modelCache.set(id, out);
        resolve(out);
      } catch {
        resolve(rasterUrl);
      } finally {
        inflight.delete(id);
      }
    };
    img.onerror = () => {
      inflight.delete(id);
      resolve(rasterUrl);
    };
    img.src = rasterUrl;
  });

  inflight.set(id, promise);
  return promise;
}

export function preloadCardModels(ids: string[]): void {
  const unique = new Set(ids);
  unique.forEach((id) => {
    if (CARD_ILLUSTRATIONS[id] && !modelCache.has(id)) {
      void resolveCardModel(id);
    }
  });
}
