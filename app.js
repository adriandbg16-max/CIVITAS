/* Civitas · comportamiento de la web (sin dependencias) */
(function () {
  'use strict';
  var C = window.CIVITAS || { courses: [], i18n: {}, ajax: '' };
  var I18N = C.i18n, LANGS = ['es', 'fr', 'en', 'it'];
  var LABEL = { es: 'Español', fr: 'Français', en: 'English', it: 'Italiano' };
  var lang = 'es';
  try { var sv = localStorage.getItem('civitas_lang'); if (sv && I18N[sv]) lang = sv; } catch (e) {}

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var get = function (path, l) { var v = I18N[l || lang]; path.split('.').forEach(function (k) { v = v == null ? v : v[k]; }); return v; };
  var T = function (p) { var v = get(p); return v == null ? '' : v; };

  var P = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>', grad: '<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>', check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>', redo: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>'
  };
  var ic = function (n, c) { return '<svg class="' + (c || 'h-4 w-4') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; };

  /* ───── Datos de los cursos en el idioma activo ───── */
  var courses = C.courses || [];
  function loc(c) {
    var tr = (c.tr && !Array.isArray(c.tr) && c.tr[lang]) || {}, o = {};
    ['title', 'summary', 'description', 'duration', 'level'].forEach(function (f) { o[f] = (lang !== 'es' && tr[f]) ? tr[f] : c[f]; });
    return o;
  }
  function fmtDate(iso, opt) { return new Date(iso + 'T12:00:00').toLocaleDateString(lang, opt || { day: 'numeric', month: 'long', year: 'numeric' }); }
  function upcoming() {
    var today = new Date().toISOString().slice(0, 10), out = [];
    courses.forEach(function (c) { if (c.presencial) (c.sessions || []).forEach(function (s) { if (s.date >= today) out.push({ date: s.date, place: s.place || '', c: c }); }); });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }

  /* ───── Matrícula: el botón de cada curso rellena el formulario ───── */
  var selected = null;
  function goEnroll(id, date) {
    selected = { id: id, date: date || '' };
    renderEnroll(true);
    var el = $('#matricula'); if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-enroll]'); if (!b) return;
    goEnroll(+b.getAttribute('data-enroll'), b.getAttribute('data-date'));
  });

  /* ───── Portada: próximas convocatorias ───── */
  function renderHeroNext() {
    var n = upcoming().slice(0, 3), ul = $('#hero-next'); if (!ul) return;
    ul.innerHTML = n.length ? n.map(function (s) {
      var d = new Date(s.date + 'T12:00:00');
      return '<li><button type="button" data-enroll="' + s.c.id + '" data-date="' + s.date + '" class="flex w-full items-center gap-4 px-6 py-4 text-left transition hover:bg-secondary/70">' +
        '<span class="flex h-14 w-14 shrink-0 flex-col items-center justify-center bg-primary text-primary-foreground"><span class="font-heading text-xl font-semibold leading-none">' + d.getDate() + '</span><span class="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">' + esc(d.toLocaleDateString(lang, { month: 'short' })) + '</span></span>' +
        '<span class="min-w-0"><span class="block truncate font-semibold leading-snug">' + esc(loc(s.c).title) + '</span><span class="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">' + ic('pin', 'h-3.5 w-3.5') + ' ' + esc(s.place || fmtDate(s.date)) + '</span></span></button></li>';
    }).join('') : '<li class="px-6 py-6 text-sm text-muted-foreground">' + esc(T('next.none')) + '</li>';
  }

  /* ───── Cursos ───── */
  var filter = 'all';
  function tags(c) {
    return '<div class="flex gap-px">' + (c.virtual ? '<span class="inline-flex items-center gap-1.5 bg-primary px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white">' + ic('monitor', 'h-3.5 w-3.5') + ' ' + esc(T('courses.virtual')) + '</span>' : '') +
      (c.presencial ? '<span class="inline-flex items-center gap-1.5 bg-[#8a6a2f] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white">' + ic('users', 'h-3.5 w-3.5') + ' ' + esc(T('courses.presencial')) + '</span>' : '') + '</div>';
  }
  function meta(c, l, limit) {
    var li = function (i, t) { return '<li class="flex items-center gap-2.5">' + ic(i, 'h-4 w-4 shrink-0 text-accent') + ' ' + t + '</li>'; }, s = '';
    if (l.duration) s += li('clock', esc(l.duration));
    if (l.level) s += li('grad', esc(l.level));
    if (c.virtual) s += li('monitor', esc(T('courses.virtual')) + ' · <span class="font-semibold text-primary">' + esc(T('courses.alwaysOpen')) + '</span>');
    if (c.presencial) {
      var ss = (c.sessions || []).slice(0, limit).map(function (x) { return fmtDate(x.date) + (x.place ? ' (' + x.place + ')' : ''); }).join(' · ');
      s += '<li class="flex items-start gap-2.5"><span class="mt-0.5">' + ic('cal', 'h-4 w-4 shrink-0 text-accent') + '</span><span>' + esc(ss || T('courses.noDates')) + '</span></li>';
    }
    return '<ul class="space-y-2 text-sm text-foreground/80">' + s + '</ul>';
  }
  function featured(c) {
    var l = loc(c);
    return '<article class="reveal grid overflow-hidden border bg-card shadow-lg lg:grid-cols-12"><div class="relative min-h-[18rem] lg:col-span-7">' +
      (c.image ? '<img src="' + esc(c.image) + '" alt="' + esc(l.title) + '" class="absolute inset-0 h-full w-full object-cover">' : '<div class="absolute inset-0 bg-primary"></div>') +
      '<div class="absolute left-0 top-0 bg-[#b58b3f] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">' + esc(T('featured.label')) + '</div></div>' +
      '<div class="flex flex-col p-8 sm:p-10 lg:col-span-5">' + tags(c) + '<h3 class="mt-5 text-3xl font-semibold leading-tight sm:text-[2.15rem]">' + esc(l.title) + '</h3>' +
      (l.summary ? '<p class="mt-3 text-lg text-foreground/80">' + esc(l.summary) + '</p>' : '') + (l.description ? '<p class="mt-4 text-muted-foreground">' + esc(l.description) + '</p>' : '') +
      '<div class="mt-6 border-t pt-5">' + meta(c, l, 3) + '</div>' +
      '<button type="button" data-enroll="' + c.id + '" class="group mt-8 inline-flex items-center justify-between rounded bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#14304a]">' + esc(T('featured.more')) + ic('arrow') + '</button></div></article>';
  }
  function card(c) {
    var l = loc(c);
    return '<article class="reveal group flex flex-col overflow-hidden border bg-card transition-shadow hover:shadow-xl"><div class="relative aspect-[3/2] overflow-hidden bg-secondary">' +
      (c.image ? '<img src="' + esc(c.image) + '" alt="' + esc(l.title) + '" loading="lazy" class="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]">' : '<div class="flex h-full w-full items-center justify-center bg-primary">' + ic('book', 'h-12 w-12 text-white/50') + '</div>') +
      '<div class="absolute bottom-0 left-0">' + tags(c) + '</div></div><div class="flex flex-1 flex-col p-6"><h3 class="text-[1.35rem] font-semibold leading-snug">' + esc(l.title) + '</h3>' +
      (l.summary ? '<p class="mt-2 text-[0.95rem] text-foreground/75">' + esc(l.summary) + '</p>' : '') + '<div class="mt-5 border-t pt-4">' + meta(c, l, 2) + '</div>' +
      '<div class="mt-auto pt-6"><button type="button" data-enroll="' + c.id + '" class="inline-flex w-full items-center justify-between rounded border border-primary px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground">' + esc(T('courses.enroll')) + ic('arrow') + '</button></div></div></article>';
  }
  function renderCourses() {
    var root = $('#courses-root'), tabs = $('#course-tabs'); if (!root) return;
    tabs.innerHTML = courses.length ? [['all', T('courses.all')], ['virtual', T('courses.virtual')], ['presencial', T('courses.presencial')]].map(function (t) {
      return '<button type="button" role="tab" data-filter="' + t[0] + '" aria-selected="' + (filter === t[0]) + '" class="-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition ' + (filter === t[0] ? 'border-accent text-primary' : 'border-transparent text-muted-foreground hover:text-foreground') + '">' + esc(t[1]) + '</button>';
    }).join('') : '';
    if (!courses.length) { root.innerHTML = '<div class="border border-dashed bg-card p-12 text-center"><h3 class="text-xl font-semibold">' + esc(T('courses.emptyTitle')) + '</h3><p class="mx-auto mt-2 max-w-md text-muted-foreground">' + esc(T('courses.emptyText')) + '</p></div>'; return; }
    var shown = courses.filter(function (c) { return filter === 'all' || (filter === 'virtual' ? c.virtual : c.presencial); });
    var f = filter === 'all' ? shown[0] : null, rest = f ? shown.slice(1) : shown;
    root.innerHTML = (f ? featured(f) : '') + '<div class="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">' + rest.map(card).join('') + '</div>';
    observeReveal();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-filter]'); if (b) { filter = b.getAttribute('data-filter'); renderCourses(); } });

  /* ───── Calendario ───── */
  function renderCalendar() {
    var root = $('#calendar-root'); if (!root) return;
    var list = upcoming();
    if (!list.length) { root.innerHTML = '<p class="border-t-2 border-primary py-8 text-muted-foreground">' + esc(T('calendar.none')) + '</p>'; return; }
    root.innerHTML = '<ul class="border-t-2 border-primary">' + list.map(function (s) {
      var d = new Date(s.date + 'T12:00:00'), l = loc(s.c);
      return '<li class="grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-3 border-b py-5 sm:grid-cols-[5rem_1fr_auto]"><div class="text-center"><p class="font-heading text-4xl font-semibold leading-none text-primary">' + d.getDate() + '</p><p class="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">' + esc(d.toLocaleDateString(lang, { month: 'short', year: 'numeric' })) + '</p></div>' +
        '<div class="min-w-0"><h3 class="text-xl font-semibold leading-snug">' + esc(l.title) + '</h3><p class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">' +
        (s.place ? '<span class="inline-flex items-center gap-1.5">' + ic('pin') + ' ' + esc(s.place) + '</span>' : '') + (l.duration ? '<span class="inline-flex items-center gap-1.5">' + ic('clock') + ' ' + esc(l.duration) + '</span>' : '') + '</p></div>' +
        '<button type="button" data-enroll="' + s.c.id + '" data-date="' + s.date + '" class="col-span-2 inline-flex items-center justify-center gap-2 rounded border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground sm:col-span-1">' + esc(T('calendar.enroll')) + ic('arrow') + '</button></li>';
    }).join('') + '</ul>';
  }

  /* ───── Frases rotativas ───── */
  var phIdx = 0, phPaused = false, phTimer;
  function renderPhrase(animate) {
    var p = $('#phrase'), arr = T('phrases'); if (!p || !arr.length) return;
    phIdx = (phIdx + arr.length) % arr.length;
    var set = function () { p.textContent = '“' + arr[phIdx] + '”'; p.style.opacity = 1; p.style.transform = 'none'; };
    if (animate) { p.style.opacity = 0; p.style.transform = 'translateY(12px)'; setTimeout(set, 350); } else set();
    $('#ph-dots').innerHTML = arr.map(function (_, k) { return '<button type="button" data-ph="' + k + '" aria-label="' + (k + 1) + '" class="h-1.5 rounded-full transition-all ' + (k === phIdx ? 'w-8 bg-[#d2ae6a]' : 'w-1.5 bg-white/35') + '"></button>'; }).join('');
  }
  function initPhrases() {
    var box = $('#phrases'); if (!box) return;
    $('#ph-prev').onclick = function () { phIdx--; renderPhrase(true); };
    $('#ph-next').onclick = function () { phIdx++; renderPhrase(true); };
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-ph]'); if (b) { phIdx = +b.getAttribute('data-ph'); renderPhrase(true); } });
    box.addEventListener('mouseenter', function () { phPaused = true; }); box.addEventListener('mouseleave', function () { phPaused = false; });
    phTimer = setInterval(function () { if (!phPaused) { phIdx++; renderPhrase(true); } }, 6000);
  }

  /* ───── Aula virtual (muestra) ───── */
  var lesson = 1;
  function renderClassroom() {
    var ol = $('#cr-lessons'); if (!ol) return;
    var ls = T('classroom.lessons'), pct = Math.round(((lesson + 1) / ls.length) * 100);
    ol.innerHTML = ls.map(function (l, k) {
      var mark = k < lesson ? '<svg class="h-5 w-5 shrink-0 text-[#3f7d5c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>' :
        '<span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ' + (k === lesson ? 'border-primary' : 'border-border text-muted-foreground') + '">' + (k + 1) + '</span>';
      return '<li><button type="button" data-lesson="' + k + '" class="flex w-full items-center gap-3 rounded px-3 py-2.5 text-left text-sm transition ' + (k === lesson ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-secondary') + '">' + mark + '<span class="leading-snug">' + esc(l) + '</span></button></li>';
    }).join('');
    $('#cr-label').textContent = T('classroom.lessonLabel') + ' ' + (lesson + 1) + ' · ' + ls[lesson];
    $('#cr-pct').textContent = pct + '%'; $('#cr-bar').style.width = pct + '%';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-lesson]'); if (b) { lesson = +b.getAttribute('data-lesson'); renderClassroom(); } });

  /* ───── Test cívico ───── */
  var qStep = -1, qScore = 0;
  function renderQuiz() {
    var box = $('#quiz'); if (!box) return;
    var qs = T('quiz.questions'), html = '';
    if (qStep === -1) {
      html = '<p class="text-lg text-foreground/80">' + esc(T('quiz.sub')) + '</p><button type="button" data-q="start" class="mt-8 inline-flex items-center gap-2 rounded bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#14304a]">' + esc(T('quiz.start')) + ic('arrow') + '</button>';
    } else if (qStep < qs.length) {
      html = '<div class="mb-5 h-1 overflow-hidden rounded-full bg-secondary"><div class="h-full bg-accent transition-all duration-500" style="width:' + (qStep / qs.length * 100) + '%"></div></div>' +
        '<p class="text-xs font-semibold uppercase tracking-[0.16em] text-accent">' + esc(T('quiz.question')) + ' ' + (qStep + 1) + ' ' + esc(T('quiz.of')) + ' ' + qs.length + '</p>' +
        '<h3 class="mt-2 text-xl font-semibold leading-snug sm:text-2xl">' + esc(qs[qStep].q) + '</h3><div class="mt-6 grid gap-2.5">' +
        qs[qStep].o.map(function (o, k) { return '<button type="button" data-ans="' + k + '" class="rounded border bg-background px-5 py-3.5 text-left text-[0.95rem] font-medium transition hover:border-primary hover:bg-primary/5">' + esc(o) + '</button>'; }).join('') + '</div>';
    } else {
      var lv = qScore <= 3 ? 0 : qScore <= 7 ? 1 : 2, r = T('quiz.results')[lv];
      html = '<p class="font-heading text-6xl font-semibold text-primary">' + qScore + '<span class="text-3xl text-muted-foreground">/10</span></p><h3 class="mt-3 text-2xl font-semibold">' + esc(r.t) + '</h3><p class="mt-3 text-foreground/75">' + esc(r.d) + '</p>' +
        '<div class="mt-8 flex flex-col gap-3 sm:flex-row"><a href="#cursos" class="inline-flex items-center justify-center gap-2 rounded bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-[#14304a]">' + esc(T('quiz.seeCourses')) + ic('arrow') + '</a>' +
        '<button type="button" data-q="restart" class="inline-flex items-center justify-center gap-2 rounded border px-6 py-3 text-sm font-semibold hover:bg-secondary">' + ic('redo') + ' ' + esc(T('quiz.restart')) + '</button></div>';
    }
    box.innerHTML = '<div class="quiz-step">' + html + '</div>';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ans]'), q = e.target.closest('[data-q]');
    if (a) { qScore += 2 - (+a.getAttribute('data-ans')); qStep++; renderQuiz(); }
    else if (q) { if (q.getAttribute('data-q') === 'start') qStep = 0; else { qStep = -1; qScore = 0; } renderQuiz(); }
  });

  /* ───── Formulario de matrícula ───── */
  var form = $('#enroll-form'), eForm = { course: '', modality: '', session: '' };
  function renderEnroll(fromSelect) {
    if (!form) return;
    var none = !courses.length;
    $('#enroll-none').classList.toggle('hidden', !none); form.classList.toggle('hidden', none);
    var sel = $('#e-course');
    if (fromSelect && selected) {
      var c0 = courses.filter(function (x) { return x.id === selected.id; })[0];
      if (c0) { eForm.course = String(c0.id); var wantP = selected.date && c0.presencial; eForm.modality = wantP ? 'presencial' : (c0.virtual ? 'virtual' : 'presencial'); eForm.session = wantP ? selected.date : ''; }
    }
    sel.innerHTML = '<option value="">' + esc(T('enroll.chooseCourse')) + '</option>' + courses.map(function (c) { return '<option value="' + c.id + '"' + (String(c.id) === eForm.course ? ' selected' : '') + '>' + esc(loc(c).title) + '</option>'; }).join('');
    var course = courses.filter(function (c) { return String(c.id) === eForm.course; })[0];
    var mw = $('#e-mod-wrap'); mw.classList.toggle('hidden', !course);
    if (course) {
      var mods = [['virtual', course.virtual, T('courses.virtual') + ' · ' + T('courses.alwaysOpen')], ['presencial', course.presencial, T('courses.presencial')]].filter(function (m) { return m[1]; });
      if (!mods.some(function (m) { return m[0] === eForm.modality; })) eForm.modality = mods[0][0];
      $('#e-mod').innerHTML = mods.map(function (m) { var on = eForm.modality === m[0]; return '<button type="button" data-mod="' + m[0] + '" aria-pressed="' + on + '" class="rounded border px-5 py-2.5 text-sm font-semibold transition ' + (on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-white hover:border-primary/60') + '">' + esc(m[2]) + '</button>'; }).join('');
    } else eForm.modality = '';
    $('#e-modality').value = eForm.modality;
    var sw = $('#e-ses-wrap'), showS = course && eForm.modality === 'presencial'; sw.classList.toggle('hidden', !showS);
    if (showS) $('#e-session').innerHTML = '<option value="">' + esc(T('enroll.chooseSession')) + '</option>' + (course.sessions || []).map(function (s) { return '<option value="' + s.date + '"' + (s.date === eForm.session ? ' selected' : '') + '>' + esc(fmtDate(s.date) + (s.place ? ' · ' + s.place : '')) + '</option>'; }).join('');
    $('#enroll-btn').disabled = !eForm.modality;
  }
  function initEnroll() {
    if (!form) return;
    $('#f-t').value = Date.now();
    $('#e-course').addEventListener('change', function (e) { eForm.course = e.target.value; eForm.modality = ''; eForm.session = ''; renderEnroll(); });
    $('#e-session').addEventListener('change', function (e) { eForm.session = e.target.value; });
    $('#e-mod').addEventListener('click', function (e) { var b = e.target.closest('[data-mod]'); if (b) { eForm.modality = b.getAttribute('data-mod'); eForm.session = ''; renderEnroll(); } });
    $('#enroll-again').addEventListener('click', function () { $('#enroll-ok').classList.add('hidden'); form.classList.remove('hidden'); form.reset(); eForm = { course: '', modality: '', session: '' }; renderEnroll(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#enroll-err'), btn = $('#enroll-btn'); err.classList.add('hidden');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var fd = new FormData(form); fd.set('language', lang); fd.set('modality', eForm.modality); fd.set('session_date', eForm.modality === 'presencial' ? eForm.session : '');
      btn.disabled = true; $('span', btn).textContent = T('enroll.sending');
      (C.demo ? new Promise(function (ok) { try { var q = JSON.parse(localStorage.getItem('civ_demo_enr') || '[]'); var cc = courses.filter(function (x) { return String(x.id) === String(eForm.course); })[0]; q.unshift({ id: Date.now(), full_name: fd.get('full_name') || fd.get('name') || '', email: fd.get('email') || '', phone: fd.get('phone') || '', age: fd.get('age') || '', city: fd.get('city') || '', comments: fd.get('comments') || '', course_title: cc ? cc.title : '', modality: eForm.modality, session_date: eForm.modality === 'presencial' ? eForm.session : '', language: lang, status: 'pending', date: new Date().toISOString() }); localStorage.setItem('civ_demo_enr', JSON.stringify(q)); } catch (e) {} setTimeout(function () { ok({ success: true }); }, 700); }) : fetch(C.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); })).then(function (r) {
        if (r && r.success) { form.classList.add('hidden'); $('#enroll-ok').classList.remove('hidden'); }
        else { err.textContent = (r && r.data && r.data.message) || T('enroll.error'); err.classList.remove('hidden'); }
      }).catch(function () { err.textContent = T('enroll.error'); err.classList.remove('hidden'); }).then(function () { btn.disabled = false; $('span', btn).textContent = T('enroll.submit'); renderEnroll(); });
    });
  }

  /* ───── Reloj de Madrid ───── */
  function tick() {
    var el = $('#clock'); if (!el) return;
    el.textContent = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Europe/Madrid' }).format(new Date());
  }

  /* ───── Idioma: cambio con animación y bandera ───── */
  var toastTimer;
  function applyLang(animate) {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(function (el) { var v = get(el.getAttribute('data-i18n')); if (typeof v === 'string') el.textContent = v; });
    $$('[data-i18n-title]').forEach(function (el) { var v = get(el.getAttribute('data-i18n-title')); if (v) el.setAttribute('title', v); });
    $$('[data-lang].lang-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    renderCourses(); renderCalendar(); renderHeroNext(); renderPhrase(false); renderClassroom(); renderQuiz(); renderEnroll(); tick();
    if (animate) {
      document.body.classList.remove('lang-swap'); void document.body.offsetWidth; document.body.classList.add('lang-swap');
      setTimeout(function () { document.body.classList.remove('lang-swap'); }, 900);
      var t = $('#lang-toast'), flag = $('.lang-btn[data-lang="' + lang + '"] .lang-flag svg');
      t.innerHTML = '<div class="flex items-center gap-3 rounded bg-[#14202e] px-5 py-3 text-white shadow-2xl ring-1 ring-white/15">' + (flag ? flag.outerHTML.replace('h-3.5 w-5', 'h-6 w-9') : '') + '<span class="font-heading text-lg font-semibold">' + LABEL[lang] + '</span></div>';
      t.style.opacity = 1; t.style.transform = 'translate(-50%,0)'; clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { t.style.opacity = 0; t.style.transform = 'translate(-50%,-12px)'; }, 1100);
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]'); if (!b) return;
    var l = b.getAttribute('data-lang'); if (!I18N[l] || l === lang) return;
    lang = l; try { localStorage.setItem('civitas_lang', l); } catch (x) {}
    applyLang(true);
    if (b.classList.contains('foot-lang')) window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ───── Cabecera: transparente sobre la portada, sólida al bajar; menú móvil ───── */
  var hdr = $('#site-header'), burger = $('#burger'), mm = $('#mobile-menu');
  function onScroll() { hdr.classList.toggle('solid', window.scrollY > 40 || !mm.classList.contains('hidden')); }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (burger) {
    burger.addEventListener('click', function () { var open = mm.classList.toggle('hidden') === false; burger.setAttribute('aria-expanded', open); onScroll(); });
    $$('#mobile-menu a').forEach(function (a) { a.addEventListener('click', function () { mm.classList.add('hidden'); burger.setAttribute('aria-expanded', 'false'); onScroll(); }); });
  }

  /* ───── Aparición suave de las tarjetas ───── */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveal() { $$('.reveal:not(.in)').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); }); }

  /* ───── Arranque ───── */
  initPhrases(); initEnroll(); applyLang(false); onScroll();
  setInterval(tick, 1000);
})();
