/* Conecta el panel a la base de datos compartida de la demostración. */
(function () {
  var L = window.CIVLIVE, R = {}; /* id numérico -> id real */
  var ok = function (d) { return { success: true, data: d || {} }; }, bad = function (m) { return { success: false, data: { message: m } }; };
  var strip = function (c) { var d = Object.assign({}, c); ['id', '_rid', 'published', 'image_id'].forEach(function (k) { delete d[k]; }); return d; };
  var rid = function (id) { return R[id] || null; };
  async function handle(op, d) {
    switch (op) {
      case 'enrollments': { var a = await L.req('GET', 'DemoEnrollment', '', null, 'sort=-created_date&limit=500');
        return ok({ items: a.map(function (e) { var n = L.nid(e.id); R[n] = e.id; return Object.assign({}, e, { id: n, date: e.created_date, status: e.status || 'pending' }); }) }); }
      case 'enrollment_status': await L.req('PUT', 'DemoEnrollment', rid(d.id), { status: d.status }); return ok();
      case 'enrollment_delete': await L.req('DELETE', 'DemoEnrollment', rid(d.id)); return ok();
      case 'courses': { var cs = await L.courses(); cs.forEach(function (c) { R[c.id] = c._rid; }); return ok({ items: cs }); }
      case 'course_toggle': await L.req('PUT', 'DemoCourse', rid(d.id), { published: !!d.published }); return ok();
      case 'course_delete': await L.req('DELETE', 'DemoCourse', rid(d.id)); return ok();
      case 'course_save': {
        if (!d.title || d.title.trim().length < 2) return bad('Escribe el nombre del curso.');
        if (!d.virtual && !d.presencial) return bad('Elige al menos una modalidad: virtual o presencial.');
        var body = { data: strip(d), published: d.published !== false };
        if (d.id && rid(d.id)) await L.req('PUT', 'DemoCourse', rid(d.id), body);
        else { body.sort = -Date.now(); await L.req('POST', 'DemoCourse', '', body); }
        return ok(); }
      case 'settings': { var s = await L.settings() || { hero_video: '', hero_poster: '', gallery: [], whatsapp: '' }; delete s._rid; s.has_key = false;
        /* Solo las fotos subidas desde el panel: las de la web anterior ya no se usan. */
        var mine = function (u) { return /^(data:image\/|\.\.\/)/.test(u || ''); }; s.hero_video = ''; if (!mine(s.hero_poster)) s.hero_poster = ''; s.gallery = (s.gallery || []).filter(mine); return ok({ settings: s }); }
      case 'settings_save': {
        var cur = await L.settings(), data = { hero_video: d.hero_video || '', hero_poster: d.hero_poster || '', gallery: d.gallery || [], whatsapp: String(d.whatsapp || '').replace(/\D/g, '') };
        if (cur && cur._rid) await L.req('PUT', 'DemoSettings', cur._rid, { data: data }); else await L.req('POST', 'DemoSettings', '', { data: data });
        return ok(); }
      case 'translate': return bad('La traducción automática no está activa.');
    }
    return bad('Acción no disponible.');
  }
  window.fetch = function (u, o) {
    var f = o && o.body, op = f.get('op'), d = {}; try { d = JSON.parse(f.get('data') || '{}'); } catch (e) {}
    return handle(op, d).then(function (r) { return { json: function () { return Promise.resolve(r); } }; });
  };
  window.CIVA = { ajax: 'demo', nonce: 'demo', site: 'index.html', logout: 'index.html' };
  /* Selector de fotos: abre el explorador de archivos y reduce la imagen para guardarla. */
  function shrink(file) { return new Promise(function (res) { var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function () { var k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.78)); }; img.onerror = function () { res(''); }; img.src = u; }); }
  window.wp = { media: function (o) { var h = {}; return { on: function (e, f) { h[e] = f; }, state: function () { return { get: function () { return { toJSON: function () { return h.sel; } }; } }; },
    open: function () {
      if (o.library && o.library.type === 'video') { alert('Ahora mismo no se pueden subir vídeos.'); return; }
      var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = !!o.multiple;
      i.onchange = async function () { var out = []; for (var n = 0; n < i.files.length; n++) { var u = await shrink(i.files[n]); if (u) out.push({ id: Date.now() + n, url: u, sizes: { large: { url: u } } }); } if (out.length) { h.sel = out; h.select(); } };
      i.click(); } }; } };
})();
