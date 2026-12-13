/* Affiche le classeur d'une classe : verrou par code, puis chapitres et quiz. */
(function () {
  var C = window.CATALOGUE;
  var id = document.body.getAttribute('data-classe');
  var cl = C.classes.filter(function (c) { return c.id === id; })[0];
  var app = document.getElementById('app');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var nbQuiz = cl.chapitres.reduce(function (s, ch) { return s + ch.quiz.length; }, 0);
  var retour = new URLSearchParams(location.search).get('retour');

  var entete = function (droite) {
    return '<header class="top"><div><div class="kicker">Mathématiques · ' + esc(C.ecole) + ' · ' + esc(C.annee) + '</div>' +
      '<h1>Classeur <em>' + esc(cl.id) + '</em></h1>' +
      '<p class="sub">Les quiz de répétition de ta classe, rangés par chapitre. Réponds, lis la correction, recommence autant que tu veux.</p></div>' +
      (droite || '') + '</header>';
  };
  var pied = '<footer>' + esc(C.prof) + ' · ' + esc(C.ecole) + ' · ' + esc(C.annee) + ' · <a href="../index.html">Toutes les classes</a></footer>';

  function verrou() {
    document.title = 'Classeur ' + cl.id + ' – code d’accès';
    app.innerHTML = entete('<span class="tag">' + nbQuiz + ' quiz</span>') +
      '<section class="sheet"><form class="lock" id="f" autocomplete="off">' +
      '<div class="ico" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>' +
      '<h2>Entre le code pour ouvrir les QCM</h2><p>Ton enseignante te donne le code en classe. Sur cet appareil, tu ne devras le saisir qu’une seule fois.</p>' +
      '<div class="code" id="code" role="group" aria-label="Code à 4 chiffres">' +
      [0, 1, 2, 3].map(function (i) { return '<input inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Chiffre ' + (i + 1) + '">'; }).join('') +
      '</div><div class="msg-err" id="err" aria-live="assertive"></div>' +
      '<button class="btn" type="submit">Ouvrir le classeur</button></form></section>' + pied;
    var ins = [].slice.call(document.querySelectorAll('#code input'));
    var box = document.getElementById('code'), err = document.getElementById('err');
    ins[0].focus();
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () {
        inp.value = inp.value.replace(/\D/g, '').slice(-1);
        box.classList.remove('err'); err.textContent = '';
        if (inp.value && i < 3) ins[i + 1].focus();
        if (ins.every(function (x) { return x.value; })) valider();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value && i > 0) { ins[i - 1].focus(); ins[i - 1].value = ''; }
      });
      inp.addEventListener('paste', function (e) {
        var t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 4);
        if (!t) return; e.preventDefault();
        t.split('').forEach(function (c, k) { ins[k].value = c; });
        if (t.length === 4) valider(); else ins[t.length].focus();
      });
    });
    document.getElementById('f').addEventListener('submit', function (e) { e.preventDefault(); valider(); });
    function valider() {
      var code = ins.map(function (x) { return x.value; }).join('');
      if (code.length < 4) { err.textContent = 'Le code a 4 chiffres.'; return; }
      LGE.essayer(code).then(function (ok) {
        if (ok) {
          if (retour && /^[\w.-]+\.html$/.test(retour)) location.replace('./' + retour + '?acces=' + LGE.jeton());
          else classeur();
        } else {
          box.classList.remove('err'); void box.offsetWidth; box.classList.add('err');
          err.textContent = 'Code incorrect. Réessaie.';
          ins.forEach(function (x) { x.value = ''; }); ins[0].focus();
        }
      });
    }
  }

  function classeur() {
    document.title = 'Classeur ' + cl.id + ' – Mathématiques';
    var toc = cl.chapitres.length > 1 ? '<nav class="toc" aria-label="Chapitres">' + cl.chapitres.map(function (ch) {
      return '<a href="#ch' + ch.num + '">Chapitre ' + ch.num + '</a>'; }).join('') + '</nav>' : '';
    var corps = cl.chapitres.map(function (ch) {
      return '<section class="chap" id="ch' + ch.num + '"><h2><span class="n">' + ch.num + '</span>Chapitre ' + ch.num + ' – ' + esc(ch.titre) + '</h2>' +
        (ch.quiz.length ? ch.quiz.map(function (q) {
          return '<article class="quiz"><h3>' + esc(q.titre) + '</h3><p>' + esc(q.desc) + '</p>' +
            '<div class="meta"><span class="pill">' + esc(q.info) + '</span></div>' +
            '<a class="btn" href="./' + encodeURI(q.fichier) + '?acces=' + LGE.jeton() + '">Commencer →</a></article>';
        }).join('') : '<p class="empty">Bientôt disponible.</p>') + '</section>';
    }).join('');
    app.innerHTML = entete('<button class="link" id="lock">Verrouiller cet appareil</button>') +
      '<div class="sheet">' + toc + corps + '</div>' + pied;
    document.getElementById('lock').onclick = function () { LGE.fermer(); verrou(); };
    if (location.hash) { var t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
  }

  LGE.ouvert() ? classeur() : verrou();
})();
