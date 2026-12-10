/* ==========================================================================
   PAPILLON · behaviour
   1. brand wiring      2. hero field (WebGL)      3. reveals
   4. top bar           5. enquiry form            6. housekeeping
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var BRAND = window.BRAND || {};
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. brand ---------- */
  function applyBrand() {
    var pal = BRAND.palette || {};
    Object.keys(pal).forEach(function (k) { doc.documentElement.style.setProperty(k, pal[k]); });

    [].slice.call(doc.querySelectorAll('[data-brand]')).forEach(function (el) {
      var key = el.getAttribute('data-brand');
      if (key === 'name' && BRAND.name) el.textContent = BRAND.name;
      if (key === 'legal' && BRAND.legal) el.textContent = BRAND.legal;
      if (key === 'phoneLabel' && BRAND.phoneLabel) el.textContent = BRAND.phoneLabel;
    });

    if (BRAND.name) {
      doc.title = BRAND.name + ' · Corporate gifting and branded merchandise';
    }

    if (BRAND.logoUrl) {
      [].slice.call(doc.querySelectorAll('.mark')).forEach(function (m) {
        m.innerHTML = '<img src="' + BRAND.logoUrl + '" alt="" style="width:100%;height:100%;object-fit:contain">';
      });
    }

    var emailEl = doc.getElementById('contactEmail');
    var phoneEl = doc.getElementById('contactPhone');
    var lineEmail = doc.getElementById('lineEmail');
    var phoneLabel = doc.getElementById('phoneLabel');
    if (emailEl) {
      if (BRAND.enquiryEmail) {
        emailEl.textContent = BRAND.enquiryEmail;
        emailEl.setAttribute('href', 'mailto:' + BRAND.enquiryEmail);
      } else if (lineEmail) {
        /* no address yet: one clear line, not a dead link */
        lineEmail.style.display = 'none';
        if (phoneLabel) phoneLabel.textContent = 'Enquiries';
      }
    }
    if (phoneEl && BRAND.phone) {
      phoneEl.textContent = BRAND.phone;
      phoneEl.setAttribute('href', 'tel:' + String(BRAND.phone).replace(/[^+\d]/g, ''));
    }

    var yr = doc.getElementById('yr');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  /* ---------- 2. hero field ---------- */
  /* A folded silk surface, mirrored on the centre line so it reads as a wing.
     Deliberately cheap: low internal resolution, three noise octaves, and it
     stops when the hero leaves the screen. */
  function initField() {
    var canvas = doc.getElementById('field');
    if (!canvas || REDUCE) return;
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
          || canvas.getContext('experimental-webgl');
    if (!gl) { canvas.style.display = 'none'; return; }

    var SCALE = 0.62;
    var DPR = Math.min(window.devicePixelRatio || 1, 1.25);

    var vs = [
      'attribute vec2 a;',
      'void main(){ gl_Position = vec4(a, 0.0, 1.0); }'
    ].join('\n');

    /* Folded silk behind the mark: long filaments flowing on a diagonal, low
       contrast, warm. Cheap by design so it can run at 60fps on a weak laptop. */
    var fs = [
      'precision mediump float;',
      'uniform vec2 uR;',
      'uniform float uT;',
      'uniform vec2 uP;',
      'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float n(vec2 p){',
      '  vec2 i = floor(p), f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = h(i), b = h(i + vec2(1.0, 0.0)), c = h(i + vec2(0.0, 1.0)), d = h(i + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'float fbm(vec2 p){',
      '  float v = 0.0, a = 0.5;',
      '  for (int i = 0; i < 3; i++){ v += a * n(p); p *= 2.03; a *= 0.5; }',
      '  return v;',
      '}',
      'void main(){',
      '  vec2 uv = gl_FragCoord.xy / uR;',
      '  vec2 p = uv - 0.5;',
      '  p.x *= uR.x / uR.y;',
      '  p *= 1.25;',
      '  p += vec2(uP.x, uP.y) * 0.045;',
      '  float t = uT * 0.045;',
      '  vec2 dir = normalize(vec2(0.82, -0.57));',
      '  float along = dot(p, dir);',
      '  float across = dot(p, vec2(-dir.y, dir.x));',
      '  float warp = fbm(vec2(along * 1.7 + t, across * 2.3 - t * 0.6));',
      '  float ridge = sin(across * 9.0 + warp * 6.5 + t * 3.0);',
      '  float fold = smoothstep(0.45, 1.0, 0.5 + 0.5 * ridge);',
      '  float filament = pow(abs(sin(across * 26.0 + warp * 9.0 + t * 4.0)), 34.0);',
      '  float veil = fbm(vec2(along * 0.8 - t * 0.4, across * 1.1));',
      '  float light = clamp(fold * 0.42 + filament * 0.30 + veil * 0.42, 0.0, 1.0);',
      '  float edge = smoothstep(1.05, 0.05, length(p * vec2(0.72, 1.0)));',
      '  light *= 0.35 + 0.65 * edge;',
      '  light *= mix(0.30, 1.0, smoothstep(0.02, 0.62, uv.x));',
      '  vec3 ink = vec3(0.059, 0.051, 0.047);',
      '  vec3 warm = vec3(0.145, 0.108, 0.079);',
      '  vec3 gold = vec3(0.843, 0.725, 0.549);',
      '  vec3 rose = vec3(0.478, 0.129, 0.188);',
      '  vec3 col = mix(ink, warm, smoothstep(0.05, 0.85, light));',
      '  col = col + gold * smoothstep(0.62, 1.0, light) * 0.16;',
      '  col = col + rose * smoothstep(0.80, 1.0, filament) * 0.07;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');

    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) { canvas.style.display = 'none'; return; }
    var prog = gl.createProgram();
    gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.style.display = 'none'; return; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var uR = gl.getUniformLocation(prog, 'uR');
    var uT = gl.getUniformLocation(prog, 'uT');
    var uP = gl.getUniformLocation(prog, 'uP');

    function size() {
      var w = Math.max(2, Math.round(canvas.clientWidth * SCALE * DPR));
      var h = Math.max(2, Math.round(canvas.clientHeight * SCALE * DPR));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uR, w, h);
      }
    }
    size();
    window.addEventListener('resize', size);

    var ptr = [0, 0], tx = 0, ty = 0;
    var mark = doc.getElementById('mark');
    window.addEventListener('pointermove', function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (mark && window.innerWidth > 820) {
        mark.style.setProperty('--mx', (-tx * 22).toFixed(1));
        mark.style.setProperty('--my', (-ty * 14).toFixed(1));
        mark.style.setProperty('--rot', (-tx * 2.6).toFixed(2));
      }
    }, { passive: true });

    var raf = null, running = false, t0 = performance.now();

    function draw() {
      ptr[0] += (tx - ptr[0]) * 0.05;
      ptr[1] += (ty - ptr[1]) * 0.05;
      gl.uniform1f(uT, (performance.now() - t0) / 1000);
      gl.uniform2f(uP, ptr[0], ptr[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (running) raf = requestAnimationFrame(draw);
    }
    function start() { if (!running) { running = true; raf = requestAnimationFrame(draw); } }
    function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = null; } }

    draw();

    var hero = doc.getElementById('hero');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && !doc.hidden) start(); else stop();
      }, { threshold: 0 }).observe(hero);
    } else {
      start();
    }
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stop(); else start();
    });
  }

  /* ---------- 3. reveals ---------- */
  function initReveals() {
    var items = [].slice.call(doc.querySelectorAll('.sect__head, .range__row, .card, .why__item, .step, .contact__head, .form, .why__wing'));
    items.forEach(function (el) {
      el.classList.add('reveal');
      if (!el.hasAttribute('data-i') && el.parentNode) {
        var sibs = [].slice.call(el.parentNode.children).filter(function (n) { return n.classList.contains('reveal'); });
        el.setAttribute('data-i', sibs.indexOf(el));
      }
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var idx = Number(el.getAttribute('data-i') || 0);
        el.style.transitionDelay = (Math.min(idx, 5) * 0.07) + 's';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });

    var wing = doc.querySelector('.why__wing');
    if (wing) {
      var wio = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { wing.classList.add('in'); wio.disconnect(); }
      }, { threshold: 0.25 });
      wio.observe(wing);
    }
  }

  /* ---------- 4. top bar ---------- */
  function initBar() {
    var bar = doc.getElementById('bar');
    if (!bar) return;
    var last = 0;
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      bar.classList.toggle('is-stuck', y > 24);
      last = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 5. enquiry form ---------- */
  function initForm() {
    var form = doc.getElementById('form');
    if (!form) return;
    var note = doc.getElementById('formNote');
    var tel = 'tel:' + String(BRAND.phone || '').replace(/[^+\d]/g, '');

    if (!BRAND.enquiryEmail && note) {
      note.textContent = 'Or call ' + BRAND.phone + '.';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var get = function (id) { var el = doc.getElementById(id); return el ? el.value.trim() : ''; };
      var name = get('f-name');
      if (!name) { doc.getElementById('f-name').focus(); return; }

      var body = [
        'Name: ' + name,
        'Company: ' + get('f-co'),
        'Needs: ' + get('f-need'),
        '',
        get('f-msg')
      ].join('\n');

      if (BRAND.enquiryEmail) {
        var subject = 'Papillon enquiry · ' + name + (get('f-co') ? ' · ' + get('f-co') : '');
        window.location.href = 'mailto:' + BRAND.enquiryEmail +
          '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      } else if (note) {
        note.textContent = 'Call ' + BRAND.phone + ' and we will take the brief from there.';
        window.location.href = tel;
      }
    });
  }

  /* ---------- 5b. springs ---------- */
  function initSprings() {
    var mark = doc.getElementById('mark');
    var hero = doc.getElementById('hero');

    /* the butterfly flutters when you go for the first button */
    if (mark && hero) {
      var flutter = function () {
        mark.classList.remove('is-flutter');
        void mark.offsetWidth;
        mark.classList.add('is-flutter');
        window.setTimeout(function () { mark.classList.remove('is-flutter'); }, 1900);
      };
      [].slice.call(hero.querySelectorAll('.btn')).forEach(function (b) {
        b.addEventListener('pointerenter', flutter);
      });
      hero.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.btn, a')) return;
        flutter();
      });
    }

    /* the wing beside the reasons rocks with the scroll */
    var wing = doc.querySelector('.why__wing');
    if (!wing) return;
    var last = window.scrollY || 0, cur = 0, raf = null;
    function tick() {
      raf = null;
      var y = window.scrollY || window.pageYOffset;
      var v = y - last;
      last = y;
      cur += (Math.max(-1, Math.min(1, v / 90)) - cur) * 0.35;
      wing.style.setProperty('--rock', (cur * 2.4).toFixed(2));
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }

  /* ---------- 6. boot ---------- */
  function boot() {
    applyBrand();
    initField();
    initReveals();
    initBar();
    initForm();
    initSprings();
    doc.body.classList.remove('is-loading');
    /* the entrance should never depend on a paint tick: mark it ready on the
       next frame, and again on a timer in case frames are throttled */
    var ready = function () { doc.body.classList.add('is-ready'); };
    requestAnimationFrame(ready);
    setTimeout(ready, 120);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
