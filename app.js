/* Static page behaviour: copy, links, navigation, collage and scroll motion. */
(function () {
  'use strict';

  var strings = window.LANDING_I18N || {};
  var releases = window.LANDING_RELEASE_URL;
  var root = document.documentElement;
  var lang = (root.getAttribute('lang') || 'ar').slice(0, 2);
  var dict = strings[lang] || strings.ar || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* `data-assets` points at the shared assets folder from either language
     root (`assets/` or `../assets/`); strip it to get the site-root prefix. */
  var siteBase = (root.getAttribute('data-assets') || '').replace(/assets\/?$/, '');

  function resolveUrl(path) {
    return /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(path) ? path : siteBase + path;
  }

  function lookup(path) {
    return path.split('.').reduce(function (value, part) {
      return value == null ? undefined : value[part];
    }, dict);
  }

  function localHtml(value) {
    return value
      .replace(/\{\{root\}\}/g, siteBase)
      .replace(/\{\{release\}\}/g, window.LANDING_RELEASE_BASE || '');
  }

  function applyCopy() {
    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      var value = lookup(node.getAttribute('data-i18n'));
      if (value != null) node.textContent = value;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (node) {
      var value = lookup(node.getAttribute('data-i18n-html'));
      if (value != null) node.innerHTML = localHtml(value);
    });
    document.querySelectorAll('[data-i18n-index]').forEach(function (node) {
      var value = lookup(node.getAttribute('data-i18n-index'));
      if (value != null) node.textContent = value;
    });
    document.querySelectorAll('[data-i18n-index-html]').forEach(function (node) {
      var value = lookup(node.getAttribute('data-i18n-index-html'));
      if (value != null) node.innerHTML = localHtml(value);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (node) {
      var value = lookup(node.getAttribute('data-i18n-aria'));
      if (value != null) node.setAttribute('aria-label', value);
    });
  }

  function applyLinks() {
    if (!releases) return;
    document.querySelectorAll('[data-cta]').forEach(function (node) {
      node.setAttribute('href', resolveUrl(releases));
      if (node.hasAttribute('target')) node.setAttribute('rel', 'noopener');
    });
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function observe(selector, className, options) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!nodes.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach(function (node) { node.classList.add(className); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(className);
        observer.unobserve(entry.target);
      });
    }, options || { threshold: 0.15 });
    nodes.forEach(function (node) { observer.observe(node); });
    return observer;
  }

  function setupImages() {
    var images = Array.prototype.slice.call(document.querySelectorAll('img[data-src]'));
    if (!images.length) return;

    function load(img) {
      var src = img.getAttribute('data-src');
      if (!src) return;
      img.removeAttribute('data-src');
      img.src = src;
    }

    if (!('IntersectionObserver' in window)) {
      images.forEach(load);
      return;
    }
    /* Load each image only as it approaches the viewport, including
       screenshots inside the horizontal rails on small screens. */
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        load(entry.target);
      });
    }, { rootMargin: '400px 0px', threshold: 0.01 });
    images.forEach(function (img) { observer.observe(img); });
  }

  function setupNav() {
    var toggle = document.querySelector('.nav-toggle');
    var links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    function setOpen(open) {
      links.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = lookup(open ? 'closeMenu' : 'openMenu');
      if (label) toggle.setAttribute('aria-label', label);
    }

    toggle.addEventListener('click', function () {
      setOpen(!links.classList.contains('is-open'));
    });
    links.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && links.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && links.classList.contains('is-open')) setOpen(false);
    });
  }

  function setupSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (!links.length) return;
    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = id && document.getElementById(id);
      if (section) sections.push({ link: link, section: section });
    });
    if (!sections.length) return;

    var active = null;
    var frame = 0;
    function setActive(link) {
      if (link === active) return;
      sections.forEach(function (item) {
        var on = item.link === link;
        item.link.classList.toggle('is-active', on);
        if (on) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      });
      active = link;
    }
    function update() {
      frame = 0;
      var probe = window.innerHeight * 0.45;
      var current = null;
      sections.forEach(function (item) {
        var box = item.section.getBoundingClientRect();
        if (box.top <= probe && box.bottom > probe) current = item.link;
      });
      /* The hero, launch and closing sections carry no nav link, so leaving
         the last tracked section clears the highlight instead of stranding it. */
      setActive(current);
    }
    function schedule() {
      if (frame) return;
      frame = (window.requestAnimationFrame || function (cb) { return window.setTimeout(cb, 16); })(update);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
  }

  function setupLanguage() {
    document.querySelectorAll('.lang-switch a').forEach(function (link) {
      if (link.getAttribute('lang') === lang) {
        link.classList.add('is-current');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function setupGallery() {
    var shots = Array.prototype.slice.call(document.querySelectorAll('[data-report-gallery] .report-shot'));
    var dialog = document.getElementById('report-viewer');
    if (!shots.length) return;

    if (!dialog || typeof dialog.showModal !== 'function') {
      shots.forEach(function (shot) {
        shot.addEventListener('click', function () {
          var img = shot.querySelector('img');
          if (img) window.open(img.currentSrc || img.src, '_blank', 'noopener');
        });
      });
      return;
    }

    var image = document.getElementById('report-viewer-image');
    var title = document.getElementById('report-viewer-title');
    var caption = document.getElementById('report-viewer-caption');
    var count = document.getElementById('report-viewer-count');
    var prev = dialog.querySelector('[data-gallery-prev]');
    var next = dialog.querySelector('[data-gallery-next]');
    var close = dialog.querySelector('[data-gallery-close]');
    var rtl = root.getAttribute('dir') === 'rtl';
    var current = 0;

    function render(index) {
      current = (index + shots.length) % shots.length;
      var shot = shots[current];
      var img = shot.querySelector('img');
      var label = shot.querySelector('[data-shot-label]');
      var text = shot.querySelector('[data-shot-caption]');
      if (img) {
        image.src = img.currentSrc || img.src;
        image.alt = img.alt || '';
      }
      title.textContent = label ? label.textContent : '';
      caption.textContent = text ? text.textContent : '';
      count.textContent = (current + 1) + ' / ' + shots.length;
    }

    shots.forEach(function (shot, index) {
      shot.addEventListener('click', function () {
        render(index);
        dialog.showModal();
      });
    });
    if (close) close.addEventListener('click', function () { dialog.close(); });
    if (prev) prev.addEventListener('click', function () { render(current - 1); });
    if (next) next.addEventListener('click', function () { render(current + 1); });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') render(current + (rtl ? -1 : 1));
      if (event.key === 'ArrowLeft') render(current + (rtl ? 1 : -1));
    });
  }

  applyCopy();
  applyLinks();
  setupImages();
  setupNav();
  setupSpy();
  setupLanguage();
  setupGallery();
  observe('.reveal', 'is-visible');
})();
