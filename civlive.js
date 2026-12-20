/* Datos compartidos de la demostración (misma información en cualquier navegador). */
(function () {
  var A = '6b1bd57cb07afeacb6bad43d', U = 'https://app.base44.com/api/apps/' + A + '/entities/';
  var F = window.fetch.bind(window), H = { 'X-App-Id': A, 'Content-Type': 'application/json' };
  function req(method, ent, id, body, qs) {
    var ctl = ('AbortController' in window) ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 12000);
    return F(U + ent + (id ? '/' + id : '') + (qs ? '?' + qs : ''), { method: method, headers: H, body: body ? JSON.stringify(body) : undefined, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (t) clearTimeout(t); if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  var nid = function (rid) { return parseInt(String(rid).slice(-12), 16); };
  function course(r) { var d = Object.assign({}, r.data || {}); d.id = nid(r.id); d._rid = r.id; d.published = r.published !== false; return d; }
  var L = window.CIVLIVE = {
    req: req, nid: nid,
    courses: function () { return req('GET', 'DemoCourse', '', null, 'sort=sort&limit=200').then(function (a) { return a.map(course); }); },
    settings: function () { return req('GET', 'DemoSettings', '', null, 'limit=1').then(function (a) { return a[0] ? Object.assign({ _rid: a[0].id }, a[0].data) : null; }); },
    enroll: function (fd, courses, eForm, lang) {
      var c = courses.filter(function (x) { return String(x.id) === String(eForm.course); })[0];
      return req('POST', 'DemoEnrollment', '', {
        full_name: fd.get('full_name') || '', email: fd.get('email') || '', phone: fd.get('phone') || '', age: fd.get('age') || '', city: fd.get('city') || '',
        comments: fd.get('comments') || '', course_title: c ? c.title : '', modality: eForm.modality || '', session_date: eForm.modality === 'presencial' ? (eForm.session || '') : '', language: lang, status: 'pending'
      }).then(function () { return { success: true }; });
    }
  };
  /* Carga inicial de la web: cursos y ajustes compartidos; si falla, se usan los de ejemplo incluidos en la página. */
  window.CIVLIVE.ready = Promise.all([L.courses().catch(function () { return null; }), L.settings().catch(function () { return null; })]).then(function (r) {
    if (window.CIVITAS && r[0] && r[0].length) window.CIVITAS.courses = r[0].filter(function (c) { return c.published; });
    window.CIVLIVE.cfg = r[1];
  });
})();
