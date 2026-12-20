/* Arranque de la web: espera a los datos compartidos, carga la lógica y aplica los ajustes. */
(function () {
  function applySettings(s) {
    if (!s) return;
    var q = function (sel) { return [].slice.call(document.querySelectorAll(sel)); };
    if (s.hero_poster) q('img[src="portada.jpg"],video[poster]').forEach(function (e) { if (e.tagName === 'VIDEO') e.poster = s.hero_poster; else e.src = s.hero_poster; });
    if (s.hero_video !== undefined) q('video[src]').forEach(function (v) { if (s.hero_video) { v.src = s.hero_video; v.style.display = ''; } else v.style.display = 'none'; });
    (s.gallery || []).slice(0, 4).forEach(function (u, i) { q('img[src="galeria-' + (i + 1) + '.jpg"]').forEach(function (e) { e.src = u; }); });
    var n = String(s.whatsapp || '').replace(/\D/g, '');
    if (n) { var a = document.createElement('a'); a.href = 'https://wa.me/' + n; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'WhatsApp');
      a.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:60;background:#25d366;color:#fff;border-radius:999px;padding:14px 20px;font:700 17px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);text-decoration:none';
      a.textContent = '💬 WhatsApp'; document.body.appendChild(a); }
  }
  var done = false;
  function go() { if (done) return; done = true; var s = document.createElement('script'); s.src = 'app.js'; document.body.appendChild(s); applySettings(window.CIVLIVE && window.CIVLIVE.cfg); }
  Promise.race([window.CIVLIVE.ready, new Promise(function (r) { setTimeout(r, 6000); })]).then(go, go);
})();
