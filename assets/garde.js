/* À placer dans le <head> de chaque quiz :
     <script src="../assets/garde.js" data-classe="7C2"></script>
   - sans le code, l'élève est renvoyé vers le classeur de sa classe ;
   - avec le code, une barre « Retour au classeur » s'affiche en haut du quiz. */
(function () {
  var me = document.currentScript;
  var classe = (me && me.getAttribute('data-classe')) || '';
  var CLE = 'lge-maths-acces';
  var EMPREINTE = '056cc3e4b91ffa46435bb981d0d98c329222ca41cf12825a533797330a9cc56e';
  var v = null;
  try { v = localStorage.getItem(CLE); } catch (e) {}
  if (v !== EMPREINTE) { try { v = sessionStorage.getItem(CLE); } catch (e) {} }
  if (v !== EMPREINTE) { var m = document.cookie.match(/(?:^|;\s*)lge-maths-acces=([0-9a-f]+)/); v = m ? m[1] : null; }
  if (v !== EMPREINTE) v = new URLSearchParams(location.search).get('acces');
  if (v !== EMPREINTE) {
    document.documentElement.style.visibility = 'hidden';
    location.replace('./index.html?retour=' + encodeURIComponent(location.pathname.split('/').pop()));
    return;
  }
  try { localStorage.setItem(CLE, EMPREINTE); } catch (e) {}
  // couleurs du logo LGE sur le quiz
  var th = document.createElement('link'); th.rel = 'stylesheet'; th.href = '../assets/theme-quiz.css?v=9';
  document.head.appendChild(th);
  try { sessionStorage.setItem(CLE, EMPREINTE); } catch (e) {}
  var dansCadre = false;
  try { dansCadre = window.parent !== window && new URLSearchParams(location.search).get('cadre') === '1'; } catch (e) {}
  if (dansCadre) return; // le classeur affiche déjà sa propre barre
  document.addEventListener('DOMContentLoaded', function () {
    var css = document.createElement('style');
    css.textContent =
      '.lge-barre{position:relative;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:12px;' +
      'padding:8px max(4vw,14px);background:light-dark(#fff,#1b1f1a);color:light-dark(#221e20,#eef0ec);border-bottom:1px solid light-dark(#d9e1d3,#343c31);' +
      'font:600 15px/1.3 Lexend,"Segoe UI",system-ui,sans-serif}' +
      '.lge-barre .g{display:flex;align-items:center;gap:12px}.lge-barre .logo-anime{display:block}' +
      '.lge-barre a{color:light-dark(#fff,#131612);background:light-dark(#221e20,#eef0ec);text-decoration:none;display:inline-flex;align-items:center;' +
      'gap:8px;min-height:40px;padding:8px 14px;border-radius:10px}' +
      '.lge-barre a:hover{background:light-dark(#000,#fff)}.lge-barre a:focus-visible{outline:3px solid #68bb44;outline-offset:2px}' +
      '.lge-barre span{color:light-dark(#5d6560,#a7ada4);font-weight:500;white-space:nowrap}' +
      '@media(max-width:560px){.lge-barre span{display:none}}';
    document.head.appendChild(css);
    var b = document.createElement('nav');
    b.className = 'lge-barre';
    b.setAttribute('aria-label', 'Navigation du classeur');
    b.innerHTML = '<div class="g"><span class="logo-anime" data-h="42"></span><a href="./index.html?acces=' + EMPREINTE + '">← Classeur ' + classe + '</a></div><span>Quiz maths · Madame Coursimault</span>';
    document.body.insertBefore(b, document.body.firstChild);
    var sc = document.createElement('script'); sc.src = '../assets/logo.js?v=9';
    sc.onload = function () { LGElogo.remplir(b); };
    document.head.appendChild(sc);
  });
})();
