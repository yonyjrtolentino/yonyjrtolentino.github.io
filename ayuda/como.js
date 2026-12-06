/* Ayuda «Cómo se hace»: cada vídeo con sus pasos. Mientras se reproduce se ilumina el paso del momento; al tocar un
   paso, el vídeo salta ahí. Solo suena (y se descarga) el vídeo de la pregunta abierta. También busca en toda la ayuda. */
(function () {
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tarjetas = [].slice.call(document.querySelectorAll('details.como'));

  tarjetas.forEach(function (d) {
    var v = d.querySelector('video');
    var pasos = [].slice.call(d.querySelectorAll('.pasos li'));
    var tiempos = pasos.map(function (li) { return parseFloat(li.getAttribute('data-t')) || 0; });
    function marcar() {
      var t = v.currentTime, k = -1;
      for (var i = 0; i < tiempos.length; i++) if (t >= tiempos[i] - 0.1) k = i;
      pasos.forEach(function (li, i) { li.classList.toggle('on', i === k); });
    }
    v.addEventListener('timeupdate', marcar);
    v.addEventListener('seeked', marcar);
    pasos.forEach(function (li, i) {
      li.querySelector('button').addEventListener('click', function () {
        v.currentTime = Math.max(0, tiempos[i] - 0.4);
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
    });
    d.addEventListener('toggle', function () {
      if (d.open) {
        tarjetas.forEach(function (o) { if (o !== d && o.open) o.open = false; });
        if (!quieto) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else v.pause();
    });
  });

  // Abrir la pregunta del enlace (por ejemplo, ayuda.html#como-recortar).
  function abrirEnlace() {
    var id = decodeURIComponent(location.hash.slice(1));
    var d = id && document.getElementById(id);
    if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({block: 'start'}); }
  }
  window.addEventListener('hashchange', abrirEnlace);
  abrirEnlace();

  // Buscar en toda la ayuda (preguntas con vídeo y preguntas frecuentes), sin tildes ni mayúsculas.
  var caja = document.getElementById('buscar');
  var nada = document.getElementById('sin-resultados');
  if (!caja) return;
  var todas = [].slice.call(document.querySelectorAll('main details'));
  var grupos = [].slice.call(document.querySelectorAll('h3.como-grupo'));
  function limpiar(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var textos = todas.map(function (d) { return limpiar(d.textContent); });
  caja.addEventListener('input', function () {
    var palabras = limpiar(caja.value).split(/\s+/).filter(Boolean), n = 0;
    todas.forEach(function (d, i) {
      var si = palabras.every(function (w) { return textos[i].indexOf(w) >= 0; });
      d.hidden = !si;
      if (si) n++;
    });
    grupos.forEach(function (g) {
      var el = g.nextElementSibling, alguno = false;
      while (el && el.tagName === 'DETAILS') { if (!el.hidden) alguno = true; el = el.nextElementSibling; }
      g.hidden = !alguno;
    });
    nada.hidden = n > 0;
  });
})();
