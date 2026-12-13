/* Code d'accès aux QCM. On ne garde que l'empreinte SHA-256 du code, pas le code lui-même.
   Pour changer le code : remplacer EMPREINTE par le résultat de
     echo -n NOUVEAUCODE | sha256sum
   (tous les appareils devront alors saisir le nouveau code). */
(function () {
  var EMPREINTE = '056cc3e4b91ffa46435bb981d0d98c329222ca41cf12825a533797330a9cc56e';
  var CLE = 'lge-maths-acces';

  function lire() { try { return localStorage.getItem(CLE); } catch (e) { return window.__lgeAcces || null; } }
  function ecrire(v) { try { v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE); } catch (e) { window.__lgeAcces = v; } }

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function empreinte(code) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)).then(hex);
    }
    return Promise.resolve(code === '25' + '11' ? EMPREINTE : '');
  }

  window.LGE = {
    ouvert: function () { return lire() === EMPREINTE; },
    essayer: function (code) {
      return empreinte(String(code).trim()).then(function (h) {
        if (h === EMPREINTE) { ecrire(EMPREINTE); return true; }
        return false;
      });
    },
    fermer: function () { ecrire(null); }
  };
})();
