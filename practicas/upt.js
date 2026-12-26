(function () {
  var L = window.CIVLIVE, T = window.UPT, V = ['home', 'director', 'siglo-xxi', 'certificacion', 'matricula'];
  var LANGS = { es: 'Español', en: 'English', fr: 'Français', de: 'Deutsch' };
  var lang = 'es'; try { var s = localStorage.getItem('upt_lang'); if (T[s]) lang = s; } catch (e) {}
  var cfg = null, courses = [], qi = 0, picked = {};
  var $ = function (q) { return document.querySelector(q); };
  var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var view = function () { var v = location.hash.slice(1); return V.indexOf(v) < 0 ? 'home' : v; };
  var SITE = 'Inteligencia Cívica.org', DIRECTOR = 'Manuel Juan Estévez Gil';
  var list = function (a, cls) { return a.map(function (x) { return '<p class="mt-4 text-lg leading-relaxed ' + (cls || 'text-muted-foreground') + '">' + h(x) + '</p>'; }).join(''); };
  var sec = function (cls, inner, w) { return '<section class="py-16 sm:py-20 ' + cls + '"><div class="reveal mx-auto px-4 sm:px-6 ' + (w || 'max-w-7xl') + '">' + inner + '</div></section>'; };
  var head = function (k, title) { return (k ? '<p class="eyebrow">' + h(k) + '</p>' : '') + '<h2 class="mt-3 text-balance text-3xl font-semibold leading-tight text-primary sm:text-[2.6rem]">' + h(title) + '</h2>'; };
  var quoteBox = function (q) { return '<blockquote class="mt-5 border-l-4 border-[#c19a3d] pl-5 font-heading text-xl italic leading-relaxed text-primary">' + h(q) + '</blockquote>'; };
  var phrase = function (q, extra) { return '<section class="navy py-14 text-center text-white sm:py-20"><div class="reveal mx-auto max-w-5xl px-4 sm:px-6">' + (extra || '') + '<p class="text-balance font-heading text-2xl italic leading-snug text-[#f0dca8] sm:text-4xl">' + h(q) + '</p></div></section>'; };
  var photo = function (src, cap) { return '<figure><img src="' + src + '" alt="" class="h-auto w-full shadow-2xl"><figcaption class="mt-4 leading-relaxed text-muted-foreground">' + h(cap) + '</figcaption></figure>'; };
  var BTN = 'inline-flex items-center justify-center rounded px-7 py-3.5 text-[0.95rem] font-semibold transition ';
  var GOLD = BTN + 'bg-[#8f6a1c] text-white hover:bg-[#755512]', NAVY = BTN + 'bg-primary text-primary-foreground hover:bg-[#0a1a38]';
  var svg = function (cls, d) { return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var arrow = svg('ml-2 h-4 w-4', '<path d="M5 12h14M13 6l6 6-6 6"/>');
  /* Símbolos: paloma, balanza, manos unidas y personas. */
  var ICONS = [
    '<path d="M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.75V21M7 18a6 6 0 0 0 3.84-10.61"/>',
    '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1ZM7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7ZM12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66M18 15l-2-2M15 18l-2-2"/>',
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>'
  ];
  var FLAGS = {
    es: "<rect width='30' height='20' fill='#aa151b'/><rect y='5' width='30' height='10' fill='#f1bf00'/>",
    en: "<rect width='30' height='20' fill='#012169'/><path d='M0 0L30 20M30 0L0 20' stroke='#fff' stroke-width='4'/><path d='M0 0L30 20M30 0L0 20' stroke='#c8102e' stroke-width='1.6'/><path d='M15 0V20M0 10H30' stroke='#fff' stroke-width='6'/><path d='M15 0V20M0 10H30' stroke='#c8102e' stroke-width='3.4'/>",
    fr: "<rect width='10' height='20' fill='#002654'/><rect x='10' width='10' height='20' fill='#fff'/><rect x='20' width='10' height='20' fill='#ce1126'/>",
    de: "<rect width='30' height='20' fill='#000'/><rect y='6.67' width='30' height='6.67' fill='#dd0000'/><rect y='13.33' width='30' height='6.67' fill='#ffce00'/>"
  };
  var flag = function (k, size) { return '<svg viewBox="0 0 30 20" class="' + (size || 'h-3.5 w-5') + ' rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.18)]" aria-hidden="true">' + FLAGS[k] + '</svg>'; };

  /* Cursos y fotos del panel. Solo se admiten fotos subidas desde el panel o imágenes de esta web. */
  var pic = function (u) { return /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+|(\.\.\/)?[\w-]+\.(jpg|jpeg|png|webp))$/.test(u || '') ? u : ''; };
  var own = pic;
  var loc = function (c) { var x = (c.tr && c.tr[lang]) || {}, o = {}; ['title', 'summary', 'description', 'duration', 'level'].forEach(function (k) { o[k] = x[k] || c[k] || ''; }); return o; };
  /* Formas de hacer un curso: virtual y cada fecha presencial que no haya pasado. */
  function ways(c) {
    var t = T[lang].ui, d = new Date(), now = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), o = [];
    if (c.virtual) o.push({ id: 'c' + c.id + '-v', text: t.virtual, modality: 'virtual', date: '' });
    if (c.presencial) (c.sessions || []).forEach(function (s, i) {
      if (!(s.date || s.place) || (s.date && s.date < now)) return;
      var day = s.date ? new Date(s.date + 'T12:00:00').toLocaleDateString(L4[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      o.push({ id: 'c' + c.id + '-' + i, text: [t.presencial, day, s.place].filter(Boolean).join(' · '), modality: 'presencial', date: s.date || '' }); });
    if (!o.length) o.push({ id: 'c' + c.id + '-p', text: t.presencial, modality: 'presencial', date: '' });
    return o;
  }
  function courseCards(t) {
    if (!courses.length) return '';
    return sec('tint', '<h2 class="text-center text-3xl font-semibold text-primary sm:text-[2.6rem]">' + h(t.ui.courses) + '</h2><div class="mt-10 flex flex-wrap justify-center gap-8">' + courses.map(function (c) {
      var x = loc(c), w = ways(c), p = pic(c.image), meta = [x.duration, x.level].filter(Boolean).concat(w.map(function (o) { return o.text; }));
      return '<article class="panel flex w-full max-w-md flex-col border-t-4 border-[#c19a3d] shadow-xl">' + (p ? '<img src="' + p + '" alt="" class="aspect-video w-full object-cover">' : '') + '<div class="flex flex-1 flex-col p-6 sm:p-8"><h3 class="text-2xl font-semibold leading-snug text-primary">' + h(x.title) + '</h3>' +
        (x.summary ? '<p class="mt-3 text-lg italic text-muted-foreground">' + h(x.summary) + '</p>' : '') + (x.description ? '<p class="mt-3 whitespace-pre-line leading-relaxed text-muted-foreground">' + h(x.description) + '</p>' : '') +
        '<ul class="mt-5 space-y-1.5 border-t border-border pt-4 font-semibold text-primary">' + meta.map(function (m) { return '<li>' + h(m) + '</li>'; }).join('') + '</ul>' +
        '<div class="mt-auto pt-7"><a class="' + NAVY + ' w-full" href="#matricula" data-pick="program:' + w[0].id + '">' + h(t.enrollBtn) + arrow + '</a></div></div></article>'; }).join('') + '</div>');
  }
  function gallery(t) {
    var g = ((cfg && cfg.gallery) || []).map(own).filter(Boolean); if (!g.length) return '';
    return sec('tint', '<h2 class="text-center text-3xl font-semibold text-primary sm:text-[2.6rem]">' + h(t.ui.gallery) + '</h2><div class="mt-10 flex flex-wrap justify-center gap-6">' + g.map(function (u) { return '<img src="' + u + '" alt="" class="aspect-[4/3] w-full max-w-sm object-cover shadow-xl">'; }).join('') + '</div>');
  }
  function progOpts(t) {
    var o = t.programs.map(function (p, i) { return [String(i), p.title]; });
    courses.forEach(function (c) { ways(c).forEach(function (w) { o.push([w.id, loc(c).title + ' · ' + w.text]); }); });
    return '<option value="">' + h(t.choose) + '</option>' + o.map(function (x) { return '<option value="' + x[0] + '"' + (picked.program === x[0] ? ' selected' : '') + '>' + h(x[1]) + '</option>'; }).join('');
  }
  /* El regalo es solo para los dos programas: con un curso no se pide. */
  function giftSync(form) { var g = form.elements.gift, c = /^c/.test(form.elements.program.value); g.disabled = c; g.closest('label').style.display = c ? 'none' : ''; }
  function lockup(t) { return '<div class="lockup"><img src="../upt-logo-completo.png?v=2" alt="' + h(t.logoTop + ' · Universidad para Todos · ' + t.logoBottom) + '" width="620" height="540"></div>'; }
  function hero(t) {
    var bg = own(cfg && cfg.hero_poster);
    return '<section class="navy text-white"' + (bg ? ' style="background:linear-gradient(rgba(10,26,56,.84),rgba(10,26,56,.84)),url(' + bg + ') center/cover"' : '') + '><div class="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20"><div class="animate-heroin"><p class="flex items-center gap-3 font-heading text-lg font-semibold text-[#e6c774]"><span class="h-px w-10 bg-[#e6c774]"></span>' + SITE + '</p>' +
      '<h1 class="mt-6 text-balance text-[2.1rem] font-semibold leading-[1.15] sm:text-5xl">' + h(t.quotes[0]) + '</h1>' +
      '<div class="mt-9 flex flex-col gap-3 sm:flex-row"><a class="' + BTN + 'bg-[#e6c774] text-[#0a1a38] hover:bg-[#f0dca8]" href="#matricula">' + h(t.enrollBtn) + arrow + '</a><a class="' + BTN + 'border border-white/50 text-white hover:bg-white/10" href="#home" data-go="programas">' + h(t.progBtn) + '</a></div></div>' + lockup(t) + '</div></section>';
  }
  function programs(t) {
    var covers = ['<img src="../upt-inteligencia-civica.jpg" alt="' + h(t.coverAlt) + '" width="886" height="1329" class="cover">',
      '<div class="cover cover2" aria-hidden="true"><b class="top">UNIVERSIDAD PARA TODOS</b><div class="plate"><img src="../upt-logo-completo.png?v=2" alt=""></div><strong>' + h(t.programs[1].title) + '</strong><i>' + h(t.programs[1].sub) + '</i><span><b>Dr. ' + DIRECTOR + '</b>' + h(t.creator) + '</span></div>'];
    return '<div class="mt-10 grid gap-8 md:grid-cols-2">' + t.programs.map(function (p, i) {
      return '<article class="panel flex flex-col items-center border-t-4 border-[#c19a3d] p-6 text-center shadow-xl sm:p-9">' + covers[i] + '<h3 class="mt-8 text-balance text-2xl font-semibold leading-snug text-primary">' + h(p.title) + '</h3><p class="mt-3 text-lg italic text-muted-foreground">' + h(p.sub) + '</p><div class="mt-auto w-full pt-7"><a class="' + NAVY + ' w-full" href="#matricula" data-pick="program:' + i + '">' + h(t.enrollBtn) + arrow + '</a></div></article>'; }).join('') + '</div>';
  }
  function values(t) {
    return '<div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">' + t.values.map(function (v, i) { return '<div class="panel border-t-4 border-[#c19a3d] p-7 text-center shadow-lg"><span class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary text-[#e6c774]">' + svg('h-10 w-10', ICONS[i]) + '</span><h3 class="mt-5 text-2xl font-semibold text-primary">' + h(v[0]) + '</h3><p class="mt-3 leading-relaxed text-muted-foreground">' + h(v[1]) + '</p></div>'; }).join('') + '</div>';
  }
  function formula(t) {
    var v = t.values.map(function (x) { return '<span>' + h(x[0]) + '</span>'; }), row = function (a, r) { return '<p class="formula">' + a + ' <i>=</i> <b>' + h(r) + '</b></p>'; };
    return '<div class="mb-10 space-y-5">' + row(v.slice(0, 3).join(' <i>+</i> '), t.human) + row(v[3], t.social) + '</div>';
  }
  function admission(t) {
    var p = window.UPT_PAGO;
    return h(t.adm).replace('{importe}', '<b>' + h(p.importe) + '</b>').replace('{iban}', '<b class="whitespace-nowrap">' + h(p.iban) + '</b>');
  }
  var PAGES = {
    home: function (t) {
      return hero(t) + '<div id="programas" class="scroll-mt-40"></div>' +
        sec('', '<h2 class="text-center text-3xl font-semibold text-primary sm:text-[2.6rem]">' + h(t.progK) + '</h2>' + programs(t)) + courseCards(t) +
        sec(courses.length ? '' : 'tint', '<div class="text-center">' + head('', t.valT) + '<p class="mt-3 text-xl italic text-muted-foreground">' + h(t.valI) + '</p></div>' + values(t)) +
        phrase(t.quotes[1], formula(t)) +
        sec('', photo('../upt-paraninfo.jpg', t.photoCap), 'max-w-4xl') + gallery(t);
    },
    director: function (t) {
      return sec('', '<div class="grid items-start gap-12 lg:grid-cols-2"><div>' + head(t.dirK, DIRECTOR) + '<p class="mt-4 font-heading text-xl italic text-primary">' + h(t.dirS) + '</p>' + list(t.bio) + '</div><div>' + photo('../upt-mesa.jpg', t.caption) + t.marisol.map(quoteBox).join('') + '</div></div>') + phrase(t.quotes[2]);
    },
    'siglo-xxi': function (t) {
      return t.gifts.map(function (g, i) {
        return sec(i ? 'tint' : '', '<div class="grid items-center gap-10 lg:grid-cols-[1fr_20rem]"><div>' + head('', g.title) + list(g.text) + '</div><div class="gift"><small>' + h(t.giftTag) + '</small><strong>' + h(g.name) + '</strong><a class="' + BTN + 'mt-7 w-full bg-[#e6c774] text-[#0a1a38] hover:bg-[#f0dca8]" href="#matricula" data-pick="gift:' + i + '">' + h(t.enrollBtn) + arrow + '</a></div></div>', 'max-w-6xl'); }).join('');
    },
    certificacion: function (t) {
      var c = t.c;
      var bold = function (x) { return h(x).replace(/(CERTIFICACIÓN|CERTIFICADO|CERTIFICATION|CERTIFICATE|CERTIFICAT|ZERTIFIZIERUNG|ZERTIFIKAT|DOCENTE CÍVICO|CIVIC TEACHER|ENSEIGNANT CIVIQUE|BÜRGERSCHAFTLICHE LEHRKRAFT|educación correcta|persona excelente|INTELIGENCIA CÍVICA \([^)]*\))/g, '<b>$1</b>'); };
      var cert = '<div class="cert"><div class="in"><h3>UNIVERSIDAD PARA TODOS</h3><p class="mid"><b>' + h(c.motto) + '</b></p><p class="who">' + h(c.who) + ' <b>' + h(c.certifies) + '</b> ' + h(c.whom) + ':</p><p class="big">' + h(c.name).replace(' RODRIGUEZ', '<br>RODRIGUEZ') + '</p><p>' + bold(c.shown) + '</p><p class="crs">' + c.course.map(h).join('<br>') + '</p><p>' + bold(c.recog) + '</p><p><b>' + h(c.motto2) + '</b></p></div><div class="sign"><span>' + h(c.date) + ': 16/12/2026<br>' + h(c.reg) + ': 1239</span><img src="../upt-sello.png?v=13" alt=""><span class="firma">' + h(c.dir) + '<img src="../upt-firma.png?v=13" alt=""></span></div><div class="bar">' + c.bar.map(h).join('<br>') + '</div></div>';
      var carnet = '<div class="carnet"><div class="k1"><div class="in">' + h(c.short) + '<br><b>' + h(c.certifies) + '</b> ' + h(c.cwhom) + '<br><b>' + h(c.name) + '</b><br>' + bold(c.cshown) + '<br><b>' + h(c.teacher) + '</b><br>' + bold(c.crecog) + '</div></div><div class="k2"><div class="in"><b>' + h(c.motto2.replace(/^[“«„]\s*|\s*[”»“]$/g, '')) + '</b><br>' + bold(c.card) + '<br><b>' + h(c.reg) + ': 1238 – ' + h(c.date) + ': 16-12-2026</b><br><b>' + h(c.cdir) + '</b><img class="firma" src="../upt-firma.png?v=13" alt=""></div><img class="seal" src="../upt-sello.png?v=13" alt=""></div></div>';
      return phrase(t.quotes[2]) + sec('', '<h2 class="mb-10 text-center text-3xl font-semibold text-primary sm:text-[2.6rem]">' + h(t.sampleT) + '</h2><div class="grid items-center gap-10 lg:grid-cols-2">' + cert + carnet + '</div>') + phrase(t.quotes[1]);
    },
    matricula: function (t) {
      var f = t.f, lab = 'block text-sm font-semibold ';
      var inp = function (n, type, full) { return '<label class="' + lab + (full ? 'sm:col-span-2' : '') + '">' + h(f[n]) + '<input class="fld mt-1.5" name="' + n + '" type="' + (type || 'text') + '" required maxlength="160"></label>'; };
      var sel = function (n, opts) { return '<label class="' + lab + 'sm:col-span-2">' + h(f[n]) + '<select class="fld mt-1.5" name="' + n + '" required><option value="">' + h(t.choose) + '</option>' + opts.map(function (o, i) { return '<option value="' + i + '"' + (picked[n] === String(i) ? ' selected' : '') + '>' + h(o) + '</option>'; }).join('') + '</select></label>'; };
      return sec('', head(t.formK, t.formT) + list([t.formP]) + '<form id="enroll" class="panel mt-8 grid gap-5 border-t-4 border-[#c19a3d] p-6 shadow-xl sm:grid-cols-2 sm:p-8">' + inp('name', 'text', 1) + inp('gender') + inp('civil') + inp('email', 'email') + inp('phone', 'tel') + inp('nat') + inp('studies') + inp('dni') + inp('region') + inp('address', 'text', 1) + '<label class="' + lab + 'sm:col-span-2">' + h(f.program) + '<select class="fld mt-1.5" name="program" required>' + progOpts(t) + '</select></label>' + sel('gift', t.gifts.map(function (g) { return g.name; })) +
          '<div class="sm:col-span-2"><button class="' + GOLD + ' w-full" id="send">' + h(t.send) + '</button><p id="err" class="mt-3 font-semibold text-red-700" role="alert"></p></div></form>' +
          '<div id="done" class="panel mt-8 border-t-4 border-[#3f7d5c] p-8 text-center shadow-xl" role="status" hidden><p class="font-heading text-2xl font-semibold text-primary">' + h(t.sent) + '</p><button class="' + NAVY + ' mt-5" id="again">' + h(t.again) + '</button></div>', 'max-w-3xl') +
        sec('tint', head('', t.admT) + '<p class="mt-5 text-lg leading-relaxed">' + admission(t) + '</p>', 'max-w-3xl');
    }
  };
  var L4 = { es: 'es-ES', en: 'en-GB', fr: 'fr-FR', de: 'de-DE' };
  function clock() {
    var n = new Date(), f = function (o) { o.timeZone = 'Europe/Madrid'; return new Intl.DateTimeFormat(L4[lang], o).format(n); };
    $('#clock').textContent = f({ hour: '2-digit', minute: '2-digit', second: '2-digit' });
    $('#date').textContent = f({ weekday: 'long' }) + ' · ' + f({ day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/[\/.]/g, '-');
  }
  function quote() {
    var p = $('#quote'), t = T[lang], q = t.quotes.slice(view() === 'home' ? 1 : 0).concat(t.c.motto2); if (!p) return; p.textContent = q[qi % q.length];
  }
  /* El contenido empieza justo debajo de la cabecera (solo se mide con la cabecera grande). */
  function fit() { if ($('#mobile-menu').classList.contains('hidden')) $('#view').style.paddingTop = $('#site-header').offsetHeight + 'px'; }
  function chrome() {
    var t = T[lang], v = view(); document.documentElement.lang = lang;
    var links = function (cls, on) { return V.map(function (k, i) { return '<a href="#' + k + '" class="' + cls + (k === v ? on : '') + '">' + h(t.nav[i]) + '</a>'; }).join(''); };
    $('#nav').innerHTML = links('hdr-link border-b-2 border-transparent pb-1 text-[1.05rem] font-semibold transition-colors whitespace-nowrap', ' !border-[#c19a3d]');
    $('#mnav').innerHTML = links('block border-b border-border/70 px-1 py-3.5 font-semibold text-foreground/90', ' !text-accent');
    $('#cta').textContent = t.enrollBtn;
    $('#langs').innerHTML = Object.keys(LANGS).map(function (k) { return '<button type="button" data-lang="' + k + '" title="' + LANGS[k] + '" aria-pressed="' + (k === lang) + '" class="lang-btn relative flex items-center gap-1.5 rounded-[3px] px-2 py-1 text-[11px] font-bold tracking-wide text-white/80 transition-colors hover:text-white aria-pressed:hover:text-[#14202e]"><span class="relative z-10">' + flag(k) + '</span><span class="relative z-10">' + k.toUpperCase() + '</span></button>'; }).join('');
    $('#foot').innerHTML = '<div class="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6"><img src="../upt-logo-completo.png?v=2" alt="Universidad para Todos" class="mx-auto w-72 rounded bg-white p-4"><p class="mt-5 font-heading text-xl font-semibold">' + SITE + '</p><p class="mt-1 text-sm text-[#e6c774]">' + h(t.c.motto) + '</p><p class="mt-6 border-t border-white/15 pt-6 text-sm text-white/60"><a class="underline" href="panel.html">' + h(t.admin) + '</a></p></div>';
    clock();
  }
  function toast() {
    var e = $('#lang-toast'); e.innerHTML = '<div class="flex items-center gap-3 rounded bg-[#14202e] px-5 py-3 text-white shadow-2xl ring-1 ring-white/15">' + flag(lang, 'h-6 w-9') + '<span class="font-heading text-lg font-semibold">' + LANGS[lang] + '</span></div>';
    e.classList.remove('opacity-0'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.add('opacity-0'); }, 1400);
    document.body.classList.remove('lang-swap'); void document.body.offsetWidth; document.body.classList.add('lang-swap');
  }
  function reveal() {
    var io = new IntersectionObserver(function (a) { a.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); });
    document.querySelectorAll('.reveal').forEach(function (e) { io.observe(e); });
  }
  function wa() {
    var n = String((cfg && cfg.whatsapp) || '').replace(/\D/g, ''); if (!n || $('#wa')) return;
    var a = document.createElement('a'); a.id = 'wa'; a.href = 'https://wa.me/' + n; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'WhatsApp';
    a.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:60;background:#1faa55;color:#fff;border-radius:999px;padding:14px 22px;font-weight:700;text-decoration:none'; document.body.appendChild(a);
  }
  function render() {
    chrome(); $('#view').innerHTML = '<div class="qbox" aria-live="off"><p id="quote" class="text-balance font-heading font-medium italic leading-snug transition-opacity duration-500"></p></div>' + PAGES[view()](T[lang]); wa(); quote(); fit(); reveal();
    var form = $('#enroll'); if (!form) return;
    giftSync(form); form.elements.program.onchange = function () { picked.program = this.value; giftSync(form); };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = T[lang], fd = new FormData(form), pv = fd.get('program'), way = null, cur = null, btn = $('#send'); courses.forEach(function (c) { ways(c).forEach(function (w) { if (w.id === pv) { cur = c; way = w; } }); }); btn.disabled = true; btn.textContent = t.sending; $('#err').textContent = '';
      /* DNI y domicilio viajan cifrados: la base de datos de la demostración se puede leer desde fuera. */
      window.UPTSEC.seal({ dni: fd.get('dni'), address: fd.get('address') }).then(function (sealed) { return L.req('POST', 'DemoEnrollment', '', { full_name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone'), city: fd.get('region'), age: '',
        comments: ['Género: ' + fd.get('gender'), 'Estado civil: ' + fd.get('civil'), 'Nacionalidad: ' + fd.get('nat'), 'Estudios finalizados: ' + fd.get('studies')].concat(cur ? [] : 'Regalo elegido: ' + T.es.gifts[fd.get('gift')].name).join(' · ') + ' [[' + sealed + ']]',
        course_title: cur ? cur.title : T.es.programs[pv].title, modality: way ? way.modality : 'virtual', session_date: way ? way.date : '', language: lang, status: 'pending' }); })
        .then(function () { form.hidden = true; $('#done').hidden = false; $('#again').onclick = render; })
        .catch(function () { $('#err').textContent = t.error; btn.disabled = false; btn.textContent = t.send; });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]'); if (b) { lang = b.dataset.lang; try { localStorage.setItem('upt_lang', lang); } catch (x) {} render(); toast(); return; }
    if (e.target.closest('#burger')) { $('#mobile-menu').classList.toggle('hidden'); return; }
    if (e.target.closest('#mnav a')) $('#mobile-menu').classList.add('hidden');
    var p = e.target.closest('[data-pick]'); if (p) { p = p.dataset.pick.split(':'); picked[p[0]] = p[1]; }
    var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); $('#' + g.dataset.go).scrollIntoView(); }
  });
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('#site-header'));
  window.addEventListener('hashchange', function () { render(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  setInterval(clock, 1000);
  setInterval(function () { var q = $('#quote'); if (!q) return; q.style.opacity = 0; setTimeout(function () { qi++; quote(); if ($('#quote')) $('#quote').style.opacity = 1; }, 500); }, 6000);
  render();
  Promise.all([L.courses().catch(function () { return []; }), L.settings().catch(function () { return null; })]).then(function (r) {
    courses = r[0].filter(function (c) { return c.published && c.title; }); cfg = r[1];
    var form = $('#enroll'); if (!form) { render(); return; }
    /* Si alguien ya está rellenando la matrícula, no se borra lo escrito. */
    picked.program = form.elements.program.value || picked.program; form.elements.program.innerHTML = progOpts(T[lang]); giftSync(form); wa();
  });
})();
