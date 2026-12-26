/* Panel de gestión de Civitas: 4 pestañas, botones grandes y textos claros. Sin dependencias. */
(function () {
  const A = window.CIVA, root = document.getElementById('civ-app');
  const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, el = root) => el.querySelector(sel);
  const $$ = (sel, el = root) => [...el.querySelectorAll(sel)];

  async function api(op, data = {}) {
    const f = new FormData();
    f.append('action', 'civ_admin'); f.append('nonce', A.nonce); f.append('op', op); f.append('data', JSON.stringify(data));
    let r;
    try { r = await (await fetch(A.ajax, { method: 'POST', body: f, credentials: 'same-origin' })).json(); }
    catch (e) { throw new Error('No hay conexión. Inténtalo de nuevo.'); }
    if (!r.success) throw new Error((r.data && r.data.message) || 'Ha ocurrido un error');
    return r.data;
  }
  function toast(msg, bad) {
    const t = document.createElement('div');
    t.className = 'civ-toast' + (bad ? ' bad' : ''); t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
  }
  const fmtDate = (iso) => iso ? new Date(iso.length === 10 ? iso + 'T12:00:00' : iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

  /* ───────── Estructura ───────── */
  const TABS = [['mat', 'Matrículas', '📥'], ['cur', 'Cursos', '📚'], ['aju', 'Portada y ajustes', '🖼️'], ['ayu', 'Ayuda', '❓']];
  let tab = 'mat', pending = 0;
  function shell() {
    root.innerHTML = `
      <header class="civ-top">
        <div class="civ-brand"><svg width="38" height="38" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="#1b3a57"/><path d="M45 19.5A17 17 0 1 0 45 44.5" fill="none" stroke="#f6f3ec" stroke-width="5" stroke-linecap="round"/><circle cx="33" cy="32" r="5.2" fill="#b58b3f"/></svg><span>Panel de gestión</span></div>
        <div class="civ-top-r"><a class="civ-btn ghost" href="${h(A.site)}" target="_blank">Ver la web</a><a class="civ-btn dark" href="${h(A.logout)}">Salir</a></div>
      </header>
      <nav class="civ-tabs">${TABS.map(([id, l, i]) => `<button data-tab="${id}" class="${id === tab ? 'on' : ''}"><span>${i}</span> ${l}${id === 'mat' && pending ? `<b class="civ-badge">${pending}</b>` : ''}</button>`).join('')}</nav>
      <main id="civ-view" class="civ-main"></main>`;
    $$('.civ-tabs button').forEach((b) => b.onclick = () => { tab = b.dataset.tab; shell(); view(); });
  }
  function view() { const v = $('#civ-view'); ({ mat: matriculas, cur: cursos, aju: ajustes, ayu: ayuda })[tab](v); }

  /* ───────── Matrículas ───────── */
  const ST = { pending: ['Pendiente', 'amber'], accepted: ['Aceptada', 'green'], rejected: ['Rechazada', 'red'] };
  async function matriculas(v) {
    v.innerHTML = '<p class="civ-load">Cargando…</p>';
    let items; try { items = (await api('enrollments')).items; } catch (e) { v.innerHTML = `<p class="civ-empty">${h(e.message)}</p>`; return; }
    let filter = 'pending', q = '';
    pending = items.filter((i) => i.status === 'pending').length;
    const draw = () => {
      const cnt = (s) => s === 'all' ? items.length : items.filter((i) => i.status === s).length;
      const list = items.filter((i) => (filter === 'all' || i.status === filter) && (!q || [i.full_name, i.email, i.course_title, i.city, i.phone].join(' ').toLowerCase().includes(q)));
      v.innerHTML = `
        <div class="civ-help">Aquí aparece cada persona que se matricula en la web. Pulse <b>Aceptar</b> o <b>Rechazar</b>. <b>La web no envía ningún correo:</b> avise usted a la persona (hay un botón para hacerlo).</div>
        <div class="civ-bar"><div class="civ-chips">${[['pending', 'Pendientes'], ['accepted', 'Aceptadas'], ['rejected', 'Rechazadas'], ['all', 'Todas']].map(([id, l]) => `<button data-f="${id}" class="${filter === id ? 'on' : ''}">${l} <b>${cnt(id)}</b></button>`).join('')}</div>
        <input id="civ-q" type="search" placeholder="Buscar por nombre, correo o curso…" value="${h(q)}"></div>
        ${list.length ? list.map(card).join('') : '<div class="civ-empty">No hay solicitudes en esta vista.</div>'}`;
      $$('[data-f]', v).forEach((b) => b.onclick = () => { filter = b.dataset.f; draw(); });
      const qi = $('#civ-q', v); qi.oninput = () => { q = qi.value.trim().toLowerCase(); const p = qi.selectionStart; draw(); const n = $('#civ-q', v); n.focus(); n.setSelectionRange(p, p); };
      $$('[data-act]', v).forEach((b) => b.onclick = () => act(b.dataset.act, +b.dataset.id));
    };
    /* Comunicado de admisión (texto del cliente), en el idioma en que se matriculó la persona. */
    const admision = (i) => { const t = window.UPT[i.language] || window.UPT.es, p = window.UPT_PAGO; return `${t.admT.toUpperCase()}\n\n${t.f.name}: ${i.full_name}\n${t.f.email}: ${i.email}\n${t.f.program}: ${i.course_title}\n\n${t.adm.replace('{importe}', p.importe).replace('{iban}', p.iban)}`; };
    const card = (i) => {
      const m = /\s*\[\[([^\]]+)\]\]/.exec(i.comments || ''), note = (i.comments || '').replace(m ? m[0] : '', '');
      const [sl, sc] = ST[i.status] || ST.pending;
      const subj = encodeURIComponent('Su matrícula: ' + i.course_title);
      const body = encodeURIComponent(i.status === 'accepted' ? admision(i) : `Hola ${i.full_name},\n\nSobre su solicitud en «${i.course_title}»: lamentablemente no hemos podido darle plaza esta vez.\n\nUn saludo.`);
      return `<article class="civ-card">
        <div class="civ-card-h"><div><h3>${h(i.full_name)}</h3><p class="civ-course">${h(i.course_title)}</p></div><span class="civ-pill ${sc}">${sl}</span></div>
        <dl class="civ-data">
          <div><dt>Correo</dt><dd><a href="mailto:${h(i.email)}">${h(i.email)}</a></dd></div>
          <div><dt>Teléfono</dt><dd><a href="tel:${h(i.phone)}">${h(i.phone)}</a></dd></div>
          <div><dt>Provincia y país</dt><dd>${h(i.city)}${i.age ? ' · ' + h(i.age) + ' años' : ''}</dd></div>
          <div><dt>Modalidad</dt><dd>${i.modality === 'presencial' ? 'Presencial' : 'Virtual'}${i.session_date ? ' · ' + fmtDate(i.session_date) : ''}</dd></div>
          <div><dt>Recibida</dt><dd>${fmtDate(i.date)}</dd></div>
          ${i.sec ? `<div><dt>DNI o pasaporte</dt><dd>${h(i.sec.dni)}</dd></div><div><dt>Domicilio</dt><dd>${h(i.sec.address)}</dd></div>` : ''}
        </dl>
        ${m && !i.sec ? `<button class="civ-btn ghost" data-act="sec" data-id="${i.id}">🔒 Ver DNI y domicilio</button>` : ''}
        ${note ? `<p class="civ-note">“${h(note)}”</p>` : ''}
        <div class="civ-actions">
          ${i.status !== 'accepted' ? `<button class="civ-btn ok" data-act="accepted" data-id="${i.id}">✔ Aceptar</button>` : ''}
          ${i.status !== 'rejected' ? `<button class="civ-btn no" data-act="rejected" data-id="${i.id}">✖ Rechazar</button>` : ''}
          ${i.status !== 'pending' ? `<button class="civ-btn ghost" data-act="pending" data-id="${i.id}">Volver a pendiente</button><a class="civ-btn ghost" href="mailto:${h(i.email)}?subject=${subj}&body=${body}">✉ Avisar por correo</a>` : ''}
          <button class="civ-link danger" data-act="delete" data-id="${i.id}">Borrar</button>
        </div></article>`;
    };
    const act = async (a, id) => {
      const it = items.find((x) => x.id === id);
      try {
        if (a === 'sec') {
          if (!window.UPTSEC.unlocked()) {
            const pass = prompt('Escriba la clave para ver el DNI y el domicilio:'); if (!pass) return;
            try { await window.UPTSEC.unlock(pass.trim()); } catch (e) { toast('La clave no es correcta', true); return; }
          }
          it.sec = await window.UPTSEC.open(/\[\[([^\]]+)\]\]/.exec(it.comments)[1]); draw(); return;
        }
        if (a === 'delete') { if (!confirm(`¿Borrar la solicitud de ${it.full_name}? No se puede deshacer.`)) return; await api('enrollment_delete', { id }); items = items.filter((x) => x.id !== id); toast('Solicitud borrada'); }
        else { await api('enrollment_status', { id, status: a }); it.status = a; toast(a === 'accepted' ? 'Matrícula aceptada' : a === 'rejected' ? 'Matrícula rechazada' : 'Vuelve a pendiente'); }
        pending = items.filter((x) => x.status === 'pending').length; shell(); const nv = $('#civ-view'); draw.v = nv; v = nv; draw();
      } catch (e) { toast(e.message, true); }
    };
    draw();
  }

  /* ───────── Cursos ───────── */
  const blank = () => ({ id: 0, title: '', summary: '', description: '', duration: '', level: '', image: '', image_id: 0, virtual: true, presencial: false, sessions: [], tr: { fr: {}, en: {}, de: {} }, published: true });
  async function cursos(v) {
    v.innerHTML = '<p class="civ-load">Cargando…</p>';
    let items; try { items = (await api('courses')).items; } catch (e) { v.innerHTML = `<p class="civ-empty">${h(e.message)}</p>`; return; }
    v.innerHTML = `<div class="civ-bar"><p class="civ-count">${items.length} curso${items.length === 1 ? '' : 's'}</p><button id="civ-new" class="civ-btn big">＋ Nuevo curso</button></div>
      ${items.length ? `<div class="civ-grid">${items.map((c) => `
        <article class="civ-course-card">
          <div class="civ-thumb">${c.image ? `<img src="${h(c.image)}" alt="">` : '<span>Sin foto</span>'}</div>
          <div class="civ-cc-b"><h3>${h(c.title)}</h3>
            <div class="civ-tags">${c.virtual ? '<span class="civ-pill blue">Virtual</span>' : ''}${c.presencial ? `<span class="civ-pill amber">Presencial · ${c.sessions.length} fecha(s)</span>` : ''}<span class="civ-pill ${c.published ? 'green' : 'gray'}">${c.published ? 'Visible en la web' : 'Oculto'}</span></div>
            <div class="civ-actions"><button class="civ-btn" data-e="${c.id}">✎ Editar</button><button class="civ-btn ghost" data-t="${c.id}">${c.published ? 'Ocultar' : 'Publicar'}</button><button class="civ-link danger" data-d="${c.id}">Borrar</button></div>
          </div></article>`).join('')}</div>` : '<div class="civ-empty">Todavía no hay cursos. Pulse «Nuevo curso».</div>'}`;
    $('#civ-new', v).onclick = () => editor(blank(), () => cursos(v));
    $$('[data-e]', v).forEach((b) => b.onclick = () => editor(items.find((x) => x.id === +b.dataset.e), () => cursos(v)));
    $$('[data-t]', v).forEach((b) => b.onclick = async () => { const c = items.find((x) => x.id === +b.dataset.t); try { await api('course_toggle', { id: c.id, published: !c.published }); toast(c.published ? 'Curso oculto' : 'Curso publicado'); cursos(v); } catch (e) { toast(e.message, true); } });
    $$('[data-d]', v).forEach((b) => b.onclick = async () => { const c = items.find((x) => x.id === +b.dataset.d); if (!confirm(`¿Borrar el curso «${c.title}»? Se borra para siempre (las matrículas recibidas se conservan).`)) return; try { await api('course_delete', { id: c.id }); toast('Curso borrado'); cursos(v); } catch (e) { toast(e.message, true); } });
  }

  function pickMedia(opts) {
    return new Promise((res) => {
      const m = wp.media({ title: opts.title, button: { text: 'Usar esta' }, library: { type: opts.type }, multiple: !!opts.multiple });
      m.on('select', () => { const s = m.state().get('selection').toJSON(); res(opts.multiple ? s : s[0]); });
      m.open();
    });
  }

  function editor(c, done) {
    c = JSON.parse(JSON.stringify(c)); c.tr = c.tr && c.tr.fr ? c.tr : { fr: {}, en: {}, de: {} };
    const ov = document.createElement('div'); ov.className = 'civ-overlay'; document.body.appendChild(ov);
    const LN = { fr: 'Français', en: 'English', de: 'Deutsch' };
    let lang = 'fr', showLang = false;
    const draw = () => {
      ov.innerHTML = `<div class="civ-modal" role="dialog"><div class="civ-modal-h"><h2>${c.id ? 'Editar curso' : 'Nuevo curso'}</h2><button class="civ-x" id="x" aria-label="Cerrar">✕</button></div>
      <div class="civ-modal-b">
        <label>Título del curso *<input id="f-title" maxlength="160" value="${h(c.title)}"></label>
        <label>Resumen corto <small>(una frase)</small><input id="f-summary" maxlength="500" value="${h(c.summary)}"></label>
        <label>Descripción<textarea id="f-description" rows="5">${h(c.description)}</textarea></label>
        <div class="civ-two"><label>Duración<input id="f-duration" placeholder="Ej.: 6 semanas · 12 horas" value="${h(c.duration)}"></label><label>Para quién<input id="f-level" placeholder="Ej.: Todos los públicos" value="${h(c.level)}"></label></div>
        <div class="civ-photo"><div class="civ-thumb sm">${c.image ? `<img src="${h(c.image)}" alt="">` : '<span>Sin foto</span>'}</div>
          <div><button type="button" class="civ-btn" id="f-photo">📷 ${c.image ? 'Cambiar foto' : 'Elegir foto'}</button>${c.image ? ' <button type="button" class="civ-btn ghost" id="f-nophoto">Quitar</button>' : ''}<p class="civ-small">Se abre su biblioteca: suba una foto desde el ordenador o elija una que ya esté.</p></div></div>
        <fieldset class="civ-box"><legend>¿Cómo se imparte?</legend>
          <label class="civ-check"><input type="checkbox" id="f-virtual" ${c.virtual ? 'checked' : ''}> <span>Virtual <small>(siempre abierto, sin fechas)</small></span></label>
          <label class="civ-check"><input type="checkbox" id="f-presencial" ${c.presencial ? 'checked' : ''}> <span>Presencial <small>(con fechas y lugar)</small></span></label>
          ${c.presencial ? `<div class="civ-sessions">${c.sessions.map((s, k) => `<div class="civ-srow"><input type="date" data-sd="${k}" value="${h(s.date)}"><input data-sp="${k}" placeholder="Ciudad o lugar" value="${h(s.place)}"><button type="button" class="civ-x sm" data-sx="${k}" aria-label="Quitar">✕</button></div>`).join('')}<button type="button" class="civ-btn ghost" id="f-addses">＋ Añadir fecha</button></div>` : ''}
        </fieldset>
        <label class="civ-check big"><input type="checkbox" id="f-published" ${c.published ? 'checked' : ''}> <span>Visible en la web</span></label>
        <div class="civ-langs"><button type="button" class="civ-link" id="f-langs">${showLang ? '▾' : '▸'} Otros idiomas (francés, inglés, alemán)</button>
          ${showLang ? `<div class="civ-langbox"><p class="civ-small">Si deja un idioma vacío, la web enseñará el español. Puede escribirlo a mano o usar la traducción automática.</p>
            <div class="civ-chips">${Object.keys(LN).map((l) => `<button type="button" data-l="${l}" class="${l === lang ? 'on' : ''}">${LN[l]}</button>`).join('')}</div>
            ${['title:Título', 'summary:Resumen', 'description:Descripción', 'duration:Duración', 'level:Para quién'].map((x) => { const [f, lb] = x.split(':'); const val = h((c.tr[lang] || {})[f] || ''); return `<label>${lb}${f === 'description' ? `<textarea data-tr="${f}" rows="4">${val}</textarea>` : `<input data-tr="${f}" value="${val}">`}</label>`; }).join('')}
            <button type="button" class="civ-btn ghost" id="f-auto">✨ Traducir automáticamente</button></div>` : ''}</div>
      </div>
      <div class="civ-modal-f"><button class="civ-btn ghost" id="f-cancel">Cancelar</button><button class="civ-btn big" id="f-save">Guardar curso</button></div></div>`;
      bind();
    };
    const read = () => {
      const g = (id) => (ov.querySelector('#' + id) || {}).value;
      if (ov.querySelector('#f-title')) { c.title = g('f-title'); c.summary = g('f-summary'); c.description = g('f-description'); c.duration = g('f-duration'); c.level = g('f-level'); c.virtual = ov.querySelector('#f-virtual').checked; c.presencial = ov.querySelector('#f-presencial').checked; c.published = ov.querySelector('#f-published').checked; }
      ov.querySelectorAll('[data-sd]').forEach((i) => c.sessions[+i.dataset.sd].date = i.value);
      ov.querySelectorAll('[data-sp]').forEach((i) => c.sessions[+i.dataset.sp].place = i.value);
      ov.querySelectorAll('[data-tr]').forEach((i) => { (c.tr[lang] = c.tr[lang] || {})[i.dataset.tr] = i.value; });
    };
    const bind = () => {
      const close = () => ov.remove();
      ov.querySelector('#x').onclick = ov.querySelector('#f-cancel').onclick = close;
      ov.querySelector('#f-photo').onclick = async () => { read(); const m = await pickMedia({ title: 'Foto del curso', type: 'image' }); c.image = (m.sizes && m.sizes.large ? m.sizes.large.url : m.url); c.image_id = m.id; draw(); };
      const np = ov.querySelector('#f-nophoto'); if (np) np.onclick = () => { read(); c.image = ''; c.image_id = 0; draw(); };
      ov.querySelector('#f-presencial').onchange = () => { read(); if (c.presencial && !c.sessions.length) c.sessions.push({ date: '', place: '' }); draw(); };
      const add = ov.querySelector('#f-addses'); if (add) add.onclick = () => { read(); c.sessions.push({ date: '', place: '' }); draw(); };
      ov.querySelectorAll('[data-sx]').forEach((b) => b.onclick = () => { read(); c.sessions.splice(+b.dataset.sx, 1); draw(); });
      ov.querySelector('#f-langs').onclick = () => { read(); showLang = !showLang; draw(); };
      ov.querySelectorAll('[data-l]').forEach((b) => b.onclick = () => { read(); lang = b.dataset.l; draw(); });
      const auto = ov.querySelector('#f-auto');
      if (auto) auto.onclick = async () => { read(); auto.disabled = true; auto.textContent = 'Traduciendo…'; try { c.tr = (await api('translate', c)).tr; toast('Traducido a 3 idiomas'); } catch (e) { toast(e.message, true); } draw(); };
      ov.querySelector('#f-save').onclick = async (ev) => {
        read(); ev.target.disabled = true; ev.target.textContent = 'Guardando…';
        try { await api('course_save', c); toast('Curso guardado'); close(); done(); } catch (e) { toast(e.message, true); ev.target.disabled = false; ev.target.textContent = 'Guardar curso'; }
      };
    };
    draw();
  }

  /* ───────── Portada y ajustes ───────── */
  async function ajustes(v) {
    v.innerHTML = '<p class="civ-load">Cargando…</p>';
    let s; try { s = (await api('settings')).settings; } catch (e) { v.innerHTML = `<p class="civ-empty">${h(e.message)}</p>`; return; }
    const draw = () => {
      v.innerHTML = `
      <section class="civ-card"><h3>🎬 Vídeo de la portada</h3><p class="civ-small">Se ve en bucle y sin sonido detrás del título. Mejor corto (10–20 s), horizontal y que pese poco.</p>
        ${s.hero_video ? `<video src="${h(s.hero_video)}" muted loop autoplay playsinline class="civ-prev"></video>` : '<p class="civ-note">No hay vídeo: se verá solo la foto de portada.</p>'}
        <div class="civ-actions"><button class="civ-btn" id="a-video">Elegir vídeo</button>${s.hero_video ? '<button class="civ-btn ghost" id="a-novideo">Quitar vídeo</button>' : ''}</div></section>
      <section class="civ-card"><h3>🌆 Foto de la portada</h3><p class="civ-small">Se ve mientras carga el vídeo, o sola si no hay vídeo.</p>
        ${s.hero_poster ? `<img src="${h(s.hero_poster)}" class="civ-prev" alt="">` : ''}
        <div class="civ-actions"><button class="civ-btn" id="a-poster">Elegir foto</button>${s.hero_poster ? '<button class="civ-btn ghost" id="a-noposter">Quitar</button>' : ''}</div></section>
      <section class="civ-card"><h3>🖼️ Fotos de «Quiénes somos»</h3><p class="civ-small">Hasta 12; la web enseña las 3 primeras junto al texto.</p>
        <div class="civ-gal">${s.gallery.map((u, k) => `<div><img src="${h(u)}" alt=""><button class="civ-x sm" data-gx="${k}" aria-label="Quitar">✕</button></div>`).join('')}</div>
        <div class="civ-actions"><button class="civ-btn" id="a-gal">＋ Añadir fotos</button></div></section>
      <section class="civ-card"><h3>💬 WhatsApp</h3><p class="civ-small">Número con prefijo de país, sin «+» ni espacios (ejemplo: 34600123456). Si lo deja vacío, el botón verde no aparece en la web.</p>
        <input id="a-wa" inputmode="numeric" placeholder="34600123456" value="${h(s.whatsapp)}" class="civ-in"></section>
      <section class="civ-card"><h3>🌍 Traducción automática <small>(opcional)</small></h3><p class="civ-small">Para que los cursos nuevos se traduzcan solos a francés, inglés y alemán, pegue aquí la clave del servicio de traducción. Si no la pone, los textos en otros idiomas se escriben a mano.</p>
        <input id="a-key" type="password" autocomplete="off" placeholder="${s.has_key ? '•••••••• (ya guardada)' : 'Pegar clave'}" class="civ-in">${s.has_key ? ' <label class="civ-check"><input type="checkbox" id="a-clear"> <span>Quitar la clave guardada</span></label>' : ''}</section>
      <div class="civ-sticky"><button class="civ-btn big" id="a-save">Guardar cambios</button></div>`;
      $('#a-video', v).onclick = async () => { read(); const m = await pickMedia({ title: 'Vídeo de la portada', type: 'video' }); s.hero_video = m.url; draw(); };
      const nv = $('#a-novideo', v); if (nv) nv.onclick = () => { read(); s.hero_video = ''; draw(); };
      $('#a-poster', v).onclick = async () => { read(); const m = await pickMedia({ title: 'Foto de la portada', type: 'image' }); s.hero_poster = m.url; draw(); };
      const np = $('#a-noposter', v); if (np) np.onclick = () => { read(); s.hero_poster = ''; draw(); };
      $('#a-gal', v).onclick = async () => { read(); const m = await pickMedia({ title: 'Fotos de Quiénes somos', type: 'image', multiple: true }); s.gallery = [...s.gallery, ...m.map((x) => x.url)].slice(0, 12); draw(); };
      $$('[data-gx]', v).forEach((b) => b.onclick = () => { read(); s.gallery.splice(+b.dataset.gx, 1); draw(); });
      $('#a-save', v).onclick = async (ev) => { read(); ev.target.disabled = true; try { await api('settings_save', { hero_video: s.hero_video, hero_poster: s.hero_poster, gallery: s.gallery, whatsapp: s.whatsapp, translate_key: s._key || '', clear_key: s._clear }); toast('Cambios guardados en la web'); await ajustes(v); } catch (e) { toast(e.message, true); ev.target.disabled = false; } };
    };
    const read = () => { const w = $('#a-wa', v); if (w) { s.whatsapp = w.value; s._key = $('#a-key', v).value; const c = $('#a-clear', v); s._clear = c ? c.checked : false; } };
    draw();
  }

  /* ───────── Ayuda ───────── */
  function ayuda(v) {
    const step = (n, t, d) => `<li><span class="n">${n}</span><div><h4>${t}</h4><p>${d}</p></div></li>`;
    v.innerHTML = `<div class="civ-guide">
      <h2>Cómo se usa este panel</h2><p class="civ-lead">Todo se hace desde estas cuatro pestañas de arriba. Lo que cambia aquí es real. Lo que se borra no se puede recuperar.</p>
      <h3>📥 Matrículas</h3><ol>${step(1, 'Mire las pendientes', 'Cada vez que alguien se matricula en la web aparece aquí, en «Pendientes». El número naranja de la pestaña dice cuántas hay.')}${step(2, 'Pulse Aceptar o Rechazar', 'Verde para dar la plaza, rojo para no darla. Se puede cambiar de opinión con «Volver a pendiente».')}${step(3, 'Avise a la persona', 'La web no envía correos. Pulse «Avisar por correo» y se abre su correo con el mensaje ya escrito.')}</ol>
      <h3>📚 Cursos</h3><p>Por ahora, los cursos se guardan en el panel, pero <b>no se ven en la web</b>. La web muestra los dos programas principales.</p><ol>${step(1, 'Nuevo curso', 'Escriba el título, un resumen y la descripción. Elija una foto.')}${step(2, 'Elija cómo se imparte', '<b>Virtual</b> está siempre abierto. <b>Presencial</b> necesita fechas: pulse «Añadir fecha» y escriba el día y la ciudad.')}${step(3, 'Guarde', 'Pulse «Guardar curso». Queda guardado en esta lista.')}${step(4, 'Editar, ocultar o borrar', '«Ocultar» lo marca como oculto pero no lo borra; «Borrar» lo elimina para siempre.')}</ol>
      <h3>🖼️ Portada y ajustes</h3><ol>${step(1, 'Fotos', 'Puede elegir la foto de portada y las demás fotos. Por ahora se guardan en el panel, pero <b>no se ven en la web</b>. No se pueden subir vídeos.')}${step(2, 'WhatsApp', 'Escriba el número con prefijo (34600123456). Después de guardar y recargar la web, aparecerá el botón verde. Este cambio sí se ve en la web.')}${step(3, 'Guardar', 'Al terminar pulse siempre «Guardar cambios».')}</ol>
      <h3>🌍 Idiomas</h3><p>La web está en español, francés, inglés y alemán. Los textos fijos ya están traducidos. En cada curso, «Otros idiomas» permite escribir su traducción a mano. La traducción automática no está activa.</p>
      <h3>🔒 Entrar y salir</h3><p>Para entrar: enlace «Acceso gestión», al final de la web. Para salir, pulse «Salir» arriba a la derecha. El panel no tiene contraseña: no comparta su dirección. Para ver el DNI y el domicilio de una persona se pide una clave.</p>
    </div>`;
  }

  /* Arranque */
  shell();
  api('enrollments').then((r) => { pending = r.items.filter((i) => i.status === 'pending').length; shell(); view(); }).catch(() => view());
})();
