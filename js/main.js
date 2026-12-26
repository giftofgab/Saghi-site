/* Saghi Ehteshamzadeh: site scripts (no dependencies) */
(function () {
  'use strict';

  /* ---------- dropdown menus ---------- */
  var subs = document.querySelectorAll('.has-sub');
  function closeAll(except) {
    subs.forEach(function (li) {
      if (li !== except) {
        li.classList.remove('open');
        li.querySelector('button').setAttribute('aria-expanded', 'false');
      }
    });
  }
  subs.forEach(function (li) {
    var btn = li.querySelector('button');
    btn.addEventListener('click', function () {
      var open = !li.classList.contains('open');
      closeAll(li);
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll(null);
  });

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
      var zone = 250;                                   // header text area
      scale = clamp((h - zone - 30) / 740, 0.5, 1.15);
      scene.style.top = (zone + (h - zone) / 2) + 'px';
    } else {
      scale = clamp((w * 0.92) / 620, 0.4, 1);
      scene.style.top = '50%';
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
