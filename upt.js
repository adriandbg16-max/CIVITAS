(function () {
  var L = window.CIVLIVE, T = window.UPT, V = ['home', 'certificacion', 'matricula', 'varios'];
  var LANGS = { es: 'Español', en: 'English', fr: 'Français', de: 'Deutsch' };
  var lang = 'es'; try { var s = localStorage.getItem('upt_lang'); if (T[s]) lang = s; } catch (e) {}
  var courses = null, cfg = null, qi = 0, picked = '';
  var $ = function (q) { return document.querySelector(q); };
  var h = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var view = function () { var v = location.hash.slice(1); return V.indexOf(v) < 0 ? 'home' : v; };
  /* Programa de ejemplo por si la base de datos no responde. */
  var FALLBACK = [{ id: 1, published: true, virtual: true, title: 'Docente Cívico', summary: 'Programa de Inteligencia Cívica.', duration: '300 horas · 3 meses', level: 'EGB o equivalente', image: 'upt-foto3-hd.jpg', tr: {} }];
  function loc(c) { var t = (c.tr && c.tr[lang]) || {}; return { title: t.title || c.title, summary: t.summary || c.summary, description: t.description || c.description, duration: t.duration || c.duration, level: t.level || c.level }; }
  var list = function (a, cls) { return a.map(function (x) { return '<p class="mt-4 text-lg leading-relaxed ' + (cls || 'text-muted-foreground') + '">' + h(x) + '</p>'; }).join(''); };
  var sec = function (cls, inner, w) { return '<section class="py-16 sm:py-24 ' + cls + '"><div class="reveal mx-auto px-4 sm:px-6 ' + (w || 'max-w-7xl') + '">' + inner + '</div></section>'; };
  var head = function (k, title, dark) { return (k ? '<p class="eyebrow' + (dark ? ' !text-[#e0c488]' : '') + '">' + h(k) + '</p>' : '') + '<h2 class="mt-3 text-balance text-3xl font-semibold leading-tight sm:text-[2.6rem] ' + (dark ? 'text-white' : 'text-primary') + '">' + h(title) + '</h2>'; };
  var quoteBox = function (q, dark) { return '<blockquote class="mt-5 border-l-4 border-[#b58b3f] pl-5 font-heading text-xl italic leading-relaxed ' + (dark ? 'text-[#e8d3a3]' : 'text-primary') + '">' + h(q) + '</blockquote>'; };
  var card = function (title, body) { return '<div class="border-t-4 border-[#b58b3f] bg-white p-7 shadow-lg"><h3 class="text-2xl font-semibold text-primary">' + h(title) + '</h3><p class="mt-3 leading-relaxed text-muted-foreground">' + h(body) + '</p></div>'; };
  var BTN = 'inline-flex items-center justify-center rounded px-7 py-3.5 text-[0.95rem] font-semibold transition ';
  var GOLD = BTN + 'bg-[#b58b3f] text-white hover:bg-[#9c7733]', NAVY = BTN + 'bg-primary text-primary-foreground hover:bg-[#14202e]';
  var arrow = '<svg class="ml-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var FLAGS = {
    es: "<rect width='30' height='20' fill='#aa151b'/><rect y='5' width='30' height='10' fill='#f1bf00'/>",
    en: "<rect width='30' height='20' fill='#012169'/><path d='M0 0L30 20M30 0L0 20' stroke='#fff' stroke-width='4'/><path d='M0 0L30 20M30 0L0 20' stroke='#c8102e' stroke-width='1.6'/><path d='M15 0V20M0 10H30' stroke='#fff' stroke-width='6'/><path d='M15 0V20M0 10H30' stroke='#c8102e' stroke-width='3.4'/>",
    fr: "<rect width='10' height='20' fill='#002654'/><rect x='10' width='10' height='20' fill='#fff'/><rect x='20' width='10' height='20' fill='#ce1126'/>",
    de: "<rect width='30' height='20' fill='#000'/><rect y='6.67' width='30' height='6.67' fill='#dd0000'/><rect y='13.33' width='30' height='6.67' fill='#ffce00'/>"
  };
  var flag = function (k, size) { return '<svg viewBox="0 0 30 20" class="' + (size || 'h-3.5 w-5') + ' rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.18)]" aria-hidden="true">' + FLAGS[k] + '</svg>'; };

  function programs(t) {
    return '<div class="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">' + (courses || FALLBACK).map(function (c) { var x = loc(c);
      return '<article class="flex flex-col overflow-hidden bg-white shadow-lg ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-2xl">' + (c.image ? '<img src="' + h(c.image) + '" alt="" class="h-48 w-full object-cover">' : '') +
        '<div class="flex flex-1 flex-col border-t-4 border-[#b58b3f] p-6"><h3 class="text-2xl font-semibold text-primary">' + h(x.title) + '</h3><p class="mt-3 text-muted-foreground">' + h(x.summary) + '</p>' + (x.description ? '<p class="mt-3 text-sm text-muted-foreground">' + h(x.description) + '</p>' : '') +
        '<p class="mt-4 flex flex-wrap gap-2">' + [x.duration, x.level, c.virtual ? t.online : '', c.presencial ? t.inperson : ''].filter(Boolean).map(function (v) { return '<span class="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">' + h(v) + '</span>'; }).join('') + '</p>' +
        '<div class="mt-auto pt-6"><a class="' + NAVY + ' w-full" href="#matricula" data-pick="' + c.id + '">' + h(t.enrollIn) + arrow + '</a></div></div></article>'; }).join('') +
      '<div class="border-2 border-dashed border-[#b58b3f]/60 bg-white/60 p-6 md:col-span-1 lg:col-span-2"><h3 class="text-xl font-semibold text-primary">' + h(t.more) + '</h3>' + new Array(11).join('<i class="block h-8 border-b border-border"></i>') + '</div></div>';
  }
  function hero(t) {
    var vid = cfg && cfg.hero_video !== undefined ? cfg.hero_video : 'portada-calle.mp4', poster = (cfg && cfg.hero_poster) || 'portada.jpg';
    return '<section class="relative isolate overflow-hidden text-white"><div class="absolute inset-0 overflow-hidden bg-[#0f1c2a]" aria-hidden="true"><img src="' + h(poster) + '" alt="" class="animate-kenburns absolute inset-0 h-full w-full object-cover">' +
      (vid ? '<video class="absolute inset-0 h-full w-full object-cover" src="' + h(vid) + '" autoplay muted loop playsinline></video>' : '') +
      '<div class="absolute inset-0 bg-[#0f1c2a]/55"></div><div class="absolute inset-0 bg-gradient-to-r from-[#0f1c2a]/90 via-[#0f1c2a]/60 to-[#0f1c2a]/15"></div></div>' +
      '<div class="relative mx-auto flex min-h-[34rem] lg:min-h-[calc(100svh-13rem)] max-w-7xl flex-col items-center justify-end gap-10 px-4 pb-16 pt-10 sm:px-6 lg:flex-row lg:items-end lg:justify-between"><img src="upt-logo.png?v=10" alt="Universidad para Todos" class="hero-logo"><div class="animate-heroin max-w-2xl"><p class="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#e0c488]"><span class="h-px w-10 bg-[#e0c488]"></span>' + h(t.welcome) + '</p>' +
      '<h1 class="mt-6 text-balance text-[2.5rem] font-semibold leading-[1.08] sm:text-6xl lg:text-[4.2rem]">' + h(t.tagline) + '</h1><p class="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-white/85">' + h(t.intro) + '</p>' +
      '<div class="mt-9 flex flex-col gap-3 sm:flex-row"><a class="' + BTN + 'bg-white text-[#14202e] hover:bg-[#f1ead9]" href="#matricula">' + h(t.enrollBtn) + arrow + '</a><a class="' + BTN + 'border border-white/50 text-white hover:bg-white/10" href="#home" data-go="programas">' + h(t.progBtn) + '</a></div></div></div></section>';
  }
  function note(t) { var p = window.UPT_PAGO || {}, n = t.note; if (p.importe) n = n.replace('XXX €', p.importe); if (p.iban) n = n.replace(/\(IBAN[^)]*\)/, '(IBAN ' + p.iban + ')'); return n; }
  var PAGES = {
    home: function (t) {
      var gal = (cfg && cfg.gallery && cfg.gallery.length) ? cfg.gallery : [1, 2, 3, 4, 5].map(function (i) { return 'upt-foto' + i + '-hd.jpg'; });
      return hero(t) +
        sec('bg-white', '<div class="grid items-center gap-12 lg:grid-cols-2"><img src="upt-mesa.jpg" alt="" class="w-full shadow-2xl"><div><p class="text-lg leading-relaxed text-muted-foreground">' + h(t.caption) + '</p>' + t.marisol.map(function (q) { return quoteBox(q); }).join('') + '</div></div>') +
        '<div id="programas" class="scroll-mt-48"></div>' + sec('', head(t.offerK, t.offerT) + list([t.offerS].concat(t.method)) + '<h3 class="mt-10 text-2xl font-semibold text-primary">' + h(t.progT) + '</h3>' + programs(t)) +
        sec('bg-[#14202e] text-white', head(t.founderK, 'Manuel Juan Estévez Gil', 1) + list([t.founder], 'text-white/80') + quoteBox(t.founderQ, 1), 'max-w-4xl') +
        sec('bg-white', '<div class="grid gap-14 lg:grid-cols-2"><div>' + head(t.socialK, t.socialT) + list(t.social) + '</div><div>' + head('Universidad para Todos', t.valuesT) + list([t.valuesP, t.creed]) + quoteBox(t.quotes[1]) + '</div></div>') +
        sec('', '<div class="grid grid-cols-2 gap-3 md:grid-cols-5">' + gal.slice(0, 5).map(function (u) { return '<img src="' + h(u) + '" alt="" class="h-44 w-full object-cover shadow-md">'; }).join('') + '</div>');
    },
    certificacion: function (t) {
      var c = t.c;
      var bold = function (x) { return h(x).replace(/(CERTIFICACIÓN|CERTIFICADO|CERTIFICATION|CERTIFICATE|CERTIFICAT|ZERTIFIZIERUNG|ZERTIFIKAT|DOCENTE CÍVICO|CIVIC TEACHER|ENSEIGNANT CIVIQUE|BÜRGERSCHAFTLICHE LEHRKRAFT|educación correcta|persona excelente|INTELIGENCIA CÍVICA \([^)]*\))/g, '<b>$1</b>'); };
      var cert = '<div class="cert"><div class="in"><h3>UNIVERSIDAD PARA TODOS</h3><p class="mid"><b>' + h(c.motto) + '</b></p><p class="who">' + h(c.who) + '</p><p class="big">' + h(c.certifies) + '</p><p class="mid"><b>' + h(c.whom) + '</b></p><p class="big">' + h(c.name).replace(' RODRIGUEZ', '<br>RODRIGUEZ') + '</p><p>' + bold(c.shown) + '</p><p class="big">' + h(c.course) + '</p><p>' + bold(c.recog) + '</p><p><b>' + h(c.motto2) + '</b></p></div><div class="sign"><span>' + h(c.date) + ': 16/12/2026<br>' + h(c.reg) + ': 1239</span><img src="upt-sello.png?v=10" alt=""><span class="firma"><img src="upt-firma.png?v=10" alt="">' + h(c.dir) + '</span></div></div>';
      var carnet = '<div class="carnet"><div class="k1"><div class="in">' + h(c.short) + '<br><b>' + h(c.certifies) + '</b> ' + h(c.cwhom) + '<br><b>' + h(c.name) + '</b><br>' + bold(c.cshown) + '<br><b>' + h(c.course) + '</b><br>' + bold(c.crecog) + '</div></div><div class="k2"><div class="in"><b>' + h(c.motto2.replace(/^[“«„]\s*|\s*[”»“]$/g, '')) + '</b><br>' + bold(c.card) + '<br><b>' + h(c.reg) + ': 1238 – ' + h(c.date) + ': 16-12-2026</b><br><img class="firma" src="upt-firma.png?v=10" alt=""><b>' + h(c.cdir) + '</b></div></div></div>';
      var gal = (cfg && cfg.gallery && cfg.gallery.length) ? cfg.gallery : [1, 2, 3, 4, 5].map(function (i) { return 'upt-foto' + i + '-hd.jpg'; });
      return sec('', '<p class="mb-10 text-balance text-center font-heading text-3xl font-semibold italic text-primary">' + h(t.quotes[2]) + '</p>' + head(t.certK, t.open) + list(t.lead) + '<a class="' + GOLD + ' mt-8" href="#matricula">' + h(t.enrollBtn) + arrow + '</a>') +
        sec('bg-white', '<div class="grid items-start gap-12 lg:grid-cols-2">' + card(t.exT, t.ex) + '<div><h3 class="text-2xl font-semibold text-primary">' + h(t.howT) + '</h3><p class="mt-2 text-muted-foreground">' + h(t.how) + '</p><ol class="mt-6 space-y-3">' + t.steps.map(function (x, i) { return '<li class="flex items-start gap-4 border bg-background p-4"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">' + (i + 1) + '</span><span>' + h(x) + '</span></li>'; }).join('') + '</ol></div></div>') +
        sec('', '<h2 class="mb-8 text-center text-3xl font-semibold text-primary">' + h(t.sampleT) + '</h2>' + cert + carnet) +
        sec('bg-[#14202e] text-white', t.why.map(function (x) { return '<p class="mt-5 border-l-4 border-[#b58b3f] pl-5 text-lg text-white/85">' + h(x) + '</p>'; }).join(''), 'max-w-4xl') +
        sec('', '<div class="grid grid-cols-2 gap-3 md:grid-cols-5">' + gal.slice(0, 5).map(function (u) { return '<img src="' + h(u) + '" alt="" class="h-44 w-full object-cover shadow-md">'; }).join('') + '</div>');
    },
    matricula: function (t) {
      var f = t.f, lab = 'block text-sm font-semibold ';
      var inp = function (n, label, type, full) { return '<label class="' + lab + (full ? 'sm:col-span-2' : '') + '">' + h(label) + '<input class="fld mt-1.5" name="' + n + '" type="' + (type || 'text') + '" required maxlength="160"></label>'; };
      var sel = function (n, label, opts) { return '<label class="' + lab + '">' + h(label) + '<select class="fld mt-1.5" name="' + n + '" required><option value="">' + h(t.choose) + '</option>' + opts.map(function (o) { return '<option>' + h(o) + '</option>'; }).join('') + '</select></label>'; };
      var cs = courses || FALLBACK;
      var prog = '<label class="' + lab + 'sm:col-span-2">' + h(f.program) + '<select class="fld mt-1.5" name="program" required><option value="">' + h(t.choose) + '</option>' + cs.map(function (c) { return '<option value="' + c.id + '"' + (String(c.id) === picked || cs.length === 1 ? ' selected' : '') + '>' + h(loc(c).title) + '</option>'; }).join('') + '</select></label>';
      return sec('', '<figure><img src="upt-paraninfo.jpg" alt="" class="mx-auto w-full max-w-[738px] shadow-2xl"><figcaption class="mt-3 text-sm text-muted-foreground">' + h(t.photoCap) + '</figcaption></figure>', 'max-w-4xl') +
        sec('bg-white', head('', t.formT) + list([t.formP]) + '<form id="enroll" class="mt-6 grid gap-5 border-t-4 border-[#b58b3f] bg-background p-6 shadow-xl sm:grid-cols-2 sm:p-8">' + prog + inp('full_name', f.name, 'text', 1) + sel('gender', f.gender, t.genders) + sel('civil', f.civil, t.civils) + sel('work', f.work, t.works) + inp('email', f.email, 'email') + inp('phone', f.phone, 'tel') + inp('nat', f.nat) + inp('dni', f.dni) + inp('region', f.region) + inp('address', f.address, 'text', 1) +
          '<div class="sm:col-span-2"><button class="' + GOLD + ' w-full" id="send">' + h(t.send) + '</button><p id="err" class="mt-3 font-semibold text-red-700"></p></div></form>' +
          '<div id="done" class="mt-6 border-t-4 border-[#3f7d5c] bg-background p-8 text-center shadow-xl" hidden><p class="font-heading text-2xl font-semibold text-primary">' + h(t.sent) + '</p><button class="' + NAVY + ' mt-5" id="again">' + h(t.again) + '</button></div><p class="mt-8 border-l-4 border-primary bg-background p-5">' + h(note(t)) + '</p>', 'max-w-3xl') +
        sec('bg-[#14202e] text-white', head('', t.projT, 1) + list([t.proj], 'text-white/80') + quoteBox(t.q1, 1) + quoteBox(t.q2, 1), 'max-w-4xl');
    },
    varios: function (t) {
      return sec('bg-white', quoteBox(t.quotes[0]) + quoteBox(t.quotes[1]) + list([t.intro]) + '<p class="mt-5 text-lg font-semibold text-primary">' + h(t.creed) + '</p>', 'max-w-4xl') +
        sec('', '<div class="grid gap-7 lg:grid-cols-2">' + card(t.misT, t.mis) + card(t.visT, t.vis) + '</div>') +
        sec('bg-white', head('', t.valT) + list([t.valI]) + '<div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">' + t.values.map(function (v) { return card(v[0], v[1]); }).join('') + '</div>' + list([t.valO]) + quoteBox(t.founderQ)) +
        sec('', head('', t.partsT) + list(t.partsI) + '<ol class="mt-8 list-decimal space-y-4 pl-6 text-lg">' + t.parts.map(function (p) { return '<li>' + h(p) + '</li>'; }).join('') + '</ol>', 'max-w-4xl');
    }
  };
  var L4 = { es: 'es-ES', en: 'en-GB', fr: 'fr-FR', de: 'de-DE' };
  function clock() {
    var n = new Date(), f = function (o) { o.timeZone = 'Europe/Madrid'; return new Intl.DateTimeFormat(L4[lang], o).format(n); };
    $('#clock').textContent = f({ hour: '2-digit', minute: '2-digit', second: '2-digit' });
    $('#date').textContent = f({ weekday: 'long' }) + ' · ' + f({ day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/[\/.]/g, '-');
  }
  function quote() {
    var p = $('#quote'), q = T[lang].quotes; if (!p) return; p.textContent = q[qi % q.length];
  }
  /* El contenido empieza justo debajo de la cabecera (solo se mide con la cabecera grande). */
  function fit() { if ($('#mobile-menu').classList.contains('hidden')) $('#view').style.paddingTop = $('#site-header').offsetHeight + 'px'; }
  function chrome() {
    var t = T[lang], v = view(); document.documentElement.lang = lang;
    var links = function (cls, on) { return V.map(function (k, i) { return '<a href="#' + k + '" class="' + cls + (k === v ? on : '') + '">' + h(t.nav[i]) + '</a>'; }).join(''); };
    $('#nav').innerHTML = links('hdr-link border-b-2 border-transparent pb-1 text-[1.05rem] font-semibold transition-colors', ' !border-[#b58b3f]');
    $('#mnav').innerHTML = links('block border-b border-border/70 px-1 py-3.5 font-semibold text-foreground/90', ' !text-accent');
    $('#cta').textContent = t.enrollBtn;
    $('#langs').innerHTML = Object.keys(LANGS).map(function (k) { return '<button type="button" data-lang="' + k + '" title="' + LANGS[k] + '" aria-pressed="' + (k === lang) + '" class="lang-btn relative flex items-center gap-1.5 rounded-[3px] px-2 py-1 text-[11px] font-bold tracking-wide text-white/80 transition-colors hover:text-white aria-pressed:hover:text-[#14202e]"><span class="relative z-10">' + flag(k) + '</span><span class="relative z-10">' + k.toUpperCase() + '</span></button>'; }).join('');
    $('#foot').innerHTML = '<div class="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6"><img src="upt-logo.png?v=10" alt="Universidad para Todos" class="mx-auto w-72 rounded bg-[#dde8f5] p-3"><p class="mt-1 text-sm text-[#d9b878]">' + h(t.c.motto) + '</p><p class="mt-6 border-t border-white/15 pt-6 text-sm text-white/60">© ' + new Date().getFullYear() + ' · ' + h(t.rights) + ' · <a class="underline" href="panel.html">' + h(t.admin) + '</a></p></div>';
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
    chrome(); $('#view').innerHTML = PAGES[view()](T[lang]); wa(); quote(); fit(); reveal();
    var form = $('#enroll'); if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var t = T[lang], fd = new FormData(form), btn = $('#send'); btn.disabled = true; btn.textContent = t.sending; $('#err').textContent = '';
      var c = (courses || FALLBACK).filter(function (x) { return String(x.id) === fd.get('program'); })[0];
      /* DNI y domicilio viajan cifrados: la base de datos de la demostración se puede leer desde fuera. */
      window.UPTSEC.seal({ dni: fd.get('dni'), address: fd.get('address') }).then(function (sealed) { return L.req('POST', 'DemoEnrollment', '', { full_name: fd.get('full_name'), email: fd.get('email'), phone: fd.get('phone'), city: fd.get('region'), age: '',
        comments: ['Género: ' + fd.get('gender'), 'Estado civil: ' + fd.get('civil'), 'Situación laboral: ' + fd.get('work'), 'Nacionalidad: ' + fd.get('nat')].join(' · ') + ' [[' + sealed + ']]',
        course_title: c ? c.title : '', modality: 'virtual', session_date: '', language: lang, status: 'pending' }); })
        .then(function () { form.hidden = true; $('#done').hidden = false; $('#again').onclick = render; })
        .catch(function () { $('#err').textContent = t.error; btn.disabled = false; btn.textContent = t.send; });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]'); if (b) { lang = b.dataset.lang; try { localStorage.setItem('upt_lang', lang); } catch (x) {} render(); toast(); return; }
    if (e.target.closest('#burger')) { $('#mobile-menu').classList.toggle('hidden'); return; }
    if (e.target.closest('#mnav a')) $('#mobile-menu').classList.add('hidden');
    var p = e.target.closest('[data-pick]'); if (p) picked = p.dataset.pick;
    var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); $('#' + g.dataset.go).scrollIntoView(); }
  });
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('#site-header'));
  window.addEventListener('hashchange', function () { render(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  setInterval(clock, 1000);
  setInterval(function () { var q = $('#quote'); if (!q) return; q.style.opacity = 0; setTimeout(function () { qi++; quote(); if ($('#quote')) $('#quote').style.opacity = 1; }, 500); }, 6000);
  render();
  Promise.all([L.courses().catch(function () { return null; }), L.settings().catch(function () { return null; })]).then(function (r) {
    if (r[0]) courses = r[0].filter(function (c) { return c.published; }); cfg = r[1];
    if (view() !== 'matricula' || !document.querySelector('#enroll [name=full_name]').value) render();
  });
})();
