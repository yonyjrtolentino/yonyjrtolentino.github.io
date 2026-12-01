/* Yoni's Stream · Navidad (25 de noviembre – 7 de enero). Se activa sola por la fecha; ?navidad=1 / ?navidad=0 para forzarla.
   La decoración acompaña a la presentación de la portada: cada sección (y cada captura de la galería) tiene su paleta de
   luces, y al pasar de una a otra un barrido de luz recorre la guirnalda y cambia los colores. Al desplazarte, la luz
   «corre» por el cable; la nieve tiene tres profundidades con paralaje; las bolas de la galería se balancean.
   Todo es decorativo (aria-hidden, pointer-events: none) y con «reducir movimiento» queda quieto y sin nieve.
   Sin destellos bruscos: el brillo cambia siempre de forma suave. */
(function () {
  "use strict";
  var d = new Date(), mo = d.getMonth(), day = d.getDate();
  var on = (mo === 10 && day >= 25) || mo === 11 || (mo === 0 && day <= 7);
  var q = location.search;
  if (/[?&]navidad=1/.test(q)) on = true;
  if (/[?&]navidad=0/.test(q)) on = false;
  if (!on) return;
  var root = document.documentElement;
  root.classList.add("xmas");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(2, window.devicePixelRatio || 1);

  /* ---------- paletas (bombillos) y luz ambiente de cada momento ---------- */
  var PAL = {
    oro: { b: ["#FFD27A", "#FFF3D6", "#FFB347", "#FFE3A3"], glow: "#FFC24D", snow: 0.95, orn: "#E9B44C" },
    directo: { b: ["#FF5468", "#FFD27A", "#10D188", "#FFF3D6", "#7FD6FF"], glow: "#FF7A5C", snow: 1.25, orn: "#E3202E" },
    verde: { b: ["#10D188", "#8CF7CF", "#FFF3D6", "#3CE6A4"], glow: "#10D188", snow: 0.6, orn: "#10B877" },
    rojo: { b: ["#FF4458", "#FFD27A", "#FFF3D6", "#FF7A8A"], glow: "#FF4D5E", snow: 0.6, orn: "#D81E33" },
    hielo: { b: ["#BFEFFF", "#FFFFFF", "#7FD6FF", "#E2F8FF"], glow: "#8FDBFF", snow: 1.1, orn: "#7CCFF2" },
    fiesta: { b: ["#FF4458", "#FFD27A", "#10D188", "#7FD6FF", "#FFF3D6"], glow: "#FFD27A", snow: 1.4, orn: "#E3202E" }
  };
  var DECK_CYCLE = ["verde", "oro", "rojo", "hielo", "verde", "oro", "rojo", "fiesta"];
  var SECTIONS = [
    [".hero", "oro"], [".ticker", "directo"], [".deck", "deck"], [".features", "rojo"], [".tablet", "hielo"],
    [".duo", "verde"], [".langs", "verde"], [".social", "oro"], [".final", "fiesta"], ["footer", "fiesta"],
    [".bk-hero", "oro"], [".bk-sec", "verde"], [".dl-go", "fiesta"]
  ];

  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function ready(fn) { if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* Sprites precalculados (un brillo y un bombillo por color): dibujar es solo copiar imágenes. */
  var glowCache = {}, bulbCache = {};
  function glowSprite(col) {
    if (glowCache[col]) return glowCache[col];
    var s = 64, c = document.createElement("canvas"); c.width = c.height = s;
    var g = c.getContext("2d"), rgb = hex(col), gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, "rgba(" + rgb + ",0.9)"); gr.addColorStop(0.18, "rgba(" + rgb + ",0.45)");
    gr.addColorStop(0.5, "rgba(" + rgb + ",0.12)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
    return (glowCache[col] = c);
  }
  function bulbSprite(col, lit) {
    var key = col + (lit ? "1" : "0");
    if (bulbCache[key]) return bulbCache[key];
    var w = 16, h = 26, c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2;
    var g = c.getContext("2d"); g.scale(2, 2);
    var rgb = hex(col);
    // casquillo
    var cap = g.createLinearGradient(5, 0, 11, 0);
    cap.addColorStop(0, "#2B3B35"); cap.addColorStop(0.5, "#6E8078"); cap.addColorStop(1, "#22302B");
    g.fillStyle = cap; g.beginPath(); g.roundRect ? g.roundRect(5, 1, 6, 6, 1.4) : g.rect(5, 1, 6, 6); g.fill();
    // cristal (gota)
    g.beginPath();
    g.moveTo(8, 6);
    g.bezierCurveTo(13.5, 8.5, 14.5, 17, 8, 24.5);
    g.bezierCurveTo(1.5, 17, 2.5, 8.5, 8, 6);
    var gr = g.createRadialGradient(6.4, 12, 0.5, 8, 15, 11);
    if (lit) {
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.28, "rgba(" + rgb + ",1)");
      gr.addColorStop(1, "rgba(" + rgb.map(function (v) { return Math.round(v * 0.55); }) + ",1)");
    } else {
      gr.addColorStop(0, "rgba(" + rgb.map(function (v) { return Math.round(v * 0.5 + 30); }) + ",1)");
      gr.addColorStop(1, "rgba(" + rgb.map(function (v) { return Math.round(v * 0.22); }) + ",1)");
    }
    g.fillStyle = gr; g.fill();
    // reflejo del cristal
    g.fillStyle = "rgba(255,255,255," + (lit ? 0.75 : 0.35) + ")";
    g.beginPath(); g.ellipse(6.2, 12.5, 1.1, 2.6, -0.35, 0, 6.2832); g.fill();
    return (bulbCache[key] = c);
  }

  ready(function () {
    var lang = (root.lang || "es").toLowerCase().split("-")[0];
    var HI = { es: "¡Felices fiestas!", en: "Happy holidays!", pt: "Boas festas!", fr: "Joyeuses fêtes !", de: "Frohe Festtage!",
      it: "Buone feste!", ru: "С праздниками!", pl: "Wesołych Świąt!", tr: "İyi tatiller!", ja: "ハッピーホリデー！", ko: "즐거운 연말 보내세요!",
      zh: "节日快乐！", ar: "أعياد سعيدة!", hi: "त्योहारों की शुभकामनाएँ!", id: "Selamat berlibur!", th: "สุขสันต์วันหยุด!", vi: "Chúc mừng mùa lễ hội!" };
    var STAR = '<svg class="xm-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.6 6.9 7.4.4-5.8 4.6 2 7.1L12 16.4 5.8 20.5l2-7.1L2 8.8l7.4-.4z"/></svg>';
    function pill(cls) {
      var p = document.createElement("p");
      p.className = "xm-hi" + (cls ? " " + cls : "");
      p.innerHTML = STAR + "<span></span>";
      p.querySelector("span").textContent = HI[lang] || HI.en;
      p.setAttribute("aria-hidden", "true");
      return p;
    }

    /* ---------- estado compartido ---------- */
    var cur = PAL.oro, prev = PAL.oro, curName = "oro", tChange = -1e9, snowLevel = cur.snow;
    var lastY = window.scrollY, vel = 0, chaseAmp = 0, phase = 0, sway = 0, swayV = 0;
    var deckIdx = 0, heroP = 0;

    function setTheme(name) {
      if (name === curName) return;
      prev = cur; cur = PAL[name]; curName = name; tChange = performance.now();
      root.style.setProperty("--xm-glow", cur.glow);
      root.style.setProperty("--xm-a", cur.b[0]);
      root.style.setProperty("--xm-b", cur.b[1 % cur.b.length]);
      root.style.setProperty("--xm-orn", cur.orn);
      if (reduce) drawGarland(performance.now());
    }
    root.style.setProperty("--xm-glow", cur.glow);
    root.style.setProperty("--xm-a", cur.b[0]);
    root.style.setProperty("--xm-b", cur.b[1]);
    root.style.setProperty("--xm-orn", cur.orn);

    /* ---------- luz ambiente que cae de la guirnalda ---------- */
    var spill = document.createElement("div");
    spill.className = "xm-spill";
    spill.setAttribute("aria-hidden", "true");
    document.body.appendChild(spill);

    /* ---------- guirnalda: cable colgante entre ganchos con bombillos de cristal ---------- */
    var host = document.querySelector("header.top");
    var gc = document.createElement("canvas");
    gc.className = "xm-garland" + (host ? "" : " xm-fixed");
    gc.setAttribute("aria-hidden", "true");
    (host || document.body).appendChild(gc);
    var gx = gc.getContext("2d"), GW = 0, GH = 46, bulbs = [], spans = [];
    function layGarland() {
      GW = gc.clientWidth || window.innerWidth;
      gc.width = Math.round(GW * DPR); gc.height = Math.round(GH * DPR);
      var narrow = GW < 700, n = Math.max(2, Math.round(GW / (narrow ? 120 : 160))), sp = GW / n, sag = narrow ? 11 : 15, top = 3;
      bulbs = []; spans = [];
      var k = 0;
      for (var s = 0; s < n; s++) {
        var x0 = s * sp, x1 = x0 + sp;
        spans.push([x0, x1, top, sag]);
        var per = Math.max(3, Math.round(sp / (narrow ? 24 : 27)));
        for (var j = 0; j < per; j++) {
          var u = (j + 0.5) / per, x = x0 + u * sp, y = top + 4 * sag * u * (1 - u);
          var slope = 4 * sag * (1 - 2 * u) / sp;
          bulbs.push({ x: x, y: y, a: Math.atan(slope) * 0.6 + (k % 2 ? 0.08 : -0.08), i: k, ph: (k * 2.39996) % 6.2832, sp: 0.6 + ((k * 7) % 5) * 0.18 });
          k++;
        }
      }
    }
    function mixW(b) {
      // barrido de color: avanza de izquierda a derecha en 0,8 s
      var t = (performance.now() - tChange) / 800, front = t * 1.25 - 0.12;
      return clamp((front - b.x / GW) / 0.07 + 0.5, 0, 1);
    }
    function drawGarland(now) {
      var g = gx;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, GW, GH);
      // cable: dos hilos trenzados
      for (var s = 0; s < spans.length; s++) {
        var sp = spans[s], xm = (sp[0] + sp[1]) / 2;
        g.beginPath(); g.moveTo(sp[0], sp[2]); g.quadraticCurveTo(xm, sp[2] + 2 * sp[3], sp[1], sp[2]);
        g.strokeStyle = "rgba(10,40,32,.95)"; g.lineWidth = 1.8; g.stroke();
        g.beginPath(); g.moveTo(sp[0], sp[2] + 0.7); g.quadraticCurveTo(xm, sp[2] + 2 * sp[3] + 0.7, sp[1], sp[2] + 0.7);
        g.strokeStyle = "rgba(60,110,90,.55)"; g.lineWidth = 0.7; g.stroke();
        g.fillStyle = "#3D5249"; g.beginPath(); g.arc(sp[0], sp[2], 1.6, 0, 6.2832); g.fill();
      }
      var t = now / 1000, sweepT = (now - tChange) / 800, sweepFront = sweepT * 1.25 - 0.12;
      g.globalCompositeOperation = "lighter";
      for (var i = 0; i < bulbs.length; i++) {
        var b = bulbs[i];
        var tw = reduce ? 0.85 : 0.66 + 0.26 * (0.5 + 0.5 * Math.sin(t * b.sp * 1.7 + b.ph)) + 0.08 * Math.sin(t * 0.9 + b.i * 0.5);
        var chase = Math.pow(Math.max(0, Math.cos(6.2832 * (b.i / 10 - phase))), 12) * chaseAmp;
        var sweep = sweepT < 1.4 ? Math.exp(-Math.pow((b.x / GW - sweepFront) / 0.05, 2)) : 0;
        b.lv = clamp(tw + 0.55 * chase + 0.6 * sweep, 0, 1.6);
        var m = mixW(b), ca = cur.b[b.i % cur.b.length], cp = prev.b[b.i % prev.b.length];
        var r = 13 + 15 * b.lv, cy = b.y + 15;
        if (m < 1) { g.globalAlpha = (1 - m) * Math.min(1, b.lv); g.drawImage(glowSprite(cp), b.x - r, cy - r, r * 2, r * 2); }
        if (m > 0) { g.globalAlpha = m * Math.min(1, b.lv); g.drawImage(glowSprite(ca), b.x - r, cy - r, r * 2, r * 2); }
      }
      g.globalCompositeOperation = "source-over";
      for (var k = 0; k < bulbs.length; k++) {
        var bb = bulbs[k], mm = mixW(bb), c1 = cur.b[bb.i % cur.b.length], c0 = prev.b[bb.i % prev.b.length];
        g.save(); g.translate(bb.x, bb.y); g.rotate(bb.a);
        var col = mm < 0.5 ? c0 : c1;
        g.globalAlpha = 1; g.drawImage(bulbSprite(col, false), -8, -1, 16, 26);
        g.globalAlpha = clamp(bb.lv, 0, 1); g.drawImage(bulbSprite(col, true), -8, -1, 16, 26);
        g.restore();
      }
      g.globalAlpha = 1;
    }
    layGarland();

    /* ---------- gorro de Santa en los logos (se balancea con el desplazamiento) ---------- */
    var logos = document.querySelectorAll(".brand img, .hub img, .iris img, .dl-go img");
    Array.prototype.forEach.call(logos, function (img) {
      var wrap = document.createElement("span");
      wrap.className = "xm-capped";
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      var hat = document.createElement("img");
      hat.className = "xm-hat"; hat.src = "gorro.svg"; hat.alt = ""; hat.setAttribute("aria-hidden", "true");
      wrap.appendChild(hat);
    });

    /* ---------- saludo junto al titular ---------- */
    var kicker = document.querySelector(".hero-copy .kicker, .bk-hero .kicker, .dl-go h1");
    if (kicker) kicker.parentNode.insertBefore(pill(), kicker);

    /* ---------- portada: aro de luces detrás del teléfono ---------- */
    var hp = document.querySelector(".hero-phone");
    if (hp) {
      var halo = document.createElement("div");
      halo.className = "xm-halo";
      halo.setAttribute("aria-hidden", "true");
      halo.innerHTML = '<svg viewBox="0 0 400 640" preserveAspectRatio="xMidYMid meet"><ellipse class="r1" cx="200" cy="320" rx="186" ry="300"/>' +
        '<ellipse class="r2" cx="200" cy="320" rx="168" ry="282"/></svg>';
      hp.insertBefore(halo, hp.firstChild);
    }

    /* ---------- galería: bolas de Navidad que cambian de color con cada captura ---------- */
    var deck = document.querySelector(".deck"), stage = deck && deck.querySelector(".stage");
    var orns = [];
    if (stage) {
      var box = document.createElement("div");
      box.className = "xm-orns";
      box.setAttribute("aria-hidden", "true");
      var SPEC = [{ x: 6, len: 120, s: 1, kind: "band" }, { x: 88, len: 70, s: 0.82, kind: "gloss" }, { x: 95.5, len: 165, s: 1.12, kind: "frost" }];
      SPEC.forEach(function (o, i) {
        var el = document.createElement("span");
        el.className = "xm-orn xm-" + o.kind + (i === 0 ? " xm-left" : "");
        el.style.setProperty("--x", o.x + "%");
        el.style.setProperty("--len", o.len + "px");
        el.style.setProperty("--s", o.s);
        el.innerHTML = '<i class="xm-str"></i><i class="xm-cap"></i><b class="xm-ball"></b>';
        box.appendChild(el);
        orns.push({ el: el, a: 0, v: 0, k: 18 + i * 6, ph: i * 1.7 });
      });
      stage.appendChild(box);
      var dots = deck.querySelector(".dots");
      if (dots && window.MutationObserver) {
        new MutationObserver(function () {
          var bs = dots.querySelectorAll("button");
          for (var i = 0; i < bs.length; i++) if (bs[i].getAttribute("aria-current") === "true") deckIdx = i;
          pickTheme();
        }).observe(dots, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
      }
    }

    /* ---------- final: anillo de luces alrededor del icono y chispas al llegar ---------- */
    var iris = document.querySelector(".iris");
    if (iris) {
      var cap = iris.querySelector(".xm-capped") || iris.querySelector("img");
      if (cap) {
        var ring = document.createElement("span");
        ring.className = "xm-ring";
        ring.setAttribute("aria-hidden", "true");
        ring.innerHTML = '<svg viewBox="0 0 200 200"><circle class="r1" cx="100" cy="100" r="92"/><circle class="r2" cx="100" cy="100" r="84"/></svg>';
        cap.appendChild(ring);
        var sparks = document.createElement("span");
        sparks.className = "xm-sparks";
        sparks.setAttribute("aria-hidden", "true");
        for (var s = 0; s < 18; s++) {
          var sk = document.createElement("i");
          var ang = (s / 18) * 6.2832 + (s % 3) * 0.2, dist = 120 + (s % 4) * 34;
          sk.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(0) + "px");
          sk.style.setProperty("--dy", (Math.sin(ang) * dist).toFixed(0) + "px");
          sk.style.animationDelay = ((s % 6) * 0.05).toFixed(2) + "s";
          sparks.appendChild(sk);
        }
        cap.appendChild(sparks);
      }
      var h2 = iris.querySelector("h2");
      if (h2) h2.parentNode.insertBefore(pill("xm-hi-final"), h2);
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) iris.classList.add("xm-in"); });
        }, { threshold: 0.45 }).observe(iris);
      } else iris.classList.add("xm-in");
    }

    /* ---------- qué momento de la presentación está en pantalla ---------- */
    var secEls = [];
    SECTIONS.forEach(function (s) {
      Array.prototype.forEach.call(document.querySelectorAll(s[0]), function (el) { secEls.push([el, s[1]]); });
    });
    var heroEl = document.querySelector(".hero");
    function pickTheme() {
      var vh = window.innerHeight, mid = vh * 0.5, name = null;
      for (var i = 0; i < secEls.length; i++) {
        var r = secEls[i][0].getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) { name = secEls[i][1]; break; }
      }
      if (!name) return;
      if (name === "deck") name = DECK_CYCLE[deckIdx % DECK_CYCLE.length];
      if (name === "oro" && heroEl) {
        var hr = heroEl.getBoundingClientRect(), span = hr.height - vh;
        heroP = span > 0 ? clamp(-hr.top / span, 0, 1) : 0;
        if (heroP > 0.56) name = "directo";
      }
      setTheme(name);
    }
    pickTheme();

    /* ---------- nieve: tres profundidades con paralaje ---------- */
    var sc = null, sx = null, W = 0, H = 0, flakes = [];
    var SOFT = (function () {
      var c = document.createElement("canvas"); c.width = c.height = 32;
      var g = c.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
    })();
    var CRYSTAL = (function () {
      var c = document.createElement("canvas"); c.width = c.height = 48;
      var g = c.getContext("2d"); g.translate(24, 24); g.strokeStyle = "rgba(255,255,255,.95)"; g.lineCap = "round";
      for (var a = 0; a < 6; a++) {
        g.save(); g.rotate(a * Math.PI / 3);
        g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -19); g.stroke();
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -11); g.lineTo(-5, -15); g.moveTo(0, -11); g.lineTo(5, -15);
        g.moveTo(0, -5); g.lineTo(-3.5, -8); g.moveTo(0, -5); g.lineTo(3.5, -8); g.stroke();
        g.restore();
      }
      return c;
    })();
    function makeFlake(layer, randomY) {
      var L = [{ r: [0.7, 1.5], v: [12, 22], p: 0.12, a: [0.35, 0.7] }, { r: [1.6, 3.0], v: [26, 44], p: 0.38, a: [0.45, 0.85] },
        { r: [5, 11], v: [55, 85], p: 0.95, a: [0.12, 0.26] }][layer];
      var rnd = function (a) { return a[0] + Math.random() * (a[1] - a[0]); };
      return { L: layer, x: Math.random() * W, y: randomY ? Math.random() * H : -20, r: rnd(L.r), v: rnd(L.v), p: L.p, a: rnd(L.a),
        w: Math.random() * 6.2832, ws: 0.4 + Math.random() * 0.9, rot: Math.random() * 6.2832, crys: layer === 1 && Math.random() < 0.28,
        k: Math.random() };
    }
    function sizeSnow() {
      W = window.innerWidth; H = window.innerHeight;
      sc.width = Math.round(W * DPR); sc.height = Math.round(H * DPR);
      var area = W * H, want = [Math.round(clamp(area / 9000, 40, 150)), Math.round(clamp(area / 26000, 14, 60)), Math.round(clamp(area / 120000, 3, 9))];
      flakes = [];
      for (var l = 0; l < 3; l++) for (var i = 0; i < want[l]; i++) flakes.push(makeFlake(l, true));
    }
    if (!reduce) {
      sc = document.createElement("canvas");
      sc.className = "xm-snow";
      sc.setAttribute("aria-hidden", "true");
      document.body.appendChild(sc);
      sx = sc.getContext("2d");
      sizeSnow();
    }
    function drawSnow(t, dt, dy) {
      var g = sx;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, W, H);
      var wind = 10 * Math.sin(t * 0.13) + 6 * Math.sin(t * 0.41 + 1.3);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt - dy * f.p;
        f.w += f.ws * dt;
        f.x += (wind * (0.4 + f.p) + Math.sin(f.w) * 12 * f.p) * dt;
        if (f.y > H + 24) { f.y = -20; f.x = Math.random() * W; }
        if (f.y < -40) { f.y = H + 20; f.x = Math.random() * W; }
        if (f.x < -30) f.x += W + 60; else if (f.x > W + 30) f.x -= W + 60;
        var vis = clamp((snowLevel / 1.4 - f.k) / 0.15 + 1, 0, 1);
        if (vis <= 0) continue;
        g.globalAlpha = f.a * vis;
        if (f.crys) {
          f.rot += dt * 0.6;
          var s = f.r * 3.2;
          g.save(); g.translate(f.x, f.y); g.rotate(f.rot); g.drawImage(CRYSTAL, -s, -s, s * 2, s * 2); g.restore();
        } else {
          var rr = f.r * (f.L === 2 ? 2.2 : 2.6);
          g.drawImage(SOFT, f.x - rr, f.y - rr, rr * 2, rr * 2);
        }
      }
      g.globalAlpha = 1;
    }

    /* ---------- bucle (30 fps en reposo, 60 al desplazarse o al cambiar de paleta) ---------- */
    var last = 0, run = true, lastDraw = 0;
    function tick(now) {
      if (!run) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      var y = window.scrollY, dy = y - lastY; lastY = y;
      vel = vel * 0.85 + (dt > 0 ? dy / dt : 0) * 0.15;
      chaseAmp += (clamp(Math.abs(vel) / 1400, 0, 1) - chaseAmp) * Math.min(1, dt * 6);
      phase += vel * dt / 1100;
      snowLevel += (cur.snow - snowLevel) * Math.min(1, dt * 1.5);
      // muelle del balanceo (gorro y bolas): lo empuja la velocidad del desplazamiento
      var push = clamp(vel / 2500, -1, 1);
      swayV += (-60 * sway - 7 * swayV + 120 * push) * dt;
      sway += swayV * dt;
      root.style.setProperty("--xm-sway", sway.toFixed(3));
      for (var i = 0; i < orns.length; i++) {
        var o = orns[i];
        o.v += (-o.k * o.a - 2.4 * o.v - 260 * push * (1 + i * 0.25)) * dt;
        o.a += o.v * dt;
        var idle = 2.2 * Math.sin(now / 1000 * (0.9 + i * 0.23) + o.ph);
        o.el.style.setProperty("--sw", (clamp(o.a, -28, 28) + idle).toFixed(2) + "deg");
      }
      var busy = Math.abs(vel) > 30 || now - tChange < 1200;
      if (busy || now - lastDraw > 33) {
        drawGarland(now);
        lastDraw = now;
      }
      if (sx) drawSnow(now / 1000, dt, dy);
      requestAnimationFrame(tick);
    }
    var pend = false;
    window.addEventListener("scroll", function () {
      if (pend) return;
      pend = true;
      requestAnimationFrame(function () { pend = false; pickTheme(); });
    }, { passive: true });
    var rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { layGarland(); if (sx) sizeSnow(); drawGarland(performance.now()); pickTheme(); }, 150);
    });
    if (reduce) {
      drawGarland(performance.now());
      return;
    }
    document.addEventListener("visibilitychange", function () {
      run = !document.hidden;
      if (run) { last = 0; requestAnimationFrame(tick); }
    });
    requestAnimationFrame(tick);
  });
})();
