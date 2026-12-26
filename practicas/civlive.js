/* Entorno de prácticas: todo se guarda solo en este navegador. No se conecta a ninguna base de datos. */
(function () {
  var KEY = 'ic_practicas_1', n = 0;
  var id = function () { return ('000000000000' + (Date.now() * 100 + (n++ % 100)).toString(16)).slice(-12).padStart(24, 'a'); };
  var ago = function (d) { return new Date(Date.now() - d * 864e5).toISOString(); }, ahead = function (d) { return ago(-d).slice(0, 10); };
  var P1 = window.UPT.es.programs[0].title, P2 = window.UPT.es.programs[1].title, G = window.UPT.es.gifts;
  function person(name, mail, tel, city, course, status, days, gift, k) {
    var sealed = btoa(unescape(encodeURIComponent(JSON.stringify({ dni: 'INVENTADO-00' + k, address: 'Calle Inventada, ' + k }))));
    return { id: id(), created_date: ago(days), full_name: name, email: mail + '@example.com', phone: tel, city: city, age: '', course_title: course, modality: 'virtual', session_date: '', language: 'es', status: status,
      comments: 'Nacionalidad: Española · Estudios finalizados: Bachillerato' + (gift === null ? '' : ' · Regalo elegido: ' + G[gift].name) + ' [[' + sealed + ']]' };
  }
  function course(title, summary, description, duration, level, image, virtual, sessions, published, sort) {
    return { id: id(), published: published, sort: sort, data: { title: title, summary: summary, description: description, duration: duration, level: level, image: image, virtual: virtual, presencial: sessions.length > 0, sessions: sessions, tr: { fr: {}, en: {}, de: {} } } };
  }
  function seed() {
    var C = 'Taller de convivencia (inventado)';
    return {
      DemoEnrollment: [
        person('Lucía Inventada Pérez', 'lucia', '600 000 001', 'Las Palmas, España', P1, 'pending', 0.1, 0, 1),
        person('Carlos Ficticio Díaz', 'carlos', '600 000 002', 'Sevilla, España', P2, 'pending', 1, 1, 2),
        person('Ana Ejemplo Ruiz', 'ana', '600 000 003', 'Madrid, España', C, 'pending', 2, null, 3),
        person('Pedro Prueba Santana', 'pedro', '600 000 004', 'Tenerife, España', P1, 'pending', 3, 1, 4),
        person('Elena Imaginaria León', 'elena', '600 000 005', 'Valencia, España', P2, 'accepted', 6, 0, 5),
        person('Tomás Supuesto Vega', 'tomas', '600 000 006', 'Bilbao, España', P1, 'rejected', 8, 0, 6)],
      DemoCourse: [
        course(C, 'Un curso inventado para practicar.', 'Texto de ejemplo. Puede cambiarlo, ocultarlo o borrarlo.', '6 semanas', 'Todos los públicos', '../curso-convivencia.jpg', true, [{ date: ahead(45), place: 'Las Palmas' }], true, 1),
        course('Charla sobre civismo (inventada)', 'Este curso está oculto: no se ve en la web de prácticas.', 'Texto de ejemplo.', '2 horas', 'Todos los públicos', '../curso-participacion.jpg', true, [], false, 2)],
      DemoSettings: [{ id: id(), data: { hero_video: '', hero_poster: '../galeria-1.jpg', gallery: ['../galeria-2.jpg', '../galeria-3.jpg'], whatsapp: '' } }]
    };
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.DemoCourse) return s; } catch (e) {} var d = seed(); save(d); return d; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { alert('No queda espacio para más fotos en las prácticas. Quite alguna foto o pulse «Empezar de nuevo».'); throw e; } }
  async function req(method, ent, rid, body) {
    var d = load(), t = d[ent], x;
    if (method === 'GET') return ent === 'DemoEnrollment' ? t.sort(function (a, b) { return a.created_date < b.created_date ? 1 : -1; }) : ent === 'DemoCourse' ? t.sort(function (a, b) { return a.sort - b.sort; }) : t;
    if (method === 'POST') { x = Object.assign({ id: id(), created_date: new Date().toISOString() }, body); t.push(x); }
    else if (method === 'PUT') { x = t.filter(function (r) { return r.id === rid; })[0]; if (!x) throw new Error('No encontrado'); Object.assign(x, body); }
    else if (method === 'DELETE') { d[ent] = t.filter(function (r) { return r.id !== rid; }); x = {}; }
    save(d); return x;
  }
  var nid = function (r) { return parseInt(String(r).slice(-12), 16); };
  window.CIVLIVE = {
    req: req, nid: nid, reset: function () { localStorage.removeItem(KEY); },
    courses: function () { return req('GET', 'DemoCourse').then(function (a) { return a.map(function (r) { var c = Object.assign({}, r.data); c.id = nid(r.id); c._rid = r.id; c.published = r.published !== false; return c; }); }); },
    settings: function () { return req('GET', 'DemoSettings').then(function (a) { return a[0] ? Object.assign({ _rid: a[0].id }, a[0].data) : null; }); }
  };
})();
