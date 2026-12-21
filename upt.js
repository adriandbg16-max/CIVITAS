(function () {
  var L = window.CIVLIVE, T = window.UPT, V = ['home', 'certificacion', 'matricula', 'varios'];
  var LANGS = { es: 'Español', en: 'English', fr: 'Français', de: 'Deutsch' };
  var lang = 'es'; try { var s = localStorage.getItem('upt_lang'); if (T[s]) lang = s; } catch (e) {}
  var courses = null, cfg = null, qi = 0, picked = '';
  var $ = function (q) { return document.querySelector(q); };
  var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var view = function () { var v = location.hash.slice(1); return V.indexOf(v) < 0 ? 'home' : v; };
  /* Programa de ejemplo por si la base de datos no responde. */
  var FALLBACK = [{ id: 1, published: true, virtual: true, title: 'Docente Cívico', summary: 'Programa de Inteligencia Cívica.', duration: '300 horas · 3 meses', level: 'EGB o equivalente', image: 'upt-foto3.jpg', tr: {} }];
  function loc(c) { var t = (c.tr && c.tr[lang]) || {}; return { title: t.title || c.title, summary: t.summary || c.summary, description: t.description || c.description, duration: t.duration || c.duration, level: t.level || c.level }; }
  var list = function (a) { return a.map(function (x) { return '<p>' + h(x) + '</p>'; }).join(''); };
  var sec = function (cls, inner) { return '<section class="' + cls + '"><div class="wrap">' + inner + '</div></section>'; };

  function programs(t) {
    var cs = (courses || FALLBACK);
    return '<div class="cards">' + cs.map(function (c) { var x = loc(c);
      return '<article class="card">' + (c.image ? '<img src="' + h(c.image) + '" alt="">' : '') + '<h3>' + h(x.title) + '</h3><p>' + h(x.summary) + '</p>' + (x.description ? '<p>' + h(x.description) + '</p>' : '') +
        '<p class="tags">' + [x.duration, x.level, c.virtual ? t.online : '', c.presencial ? t.inperson : ''].filter(Boolean).map(function (v) { return '<span>' + h(v) + '</span>'; }).join('') + '</p><a class="btn navy" href="#matricula" data-pick="' + c.id + '">' + h(t.enrollIn) + '</a></article>'; }).join('') + '</div>';
  }
  var PAGES = {
    home: function (t) {
      var vid = cfg && cfg.hero_video !== undefined ? cfg.hero_video : 'portada-calle.mp4', poster = (cfg && cfg.hero_poster) || 'portada.jpg';
      var gal = (cfg && cfg.gallery && cfg.gallery.length) ? cfg.gallery : [1, 2, 3, 4, 5].map(function (i) { return 'upt-foto' + i + '.jpg'; });
      return '<div class="hero"><img class="bg" src="' + h(poster) + '" alt="">' + (vid ? '<video src="' + h(vid) + '" autoplay muted loop playsinline></video>' : '') + '<div class="shade"></div><div class="wrap"><p class="kicker">' + h(t.welcome) + '</p><h1>' + h(t.tagline) + '</h1><p>' + h(t.intro) + '</p><a class="btn" href="#matricula">' + h(t.enrollBtn) + '</a><a class="btn alt" href="#home" data-go="programas">' + h(t.progBtn) + '</a></div></div>' +
        sec('white', '<div class="two"><figure><img src="upt-mesa.jpg" alt=""></figure><div><p>' + h(t.caption) + '</p>' + t.marisol.map(function (q) { return '<blockquote>' + h(q) + '</blockquote>'; }).join('') + '</div></div>') +
        '<div id="programas"></div>' + sec('', '<p class="kicker">' + h(t.offerK) + '</p><h2>' + h(t.offerT) + '</h2><p>' + h(t.offerS) + '</p>' + list(t.method) + '<h3 style="margin-top:28px">' + h(t.progT) + '</h3>' + programs(t) + '<div class="slot"><h3>' + h(t.more) + '</h3>' + new Array(11).join('<i></i>') + '</div>') +
        sec('dark', '<p class="kicker">' + h(t.founderK) + '</p><h2>Manuel Juan Estévez Gil</h2><p>' + h(t.founder) + '</p><blockquote>' + h(t.founderQ) + '</blockquote>') +
        sec('white', '<div class="two" style="align-items:start"><div><p class="kicker">' + h(t.socialK) + '</p><h2>' + h(t.socialT) + '</h2>' + list(t.social) + '</div><div><p class="kicker">Universidad para Todos</p><h2>' + h(t.valuesT) + '</h2><p>' + h(t.valuesP) + '</p><p><strong>' + h(t.creed) + '</strong></p><blockquote>' + h(t.quotes[1]) + '</blockquote></div></div>') +
        sec('', '<div class="strip">' + gal.slice(0, 5).map(function (u) { return '<img src="' + h(u) + '" alt="">'; }).join('') + '</div>');
    },
    certificacion: function (t) {
      var c = t.c;
      return sec('', '<p class="kicker">' + h(t.certK) + '</p><h2>' + h(t.open) + '</h2>' + list(t.lead) + '<a class="btn" href="#matricula">' + h(t.enrollBtn) + '</a>') +
        sec('white', '<div class="two" style="align-items:start"><div><div class="card"><h3>' + h(t.exT) + '</h3><p>' + h(t.ex) + '</p></div></div><div><h3>' + h(t.howT) + '</h3><p>' + h(t.how) + '</p><ol class="steps">' + t.steps.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ol></div></div>') +
        sec('', '<h2 style="text-align:center">' + h(t.sampleT) + '</h2><div class="cert"><div class="mark">' + h(t.sample) + '</div><img src="upt-globo.png" alt=""><h3>UNIVERSIDAD PARA TODOS</h3><p><b>' + h(c.motto) + '</b></p><p class="who">' + h(c.who) + '</p><p class="big">' + h(c.certifies) + '</p><p class="big">' + h(c.name) + '</p><p>' + h(c.shown) + '</p><p class="big">' + h(c.course) + '</p><p>' + h(c.recog) + '</p><p><b>' + h(c.motto2) + '</b></p><div class="foot"><span>' + h(c.date) + ': __/__/____<br>' + h(c.reg) + ': ____</span><span>' + h(c.dir) + '</span></div></div>' +
          '<div class="carnet" style="max-width:860px;margin-left:auto;margin-right:auto"><div><div class="mark">' + h(t.sample) + '</div><img src="upt-globo.png" alt=""><b>' + h(c.certifies) + ' ' + h(c.name) + '</b><br>' + h(c.shown) + ' <b>' + h(c.course) + '</b></div><div><div class="mark">' + h(t.sample) + '</div><img src="upt-globo.png" alt=""><b>' + h(c.motto2) + '</b><br>' + h(c.card) + '</div></div>') +
        sec('dark', t.why.map(function (x) { return '<p>— ' + h(x) + '</p>'; }).join(''));
    },
    matricula: function (t) {
      var f = t.f;
      var inp = function (n, label, type, req, full) { return '<label class="' + (full ? 'full' : '') + '">' + h(label) + '<input name="' + n + '" type="' + (type || 'text') + '" ' + (req ? 'required' : '') + ' maxlength="160"></label>'; };
      var sel = function (n, label, opts) { return '<label>' + h(label) + '<select name="' + n + '" required><option value="">' + h(t.choose) + '</option>' + opts.map(function (o) { return '<option>' + h(o) + '</option>'; }).join('') + '</select></label>'; };
      var prog = '<label class="full">' + h(f.program) + '<select name="program" required><option value="">' + h(t.choose) + '</option>' + (courses || FALLBACK).map(function (c) { return '<option value="' + c.id + '"' + (String(c.id) === picked || (courses || FALLBACK).length === 1 ? ' selected' : '') + '>' + h(loc(c).title) + '</option>'; }).join('') + '</select></label>';
      return sec('white', '<figure style="max-width:800px;margin:0 auto"><img src="upt-paraninfo.jpg" alt=""><figcaption>' + h(t.photoCap) + '</figcaption></figure>') +
        sec('', '<div style="max-width:800px;margin:0 auto"><h2>' + h(t.formT) + '</h2><p>' + h(t.formP) + '</p><p class="warn">' + h(t.demo) + '</p><form id="enroll">' + prog + inp('full_name', f.name, 'text', 1, 1) + sel('gender', f.gender, t.genders) + sel('civil', f.civil, t.civils) + sel('work', f.work, t.works) + inp('email', f.email, 'email', 1) + inp('phone', f.phone, 'tel', 1) + inp('nat', f.nat, 'text', 1) + inp('dni', f.dni, 'text', 1) + inp('region', f.region, 'text', 1) + inp('address', f.address, 'text', 1, 1) +
          '<div class="full"><button class="btn navy" id="send">' + h(t.send) + '</button><p id="err" style="color:#a11"></p></div></form><div id="done" class="ok" hidden>' + h(t.sent) + '<br><button class="btn" id="again">' + h(t.again) + '</button></div><p class="note">' + h(t.note) + '</p></div>') +
        sec('dark', '<h2>' + h(t.projT) + '</h2><p>' + h(t.proj) + '</p><blockquote>' + h(t.q1) + '</blockquote><blockquote>' + h(t.q2) + '</blockquote>');
    },
    varios: function (t) {
      return sec('', '<div class="two" style="align-items:start"><div class="card"><h3>' + h(t.misT) + '</h3><p>' + h(t.mis) + '</p></div><div class="card"><h3>' + h(t.visT) + '</h3><p>' + h(t.vis) + '</p></div></div>') +
        sec('white', '<h2>' + h(t.valT) + '</h2><p>' + h(t.valI) + '</p><div class="cards">' + t.values.map(function (v) { return '<div class="card"><h3>' + h(v[0]) + '</h3><p>' + h(v[1]) + '</p></div>'; }).join('') + '</div><p style="margin-top:20px">' + h(t.valO) + '</p><blockquote>' + h(t.founderQ) + '</blockquote>') +
        sec('', '<h2>' + h(t.partsT) + '</h2>' + list(t.partsI) + '<ol class="parts">' + t.parts.map(function (p) { return '<li>' + h(p) + '</li>'; }).join('') + '</ol>');
    }
  };
  function clock() {
    var loc_ = { es: 'es-ES', en: 'en-GB', fr: 'fr-FR', de: 'de-DE' }[lang], n = new Date(), z = { timeZone: 'Europe/Madrid' };
    var f = function (o) { return new Intl.DateTimeFormat(loc_, Object.assign({}, z, o)).format(n); };
    $('#clock').textContent = f({ hour: '2-digit', minute: '2-digit' }) + ' · ' + f({ weekday: 'long' }) + ' · ' + f({ day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/[\/.]/g, '-');
  }
  function quote() { var q = T[lang].quotes; $('#quote').textContent = q[qi % q.length]; }
  function chrome() {
    var t = T[lang], v = view(); document.documentElement.lang = lang;
    $('#nav').innerHTML = V.map(function (k, i) { return '<a href="#' + k + '" class="' + (k === v ? 'on' : '') + '">' + h(t.nav[i]) + '</a>'; }).join('');
    $('#langs').innerHTML = Object.keys(LANGS).map(function (k) { return '<button data-lang="' + k + '" class="' + (k === lang ? 'on' : '') + '">' + LANGS[k] + '</button>'; }).join('');
    $('#foot').innerHTML = '<img src="upt-globo.png" alt=""><p><b>UNIVERSIDAD PARA TODOS</b><br>' + h(t.c.motto) + '</p><p>© ' + new Date().getFullYear() + ' · ' + h(t.rights) + ' · <a href="panel.html">' + h(t.admin) + '</a></p>';
    clock(); quote();
  }
  function wa() {
    var n = String((cfg && cfg.whatsapp) || '').replace(/\D/g, ''); if (!n || $('#wa')) return;
    var a = document.createElement('a'); a.id = 'wa'; a.href = 'https://wa.me/' + n; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'WhatsApp';
    a.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:60;background:#1faa55;color:#fff;border-radius:999px;padding:14px 22px;font-weight:700;text-decoration:none'; document.body.appendChild(a);
  }
  function render() {
    chrome(); $('#view').innerHTML = PAGES[view()](T[lang]); wa();
    var form = $('#enroll'); if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = T[lang], fd = new FormData(form), btn = $('#send'); btn.disabled = true; btn.textContent = t.sending; $('#err').textContent = '';
      var c = (courses || FALLBACK).filter(function (x) { return String(x.id) === fd.get('program'); })[0];
      /* DNI y domicilio no se envían: la base de datos de la demostración es pública. */
      L.req('POST', 'DemoEnrollment', '', { full_name: fd.get('full_name'), email: fd.get('email'), phone: fd.get('phone'), city: fd.get('region'), age: '',
        comments: ['Género: ' + fd.get('gender'), 'Estado civil: ' + fd.get('civil'), 'Situación laboral: ' + fd.get('work'), 'Nacionalidad: ' + fd.get('nat')].join(' · '),
        course_title: c ? c.title : '', modality: 'virtual', session_date: '', language: lang, status: 'pending' })
        .then(function () { form.hidden = true; $('#done').hidden = false; $('#again').onclick = render; })
        .catch(function () { $('#err').textContent = t.error; btn.disabled = false; btn.textContent = t.send; });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]'); if (b) { lang = b.dataset.lang; try { localStorage.setItem('upt_lang', lang); } catch (x) {} render(); return; }
    var p = e.target.closest('[data-pick]'); if (p) picked = p.dataset.pick;
    var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); $('#' + g.dataset.go).scrollIntoView(); }
  });
  window.addEventListener('hashchange', function () { render(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  setInterval(clock, 10000);
  setInterval(function () { var q = $('#quote'); q.style.opacity = 0; setTimeout(function () { qi++; quote(); q.style.opacity = 1; }, 500); }, 6000);
  render();
  Promise.all([L.courses().catch(function () { return null; }), L.settings().catch(function () { return null; })]).then(function (r) {
    if (r[0]) courses = r[0].filter(function (c) { return c.published; }); cfg = r[1];
    if (view() !== 'matricula' || !document.querySelector('#enroll [name=full_name]').value) render();
  });
})();
