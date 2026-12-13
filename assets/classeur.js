/* Classeur d'une classe : verrou par code (saisi une seule fois), puis chapitres et quiz.
   Les quiz s'ouvrent DANS le classeur (sans changer de page) : le code n'est donc jamais redemandé,
   même sur iPad / Safari où la mémoire du navigateur n'est pas toujours conservée. */
(function () {
  var C = window.CATALOGUE;
  var id = document.body.getAttribute('data-classe');
  var cl = C.classes.filter(function (c) { return c.id === id; })[0];
  var app = document.getElementById('app');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tous = [];
  cl.chapitres.forEach(function (ch) { ch.quiz.forEach(function (q) { tous.push({ q: q, ch: ch }); }); });
  var nbQuiz = tous.length;
  var params = new URLSearchParams(location.search);
  var retour = params.get('retour');

  var entete = function (droite) {
    return '<a class="marque" href="../index.html"><span class="logo-anime" data-h="58"></span>Quiz maths · Madame Coursimault</a>' +
      '<header class="top"><div><div class="kicker">Mathématiques · ' + esc(C.ecole) + ' · ' + esc(C.annee) + '</div>' +
      '<h1>Classeur <em>' + esc(cl.id) + '</em></h1>' +
      '<p class="sub">Les quiz de répétition de ta classe, rangés par chapitre. Réponds, lis la correction, recommence autant que tu veux.</p></div>' +
      (droite || '') + '</header>';
  };
  var pied = '<footer>' + esc(C.prof) + ' · ' + esc(C.ecole) + ' · ' + esc(C.annee) + ' · <a href="../classes.html">Toutes les classes</a></footer>';

  /* ---------- verrou ---------- */
  function verrou() {
    fermerQuiz(true);
    document.title = 'Classeur ' + cl.id + ' – code d’accès';
    app.innerHTML = entete('<span class="tag">' + nbQuiz + ' quiz</span>') +
      '<section class="sheet"><form class="lock" id="f" autocomplete="off">' +
      '<div class="ico" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>' +
      '<h2>Entre le code pour ouvrir les QCM</h2><p>Ton enseignante te donne le code en classe. Tu ne le saisis qu’une seule fois.</p>' +
      '<div class="code" id="code" role="group" aria-label="Code à 4 chiffres">' +
      [0, 1, 2, 3].map(function (i) { return '<input inputmode="numeric" pattern="[0-9]*" maxlength="1" aria-label="Chiffre ' + (i + 1) + '">'; }).join('') +
      '</div><div class="msg-err" id="err" aria-live="assertive"></div>' +
      '<button class="btn" type="submit">Ouvrir le classeur</button></form></section>' + pied;
    LGElogo.remplir();
    var ins = [].slice.call(document.querySelectorAll('#code input'));
    var box = document.getElementById('code'), err = document.getElementById('err');
    ins[0].focus();
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () {
        var d = inp.value.replace(/\D/g, '');
        if (d.length > 1) { d.slice(0, 4 - i).split('').forEach(function (c, k) { ins[i + k].value = c; }); }
        else inp.value = d;
        box.classList.remove('err'); err.textContent = '';
        var next = ins.filter(function (x) { return !x.value; })[0];
        if (next) next.focus(); else valider();
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !inp.value && i > 0) { ins[i - 1].focus(); ins[i - 1].value = ''; }
      });
    });
    document.getElementById('f').addEventListener('submit', function (e) { e.preventDefault(); valider(); });
    var enCours = false;
    function valider() {
      if (enCours) return;
      var code = ins.map(function (x) { return x.value; }).join('');
      if (code.length < 4) { err.textContent = 'Le code a 4 chiffres.'; return; }
      enCours = true;
      LGE.essayer(code).then(function (ok) {
        enCours = false;
        if (ok) {
          classeur();
          var q = retour && tous.filter(function (t) { return t.q.fichier === retour; })[0];
          if (q) ouvrirQuiz(q);
        } else {
          box.classList.remove('err'); void box.offsetWidth; box.classList.add('err');
          err.textContent = 'Code incorrect. Réessaie.';
          ins.forEach(function (x) { x.value = ''; }); ins[0].focus();
        }
      });
    }
  }

  /* ---------- liste des quiz ---------- */
  function classeur() {
    document.title = 'Classeur ' + cl.id + ' – Mathématiques';
    if (/[?&](acces|retour)=/.test(location.search)) history.replaceState(null, '', location.pathname);
    var toc = cl.chapitres.length > 1 ? '<nav class="toc" aria-label="Chapitres">' + cl.chapitres.map(function (ch) {
      return '<a href="#ch' + ch.num + '">Chapitre ' + ch.num + '</a>'; }).join('') + '</nav>' : '';
    var corps = cl.chapitres.map(function (ch) {
      return '<section class="chap" id="ch' + ch.num + '"><h2><span class="n">' + ch.num + '</span>Chapitre ' + ch.num + ' – ' + esc(ch.titre) + '</h2>' +
        (ch.quiz.length ? ch.quiz.map(function (q) {
          return '<article class="quiz"><h3>' + esc(q.titre) + '</h3><p>' + esc(q.desc) + '</p>' +
            '<div class="meta"><span class="pill">' + esc(q.info) + '</span></div>' +
            '<button class="btn" type="button" data-f="' + esc(q.fichier) + '">Commencer →</button></article>';
        }).join('') : '<p class="empty">Bientôt disponible.</p>') + '</section>';
    }).join('');
    app.innerHTML = entete('<button class="link" id="lock">Verrouiller cet appareil</button>') +
      '<div class="sheet">' + toc + corps + '</div>' + pied;
    LGElogo.remplir();
    document.getElementById('lock').onclick = function () { LGE.fermer(); verrou(); };
    [].forEach.call(app.querySelectorAll('[data-f]'), function (b) {
      b.onclick = function () { ouvrirQuiz(tous.filter(function (t) { return t.q.fichier === b.getAttribute('data-f'); })[0]); };
    });
  }

  /* ---------- lecteur de quiz (dans la même page) ---------- */
  var vue = null, scrollAvant = 0;
  function ouvrirQuiz(t) {
    if (!t) return;
    scrollAvant = window.scrollY;
    if (!vue) {
      vue = document.createElement('div');
      vue.className = 'lecteur';
      vue.innerHTML = '<nav class="lecteur-barre" aria-label="Navigation du classeur"><div class="gauche"><span class="logo-anime" data-h="42"></span><button type="button" id="ret">← Classeur ' + esc(cl.id) + '</button></div><span id="lt"></span></nav>';
      document.body.appendChild(vue);
      LGElogo.remplir(vue);
      vue.querySelector('#ret').onclick = function () {
        fermerQuiz();
        try { if (history.state && history.state.quiz) history.replaceState(null, '', location.pathname); } catch (e) {}
      };
    }
    var ancien = vue.querySelector('iframe'); if (ancien) ancien.remove();
    var cadre = document.createElement('iframe'); // un cadre neuf à chaque fois : pas d'historique parasite
    cadre.title = t.q.titre;
    cadre.src = './' + encodeURI(t.q.fichier) + '?cadre=1&acces=' + LGE.jeton();
    vue.appendChild(cadre);
    vue.querySelector('#lt').textContent = 'Chapitre ' + t.ch.num + ' · ' + t.q.titre;
    vue.hidden = false;
    document.documentElement.classList.add('quiz-ouvert');
    document.title = t.q.titre + ' – ' + cl.id;
    try { history.pushState({ quiz: t.q.fichier }, '', '#quiz'); } catch (e) {}
  }
  function fermerQuiz(silence) {
    if (!vue || vue.hidden) return;
    vue.hidden = true;
    var c = vue.querySelector('iframe'); if (c) c.remove();
    document.documentElement.classList.remove('quiz-ouvert');
    document.title = 'Classeur ' + cl.id + ' – Mathématiques';
    if (!silence) window.scrollTo(0, scrollAvant);
  }
  window.addEventListener('popstate', function () { fermerQuiz(); });

  if (location.hash === '#quiz') history.replaceState(null, '', location.pathname);
  if (LGE.ouvert()) {
    classeur();
    var q0 = retour && tous.filter(function (t) { return t.q.fichier === retour; })[0];
    if (q0) ouvrirQuiz(q0);
  } else verrou();
})();
