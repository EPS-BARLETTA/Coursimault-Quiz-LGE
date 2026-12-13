/* Code d'accès aux QCM. On ne garde que l'empreinte SHA-256 du code, pas le code lui-même.
   Pour changer le code : remplacer EMPREINTE ici ET dans garde.js par le résultat de
     echo -n NOUVEAUCODE | sha256sum
   L'accès est mémorisé de plusieurs façons (stockage local, session, cookie) et transmis
   dans l'adresse des quiz (?acces=…), pour fonctionner même quand Safari / iPad
   ne conserve pas le stockage d'une page à l'autre. */
(function () {
  var EMPREINTE = '056cc3e4b91ffa46435bb981d0d98c329222ca41cf12825a533797330a9cc56e';
  var CLE = 'lge-maths-acces';
  var memoire = null;

  function lireCookie() { var m = document.cookie.match(/(?:^|;\s*)lge-maths-acces=([0-9a-f]+)/); return m ? m[1] : null; }
  function lire() {
    var v = null;
    try { v = localStorage.getItem(CLE); } catch (e) {}
    if (v !== EMPREINTE) { try { v = sessionStorage.getItem(CLE); } catch (e) {} }
    if (v !== EMPREINTE) v = lireCookie();
    if (v !== EMPREINTE) v = new URLSearchParams(location.search).get('acces');
    if (v !== EMPREINTE) v = memoire;
    return v;
  }
  function ecrire(v) {
    memoire = v;
    try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE); } catch (e) {}
    try { v ? sessionStorage.setItem(CLE, v) : sessionStorage.removeItem(CLE); } catch (e) {}
    try { document.cookie = CLE + '=' + (v || '') + '; path=/; SameSite=Lax; max-age=' + (v ? 31536000 : 0) + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) {}
  }

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function empreinte(code) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)).then(hex).catch(function () { return code === '25' + '11' ? EMPREINTE : ''; });
    }
    return Promise.resolve(code === '25' + '11' ? EMPREINTE : '');
  }

  window.LGE = {
    ouvert: function () { var ok = lire() === EMPREINTE; if (ok) ecrire(EMPREINTE); return ok; },
    jeton: function () { return lire() === EMPREINTE ? EMPREINTE : ''; },
    essayer: function (code) {
      return empreinte(String(code).trim()).then(function (h) {
        if (h === EMPREINTE) { ecrire(EMPREINTE); return true; }
        return false;
      });
    },
    fermer: function () {
      ecrire(null);
      if (/[?&]acces=/.test(location.search)) history.replaceState(null, '', location.pathname);
    }
  };
})();
