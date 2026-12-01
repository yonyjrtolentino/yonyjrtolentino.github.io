/* Yoni's Stream · Navidad (25 de noviembre – 7 de enero): luces, gorro de Santa en el logo, nieve y saludo.
   Se pone y se quita sola por la fecha del visitante; ?navidad=1 o ?navidad=0 para verla o quitarla.
   Respeta «reducir movimiento»: las luces se quedan encendidas y no cae nieve. Nada de esto se puede tocar ni tapa
   botones (pointer-events: none). */
(function () {
  "use strict";
  var d = new Date(), m = d.getMonth(), day = d.getDate();
  var on = (m === 10 && day >= 25) || m === 11 || (m === 0 && day <= 7);
  var q = location.search;
  if (/[?&]navidad=1/.test(q)) on = true;
  if (/[?&]navidad=0/.test(q)) on = false;
  if (!on) return;
  var root = document.documentElement;
  root.classList.add("xmas");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLORS = ["#FF3B30", "#FFD60A", "#10D188", "#0A84FF", "#FF5FA8"];

  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }

  ready(function () {
    /* ---------- luces: cuelgan de la barra de arriba (o del borde de la página) ---------- */
    var host = document.querySelector("header.top");
    var g = document.createElement("div");
    g.className = "xm-lights" + (host ? "" : " xm-fixed");
    g.setAttribute("aria-hidden", "true");
    (host || document.body).appendChild(g);
    function lay() {
      g.textContent = "";
      var w = g.clientWidth || window.innerWidth, P = 92, step = 23, sag = 9;
      for (var x = step / 2, k = 0; x < w + step; x += step, k++) {
        var u = (x % P) / P, y = 2 + 4 * sag * u * (1 - u);
        var b = document.createElement("i");
        b.style.left = (x - 4.5) + "px";
        b.style.top = (y + 2) + "px";
        b.style.setProperty("--c", COLORS[k % COLORS.length]);
        b.style.animationDelay = (-(k * 0.73) % 3.6).toFixed(2) + "s";
        g.appendChild(b);
      }
    }
    lay();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(lay, 150); });

    /* ---------- gorro de Santa en los logos ---------- */
    var logos = document.querySelectorAll(".brand img, .hub img, .iris img, .dl-go img");
    Array.prototype.forEach.call(logos, function (img) {
      var wrap = document.createElement("span");
      wrap.className = "xm-capped";
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      var hat = document.createElement("img");
      hat.className = "xm-hat";
      hat.src = "gorro.svg";
      hat.alt = "";
      hat.setAttribute("aria-hidden", "true");
      wrap.appendChild(hat);
    });

    /* ---------- saludo junto al titular ---------- */
    var HI = { es: "¡Felices fiestas!", en: "Happy holidays!", pt: "Boas festas!", fr: "Joyeuses fêtes !", de: "Frohe Festtage!",
      it: "Buone feste!", ru: "С праздниками!", pl: "Wesołych Świąt!", tr: "İyi tatiller!", ja: "ハッピーホリデー！", ko: "즐거운 연말 보내세요!",
      zh: "节日快乐！", ar: "أعياد سعيدة!", hi: "त्योहारों की शुभकामनाएँ!", id: "Selamat berlibur!", th: "สุขสันต์วันหยุด!", vi: "Chúc mừng mùa lễ hội!" };
    var lang = (root.lang || "es").toLowerCase().split("-")[0];
    var kicker = document.querySelector(".hero-copy .kicker, .bk-hero .kicker, .dl-go h1");
    if (kicker) {
      var hi = document.createElement("p");
      hi.className = "xm-hi";
      hi.textContent = "🎄 " + (HI[lang] || HI.en);
      kicker.parentNode.insertBefore(hi, kicker);
    }

    /* ---------- nieve ---------- */
    if (reduce) return;
    var c = document.createElement("canvas");
    c.className = "xm-snow";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    var ctx = c.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, flakes = [];
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(30, W * H / 18000)));
      while (flakes.length < n) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.4,
        v: 14 + Math.random() * 30, s: .3 + Math.random() * .8, p: Math.random() * 6.28, a: .35 + Math.random() * .5 });
      flakes.length = n;
    }
    size();
    window.addEventListener("resize", size);
    var last = 0, run = true;
    document.addEventListener("visibilitychange", function () { run = !document.hidden; if (run) { last = 0; requestAnimationFrame(tick); } });
    function tick(t) {
      if (!run) return;
      var dt = last ? Math.min(.05, (t - last) / 1000) : 0;
      last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt; f.p += f.s * dt;
        if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.p) * 14, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = "#fff";
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
})();
