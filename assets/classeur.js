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

  /* ---------- classeur ouvert : sommaire à gauche, fiches de QCM à droite ---------- */
  var COUL = ['vert', 'noir', 'foret'];
  var coul = COUL[C.classes.indexOf(cl) % 3];
  var chActif = 0, premiereFois = true;
  try { var m = (location.hash || '').match(/^#ch(\d+)$/); if (m) cl.chapitres.forEach(function (ch, i) { if (String(ch.num) === m[1]) chActif = i; }); } catch (e) {}

  function fichesHTML(ch) {
    if (!ch.quiz.length) return '<p class="empty">Bientôt disponible.</p>';
    return ch.quiz.map(function (q, k) {
      return '<button type="button" class="fiche" style="--k:' + k + '" data-f="' + esc(q.fichier) + '">' +
        '<span class="trous" aria-hidden="true"><i></i><i></i></span>' +
        '<span class="f-txt"><span class="f-t">' + esc(q.titre) + '</span><span class="f-d">' + esc(q.desc) + '</span>' +
        '<span class="f-b"><span class="pill">' + esc(q.info) + '</span><span class="f-go">Faire ce QCM <b aria-hidden="true">→</b></span></span></span></button>';
    }).join('');
  }
  function pageDroite(i, tourne) {
    var ch = cl.chapitres[i], pd = document.getElementById('pd');
    var html = '<div class="pd-h"><span class="pd-n">' + ch.num + '</span><div><div class="pd-k">Chapitre ' + ch.num + '</div><h2>' + esc(ch.titre) + '</h2></div></div>' +
      '<div class="fiches">' + fichesHTML(ch) + '</div>';
    if (!tourne) { pd.innerHTML = html; brancher(pd); return; }
    pd.classList.remove('tourne-in'); pd.classList.add('tourne-out');
    setTimeout(function () { pd.innerHTML = html; brancher(pd); pd.classList.remove('tourne-out'); void pd.offsetWidth; pd.classList.add('tourne-in'); }, 260);
  }
  function brancher(zone) {
    [].forEach.call(zone.querySelectorAll('[data-f]'), function (b) {
      b.onclick = function () {
        if (b.classList.contains('choisie')) return;
        b.classList.add('choisie');
        var t = tous.filter(function (t) { return t.q.fichier === b.getAttribute('data-f'); })[0];
        setTimeout(function () { b.classList.remove('choisie'); ouvrirQuiz(t); }, 420);
      };
    });
  }
  function classeur() {
    document.title = 'Classeur ' + cl.id + ' – Mathématiques';
    if (/[?&](acces|retour)=/.test(location.search)) history.replaceState(null, '', location.pathname);
    var sommaire = cl.chapitres.map(function (ch, i) {
      var nq = ch.quiz.length;
      return '<button type="button" class="inter' + (i === chActif ? ' actif' : '') + '" style="--j:' + i + '" data-ch="' + i + '" aria-pressed="' + (i === chActif) + '">' +
        '<span class="in-n">' + ch.num + '</span><span class="in-t"><b>' + esc(ch.titre) + '</b><small>' + nq + ' QCM</small></span><span class="in-o" aria-hidden="true">›</span></button>';
    }).join('');
    app.innerHTML = entete('<button class="link" id="lock">Verrouiller cet appareil</button>') +
      '<div class="ouvert ' + coul + (premiereFois ? ' arrive' : '') + '">' +
        '<div class="pg pg-g"><div class="pg-k">Sommaire</div><div class="etiq-mini">Mathématiques · <b>' + esc(cl.id) + '</b></div>' +
          '<p class="pg-aide">Choisis un chapitre, puis le QCM que tu veux faire.</p><nav class="inters' + (cl.chapitres.length > 5 ? ' compact' : '') + '" id="inters" aria-label="Chapitres">' + sommaire + '</nav>' +
          (cl.chapitres.length > 5 ? '<p class="plus-ch">' + cl.chapitres.length + ' chapitres · fais défiler le sommaire</p>' : '') + '</div>' +
        '<div class="spirale" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '<div class="pg pg-d"><div id="pd" class="pd" aria-live="polite"></div></div>' +
        '<div class="couv-o" aria-hidden="true"><span class="etiq-o"><span>Mathématiques</span><b>' + esc(cl.id) + '</b><span>Niveau ' + esc(cl.niveau) + '</span></span></div>' +
      '</div>' + pied;
    premiereFois = false;
    setTimeout(function () { var o = app.querySelector('.ouvert.arrive'); if (o) o.classList.remove('arrive'); }, 2300);
    LGElogo.remplir();
    pageDroite(chActif, false);
    // sommaire long : fondu en bas tant qu'il reste des chapitres, et chapitre actif visible
    var nav = document.getElementById('inters');
    var majDefile = function () { var d = nav.scrollHeight > nav.clientHeight + 2; nav.classList.toggle('defile', d); nav.classList.toggle('fin', d && nav.scrollTop + nav.clientHeight >= nav.scrollHeight - 4); var p = app.querySelector('.plus-ch'); if (p) p.hidden = !d; };
    nav.addEventListener('scroll', majDefile); window.addEventListener('resize', majDefile); majDefile();
    var act = nav.querySelector('.actif'); if (act && act.offsetTop > nav.clientHeight - 60) nav.scrollTop = act.offsetTop - 40;
    document.getElementById('lock').onclick = function () { premiereFois = true; LGE.fermer(); verrou(); };
    [].forEach.call(app.querySelectorAll('.inter'), function (b) {
      b.onclick = function () {
        var i = +b.getAttribute('data-ch'); if (i === chActif) { if (window.innerWidth < 760) document.getElementById('pd').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        chActif = i;
        [].forEach.call(app.querySelectorAll('.inter'), function (x) { var on = +x.getAttribute('data-ch') === i; x.classList.toggle('actif', on); x.setAttribute('aria-pressed', on); });
        pageDroite(i, true);
        try { history.replaceState(null, '', location.pathname + '#ch' + cl.chapitres[i].num); } catch (e) {}
        if (window.innerWidth < 760) setTimeout(function () { document.getElementById('pd').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 300);
      };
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
