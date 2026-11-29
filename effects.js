/* 3D and depth effects for the portfolio.
   1. A rotating particle sphere (Three.js) that turns toward the mouse
   2. Orbit labels that shift at different depths with the mouse
   3. Project and skill cards that tilt in 3D with a light glare
   4. Soft scroll parallax on the background glows and the photo
   Everything switches off for people who prefer reduced motion,
   and the tilt and mouse effects switch off on touch screens. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  var visual = document.querySelector('.hero-visual');
  var canvas = document.getElementById('ai-sphere');

  var mouse = { x: 0, y: 0 };
  var smooth = { x: 0, y: 0 };
  var raf = 0;
  var visible = true;
  var sphere = null;

  /* ---------- Mouse position (laptops and desktops only) ---------- */
  if (!reduce && fine) {
    window.addEventListener('pointermove', function (e) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  /* ---------- 1. Particle sphere ---------- */
  function initSphere() {
    if (!canvas || !visual || !window.THREE) return null;
    var THREE = window.THREE;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (err) {
      return null; /* no WebGL: the original CSS sphere stays visible */
    }

    visual.classList.add('has-webgl');
    var size = canvas.clientWidth || 250;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10);
    camera.position.z = 3.6;

    var group = new THREE.Group();
    scene.add(group);

    /* Evenly spaced points on a sphere, blended from lilac to pink */
    var count = 1500;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var from = new THREE.Color(0xc4b5fd);
    var to = new THREE.Color(0xe879f9);
    var mix = new THREE.Color();
    for (var i = 0; i < count; i++) {
      var y = 1 - (i / (count - 1)) * 2;
      var r = Math.sqrt(1 - y * y);
      var theta = i * 2.399963229728653;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
      mix.copy(from).lerp(to, (y + 1) / 2);
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var points = new THREE.Points(geometry, new THREE.PointsMaterial({
      size: 0.028,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));

    /* A faint wireframe shell and a dark core give the sphere weight */
    var shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.98, 2),
      new THREE.MeshBasicMaterial({ color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.16 })
    );
    var core = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x120d20 })
    );

    group.add(core);
    group.add(shell);
    group.add(points);
    group.rotation.x = 0.25;

    function resize() {
      var s = canvas.clientWidth || 250;
      renderer.setSize(s, s, false);
    }
    window.addEventListener('resize', resize);

    return {
      render: function (t) {
        group.rotation.y = (reduce ? 0.8 : t * 0.00018) + smooth.x * 0.7;
        group.rotation.x = 0.25 + smooth.y * 0.4;
        renderer.render(scene, camera);
      }
    };
  }

  /* ---------- 2. Frame loop: sphere + depth on orbit labels ---------- */
  function frame(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    smooth.x += (mouse.x - smooth.x) * 0.06;
    smooth.y += (mouse.y - smooth.y) * 0.06;
    if (visual) {
      visual.style.setProperty('--px', smooth.x.toFixed(3));
      visual.style.setProperty('--py', smooth.y.toFixed(3));
    }
    if (sphere) sphere.render(t);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (!reduce && !raf) raf = requestAnimationFrame(frame);
  }

  sphere = initSphere();
  if (sphere && reduce) sphere.render(0); /* one still frame */

  if (visual && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start();
    }).observe(visual);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) start();
  });
  start();

  /* ---------- 3. Card tilt with glare ---------- */
  if (!reduce && fine) {
    var cards = document.querySelectorAll('.skill-card, .project-card');
    Array.prototype.forEach.call(cards, function (card) {
      card.classList.add('tilt');

      card.addEventListener('pointermove', function (e) {
        var box = card.getBoundingClientRect();
        var px = (e.clientX - box.left) / box.width;
        var py = (e.clientY - box.top) / box.height;
        var ry = (px - 0.5) * 12;
        var rx = (0.5 - py) * 10;
        card.style.transition = 'transform .12s ease-out, border-color .25s';
        card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });

      card.addEventListener('pointerleave', function () {
        card.style.transition = 'transform .5s ease, border-color .25s';
        card.style.transform = '';
      });
    });
  }

  /* ---------- 3b. Profile photo: 3D tilt, glare and inner depth shift ---------- */
  var photo = document.querySelector('.hero-photo');
  if (photo && !reduce && fine) {
    photo.addEventListener('pointermove', function (e) {
      var box = photo.getBoundingClientRect();
      var px = (e.clientX - box.left) / box.width;
      var py = (e.clientY - box.top) / box.height;
      photo.style.transition = 'transform .12s ease-out';
      photo.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 14).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 16).toFixed(2) + 'deg)';
      photo.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      photo.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      photo.style.setProperty('--ix', ((px - 0.5) * 2).toFixed(3));
      photo.style.setProperty('--iy', ((py - 0.5) * 2).toFixed(3));
    });
    photo.addEventListener('pointerleave', function () {
      photo.style.transition = 'transform .6s ease';
      photo.style.transform = '';
      photo.style.setProperty('--ix', '0');
      photo.style.setProperty('--iy', '0');
    });
  }

  /* ---------- 4. Scroll parallax ---------- */
  if (!reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        root.style.setProperty('--sy', String(window.scrollY));
        ticking = false;
      });
    }, { passive: true });
  }
})();