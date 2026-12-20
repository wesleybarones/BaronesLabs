(function () {
  'use strict';
  var SR = window.SR;

  // Ao atualizar a página ela volta para o topo. O navegador tentava voltar ao ponto onde a pessoa
  // estava, mas a página muda de altura enquanto carrega (menu, vídeos, vidro) e caía em outro lugar.
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'reload') {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      window.scrollTo(0, 0);
      window.addEventListener('load', function () { window.scrollTo(0, 0); });
    }
  } catch (e) {}
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Dados fixos (endereço, dias, WhatsApp) vindos de menu.js
  function fillData() {
    document.querySelectorAll('[data-cta="whatsapp"]').forEach(function (a) { a.href = SR.WHATSAPP; });
    document.querySelectorAll('[data-cta="academy"]').forEach(function (a) { a.href = SR.ACADEMY_WHATSAPP; });
    document.querySelectorAll('[data-address]').forEach(function (el) { el.textContent = SR.ADDRESS; });
    document.querySelectorAll('[data-city]').forEach(function (el) { el.textContent = SR.CITY; });
    document.querySelectorAll('[data-days]').forEach(function (el) { el.textContent = SR.DAYS; });
    var map = document.querySelector('[data-map]');
    if (map) map.src = 'https://www.google.com/maps?q=' + encodeURIComponent(SR.ADDRESS + ', Barra da Tijuca, Rio de Janeiro') + '&output=embed';
    var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'HairSalon',
      name: 'Studio Suelen Romão Barra', telephone: '+55 21 97109-4507',
      image: 'https://suelen-romao-barra.vercel.app/assets/img/compartilhar-cabelos.jpg',
      address: { '@type': 'PostalAddress', streetAddress: SR.ADDRESS, addressLocality: 'Rio de Janeiro', addressRegion: 'RJ', addressCountry: 'BR' },
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Wednesday', 'Friday', 'Saturday'] }],
      sameAs: ['https://www.instagram.com/suelenromaobarra/', 'https://www.instagram.com/suelenromao_/']
    });
    document.head.appendChild(ld);
  }

  function renderMenu(container, menu) {
    container.innerHTML = menu.map(function (cat, i) {
      var num = String(i + 1).padStart(2, '0');
      var range = cat.items.length === 1 ? cat.items[0].price : cat.items.length + ' serviços';
      var items = cat.items.map(function (it) {
        return '<li><span class="item__name">' + esc(it.name) + '</span><span class="item__dots"></span><span class="item__price">' + esc(it.price) + '</span></li>';
      }).join('');
      var notes = (cat.notes || []).map(function (n) { return '<p class="note">' + esc(n) + '</p>'; }).join('');
      var brands = cat.brands ? '<p class="brands">' + esc(cat.brands) + '</p>' : '';
      return '<div class="cat-wrap' + (cat.featured ? ' is-featured' : '') + '">' +
        '<button class="cat" type="button" aria-expanded="false" aria-controls="cat-' + cat.id + '">' +
          '<span class="cat__num">' + num + '</span>' +
          '<span class="cat__title">' + esc(cat.title) + (cat.featured ? ' <span class="badge">Destaque</span>' : '') + '</span>' +
          '<span class="cat__range">' + esc(range) + '</span>' +
          '<span class="cat__icon" aria-hidden="true"></span>' +
        '</button>' +
        '<div class="cat__panel" id="cat-' + cat.id + '" hidden>' + brands + '<ul class="items">' + items + '</ul>' + notes + '</div>' +
      '</div>';
    }).join('');

    container.addEventListener('click', function (e) {
      // Com o vidro carregado, quem abre e fecha as categorias é o acordeão de vidro.
      if (container.classList.contains('menu__list--glass')) return;
      var btn = e.target.closest('button.cat');
      if (!btn) return;
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = open;
    });
  }

  // Vídeos mudos: tocam quando aparecem na tela, pausam quando saem
  function initAmbientVideos() {
    var hero = document.querySelector('#topo video');
    var ambient = Array.prototype.slice.call(document.querySelectorAll('.reel video, .insta__video'));
    if (reduceMotion) {
      hero.removeAttribute('autoplay'); hero.pause();
      return;
    }
    hero.play().catch(function () {});
    // Colunas extras do topo: só no computador (quando estão visíveis)
    var wide = window.matchMedia('(min-width: 900px)');
    function heroExtras() {
      document.querySelectorAll('.hero__video--extra').forEach(function (v) {
        if (wide.matches) {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          v.play().catch(function () {});
        } else { v.pause(); }
      });
    }
    heroExtras();
    if (wide.addEventListener) wide.addEventListener('change', heroExtras);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          if (v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
          v.play().catch(function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.25 });
    ambient.forEach(function (v) { io.observe(v); });
  }

  // Player com som (um vídeo por vez)
  function initPlayer() {
    var dlg = document.getElementById('player');
    var video = dlg.querySelector('video');
    var title = dlg.querySelector('.player__title');
    var paused = [];

    function open(src, poster, label) {
      paused = [];
      document.querySelectorAll('video').forEach(function (v) {
        if (v !== video && !v.paused) { v.pause(); paused.push(v); }
      });
      video.src = src; video.poster = poster || ''; video.muted = false;
      title.textContent = label || '';
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      video.play().catch(function () {});
    }
    function close() {
      video.pause();
      if (dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); }
    }
    dlg.addEventListener('close', function () {
      video.pause();
      if (!reduceMotion) paused.forEach(function (v) { v.play().catch(function () {}); });
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) close();
    });
    // Delegado: o botão "Assistir à história" é trocado pelo de vidro depois que a página abre.
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.reel, .reel-open');
      if (b) open(b.dataset.src, b.dataset.poster, b.dataset.title);
    });
  }

  function splitWords(el) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.style.setProperty('--i', n++); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1) { walk(child); }
      });
    })(el);
    el.classList.add('split');
  }

  function initReveal() {
    document.querySelectorAll('h2.title, .academy__title').forEach(splitWords);
    document.querySelectorAll('.gallery img').forEach(function (img, i) { img.style.setProperty('--i', i); });
    document.querySelectorAll('#menu-list .cat-wrap').forEach(function (row, i) { row.style.setProperty('--i', i); });
    var els = document.querySelectorAll('.reveal, .split, .curtain, .gallery, #menu-list');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    // Uma foto ainda fechada pela cortina não conta como visível; observamos o bloco em volta dela.
    var targets = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        (targets.get(en.target) || []).forEach(function (t) { t.classList.add('is-in'); });
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) {
      var watch = el.classList.contains('curtain') ? el.parentElement : el;
      if (!targets.has(watch)) targets.set(watch, []);
      targets.get(watch).push(el);
      io.observe(watch);
    });
  }

  function initParallax() {
    var fig = document.querySelector('.intro__photo');
    var layer = document.querySelector('.intro__parallax');
    if (!fig || !layer || reduceMotion) return;
    var ticking = false;
    function update() {
      ticking = false;
      var r = fig.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var progress = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      progress = Math.max(-1, Math.min(1, progress));
      layer.style.transform = 'translate3d(0,' + (progress * r.height * 0.09).toFixed(1) + 'px,0)';
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  function initMarquee() {
    var track = document.querySelector('.marquee__track');
    if (track) track.innerHTML += track.innerHTML; // duplica para o loop contínuo
  }

  function initNav() {
    var nav = document.getElementById('nav');
    var onScroll = function () { nav.classList.toggle('is-solid', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  fillData();
  renderMenu(document.getElementById('menu-list'), SR.MENU);
  function initIntro() {
    var root = document.documentElement;
    var el = document.querySelector('.opening');
    if (!el || !root.classList.contains('opening-on')) { if (el) el.remove(); return; }
    try { sessionStorage.setItem('sr-intro', '1'); } catch (e) {}
    var bar = el.querySelector('.opening__bar span');
    var count = el.querySelector('.opening__count');
    var DURATION = 1900, start = null, done = false;
    function finish() {
      if (done) return; done = true;
      count.textContent = '100'; bar.style.width = '100%';
      el.classList.add('is-leaving');
      setTimeout(function () { root.classList.remove('opening-on'); el.remove(); }, 1000);
    }
    function frame(t) {
      if (done) return;
      if (start === null) start = t;
      var k = Math.min((t - start) / DURATION, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      count.textContent = String(Math.round(eased * 100));
      bar.style.width = (eased * 100) + '%';
      if (k < 1) requestAnimationFrame(frame); else setTimeout(finish, 250);
    }
    requestAnimationFrame(frame);
    el.addEventListener('click', finish);
  }

  function initOffline() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    }
  }

  initIntro();
  initMarquee();
  initNav();
  initReveal();
  initParallax();
  initOffline();
  initAmbientVideos();
  initPlayer();

  // O vidro é desenhado pela placa de vídeo. Sem uma de verdade (WebGL feito no processador, como
  // em aparelhos fracos e nos robôs de teste de velocidade), ele travaria a página: fica o visual normal.
  function hasRealGpu() {
    try {
      if (!('WebGL2RenderingContext' in window)) return false;
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return false;
      var gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return false;
      var info = gl.getExtension('WEBGL_debug_renderer_info');
      var name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    } catch (e) { return false; }
  }

  // Vidro líquido (botões, menu de serviços e menu do topo): carrega só depois que a página abriu,
  // em um momento livre, e só em aparelhos com WebGL2. Sem ele o site fica com o visual normal.
  function initGlass() {
    // ?vidro=1 força o vidro (para conferir em qualquer aparelho).
    if (!/[?&]vidro=1/.test(location.search) && !hasRealGpu()) return;
    var load = function () {
      var s = document.createElement('script');
      s.type = 'module'; s.src = '/vidro/glass.js';
      document.head.appendChild(s);
    };
    var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 200); };
    var start = function () { idle(load, { timeout: 2500 }); };
    if (document.readyState === 'complete') start(); else addEventListener('load', start);
  }
  initGlass();
})();
