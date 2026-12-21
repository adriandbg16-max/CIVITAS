/* Cifrado de DNI y domicilio. La clave para leerlos NO está en este archivo. */
(function () {
  var K = {"pub":{"key_ops":["encrypt"],"ext":true,"alg":"RSA-OAEP-256","kty":"RSA","n":"sC4wZuHCH-uLKs0Hn84NFGJzEXqCS85-SMMGNpAjTQcPG_eD4V9oWw2Okb8bKbtASYCjGADxfoBQupNTdzAzhHOiDOf54GVU5o7ETYxiEA5TB8AQj6BzBOuZ42wQO8hxVHxULGZDaPLfo6KWIzW2z_OTuCp0d6pPmvhoPCL4tgRy1H9PeTLMvyveEqK-NkNNNXuwvjpojO8tz3K1Ef0wzJLQ-QWZP5u614EpvLAWR1H9uFxYuMDhA9LAR31z8S8RJH7P54E7tJg49B88TgjIUVY7Usayxr9Z1bKhsy2zZZwX-GTXe883o3-G1h-Sn1Wzt6xT0Np6BtwvcD0fuNqdyw","e":"AQAB"},"salt":"6RTqetHqKjruN7rHPpH+EQ==","iv":"rNXPaL4ShqMcEKGC","priv":"Gs/EAtJeoSLQpbNviqznBHjtVAuHIj2EDaAKMhMBMgc6RWPNbQLtVr3NBtuFhoUjnmtuWlnpF0GoMYUUy4oPy2jcK+VXvShpcDkGHPrBY4P7opVycj3d08nEkYoGifjBMACpfbnJCLNJJ2zhER4sHnK/yKQZOTu3Rsdgp0WznBxwDhksKZTmYkCC3BisWmlwWXSjCX9Nqq0VlUjXOgbcqNnWFTEYSPeSV8zcg+uhsmMxHJjRXsp1TtVJGiPQyUlaktZTcfmVs4xFQxTiVd01LSqcX4FqiODAdI2d42ARIfIcdN6xrs2J1xGtBU0Me4rOyCNqFaaMHDb605T1562+HJ2dCiord/QtrMkXcW7EmUbcXCGKwXei4Ju6ssw2VQSZkIJP4L1luIyBosGIO3glVe2qtiheKAu5n8x8qlbTLe9wnH7IqKoTqtL7yYRdyUg8gdN/w0BOzh/ByJi6LkoKxOy+wW3VpnE6eLjYMaMI4YEzjHT/sX64ump6qFy+Cns5sgZLYXvtScd3hIYkxjkZZ+ZVS88o8YPMfSPE7nspseJQNmUYEKI5w24V1Q7LOENvEbN09UiZnabYMOEA8pHK/wtOVDLR4zuQ6Z67LIOKD+gLTOw6DIJsUuDfVq32RxosEXEqsIgWD6gRmpZbY5WCHhw6YfllNx7uB7TiMKUZ9m632wjp98qCyBDZy3LIfRs1fq+7ywVf3bDDfn7ns/4+D7Cz70kVOOk+kxx5zSGMwqJ021CPmQ2RKo/cyrcw1pPwkXIdaNKG65JdPL9/nZ5gUDEjUDFyx6PtYmy/EhFGgBHy0spj+6W7buNqiMbgKGu2hvrloVwtOh7SDyJdf4ocnp2r41AdRx/S5dirS/c13JZVPabtR/LzGUAiytI+1Pfyl0uMASmEl/5y+E5+r+6ZF64UC8XWmA3qZrKTyhU6AgMs+ndzjG70xMvEoAZXi8hxsNeeTZC+EGYJUuku7EPQNpej88cKYDb9CsmvN01118q6WnB/+pImtgIoNCwFenEYHc5AodOQDuQBs6bTBj/P+Jc8AxnJQtWeX0FO0lmjNOfRycc0N/0HBDYhSonr2mZOHWpZm07HhDI0IbsRXtaELmHpCiAOz9OUBo3Q3Y/P25LeURwk8zAnafDDW+PqwzyRSxmkQWDBHDNmHaSwKrcFzx6ENYVwid0q1C61ZlzrG66Ia2fFXKIBZEV/clOpkp0TlSZ9/363SA3C3q5N2Np+zvjhCa01TzHZJr9pfjy7TagqvlCui5TcJscwoh+Clh1T31UfuKdyLLPGAUfzBbffUa+7ERxp1B4Acv7YBbPZ6e/7MhATVh/+YmDO8g9KCbAUWaAxwMbGgsxmy6QCggbrKVGZ4QeWbajj21sG1g5e/zpUNk5/rWwkKNHORbThZI5cAjfyBFDw2fMv8DaXaXv0k9B3m02JpF0hsu3LdfMyIwL3Af1+E3jB2r91G48MCbliiiv4Cz/0FD2xR6gixYjoQ+Pv/rTeRe58mKHvRvd4ZuO0pGplHs/u35mCL/xsAAe5mFbMA6O8r11wi8uy3NysKI+tSGSiF9GWgNqfwpJAJxFq9kXYxb861YBBU4KoVRzh3V4mWvrM6s6wmzaP7w7irRwOXxUavZeJUWUDp+53PY4htQ=="}, S = window.crypto.subtle, priv = null;
  var enc = function (a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))); };
  var dec = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
  window.UPTSEC = {
    seal: async function (obj) {
      var pub = await S.importKey('jwk', K.pub, RSA, false, ['encrypt']), k = await S.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
      var data = await S.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj)));
      var wk = await S.encrypt(RSA, pub, await S.exportKey('raw', k));
      return [enc(wk), enc(iv), enc(data)].join('.');
    },
    unlocked: function () { return !!priv; },
    unlock: async function (pass) {
      var base = await S.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
      var k = await S.deriveKey({ name: 'PBKDF2', salt: dec(K.salt), iterations: 310000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      priv = await S.importKey('pkcs8', await S.decrypt({ name: 'AES-GCM', iv: dec(K.iv) }, k, dec(K.priv)), RSA, false, ['decrypt']);
    },
    open: async function (s) {
      var p = s.split('.'), raw = await S.decrypt(RSA, priv, dec(p[0])), k = await S.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
      return JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: dec(p[1]) }, k, dec(p[2]))));
    }
  };
})();
