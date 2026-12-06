/* Brand: PW tile logo, hero strip, and a favicon that cycles through five test marks.
   Marks (in order): PW tile, inspect code, bug caught, run and pass, quality shield. Files are also in img/logo/. */
(() => {
  const M = {"tile": "<rect width=\"84\" height=\"84\" rx=\"18\" fill=\"#256ae8\"/><text x=\"42\" y=\"54\" text-anchor=\"middle\" font-family=\"Arial,Helvetica,sans-serif\" font-weight=\"700\" font-size=\"32\" fill=\"#fff\">PW</text><circle cx=\"66\" cy=\"68\" r=\"13\" fill=\"#1d9e75\"/><path d=\"M60 68l4 4 8-9\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "inspect": "<rect width=\"84\" height=\"84\" rx=\"18\" fill=\"#eef2ff\"/><path d=\"M22 34l-14 16 14 16M62 34l14 16-14 16\" fill=\"none\" stroke=\"#7f77dd\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"40\" cy=\"44\" r=\"14\" fill=\"none\" stroke=\"#256ae8\" stroke-width=\"5\"/><path d=\"M50 55l16 16\" stroke=\"#256ae8\" stroke-width=\"6\" stroke-linecap=\"round\"/>", "bug": "<rect width=\"84\" height=\"84\" rx=\"18\" fill=\"#fff1ec\"/><ellipse cx=\"42\" cy=\"50\" rx=\"15\" ry=\"20\" fill=\"#d85a30\"/><circle cx=\"42\" cy=\"26\" r=\"8\" fill=\"#d85a30\"/><path d=\"M27 40l-13-6M27 52H12M27 64l-13 6M57 40l13-6M57 52h15M57 64l13 6M37 20l-5-8M47 20l5-8\" stroke=\"#d85a30\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M42 38v30\" stroke=\"#fff\" stroke-width=\"2.5\" stroke-linecap=\"round\"/>", "run": "<rect width=\"84\" height=\"84\" rx=\"18\" fill=\"#eaf1ff\"/><circle cx=\"40\" cy=\"40\" r=\"30\" fill=\"#256ae8\"/><path d=\"M31 26l24 14-24 14z\" fill=\"#fff\"/><circle cx=\"62\" cy=\"64\" r=\"13\" fill=\"#1d9e75\"/><path d=\"M56 64l4 4 9-10\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "shield": "<rect width=\"84\" height=\"84\" rx=\"18\" fill=\"#eaf1ff\"/><path d=\"M42 10l28 10v22c0 17-12 27-28 33-16-6-28-16-28-33V20z\" fill=\"#256ae8\"/><path d=\"M28 42l10 10 20-22\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"};
  const ORDER = ["tile", "inspect", "bug", "run", "shield"];
  const svg = (k, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 84" width="${s || 84}" height="${s || 84}" aria-hidden="true">${M[k]}</svg>`;
  const uri = k => 'data:image/svg+xml,' + encodeURIComponent(svg(k, 64));
  const stripHTML = () => `<div class="ld-logos" role="img" aria-label="PW Learn Lab: learn, inspect, catch the bug, run and pass, quality">${ORDER.map(k => svg(k, 56)).join('')}</div>`;
  let link = document.querySelector('link[rel="icon"]');
  if (!link) { link = document.createElement('link'); link.rel = 'icon'; link.type = 'image/svg+xml'; document.head.appendChild(link); }
  let i = 0, timer = null;
  const set = k => { link.href = uri(k); };
  const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const enabled = () => { try { return Lab.store.get('faviconCycle', true) !== false; } catch (e) { return true; } };
  const start = () => { stop(); set(ORDER[0]); if (reduce() || !enabled()) return; timer = setInterval(() => { i = (i + 1) % ORDER.length; set(ORDER[i]); }, 2500); };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  window.Lab = window.Lab || {};
  Lab.brand = { svg, stripHTML, marks: ORDER, start, stop, toggleCycle: on => { try { Lab.store.set('faviconCycle', !!on); } catch (e) {} start(); } };
  start();
})();
