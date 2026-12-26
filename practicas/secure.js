/* Prácticas: guarda el DNI y el domicilio inventados. La clave de prácticas es «practica». */
(function () {
  var open = false;
  window.UPTSEC = {
    seal: async function (o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); },
    unlocked: function () { return open; },
    unlock: async function (p) { if (p.toLowerCase() !== 'practica' && p.toLowerCase() !== 'práctica') throw new Error('clave'); open = true; },
    open: async function (s) { return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  };
})();
