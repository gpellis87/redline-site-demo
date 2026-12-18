(function () {
  var nav = document.getElementById('nav');
  if (!nav) return;
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();

(function () {
  function track(eventName, data) {
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(eventName, data);
    }
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link) return;

    var href = link.getAttribute('href') || '';
    var data = {
      page: window.location.pathname,
      label: (link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80)
    };

    if (href.indexOf('tel:') === 0) track('Phone click', data);
    if (href.indexOf('mailto:') === 0) track('Email click', data);
    if (href.indexOf('#contact') !== -1) track('Contact CTA click', data);
  }, { passive: true });
})();

/* Mobile drawer: aria state, focus management, inert background (overrides inline toggleDrawer) */
document.addEventListener('DOMContentLoaded', function () {
  var drawer = document.getElementById('nav-drawer');
  var burger = document.getElementById('hamburger');
  if (!drawer || !burger) return;
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-label', 'Site menu');
  burger.setAttribute('aria-controls', 'nav-drawer');
  burger.setAttribute('aria-expanded', 'false');
  var closeBtn = drawer.querySelector('.nav-drawer-close');
  window.toggleDrawer = function () {
    var open = drawer.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (el !== drawer && el.tagName !== 'SCRIPT') { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); }
    });
    if (open && closeBtn) closeBtn.focus(); else if (!open) burger.focus();
  };
  drawer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = drawer.querySelectorAll('a[href],button');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
});

/* Sticky mobile call / estimate bar */
document.addEventListener('DOMContentLoaded', function () {
  if (document.querySelector('.mobile-cta')) return;
  var bar = document.createElement('div');
  bar.className = 'mobile-cta';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Quick contact');
  var onHome = location.pathname === '/' || /\/index\.html$/.test(location.pathname) && !/\/[^/]+\/index\.html$/.test(location.pathname);
  bar.innerHTML = '<a class="btn btn-red" href="tel:7045629922">Call (704) 562-9922</a><a class="btn btn-outline" href="' + (onHome ? '#contact' : '/#contact') + '">Free Estimate</a>';
  document.body.appendChild(bar);
});
