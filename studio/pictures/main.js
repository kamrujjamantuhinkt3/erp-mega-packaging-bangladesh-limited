import { THREE, makeStudio } from './studio.js';
import { loadImages } from './parts.js';
import { SCENES } from './scenes.js';
const canvas = document.getElementById('view'); const studio = makeStudio(canvas);
await document.fonts.load('700 20px Mont'); await document.fonts.load('700 20px "Nirmala UI"', '৳');
await loadImages({ ...(await fetch('img/post.png').then((r) => r.ok).catch(() => false) ? { post: 'img/post.png' } : {}), badge: 'img/badge.webp', full: 'img/mega-logo-full-light.png', mark: 'img/mega-logo-mark-light.png', logo: 'img/mega-logo.png' });
const made = {}; const get = (n) => (made[n] ||= SCENES[n]());
window.still = (name, w, h, samples = 160, t = 0) => { studio.size(w, h); const s = get(name); s.pose?.(t); const t0 = performance.now(); studio.shoot(s, samples); return Math.round(performance.now() - t0); };
window.png = (type = 'image/png', q) => new Promise((r) => canvas.toBlob((b) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, type, q));

import { Muxer, ArrayBufferTarget } from './lib/mp4-muxer.js';

// a cut-out: the same thing in front of black and of white gives its edges
window.cut = (name, w, h, samples = 160) => { studio.size(w, h); const s = get(name); const grab = (c) => { s.clear = c; studio.shoot(s, samples); const k = new OffscreenCanvas(w, h), x = k.getContext('2d'); x.drawImage(canvas, 0, 0); return x.getImageData(0, 0, w, h); }; const W = grab(0xffffff), B = grab(0x000000); const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), o = x.createImageData(w, h); for (let i = 0; i < o.data.length; i += 4) { const a = Math.max(0, Math.min(1, (1 - ((W.data[i] - B.data[i]) + (W.data[i + 1] - B.data[i + 1]) + (W.data[i + 2] - B.data[i + 2])) / 765 - 0.06) / 0.94)); for (let c = 0; c < 3; c++) o.data[i + c] = a > 0.004 ? Math.min(255, B.data[i + c] / a) : 0; o.data[i + 3] = a * 255; } x.putImageData(o, 0, 0); return k; };
window.cutOut = async (name, w, h, type, q) => { const k = window.cut(name, w, h); return new Promise((r) => k.toBlob((b) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, type, q)); };
// the top of a subject, above its card: cut out, with a little of what is inside the card under it
// (until: how far from the left, when something further right moves)
window.topOf = async (name, w, h, above, under, samples = 160, until = w) => { const s = get(name); s.pose?.(0); s.part = [w, h, 0, -above]; s.ground.visible = false; const k = window.cut(name, w, above + under, samples); s.part = null; s.clear = undefined; s.ground.visible = true; k.getContext('2d').clearRect(until, 0, w, k.height); return new Promise((r) => k.toBlob((b) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/webp', 0.92)); };
window.film = async (name, w, h, { seconds = 3, fps = 30, samples = 130, quality = 24, codec = 'avc1.640028' } = {}) => {
  studio.size(w, h); const s = get(name); const target = new ArrayBufferTarget(); const mux = new Muxer({ target, video: { codec: 'avc', width: w, height: h, frameRate: fps }, fastStart: 'in-memory' });
  let err; const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => { err = e; } }); enc.configure({ codec, width: w, height: h, framerate: fps, bitrateMode: 'quantizer', latencyMode: 'quality', avc: { format: 'avc' } });
  const n = Math.round(seconds * fps); for (let i = 0; i <= n; i++) { s.pose(i === n ? 0 : i / n); studio.shoot(s, samples); const f = new VideoFrame(canvas, { timestamp: i * 1e6 / fps, duration: 1e6 / fps }); enc.encode(f, { keyFrame: i === 0, avc: { quantizer: i === 0 ? quality - 2 : quality } }); f.close(); while (enc.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 5)); if (err) throw err; }
  await enc.flush(); mux.finalize(); const b = new Blob([target.buffer]); return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); });
};
window.ready = true;
