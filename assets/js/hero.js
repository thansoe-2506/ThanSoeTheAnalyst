/* Hero: a field of "places" that settles into the name. Cursor lights up and nudges nearby dots. */
(function () {
  var canvas = document.getElementById('map');
  var hero = document.getElementById('hero');
  if (!canvas || !hero || !canvas.getContext) { if (hero) hero.classList.add('settled'); return; }
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LIGHT = '245,185,74', DIM = '159,188,194';

  var W = 0, H = 0, dpr = 1, dots = [], ambient = [], pointer = { x: -9999, y: -9999, on: false };
  var raf = 0, visible = true, t0 = 0, settledFlag = false;

  function layout() {
    var r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // area available for the name: below the nav, above the copy block
    var copy = hero.querySelector('.hero-copy');
    var top = 84, bottom = H - (copy ? copy.offsetHeight : 240) - 56;
    var areaH = Math.max(bottom - top, 160), areaW = W - 2 * parseFloat(getComputedStyle(hero).paddingLeft);
    var lines = W < 640 ? ['Than', 'Soe', 'Aung'] : ['Than Soe', 'Aung'];

    // fit the type to the area
    var off = document.createElement('canvas'), o = off.getContext('2d');
    var size = Math.min(areaH / (lines.length * 0.92), areaW * 0.36);
    o.font = '800 ' + size + 'px "Bricolage Grotesque", Arial, sans-serif';
    var widest = Math.max.apply(null, lines.map(function (l) { return o.measureText(l).width; }));
    if (widest > areaW) size *= areaW / widest;
    off.width = Math.ceil(W); off.height = Math.ceil(H);
    o.font = '800 ' + size + 'px "Bricolage Grotesque", Arial, sans-serif';
    o.textBaseline = 'alphabetic'; o.fillStyle = '#fff';
    var lh = size * 0.9, blockH = lh * lines.length;
    var x0 = parseFloat(getComputedStyle(hero).paddingLeft) - size * 0.03;
    var y0 = top + (areaH - blockH) / 2 + lh * 0.82;
    lines.forEach(function (l, i) { o.fillText(l, x0, y0 + i * lh); });

    // sample letter shapes on a grid
    var step = Math.max(4.5, Math.min(9, size / 30)), data = o.getImageData(0, 0, off.width, off.height).data, pts = [];
    for (var y = 0; y < off.height; y += step) {
      for (var x = 0; x < off.width; x += step) {
        if (data[((y | 0) * off.width + (x | 0)) * 4 + 3] > 140) pts.push([x + (Math.random() - .5) * step * .35, y + (Math.random() - .5) * step * .35]);
      }
    }
    var old = dots;
    dots = pts.map(function (p, i) {
      var d = old[i];
      return {
        tx: p[0], ty: p[1],
        x: d ? d.x : Math.random() * W, y: d ? d.y : Math.random() * H,
        vx: 0, vy: 0, delay: Math.random() * 1.1, r: step * (0.2 + Math.random() * 0.12), tw: Math.random() * 6.28
      };
    });
    var n = Math.round(W * H / 2600);
    ambient = [];
    for (var k = 0; k < n; k++) ambient.push({ x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.3,
      a: .12 + Math.random() * .3, tw: Math.random() * 6.28, sp: .4 + Math.random() * 1.2 });
    if (reduce) { dots.forEach(function (d) { d.x = d.tx; d.y = d.ty; }); draw(0); settle(); }
  }

  function settle() { if (!settledFlag) { settledFlag = true; hero.classList.add('settled'); } }

  function step(now) {
    raf = 0;
    if (!visible) return;
    if (!t0) t0 = now;
    var t = (now - t0) / 1000, moving = false, i, d, dx, dy, dist, f;
    for (i = 0; i < dots.length; i++) {
      d = dots[i];
      if (t < d.delay) { moving = true; continue; }
      dx = d.tx - d.x; dy = d.ty - d.y;
      d.vx += dx * 0.012; d.vy += dy * 0.012;
      if (pointer.on) {
        dx = d.x - pointer.x; dy = d.y - pointer.y; dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110 && dist > 0.1) { f = (1 - dist / 110) * 1.6; d.vx += dx / dist * f; d.vy += dy / dist * f; }
      }
      d.vx *= 0.86; d.vy *= 0.86; d.x += d.vx; d.y += d.vy;
      if (Math.abs(d.vx) + Math.abs(d.vy) > 0.02 || Math.abs(d.tx - d.x) + Math.abs(d.ty - d.y) > 0.4) moving = true;
    }
    if (t > 2.4) settle();
    draw(t);
    raf = requestAnimationFrame(step); // ambient dots twinkle continuously
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    var i, d, a;
    // ambient places
    for (i = 0; i < ambient.length; i++) {
      a = ambient[i];
      var al = a.a * (0.65 + 0.35 * Math.sin(t * a.sp + a.tw));
      ctx.fillStyle = 'rgba(' + DIM + ',' + al.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
    }
    // pointer glow
    if (pointer.on) {
      var g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 160);
      g.addColorStop(0, 'rgba(' + LIGHT + ',.16)'); g.addColorStop(1, 'rgba(' + LIGHT + ',0)');
      ctx.fillStyle = g; ctx.fillRect(pointer.x - 160, pointer.y - 160, 320, 320);
    }
    // name dots: one path for the calm majority, individual fills for lit ones
    ctx.fillStyle = 'rgba(' + LIGHT + ',.92)';
    ctx.beginPath();
    for (i = 0; i < dots.length; i++) {
      d = dots[i];
      if (pointer.on && Math.abs(d.x - pointer.x) < 90 && Math.abs(d.y - pointer.y) < 90) continue;
      ctx.moveTo(d.x + d.r, d.y); ctx.arc(d.x, d.y, d.r, 0, 6.2832);
    }
    ctx.fill();
    if (pointer.on) {
      ctx.fillStyle = '#ffe2a8'; ctx.beginPath();
      for (i = 0; i < dots.length; i++) {
        d = dots[i];
        if (Math.abs(d.x - pointer.x) < 90 && Math.abs(d.y - pointer.y) < 90) {
          var near = 1 + Math.max(0, 1 - Math.hypot(d.x - pointer.x, d.y - pointer.y) / 90) * 0.9;
          ctx.moveTo(d.x + d.r * near, d.y); ctx.arc(d.x, d.y, d.r * near, 0, 6.2832);
        }
      }
      ctx.fill();
    }
  }

  function start() { if (!raf && !reduce) raf = requestAnimationFrame(step); }

  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.on = true;
    if (reduce) draw(0);
  });
  hero.addEventListener('pointerleave', function () { pointer.on = false; if (reduce) draw(0); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(hero);
  }

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { layout(); if (reduce) draw(0); }, 150);
  });

  function init() { layout(); start(); }
  var fontReady = (document.fonts && document.fonts.load) ? document.fonts.load('800 100px "Bricolage Grotesque"') : Promise.resolve();
  var fallback = new Promise(function (res) { setTimeout(res, 1800); });
  Promise.race([fontReady, fallback]).then(init, init);
})();
