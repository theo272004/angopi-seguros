(function () {
  'use strict';

  var WHATSAPP = '573013631792';

  // Portada: el recorte y la línea se muestran cuando foto y recorte cargaron; la foto de fondo no espera
  Array.prototype.forEach.call(document.querySelectorAll('[data-juntas]'), function (caja) {
    var fotos = Array.prototype.slice.call(caja.querySelectorAll('img'));
    var lista = function () { caja.classList.add('is-lista'); };
    Promise.all(fotos.map(function (f) {
      return new Promise(function (ok) {
        var fin = function () { (f.decode ? f.decode() : Promise.resolve()).then(ok, ok); };
        if (f.complete) { fin(); } else { f.addEventListener('load', fin); f.addEventListener('error', ok); }
      });
    })).then(lista);
  });

  // Navegación flotante: cambia de estilo al dejar el marco oscuro
  var header = document.querySelector('.nav-shell');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Menú móvil
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('menu-movil');
  if (toggle && panel) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      panel.hidden = !open;
      document.body.classList.toggle('nav-open', open);
      if (open) {
        var first = panel.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      }
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
    });
  }

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };

  // Bloques que suben 32 px y aparecen; los hermanos entran uno tras otro
  var reveals = document.querySelectorAll('.reveal');
  var showAll = function () { Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-in'); }); };
  if ('IntersectionObserver' in window && !calm) {
    var answered = false;
    // Si el navegador no llega a responder (pestaña sin dibujar), el contenido se muestra igual
    window.setTimeout(function () { if (!answered) showAll(); }, 2500);
    var seen = new IntersectionObserver(function (entries) {
      answered = true;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('reveal'); });
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 4) * 90 + 'ms';
        el.classList.add('is-in');
        seen.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    Array.prototype.forEach.call(reveals, function (el) { seen.observe(el); });
  } else {
    showAll();
  }

  // Manifiesto que se enciende palabra por palabra al bajar
  each('[data-manifesto]', function (el) {
    var text = el.textContent.trim();
    var accentFrom = text.indexOf(el.getAttribute('data-accent') || 'Bienvenido');
    var pos = 0;
    el.innerHTML = text.split(' ').map(function (word) {
      var accent = accentFrom >= 0 && pos >= accentFrom;
      pos += word.length + 1;
      return '<span class="w' + (accent ? ' w--accent' : '') + '">' + word + '</span>';
    }).join(' ').replace(/ (<span class="w[^"]*">[^<]*<\/span>)$/, ' $1');
    var words = el.querySelectorAll('.w');
    var paint = function () {
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = calm ? 1 : Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0), 1);
      var lit = Math.round(p * words.length);
      Array.prototype.forEach.call(words, function (w, i) { w.classList.toggle('on', i < lit); });
    };
    paint();
    window.addEventListener('scroll', function () { window.requestAnimationFrame(paint); }, { passive: true });
  });

  // Preguntas que se abren y se cierran con suavidad; solo una abierta a la vez
  var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  var slide = function (d, from, to, done) {
    if (calm || !d.animate) { if (done) done(); return; }
    var a = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 420, easing: EASE });
    a.onfinish = function () { if (done) done(); };
  };
  var closeItem = function (d) {
    var from = d.offsetHeight;
    d.open = false;
    var to = d.offsetHeight;
    d.open = true;
    d.classList.add('is-closing');
    slide(d, from, to, function () { d.open = false; d.classList.remove('is-closing'); });
  };
  var openItem = function (d) {
    var from = d.offsetHeight;
    d.open = true;
    var to = d.offsetHeight;
    slide(d, from, to);
    var body = d.querySelector('.acc__body');
    if (body && body.animate && !calm) body.animate({ opacity: [0, 1], transform: ['translateY(-8px)', 'none'] }, { duration: 420, easing: EASE });
  };
  each('.acc', function (acc) {
    var items = acc.querySelectorAll('details');
    Array.prototype.forEach.call(items, function (d) {
      d.querySelector('summary').addEventListener('click', function (e) {
        e.preventDefault();
        if (d.open && !d.classList.contains('is-closing')) { closeItem(d); return; }
        Array.prototype.forEach.call(items, function (other) { if (other !== d && other.open) closeItem(other); });
        openItem(d);
      });
    });
  });

  // ¿Por qué elegir?: cada punto que se abre cambia la foto de la casita, y los puntos pasan solos: 1, 2, 3, 4 y vuelve al 1
  var why = document.querySelector('#por-que .why');
  var whyItems = why ? Array.prototype.slice.call(why.querySelectorAll('.acc details')) : [];
  if (whyItems.length > 1) {
    var whyPhotos = Array.prototype.slice.call(why.querySelectorAll('.house img'));
    var whyList = why.querySelector('.acc');
    var WHY_TIME = 6000;
    var whyAt = 0, whyTimer = 0, whySeen = false, whyHover = false;
    var whyPhoto = function (i) {
      if (!whyPhotos[i] || whyPhotos[i].classList.contains('is-on')) return;
      whyPhotos.forEach(function (img, k) {
        img.classList.toggle('is-prev', img.classList.contains('is-on'));
        img.classList.toggle('is-on', k === i);
      });
    };
    var whyPlay = function () {
      clearTimeout(whyTimer);
      if (calm || !whySeen || whyHover || document.hidden) return;
      whyTimer = setTimeout(function () {
        // Si alguien va con el teclado, se espera a que salga de la lista
        if (whyList.querySelector('summary:focus-visible')) { whyPlay(); return; }
        var next = (whyAt + 1) % whyItems.length;
        whyItems.forEach(function (d) { if (d.open && !d.classList.contains('is-closing')) closeItem(d); });
        openItem(whyItems[next]);
        whyAt = next;
        whyPhoto(next);
        whyPlay();
      }, WHY_TIME);
    };
    whyItems.forEach(function (d, i) {
      d.querySelector('summary').addEventListener('click', function () {
        if (d.open && !d.classList.contains('is-closing')) { whyAt = i; whyPhoto(i); }
        whyPlay();
      });
    });
    // Todos los textos miden lo mismo: al cambiar de punto, la página no se mueve
    var whyLevel = function () {
      var bodies = whyItems.map(function (d) { return d.querySelector('.acc__body'); });
      var open = whyItems.map(function (d) { return d.open; });
      bodies.forEach(function (b) { b.style.minHeight = ''; });
      whyItems.forEach(function (d) { d.open = true; });
      var max = Math.max.apply(null, bodies.map(function (b) { return b.offsetHeight; }));
      whyItems.forEach(function (d, i) { d.open = open[i]; });
      bodies.forEach(function (b) { b.style.minHeight = max + 'px'; });
    };
    var whyWidth = window.innerWidth;
    whyLevel();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(whyLevel);
    window.addEventListener('resize', function () {
      if (window.innerWidth === whyWidth) return;
      whyWidth = window.innerWidth;
      whyLevel();
    });
    // Se detiene mientras se lee con el cursor encima de la lista, fuera de la pantalla o en otra pestaña
    whyList.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { whyHover = true; whyPlay(); } });
    whyList.addEventListener('pointerleave', function () { whyHover = false; whyPlay(); });
    document.addEventListener('visibilitychange', whyPlay);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        whySeen = entries[entries.length - 1].isIntersecting;
        whyPlay();
      }, { threshold: 0.35 }).observe(why);
    }
  }

  // Carrusel de servicios: pestañas Personas / Empresas y flechas
  var services = document.querySelector('.services');
  if (services) {
    var bar = services.querySelector('.services__bar');
    var tabs = Array.prototype.slice.call(services.querySelectorAll('[role="tab"]'));
    var arrows = services.querySelectorAll('.arrow');
    var current = function () { return document.getElementById(services.querySelector('[aria-selected="true"]').getAttribute('aria-controls')).querySelector('.track'); };
    var updateArrows = function () {
      var t = current();
      arrows[0].disabled = t.scrollLeft < 8;
      arrows[1].disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 8;
    };
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      current().scrollLeft = 0;
      updateArrows();
    };
    bar.hidden = false;
    document.documentElement.classList.add('has-tabs');
    select(tabs[0]);
    tabs.forEach(function (t) { t.addEventListener('click', function () { select(t); }); });
    bar.querySelector('[role="tablist"]').addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      e.preventDefault();
      select(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true);
    });
    Array.prototype.forEach.call(arrows, function (a) {
      a.addEventListener('click', function () {
        var t = current();
        var card = t.querySelector('li');
        var step = card ? card.offsetWidth + parseFloat(getComputedStyle(t).columnGap || 16) : 300;
        t.scrollBy({ left: Number(a.getAttribute('data-dir')) * step * 2, behavior: calm ? 'auto' : 'smooth' });
      });
    });
    each('.services .track', function (t) { t.addEventListener('scroll', updateArrows, { passive: true }); });
    window.addEventListener('resize', updateArrows);

    // Avance automático y lento: de derecha a izquierda y, al llegar al final, de vuelta.
    // Se pausa con el mouse sobre «Más información» o mientras la persona lo usa, y retoma solo.
    if (!calm) {
      var SPEED = 24; // píxeles por segundo
      var stage = services.querySelector('.services__stage');
      var dir = 1, pos = 0, last = 0, pausedUntil = 0, hovering = false;
      var hold = function (ms) { pausedUntil = performance.now() + ms; services.classList.remove('is-auto'); };
      var tick = function (now) {
        var t = current();
        var dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
        last = now;
        var box = stage.getBoundingClientRect();
        var onScreen = box.bottom > 0 && box.top < window.innerHeight;
        if (onScreen && !hovering && !document.hidden && now > pausedUntil) {
          if (!services.classList.contains('is-auto')) { services.classList.add('is-auto'); pos = t.scrollLeft; }
          var max = t.scrollWidth - t.clientWidth;
          pos += dir * SPEED * dt;
          if (pos >= max) { pos = max; dir = -1; } else if (pos <= 0) { pos = 0; dir = 1; }
          t.scrollLeft = pos;
        }
        window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
      // Solo se detiene cuando la persona lleva el mouse a «Más información». Se miran solo los
      // movimientos reales: si el botón pasa por debajo de un mouse quieto, el carrusel sigue
      // (antes se quedaba parado ahí hasta que se moviera el mouse).
      stage.addEventListener('mousemove', function (e) {
        if (!e.movementX && !e.movementY) return;
        var onCta = !!e.target.closest('.svc__cta');
        if (onCta !== hovering) { hovering = onCta; if (onCta) services.classList.remove('is-auto'); }
      });
      stage.addEventListener('mouseleave', function () { hovering = false; });
      stage.addEventListener('focusin', function () { hold(8000); });
      ['pointerdown', 'touchstart'].forEach(function (ev) {
        stage.addEventListener(ev, function () { hold(6000); }, { passive: true });
      });
      // La rueda solo cuenta si se desliza de lado; bajar por la página encima del carrusel no lo pausa
      stage.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) hold(6000);
      }, { passive: true });
      tabs.forEach(function (t) { t.addEventListener('click', function () { dir = 1; pos = 0; hold(1200); }); });
    }

    // Los enlaces del menú (Personas, Empresas, Arrendamiento) abren la pestaña correcta
    var openFromHash = function (hash) {
      var target = hash && document.getElementById(hash.slice(1));
      if (!target || !services.contains(target)) return false;
      var panel = target.closest('[role="tabpanel"]');
      select(document.getElementById(panel.getAttribute('aria-labelledby')));
      if (target.tagName === 'LI') {
        var t = panel.querySelector('.track');
        t.scrollLeft = target.offsetLeft - t.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft);
      }
      services.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
      return true;
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="#"]');
      if (!a) return;
      var hash = a.getAttribute('href').slice(a.getAttribute('href').indexOf('#'));
      if (openFromHash(hash)) { e.preventDefault(); history.replaceState(null, '', hash); }
    });
    if (location.hash) openFromHash(location.hash);
  }

  // Seguros de la home: tocar cualquier parte de la tarjeta lleva a ese seguro en su página
  each('.track .svc', function (card) {
    var cta = card.querySelector('.svc__cta');
    if (!cta) return;
    card.style.cursor = 'pointer';
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      window.location.href = cta.href;
    });
  });

  // Cotizador de SURA: solo se le cambia el aspecto para que sea de la familia de Angopi.
  // Campos, datos y conexión siguen siendo los del proveedor. Si algo falla aquí, el cotizador funciona igual.
  var quoter = document.querySelector('arriendy-quoter');
  if (quoter) {
    var QUOTER_CSS = ":host, .quoter-root, .quoter-root * { font-family: \"Plus Jakarta Sans\", ui-sans-serif, system-ui, sans-serif !important; } .card { background: #fff !important; box-shadow: none !important; border: 0 !important; } .card-title { font-family: \"Plus Jakarta Sans\", sans-serif !important; font-weight: 800 !important; color: #0a0a0c !important; } .card-subtitle, .label-count, .version-text { color: #474a52 !important; } label, .cb-label { color: #0a0a0c !important; } .form-control { color: #0a0a0c !important; border-color: #d6d6dc !important; border-radius: 14px !important; } .form-control:focus { border-color: #418ef2 !important; box-shadow: 0 0 0 4px rgba(65, 142, 242, .15) !important; } .form-control::placeholder { color: #6b6f78 !important; } .btn { border-radius: 999px !important; font-weight: 600 !important; transition: background-color .2s, color .2s, border-color .2s !important; } /* En este cotizador, btn-secondary es la opción elegida y btn-neutral la que no */ .btn-secondary { background: #418ef2 !important; border-color: #418ef2 !important; color: #fff !important; } .btn-neutral { background: #fff !important; border-color: #d6d6dc !important; color: #3a3c42 !important; } .btn-neutral:hover { border-color: #418ef2 !important; color: #418ef2 !important; } .btn-primary { background: #418ef2 !important; border-color: #418ef2 !important; color: #fff !important; } .btn-primary:hover { background: #418ef2 !important; } .circle { background: #d6d6dc !important; color: #fff !important; } .circle.active { background: #418ef2 !important; color: #fff !important; } .line { background: #d6d6dc !important; } .link, a { color: #418ef2 !important; } .cb-box { border-color: #d6d6dc !important; border-radius: 6px !important; } input:checked + .cb-box, .cb-box.checked, .cb-box.active { background: #418ef2 !important; border-color: #418ef2 !important; } .modal-backdrop { background: rgba(10, 10, 12, .45) !important; } .modal-container { max-width: 460px !important; border-radius: 28px !important; } .modal-content { display: block !important; min-height: 0 !important; padding: 32px !important; } .image-section { display: none !important; } .content-section { padding: 0 !important; } .modal-container h2 { font-family: \"Plus Jakarta Sans\", sans-serif !important; font-weight: 800 !important; color: #0a0a0c !important; padding-right: 36px; } .modal-container p { color: #474a52 !important; } .modal-container strong { color: #0a0a0c !important; } .close-button { background: #418ef2 !important; } .spinner { border-top-color: #418ef2 !important; } /* Última fila: el aviso de datos ocupa el espacio libre y el botón va a su lado, sin el hueco del proveedor */ .row.mt-5 { align-items: center !important; row-gap: 16px; } .row.mt-5 > .offset-3 { margin-left: 0 !important; flex: 0 0 auto !important; max-width: none !important; width: auto !important; min-width: 190px; } .cb-label { align-items: center !important; gap: 12px !important; font-size: 14px !important; line-height: 1.5 !important; } /* Número de versión del proveedor: no le sirve al cliente y en el celular quedaba encima de «Continuar» */ .version-text { display: none !important; }";
    var tries = 0;
    var dress = function () {
      if (quoter.shadowRoot) {
        var style = document.createElement('style');
        style.textContent = QUOTER_CSS;
        quoter.shadowRoot.appendChild(style);
        reveal();
        return;
      }
      if (++tries < 300) window.setTimeout(dress, 50);
    };
    // Se muestra solo cuando ya está pintado y vestido: así no se ve saltar ni cambiar de aspecto
    var box = quoter.closest('.quoter');
    var shown = false;
    var show = function () { if (!shown && box) { shown = true; box.classList.add('is-ready'); window.setTimeout(function () { var wait = box.querySelector('.quoter__wait'); if (wait) wait.remove(); }, 500); } };
    var reveal = function () {
      var waits = 0;
      var check = function () {
        if (quoter.shadowRoot.querySelector('.card') || ++waits > 100) { window.setTimeout(show, 350); return; } // los colores de Angopi terminan de aplicarse debajo de la copia
        window.setTimeout(check, 50);
      };
      check();
    };
    window.setTimeout(show, 8000);
    dress();
  }

  // Nuestra historia: cada punto se enciende al pasar por él
  var steps = document.querySelectorAll('.timeline li');
  if (steps.length) {
    var lightSteps = function () {
      var line = window.innerHeight * 0.72;
      Array.prototype.forEach.call(steps, function (li) {
        li.classList.toggle('is-on', calm || li.getBoundingClientRect().top < line);
      });
    };
    lightSteps();
    window.addEventListener('scroll', lightSteps, { passive: true });
    window.addEventListener('resize', lightSteps);
  }

  // Cifras que cuentan desde cero
  if ('IntersectionObserver' in window && !calm) {
    var counter = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var end = parseInt(el.getAttribute('data-count'), 10);
        var t0 = null;
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min((t - t0) / 1200, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
          if (k < 1) window.requestAnimationFrame(step);
        };
        el.textContent = '0';
        window.requestAnimationFrame(step);
        counter.unobserve(el);
      });
    }, { threshold: 0.6 });
    each('[data-count]', function (el) { counter.observe(el); });
  }

  // Ninguna línea termina con una palabra sola
  var WIDOW = 'p, li, h1, h2, h3, blockquote, cite, summary, figcaption, .list__title, .door__text, .door__title, .svc__title';
  each(WIDOW, function (el) {
    if (el.querySelector(WIDOW) || el.hasAttribute('data-manifesto') || el.closest('.jump')) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var last = null;
    var node;
    while ((node = walker.nextNode())) if (node.nodeValue.trim()) last = node;
    if (!last) return;
    var text = last.nodeValue.replace(/\s+$/, '');
    var i = text.lastIndexOf(' ');
    if (i > 0) last.nodeValue = text.slice(0, i) + ' ' + last.nodeValue.slice(i + 1);
  });

  // Barra de seguros: el que se elige queda marcado en azul
  var saltos = document.querySelectorAll('.jump-link');
  Array.prototype.forEach.call(saltos, function (a) {
    a.addEventListener('click', function () {
      Array.prototype.forEach.call(saltos, function (b) { b.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
    });
  });

  // Barra de seguros: si no caben todos, se reparten en grupos completos que llenan el ancho.
  // Cada flecha pasa un grupo: ningún nombre queda cortado ni un seguro solo.
  each('.jump-bar .jump', function (lista) {
    var items = Array.prototype.slice.call(lista.children);
    var caja = document.createElement('div');
    caja.className = 'jump-wrap';
    var paginas = 1;
    var anchoVentana = 0;
    var pagina = function () { return Math.min(paginas - 1, Math.max(0, Math.round(lista.scrollLeft / (lista.clientWidth || 1)))); };
    var flecha = function (lado, nombre, trazo) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jump-arrow';
      b.setAttribute('aria-label', nombre);
      b.innerHTML = '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + trazo + '"/></svg></span>';
      b.addEventListener('click', function () { lista.scrollTo({ left: (pagina() + lado) * lista.clientWidth, behavior: calm ? 'auto' : 'smooth' }); });
      return b;
    };
    var antes = flecha(-1, 'Ver los seguros anteriores', 'm15 18-6-6 6-6');
    var despues = flecha(1, 'Ver más seguros', 'm9 18 6-6-6-6');
    lista.parentNode.insertBefore(caja, lista);
    caja.appendChild(antes);
    caja.appendChild(lista);
    caja.appendChild(despues);
    var estado = function () {
      antes.disabled = pagina() === 0;
      despues.disabled = pagina() === paginas - 1;
    };
    // Reparte en n grupos seguidos lo más parejos posible; null si alguno no cabe o queda de a uno
    var repartir = function (anchos, n, total) {
      var mejor = null;
      var probar = function (desde, faltan, cortes, lleno) {
        if (mejor && lleno >= mejor.lleno) return;
        if (!faltan) { if (desde === anchos.length) mejor = { lleno: lleno, cortes: cortes }; return; }
        var suma = 0;
        for (var k = desde; k < anchos.length; k++) {
          suma += anchos[k];
          if (suma > total) break;
          if (k > desde) probar(k + 1, faltan - 1, cortes.concat([[desde, k + 1, suma]]), Math.max(lleno, suma));
        }
      };
      probar(0, n, [], 0);
      return mejor && mejor.cortes;
    };
    var medir = function () {
      var actual = pagina();
      caja.classList.remove('is-larga');
      items.forEach(function (li) { li.style.flex = ''; li.classList.remove('is-inicio'); });
      paginas = 1;
      if (lista.scrollWidth > lista.clientWidth + 1) {
        caja.classList.add('is-larga', 'is-midiendo');
        // Un nombre largo puede ir en dos líneas, pero sin partir palabras
        var anchos = items.map(function (li) {
          li.style.flex = '0 0 max-content';
          var linea = li.getBoundingClientRect().width;
          li.style.flex = '0 0 min-content';
          var palabra = li.getBoundingClientRect().width;
          return Math.max(44, Math.ceil(linea > 96 ? Math.max(palabra, linea * 0.62) : linea) + 2);
        });
        caja.classList.remove('is-midiendo');
        var total = lista.clientWidth;
        var grupos = null;
        for (var n = 2; n <= items.length / 2 && !grupos; n++) grupos = repartir(anchos, n, total);
        if (grupos) {
          paginas = grupos.length;
          grupos.forEach(function (g) {
            var extra = (total - g[2]) / (g[1] - g[0]);
            for (var k = g[0]; k < g[1]; k++) items[k].style.flex = '0 0 ' + (anchos[k] + extra).toFixed(3) + 'px';
            items[g[0]].classList.add('is-inicio');
          });
        } else {
          items.forEach(function (li) { li.style.flex = ''; });
          paginas = Math.ceil(lista.scrollWidth / total);
        }
        lista.scrollLeft = Math.min(actual, paginas - 1) * total;
      }
      estado();
    };
    medir();
    lista.addEventListener('scroll', estado, { passive: true });
    // En el celular la ventana cambia de alto al bajar: solo importa el ancho
    window.addEventListener('resize', function () { if (window.innerWidth !== anchoVentana) { anchoVentana = window.innerWidth; medir(); } });
    anchoVentana = window.innerWidth;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
    window.addEventListener('load', medir);
  });

  // Medición de clics (solo si Analytics está cargado). Los que significan «alguien quiso hablar con Angopi»
  // usan los nombres que cuenta Kaiva OS: contacto_whatsapp, contacto_correo y contact (teléfono).
  // El resto (proveedor, cita, formulario) queda como clic_<tipo>.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || typeof window.gtag !== 'function') return;
    var tipo = a.getAttribute('data-tipo');
    var evento = tipo ? 'clic_' + tipo : '';
    if (/^https:\/\/wa\.me\//.test(a.href)) {
      // Después de enviar el formulario ya se contó como contacto: no se cuenta dos veces
      evento = a.closest('[data-done]') ? 'clic_whatsapp' : 'contacto_whatsapp';
    } else if (/^mailto:/.test(a.href)) evento = 'contacto_correo';
    else if (/^tel:/.test(a.href)) evento = 'contact';
    if (!evento) return;
    var destino = '';
    try { destino = new URL(a.href).hostname; } catch (err) { /* sin destino */ }
    window.gtag('event', evento, {
      destino: destino, texto: (a.textContent || '').trim().slice(0, 60), pagina: location.pathname,
    });
  });

  // /contacto/?necesidad=hogar|vida|auto|arriendo|empresa|otro deja marcada la opción
  (function () {
    var q = new URLSearchParams(location.search).get('necesidad');
    var mapa = { auto: 'Mi carro o moto', vida: 'Mi vida o mi salud', salud: 'Mi vida o mi salud', hogar: 'Mi hogar', arriendo: 'Un arriendo', empresa: 'Mi empresa', otro: 'Otra cosa' };
    if (!q || !mapa[q]) return;
    var radio = document.querySelector('form[data-whatsapp] input[name="necesidad"][value="' + mapa[q] + '"]');
    if (radio) radio.checked = true;
  })();


  // ---------------------------------------------------------------------------
  // Revisión de formularios (contacto y cotizadores): la misma en todos.
  // Al escribir orienta en gris; al salir del campo, o si algo ya es imposible, avisa en rojo.
  // Cada campo dice su regla en data-rule (ver src/forms/*.json → "rule").
  // ---------------------------------------------------------------------------
  function soloDigitos(v) { return String(v || '').replace(/\D/g, ''); }

  // Separa un celular colombiano (con o sin 57) de uno de otro país (empieza con + o 00)
  function leerNumero(v) {
    v = String(v || '').trim();
    var d = soloDigitos(v);
    var inter = /^\(?\+/.test(v);
    if (!inter && /^00/.test(d)) { inter = true; d = d.slice(2); }
    if (d.slice(0, 2) === '57' && (inter || d.length > 2)) return { co: true, d: d.slice(2) };
    return { co: !inter, d: d };
  }
  // El script de la hoja rechaza lo que empieza con «+»: se envían solo los números
  function numeroParaEnviar(v) { return leerNumero(v).d; }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  // Errores de dominio frecuentes: se sugieren, no bloquean
  var DOMINIOS = {
    'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.com.co': 'gmail.com',
    'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmial.com': 'hotmail.com', 'hotmil.com': 'hotmail.com', 'hotmail.co': 'hotmail.com',
    'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'yaho.com': 'yahoo.com', 'iclud.com': 'icloud.com',
  };

  // Cada regla recibe el valor y si la persona sigue escribiendo.
  // Devuelve '' (bien), un texto (error) o { pista: texto } (aún falta, sin regañar).
  var REGLAS = {
    celular: function (v, escribiendo) {
      if (/[^\d\s()+.-]/.test(v)) return 'Escribe solo números, sin letras.';
      if (v.lastIndexOf('+') > 1) return 'Revisa el número: el signo + va solo al comienzo.';
      var n = leerNumero(v);
      var largo = n.d.length;
      if (!n.co) {
        if (largo > 15) return 'Le sobran números: revisa el número.';
        if (largo < 8) return escribiendo ? { pista: 'Escribe el número con el código del país.' } : 'El número está incompleto.';
        if (n.d.charAt(0) === '0') return 'Revisa el código del país: no empieza por 0.';
        if (n.d.charAt(0) === '1' && largo !== 11) return largo < 11 && escribiendo ? { pista: 'Con el código 1 son 10 números más.' } : 'Con el código 1 son 10 números más.';
        return /(\d)\1{6}$/.test(n.d) ? 'Revisa el número, no parece real.' : '';
      }
      if (largo && !/^(3|6$|60)/.test(n.d) && !(escribiendo && /^(57?|0{1,2})$/.test(n.d))) return 'Empieza por 3 o 60. De otro país: + y código.';
      // Celulares: 30 a 35. Fijos: 60 y el indicativo de la zona (601, 602, 604 a 608)
      if (/^3[6-9]/.test(n.d) || /^60[039]/.test(n.d)) return 'Revisa los primeros números.';
      if (largo > 10) return 'Le ' + (largo === 11 ? 'sobra 1 número' : 'sobran ' + (largo - 10) + ' números') + ': deben ser 10.';
      if (largo < 10) {
        var falta = (largo === 9 ? 'Falta 1 número' : 'Faltan ' + (10 - largo) + ' números');
        return escribiendo ? { pista: falta + '.' } : falta + ': deben ser 10.';
      }
      return /(\d)\1{6}$/.test(n.d) ? 'Revisa el número, no parece real.' : '';
    },
    correo: function (v, escribiendo) {
      if (/\s/.test(v)) return 'El correo no lleva espacios.';
      if (v.split('@').length > 2) return 'El correo lleva una sola @.';
      if (/[,;<>()]/.test(v)) return 'Revisa el correo: tiene un signo que no va.';
      var p = v.split('@');
      var dom = (p[1] || '').toLowerCase();
      var msg = '';
      if (p.length < 2) msg = 'Le falta la @. Ejemplo: nombre@gmail.com';
      else if (!p[0]) msg = 'Falta lo que va antes de la @.';
      else if (!dom) msg = 'Falta lo que va después de la @.';
      else if (dom.indexOf('.') < 0) msg = 'Falta el final del correo, como .com o .co.';
      else if (/\.(con|cmo|vom|comm|ocm)$/.test(dom)) msg = 'Revisa el final: ¿es .com?';
      else if (!/^([a-z0-9ñáéíóú]([a-z0-9ñáéíóú-]*[a-z0-9ñáéíóú])?\.)+[a-z]{2,}$/.test(dom) || /^\.|\.\.|\.$/.test(p[0])) msg = 'Revisa tu correo, parece que le falta algo.';
      return msg && escribiendo ? { pista: msg } : msg;
    },
    nombre: function (v, escribiendo) {
      if (/[\d@]/.test(v)) return 'Escribe el nombre sin números ni @.';
      return !escribiendo && v.replace(/[\s.'-]/g, '').length < 2 ? 'Escribe el nombre completo.' : '';
    },
    texto: function (v, escribiendo) {
      if (escribiendo) return '';
      return !/\D/.test(v) || v.length < 2 ? 'Escribe el nombre de la ciudad.' : '';
    },
    minimo: function (v, escribiendo) { return !escribiendo && !/[^\s.,_-].*[^\s.,_-]/.test(v) ? 'Está muy corto, revísalo.' : ''; },
    direccion: function (v, escribiendo) { return !escribiendo && v.length < 5 ? 'Escribe la dirección completa.' : ''; },
    documento: function (v, escribiendo, box) {
      if (/[^a-z\d\s.-]/i.test(v)) return 'Escribe solo números o letras.';
      var tipo = box.parentNode.querySelector('[data-k$="tipo_id"] select');
      tipo = tipo ? tipo.value : '';
      var conLetras = !tipo || /Pasaporte|Otro|extranjería/.test(tipo);
      if (!conLetras && /[a-z]/i.test(v)) return 'Este documento lleva solo números.';
      var largo = v.replace(/[\s.-]/g, '').length;
      var max = /ciudadanía|Tarjeta|NIT/.test(tipo) ? 10 : 20;
      if (/Tarjeta|ciudadanía/.test(tipo) && largo > max) return 'Le sobran números: son máximo 10.';
      if (largo > max) return 'El número es muy largo, revísalo.';
      return !escribiendo && largo < 5 ? 'El número está incompleto.' : '';
    },
    nacimiento: function (v, escribiendo) {
      if (escribiendo) return '';
      var hoy = new Date();
      var f = new Date(v + 'T00:00:00');
      if (f > hoy) return 'La fecha no puede ser en el futuro.';
      return f.getFullYear() < hoy.getFullYear() - 110 ? 'Revisa el año de nacimiento.' : '';
    },
    placa: function (v, escribiendo) {
      if (/^(nuev[oa]|0\s*km|sin\s*placa)$/i.test(v)) return '';
      var p = v.replace(/[\s-]/g, '').toUpperCase();
      if (/[^A-Z\d]/.test(p)) return 'La placa lleva solo letras y números.';
      if (escribiendo) return p.length > 6 && !/^SINPLACA/.test(p) ? 'Le sobran caracteres: la placa tiene 6.' : '';
      return /^([A-Z]{3}\d{3}|[A-Z]{1,2}\d{4})$/.test(p) ? '' : 'Revisa la placa. Ejemplo: ABC123';
    },
    dinero: function (v, escribiendo) {
      if (/[^\d\s.,$']/.test(v)) return 'Escribe solo el número, sin letras.';
      var n = Number(soloDigitos(v.replace(/,\d{1,2}$/, '')));
      if (!escribiendo && !/\d/.test(v)) return 'Escribe el valor en números.';
      return !escribiendo && n > 0 && n < 10000 ? 'Escribe el valor con todos los ceros.' : '';
    },
    anio: function (v, escribiendo, box) {
      var tope = new Date().getFullYear() + 1;
      if (/\D/.test(v)) return 'Escribe el año con 4 números. Ejemplo: 2015';
      if (v.length < 4) return escribiendo ? '' : 'Escribe el año con 4 números. Ejemplo: 2015';
      var min = Number(box.getAttribute('data-min'));
      return Number(v) < min || Number(v) > tope ? 'Revisa el año: debe estar entre ' + min + ' y ' + tope + '.' : '';
    },
    numero: function (v, escribiendo, box) {
      var n = Number(v);
      var min = Number(box.getAttribute('data-min'));
      var max = Number(box.getAttribute('data-max'));
      if (n > max || n < 0 || (!escribiendo && n < min)) return 'Debe ser un número entre ' + min + ' y ' + max.toLocaleString('es-CO') + '.';
      return '';
    },
    entero: function (v, escribiendo, box) {
      if (Number(v) % 1) return 'Escribe un número sin decimales.';
      var msg = REGLAS.numero(v, escribiendo, box);
      if (msg || escribiendo || box.getAttribute('data-k') !== 'piso_apto') return msg;
      var pisos = box.parentNode.querySelector('[data-k="pisos_edificio"] input');
      return pisos && pisos.value && Number(v) > Number(pisos.value) ? 'El edificio tiene ' + plural(Number(pisos.value), 'piso', 'pisos') + '.' : '';
    },
  };

  // Lleva al campo por corregir y lo centra, para que el menú fijo no lo tape
  function irA(el) {
    el.focus({ preventScroll: true });
    (el.closest('.field, .consent') || el).scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function crearRevisor(form) {
    var cajas = Array.prototype.slice.call(form.querySelectorAll('[data-k]'));
    var estado = form.querySelector('[data-status]');
    var presionando = false;

    function caja(k) { return cajas.filter(function (b) { return b.getAttribute('data-k') === k; })[0]; }
    function control(box) { return box.querySelector('input, select, textarea'); }
    function esOpcion(box) { return /^(radio|checkbox)$/.test(control(box).type); }
    function valor(box) {
      if (!esOpcion(box)) return String(control(box).value || '').trim();
      return Array.prototype.map.call(box.querySelectorAll('input:checked'), function (c) { return c.value; }).join(', ');
    }
    function valorEnvio(box) {
      if (box.hidden) return ''; // una pregunta que no aplica no se envía aunque se haya llenado antes
      var v = valor(box);
      var regla = box.getAttribute('data-rule');
      if (regla === 'celular') return numeroParaEnviar(v);
      return regla === 'placa' ? v.toUpperCase() : v;
    }
    function pintar(k, msg, pista) {
      var p = form.querySelector('[data-error-for="' + k + '"]');
      if (!p) return;
      if (p.textContent !== msg) p.textContent = msg;
      p.classList.toggle('is-pista', !!pista);
      Array.prototype.forEach.call(form.querySelectorAll('[name="' + k + '"]'), function (el) {
        el.setAttribute('aria-invalid', msg && !pista ? 'true' : 'false');
      });
    }
    function sugerirCorreo(box) {
      var input = control(box);
      var p = input.value.trim().split('@');
      var bueno = p.length === 2 && DOMINIOS[p[1].toLowerCase()];
      if (!bueno) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sugerencia';
      b.textContent = p[0] + '@' + bueno;
      b.addEventListener('click', function () { input.value = b.textContent; revisar(box); input.focus(); });
      pintar(box.getAttribute('data-k'), '¿Quisiste decir ', true);
      var h = form.querySelector('[data-error-for="' + box.getAttribute('data-k') + '"]');
      h.appendChild(b);
      h.appendChild(document.createTextNode('?'));
    }
    // Devuelve true si el campo está bien
    function revisar(box, escribiendo) {
      var k = box.getAttribute('data-k');
      if (box.hidden) { pintar(k, ''); return true; }
      var el = control(box);
      var v = valor(box);
      var regla = REGLAS[box.getAttribute('data-rule')];
      var r = '';
      if (el.validity && el.validity.badInput) r = escribiendo ? '' : (el.type === 'date' ? 'Completa la fecha: día, mes y año.' : 'Escribe solo números.');
      else if (!v) r = box.getAttribute('data-req') && !escribiendo ? (esOpcion(box) ? 'Elige una opción.' : 'Este dato es obligatorio.') : '';
      else if (regla) r = regla(v, !!escribiendo, box);
      var pista = !!(r && r.pista);
      pintar(k, pista ? r.pista : r, pista);
      if (!r && !escribiendo && v && box.getAttribute('data-rule') === 'correo') sugerirCorreo(box);
      if (estado && !form.querySelector('[aria-invalid="true"]') && /^Revisa/.test(estado.textContent)) estado.textContent = '';
      return !r || pista;
    }

    // Preguntas que dependen de otra (por ejemplo, el piso solo si es apartamento)
    function actualizar() {
      cajas.forEach(function (box) {
        var si = box.getAttribute('data-si');
        if (!si) return;
        var valores = box.getAttribute('data-si-valores');
        box.hidden = !si.split(',').some(function (k) {
          var o = caja(k);
          var v = o && !o.hidden ? valor(o) : '';
          return valores ? valores.split('|').indexOf(v) > -1 : !!v;
        });
      });
      var sens = form.querySelector('[data-sensibles]');
      if (sens) sens.hidden = !sens.getAttribute('data-sensibles').split(',').some(function (k) { return valorEnvio(caja(k)); });
    }

    // Revisa un paso (o todo el formulario) y devuelve el primer campo por corregir
    function revisarTodo(zona) {
      var primero = null;
      actualizar();
      cajas.forEach(function (box) {
        if (zona.contains(box) && !revisar(box) && !primero) primero = control(box);
      });
      if (zona.querySelector('[name="autorizacion"]')) {
        var a = form.elements.autorizacion;
        pintar('autorizacion', a.checked ? '' : 'Marca la casilla para poder enviar.');
        if (!a.checked && !primero) primero = a;
        // Solo se pide si la persona llenó alguno de esos datos
        var s = form.elements.autorizacion_sensibles;
        if (s) {
          var falta = !s.closest('[data-sensibles]').hidden && !s.checked;
          pintar('autorizacion_sensibles', falta ? 'Marca la casilla o borra ese dato atrás.' : '');
          if (falta && !primero) primero = s;
        }
      }
      return primero;
    }

    cajas.forEach(function (box) {
      var k = box.getAttribute('data-k');
      var p = form.querySelector('[data-error-for="' + k + '"]');
      if (!p) return;
      p.id = 'error-' + k;
      Array.prototype.forEach.call(box.querySelectorAll('input, select, textarea'), function (el) {
        el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + p.id).trim());
        if (el.type !== 'date') return;
        var h = new Date();
        el.max = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2);
      });
    });

    form.addEventListener('input', function (e) {
      actualizar();
      var box = e.target.closest('[data-k]');
      if (!box) {
        if (e.target.type === 'checkbox' && e.target.checked) pintar(e.target.name, '');
        return;
      }
      // «Ninguna de las anteriores» no se combina con las demás
      if (e.target.type === 'checkbox' && e.target.checked) {
        var ninguna = /^Ningun[ao]/.test(e.target.value);
        Array.prototype.forEach.call(box.querySelectorAll('input:checked'), function (c) {
          if (c !== e.target && (ninguna || /^Ningun[ao]/.test(c.value))) c.checked = false;
        });
      }
      // Si ya estaba marcado en rojo, sigue la revisión completa hasta que quede bien
      var enRojo = e.target.getAttribute('aria-invalid') === 'true';
      revisar(box, !(enRojo || esOpcion(box)) || e.target.type === 'date');
      // Cambiar el tipo de documento o los pisos vuelve a revisar el campo que depende de ellos
      if (/tipo_id$/.test(k(box))) otraVez(k(box).replace('tipo_id', 'documento'));
      if (k(box) === 'pisos_edificio') otraVez('piso_apto');
    });
    function k(box) { return box.getAttribute('data-k'); }
    function otraVez(clave) { var o = caja(clave); if (o && valor(o)) revisar(o); }

    // Al salir del campo. Se espera a que termine el clic: si el aviso apareciera antes,
    // movería los botones y se perdería ese clic.
    document.addEventListener('pointerdown', function () { presionando = true; }, true);
    ['pointerup', 'pointercancel'].forEach(function (ev) { document.addEventListener(ev, function () { presionando = false; }, true); });
    form.addEventListener('focusout', function (e) {
      var el = e.target;
      var box = el.closest('[data-k]');
      if (!box || esOpcion(box)) return;
      var mirar = function () {
        if (presionando) { window.setTimeout(mirar, 80); return; }
        if (document.activeElement === el || !box.getClientRects().length) return;
        if (box.getAttribute('data-rule') === 'dinero' && revisar(box) && soloDigitos(el.value)) {
          el.value = '$' + soloDigitos(el.value.replace(/,\d{1,2}$/, '')).replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, '.');
        }
        revisar(box);
      };
      window.setTimeout(mirar, 120);
    });
    actualizar();
    return { revisarTodo: revisarTodo, valorEnvio: valorEnvio };
  }

  // Cotizadores propios (por pasos): se guardan en la hoja de Angopi y avisan por correo
  Array.prototype.forEach.call(document.querySelectorAll('form[data-cotizador]'), function (form) {
    var revisor = crearRevisor(form);
    var steps = Array.prototype.slice.call(form.querySelectorAll('.cot-step'));
    var total = steps.length;
    var now = 0;
    var btnPrev = form.querySelector('[data-prev]');
    var btnNext = form.querySelector('[data-next]');
    var btnSend = form.querySelector('[data-submit]');
    var status = form.querySelector('[data-status]');
    var count = form.querySelector('[data-cot-count]');
    var bar = form.querySelector('.cot-progress__bar');
    var done = form.parentNode.querySelector('[data-done]');

    function validate(i) {
      var first = revisor.revisarTodo(steps[i]);
      if (first) { irA(first); status.textContent = 'Revisa los campos marcados.'; return false; }
      status.textContent = '';
      return true;
    }
    // Todos los pasos con el alto del más largo (contando las preguntas que aparecen según la respuesta)
    function igualar() {
      // En el celular no: los pasos cortos dejarían «Siguiente» muy abajo
      if (!window.matchMedia('(min-width: 960px)').matches) { steps.forEach(function (st) { st.style.minHeight = ''; }); return; }
      var ocultas = form.querySelectorAll('.field[hidden], [data-sensibles][hidden]');
      var antes = steps.map(function (st) { return st.hidden; });
      var max;
      Array.prototype.forEach.call(ocultas, function (o) { o.hidden = false; });
      steps.forEach(function (st) { st.style.minHeight = ''; st.hidden = true; });
      var altos = steps.map(function (st) { st.hidden = false; var h = st.offsetHeight; st.hidden = true; return h; });
      // Tope: lo que cabe en la ventana, para que los botones se vean. Solo un paso más largo que la pantalla lo supera.
      var tarjeta = form.parentNode;
      var css = getComputedStyle(tarjeta);
      var resto = form.offsetHeight + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + 2;
      var arriba = tarjeta.getBoundingClientRect().top + window.pageYOffset;
      var cabe = window.innerHeight - arriba - resto - 12;
      max = Math.max.apply(null, altos);
      if (max > cabe + 30) max = cabe; // por menos de 30 px solo se pierde el margen de abajo
      steps.forEach(function (st, n) { st.hidden = antes[n]; st.style.minHeight = Math.max(max, altos[n]) + 'px'; });
      Array.prototype.forEach.call(ocultas, function (o) { o.hidden = true; });
    }
    window.addEventListener('resize', igualar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(igualar);
    function show(i, inicial) {
      steps.forEach(function (st, n) { st.hidden = n !== i; });
      now = i;
      btnPrev.hidden = i === 0;
      btnNext.hidden = i === total - 1;
      btnSend.hidden = i !== total - 1;
      count.textContent = 'Paso ' + (i + 1) + ' de ' + total;
      bar.style.width = (((i + 1) / total) * 100) + '%';
      if (inicial) return;
      var h = steps[i].querySelector('h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    btnNext.addEventListener('click', function () { if (validate(now)) show(now + 1); });
    btnPrev.addEventListener('click', function () { show(now - 1); });
    show(0, true);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // Enter en un paso intermedio avanza; solo se envía desde el último, con la autorización marcada
      if (now < total - 1) { if (validate(now)) show(now + 1); return; }
      for (var n = 0; n < total; n++) {
        if (!revisor.revisarTodo(steps[n])) continue;
        if (n !== now) show(n);
        validate(n);
        return;
      }
      var campos = [];
      Array.prototype.forEach.call(form.querySelectorAll('[data-k]'), function (box) {
        campos.push({ k: box.getAttribute('data-k'), e: box.getAttribute('data-label'), v: revisor.valorEnvio(box) });
      });
      var sens = form.elements.autorizacion_sensibles;
      var payload = {
        formulario: form.getAttribute('data-formulario'),
        producto: form.getAttribute('data-producto'),
        pagina: location.href,
        autorizacion: 'si',
        sensibles: sens && !sens.closest('[hidden]') ? (sens.checked ? 'si' : 'no') : '',
        trampa: (form.elements.sitio_web && form.elements.sitio_web.value) || '',
        campos: campos,
      };
      var endpoint = form.getAttribute('data-endpoint');
      if (!endpoint) {
        status.textContent = 'Esta es una vista previa: el envío se activa cuando el sitio se publique.';
        return;
      }
      btnSend.disabled = true;
      status.textContent = 'Enviando…';
      var fallo = function () {
        btnSend.disabled = false;
        status.innerHTML = 'No pudimos enviar tu solicitud. Tus datos siguen aquí: intenta de nuevo o escríbenos por <a href="https://wa.me/' + WHATSAPP + '" target="_blank" rel="noopener">WhatsApp</a>.';
      };
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r || !r.ok) return fallo();
          form.hidden = true;
          done.hidden = false;
          done.focus();
          if (!payload.trampa && typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { formulario: payload.formulario, pagina: location.pathname });
        })
        .catch(fallo);
    });
  });

  // Formularios que arman un mensaje de WhatsApp
  var forms = document.querySelectorAll('form[data-whatsapp]');
  Array.prototype.forEach.call(forms, function (form) {
    var status = form.querySelector('[data-status]');

    var revisor = crearRevisor(form);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var nombre = (data.get('nombre') || '').toString().trim();
      var telefono = numeroParaEnviar(data.get('telefono'));
      var necesidad = (data.get('necesidad') || '').toString().trim();
      var mensaje = (data.get('mensaje') || '').toString().trim();
      var ciudad = (data.get('ciudad') || '').toString().trim();
      var correo = (data.get('correo') || '').toString().trim();
      var firstInvalid = revisor.revisarTodo(form);

      if (firstInvalid) {
        irA(firstInvalid);
        if (status) status.textContent = 'Revisa los campos marcados.';
        return;
      }

      var lines = ['¡Hola! Les escribo desde la página de contacto.'];
      if (necesidad) lines.push('Quiero proteger: ' + necesidad);
      if (nombre) lines.push('Nombre: ' + nombre);
      if (telefono) lines.push('Teléfono: ' + telefono);
      if (correo) lines.push('Correo: ' + correo);
      if (ciudad) lines.push('Ciudad: ' + ciudad);
      if (mensaje) lines.push('Mensaje: ' + mensaje);

      // Respaldo: copia de la solicitud a la hoja de Angopi (si hay endpoint). Nunca frena WhatsApp.
      var endpoint = form.getAttribute('data-endpoint');
      var trampa = (data.get('sitio_web') || '').toString();
      if (endpoint && !trampa) {
        try {
          var cuerpo = new URLSearchParams({
            necesidad: necesidad, nombre: nombre, telefono: telefono, correo: correo,
            ciudad: ciudad, mensaje: mensaje, autorizacion: 'si', pagina: location.href,
          });
          fetch(endpoint, { method: 'POST', mode: 'no-cors', body: cuerpo, keepalive: true }).catch(function () {});
        } catch (err) { /* sigue a WhatsApp */ }
      }

      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
      if (!trampa && typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { formulario: 'contacto', pagina: location.pathname });
      if (status) status.textContent = 'Abriendo WhatsApp con tu mensaje…';
      window.open(url, '_blank', 'noopener');
    });
  });
})();
