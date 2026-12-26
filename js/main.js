/* Saghi Ehteshamzadeh: site scripts (no dependencies) */
(function () {
  'use strict';

  /* ---------- dropdown menus ----------
     Opens on hover (after a short pause, so brushing past does nothing) or on click.
     A menu opened by click stays pinned until you click again, press Escape or click elsewhere.
     A hover-opened menu closes half a second after the pointer leaves the whole menu, so
     moving from one item to the next never snaps shut. Only one menu is open at a time. */
  var subs = document.querySelectorAll('.has-sub');
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  var OPEN_DELAY = 140, CLOSE_DELAY = 550;

  function setOpen(li, open) {
    var btn = li.querySelector('button'), sub = li.querySelector('.sub');
    li.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open) li._pinned = false;
    if (getComputedStyle(sub).position === 'static') {      // accordion: animate to the real height
      sub.style.maxHeight = open ? sub.scrollHeight + 'px' : '0px';
    } else {
      sub.style.maxHeight = '';                              // floating dropdown: CSS does it
    }
  }
  function closeAll(except) {
    subs.forEach(function (li) { if (li !== except && li.classList.contains('open')) setOpen(li, false); });
  }

  subs.forEach(function (li) {
    var btn = li.querySelector('button');
    li._pinned = false;
    li.addEventListener('mouseenter', function () {
      if (!canHover.matches) return;
      clearTimeout(li._timer);
      if (li.classList.contains('open')) return;
      li._timer = setTimeout(function () { closeAll(li); setOpen(li, true); }, OPEN_DELAY);
    });
    li.addEventListener('mouseleave', function () { clearTimeout(li._timer); });
    btn.addEventListener('click', function () {
      clearTimeout(li._timer);
      var isOpen = li.classList.contains('open');
      if (isOpen && (li._pinned || !canHover.matches)) { setOpen(li, false); return; }
      closeAll(li);
      if (!isOpen) setOpen(li, true);
      li._pinned = true;                                     // a click keeps it open
    });
  });

  document.querySelectorAll('.nav').forEach(function (nav) {
    var t = 0;
    nav.addEventListener('mouseenter', function () { clearTimeout(t); });
    nav.addEventListener('mouseleave', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        subs.forEach(function (li) { if (li.classList.contains('open') && !li._pinned) setOpen(li, false); });
      }, CLOSE_DELAY);
    });
    nav.addEventListener('focusout', function (e) {
      if (!e.relatedTarget || !nav.contains(e.relatedTarget)) closeAll(null);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll(null);
  });
  window.addEventListener('resize', function () {            // keep the accordion height right
    subs.forEach(function (li) { if (li.classList.contains('open')) setOpen(li, true); });
  });


  /* ---------- the line that trails from the current menu item down to the page title ---------- */
  (function () {
    var li = document.querySelector('.site-header .nav li.is-current');
    var title = document.querySelector('main > .title');
    if (!li || !title) return;
    var mq = window.matchMedia('(min-width: 861px)');
    var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var NS = 'http://www.w3.org/2000/svg', svg = null, path = null, first = true;

    function clear() {
      if (svg) { svg.remove(); svg = null; path = null; }
      document.documentElement.classList.remove('snake-on');
    }
    function draw(animate) {
      if (!mq.matches) { clear(); return; }
      var el = li.firstElementChild, sub = li.querySelector('.sub');
      li.classList.remove('flip');
      if (sub && li.getBoundingClientRect().right + 22 + sub.offsetWidth > window.innerWidth - 16) li.classList.add('flip');
      var flip = li.classList.contains('flip');
      var r = el.getBoundingClientRect(), sx = window.pageXOffset, sy = window.pageYOffset;
      var range = document.createRange(); range.selectNodeContents(title);
      var t = range.getBoundingClientRect();
      var left = r.left + sx, right = r.right + sx, y1 = r.top + sy + 34;
      var xv = flip ? left : right, xs = flip ? right : left;
      var yEnd = t.top + sy - 2, yMid = yEnd - 48, xEnd = t.left + sx + t.width * 0.57;
      if (yMid < y1 + 20) return;
      if (!svg) {
        svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'snake'); svg.setAttribute('aria-hidden', 'true');
        path = document.createElementNS(NS, 'path'); svg.appendChild(path);
        document.body.appendChild(svg);
      }
      var w = document.documentElement.scrollWidth;
      svg.setAttribute('width', w); svg.setAttribute('height', Math.ceil(yEnd + 4));
      path.setAttribute('d', 'M' + xs + ' ' + y1 + ' H' + xv + ' V' + yMid + ' H' + xEnd + ' V' + yEnd);
      document.documentElement.classList.add('snake-on');
      var len = path.getTotalLength();
      path.style.transition = 'none';
      path.style.strokeDasharray = len;
      if (animate && !rm.matches) {
        path.style.strokeDashoffset = len;
        path.getBoundingClientRect();                       // commit the hidden state
        path.style.transition = 'stroke-dashoffset 2.4s cubic-bezier(.55,.05,.25,1) .35s';
        path.style.strokeDashoffset = 0;
      } else {
        path.style.strokeDashoffset = 0;
      }
    }
    function start() { draw(first); first = false; }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else window.addEventListener('load', start);
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { draw(false); }, 120); });
  })();

  /* ---------- disco ball: turns slowly around its vertical axis ----------
     The photo is wrapped onto a sphere and rotated sideways, so the mirror tiles
     slide across and squash towards the edge like a real ball. */
  (function () {
    var balls = document.querySelectorAll('.ball');
    if (!balls.length) return;
    var rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var img = new Image();
    img.onload = function () {
      var W = img.naturalWidth, H = img.naturalHeight, src;
      try {
        var oc = document.createElement('canvas'); oc.width = W; oc.height = H;
        var octx = oc.getContext('2d'); octx.drawImage(img, 0, 0);
        src = octx.getImageData(0, 0, W, H).data;
      } catch (err) { return; }                       // keep the still photo if the canvas is blocked
      var cx = W / 2, cy = H / 2, rx = W / 2 - 1, ry = H / 2 - 1;
      var items = [];
      balls.forEach(function (el) {
        var size = Math.round(Math.max(el.clientWidth, 64) * 2);
        var cv = document.createElement('canvas'); cv.width = cv.height = size;
        cv.setAttribute('aria-hidden', 'true');
        el.appendChild(cv);
        items.push({ el: el, cv: cv, ctx: cv.getContext('2d'), size: size });
      });
      var HALF = Math.PI / 2, TAU = Math.PI * 2;
      function draw(it, ang) {
        var n = it.size, out = it.ctx.createImageData(n, n), o = out.data;
        var off = [-0.25, 0.25];                          // 2x2 samples per pixel keeps the tiles smooth
        for (var py = 0; py < n; py++) {
          for (var px = 0; px < n; px++) {
            var r = 0, g = 0, b = 0, a = 0, hits = 0;
            for (var k = 0; k < 4; k++) {
              var x = (px + 0.5 + off[k & 1]) / n * 2 - 1, y = 1 - (py + 0.5 + off[k >> 1]) / n * 2;
              var d = x * x + y * y;
              if (d > 1) continue;
              var z = Math.sqrt(1 - d);
              var lon = Math.atan2(x, z) + ang, lat = Math.asin(y);
              var t = (lon + HALF) % TAU; if (t < 0) t += TAU;
              var l2 = t < Math.PI ? t - HALF : 3 * HALF - t;    // mirrored, so there is no seam
              var sx = Math.round(cx + rx * Math.cos(lat) * Math.sin(l2));
              var sy = Math.round(cy - ry * Math.sin(lat));
              var si = (sy * W + sx) * 4;
              r += src[si]; g += src[si + 1]; b += src[si + 2]; a += src[si + 3]; hits++;
            }
            if (!hits) continue;
            var oi = (py * n + px) * 4;
            o[oi] = r / hits; o[oi + 1] = g / hits; o[oi + 2] = b / hits; o[oi + 3] = a / 4;
          }
        }
        it.ctx.putImageData(out, 0, 0);
      }
      var t0 = performance.now(), lastDraw = 0, raf = 0;
      function frame(t) {
        if (t - lastDraw > 40) {                       // about 25 frames a second
          lastDraw = t;
          var ang = ((t - t0) / 1000) / 36 * TAU;       // one turn every 36 seconds
          items.forEach(function (it) { draw(it, ang); });
        }
        raf = requestAnimationFrame(frame);
      }
      items.forEach(function (it) { draw(it, 0); it.el.style.backgroundImage = 'none'; });
      function motion() {
        if (rm.matches) { if (raf) cancelAnimationFrame(raf); raf = 0; }
        else if (!raf) { raf = requestAnimationFrame(frame); }
      }
      if (rm.addEventListener) rm.addEventListener('change', motion);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else motion();
      });
      motion();
    };
    img.src = 'assets/img/discoball.png';
  })();

  /* ---------- Vimeo embeds ----------
     Put the numeric Vimeo ID in data-vimeo="" on each .video in videos.html */
  document.querySelectorAll('.video[data-vimeo]').forEach(function (box) {
    var id = box.getAttribute('data-vimeo').trim();
    if (!id) return;
    var f = document.createElement('iframe');
    f.src = 'https://player.vimeo.com/video/' + encodeURIComponent(id) + '?dnt=1';
    f.title = box.getAttribute('data-title') || 'Video';
    f.loading = 'lazy';
    f.allow = 'fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    box.innerHTML = '';
    box.appendChild(f);
  });

  /* ---------- the 3D glass box on the homepage ---------- */
  var stage = document.querySelector('[data-stage]');
  if (!stage) return;
  var scene = stage.querySelector('[data-scene]');
  var video = stage.querySelector('video');
  var frostBox = stage.querySelector('[data-frost]');
  var frostInput = frostBox && frostBox.querySelector('input');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var rx = -12, ry = -30;          // resting angles (degrees)
  var vx = 0, vy = 0;              // spin velocity after a throw
  var dragging = false, lx = 0, ly = 0;
  var swayT = 0, last = 0, scale = 1, raf = 0;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function fit() {
    // size the cube to the space under the header text; centre it in the page on desktop
    var w = stage.clientWidth, h = stage.clientHeight;
    if (window.innerWidth > 860) {
      var zone = 280;                                   // header text area
      scale = clamp((h - zone - 30) / 740, 0.5, 1.15);
      scene.style.top = (zone + (h - zone) / 2) + 'px';
      if (frostBox) { frostBox.style.top = (zone + (h - zone) / 2) + 'px'; frostBox.style.left = (w / 2 + 390 * scale) + 'px'; }
    } else {
      scale = clamp((w * 0.92) / 620, 0.4, 1);
      scene.style.top = '50%';
      if (frostBox) { frostBox.style.left = ''; frostBox.style.top = ''; }
    }
    paint();
  }

  function paint() {
    var sx = reduce.matches ? 0 : Math.sin(swayT * 0.45) * 3;
    var sy = reduce.matches ? 0 : Math.sin(swayT * 0.6) * 10;
    scene.style.transform =
      'scale(' + scale.toFixed(3) + ') rotateX(' + (rx + sx).toFixed(2) +
      'deg) rotateY(' + (ry + sy).toFixed(2) + 'deg)';
  }

  function frame(t) {
    var dt = Math.min(0.05, (t - last) / 1000 || 0);
    last = t;
    if (!dragging) {
      if (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01) {
        ry += vx; rx = clamp(rx + vy, -85, 85);
        vx *= 0.94; vy *= 0.94;
      }
      if (!reduce.matches) swayT += dt;
    }
    paint();
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  if (frostInput) {
    frostInput.addEventListener('input', function () { stage.style.setProperty('--frost', frostInput.value); });
    ['pointerdown', 'keydown'].forEach(function (ev) {
      frostBox.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
  }

  stage.addEventListener('pointerdown', function (e) {
    dragging = true; lx = e.clientX; ly = e.clientY; vx = vy = 0;
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    start();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = (e.clientX - lx) * 0.45, dy = -(e.clientY - ly) * 0.45;
    lx = e.clientX; ly = e.clientY;
    ry += dx; rx = clamp(rx + dy, -85, 85);
    vx = dx; vy = dy;
    paint();
  });
  function release() { dragging = false; }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  stage.addEventListener('keydown', function (e) {
    var k = e.key, hit = true;
    if (k === 'ArrowLeft') ry -= 12;
    else if (k === 'ArrowRight') ry += 12;
    else if (k === 'ArrowUp') rx = clamp(rx + 8, -85, 85);
    else if (k === 'ArrowDown') rx = clamp(rx - 8, -85, 85);
    else hit = false;
    if (hit) { e.preventDefault(); paint(); }
  });

  function onMotionChange() {
    if (video) { if (reduce.matches) video.pause(); else video.play().catch(function () {}); }
    if (reduce.matches) { stop(); paint(); } else { start(); }
  }
  if (reduce.addEventListener) reduce.addEventListener('change', onMotionChange);
  window.addEventListener('resize', fit);

  fit();
  onMotionChange();
  if (!reduce.matches) start();
})();
