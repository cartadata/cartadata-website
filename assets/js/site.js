// Comportements du site, en JavaScript natif (pas de jQuery).
(function () {
  document.documentElement.classList.add('js');

  // Menu replié sous 1200 px ($menu dans _variables.scss). Sans JS, le bouton reste masqué et le menu déplié.
  var bouton = document.querySelector('.site-nav__toggle');
  var nav = document.getElementById('site-nav');
  if (bouton && nav) {
    bouton.hidden = false;
    bouton.addEventListener('click', function () {
      var ouvert = bouton.getAttribute('aria-expanded') === 'true';
      bouton.setAttribute('aria-expanded', String(!ouvert));
      nav.classList.toggle('is-open', !ouvert);
    });
  }

  // Noël : neige et bonnet entre deux dates (data-noel="MM-JJ MM-JJ" sur <html>, cf. hugo.toml).
  // Le choix du visiteur tient le temps de l'onglet (sessionStorage, aucun cookie).
  var racine = document.documentElement;
  var dates = (racine.getAttribute('data-noel') || '').split(' ');
  if (dates.length === 2) {
    var d = new Date();
    var jour = ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var enSaison = dates[0] <= dates[1]
      ? jour >= dates[0] && jour <= dates[1]
      : jour >= dates[0] || jour <= dates[1];
    if (enSaison) {
      var boutons = document.querySelectorAll('[data-neige]');
      var regler = function (coupee) {
        racine.classList.toggle('sans-neige', coupee);
        boutons.forEach(function (b) {
          var texte = coupee ? 'Relancer la neige' : 'Arrêter la neige';
          if (b.classList.contains('bonnet')) {
            b.title = texte;
            b.setAttribute('aria-label', texte);
          } else {
            b.textContent = texte;
          }
        });
      };
      var coupee = false;
      try { coupee = sessionStorage.getItem('neige') === 'non'; } catch (e) { /* stockage bloqué */ }
      regler(coupee);
      document.querySelectorAll('.neige-bouton-bloc').forEach(function (b) { b.hidden = false; });
      racine.classList.add('noel');
      boutons.forEach(function (b) {
        b.addEventListener('click', function () {
          coupee = !coupee;
          regler(coupee);
          try { sessionStorage.setItem('neige', coupee ? 'non' : 'oui'); } catch (e) { /* idem */ }
        });
      });
    }
  }

  // Démos : le cadre du service tiers n'est créé qu'au clic.
  document.querySelectorAll('.demo__cadre[data-embed]').forEach(function (cadre) {
    var lien = cadre.querySelector('.demo__charger');
    if (!lien) { return; }
    lien.addEventListener('click', function (e) {
      e.preventDefault();
      var iframe = document.createElement('iframe');
      iframe.src = cadre.getAttribute('data-embed');
      iframe.title = 'Démo : ' + cadre.getAttribute('data-titre');
      iframe.loading = 'lazy';
      iframe.setAttribute('allow', 'clipboard-write');
      cadre.classList.add('is-loaded');
      cadre.replaceChildren(iframe);
      iframe.focus();
    });
  });
})();
