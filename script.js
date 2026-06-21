/* ============================================================
   Sky Garden Terrace — interactions
   ============================================================ */
(function () {
  'use strict';

  var WA_NUMBER = '9607940276'; // +960 794 0276

  /* ---------- year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- sticky nav state ---------- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('mobileMenu');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    menu.toggleAttribute('inert', !open); // drop closed-menu links out of the tab order
  };
  toggle.addEventListener('click', function () {
    setMenu(!document.body.classList.contains('menu-open'));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- scroll reveal (hero reveals are driven by the load handler, not the observer) ---------- */
  var reveals = Array.prototype.filter.call(
    document.querySelectorAll('.reveal'),
    function (el) { return !el.closest('.hero'); }
  );
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          // stagger siblings within a shared parent group
          var sibs = Array.prototype.slice.call(
            el.parentElement.querySelectorAll(':scope > .reveal')
          );
          var idx = sibs.indexOf(el);
          el.style.transitionDelay = (idx > -1 ? Math.min(idx, 6) * 0.08 : 0) + 's';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* hero reveals fire on load with explicit delays (data-d) */
  window.addEventListener('load', function () {
    document.querySelectorAll('.hero [data-d]').forEach(function (el) {
      var d = parseInt(el.getAttribute('data-d'), 10) || 1;
      el.style.transitionDelay = (0.25 + d * 0.13) + 's';
      el.classList.add('in');
    });
  });

  /* ---------- skyline draw lengths ---------- */
  document.querySelectorAll('.hero__skyline .draw').forEach(function (p) {
    try {
      var len = Math.ceil(p.getTotalLength());
      p.style.setProperty('--len', len);
    } catch (e) { /* getTotalLength unsupported — leave fallback */ }
  });

  /* ---------- enquiry form ---------- */
  var form = document.getElementById('enquiryForm');
  var thanks = document.getElementById('thanks');
  var errEl = document.getElementById('formErr');
  var waLink = document.getElementById('waLink');
  var thanksWa = document.getElementById('thanksWa');
  var thanksMsg = document.getElementById('thanksMsg');
  var thanksReset = document.getElementById('thanksReset');

  var prettyDate = function (val) {
    if (!val) return '';
    var parts = val.split('-');
    if (parts.length !== 3) return val;
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    if (isNaN(d)) return val;
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  };

  var buildMessage = function () {
    var f = form;
    var g = function (n) { return (f.elements[n] && f.elements[n].value || '').trim(); };
    var lines = [
      'Hello Sky Garden Terrace! I\'d love to enquire about an event.',
      '',
      'Name: ' + (g('name') || '—'),
      'Event: ' + (g('event') || '—'),
      'Date: ' + (prettyDate(g('date')) || '—'),
      g('slot') ? 'Time: ' + g('slot') : null,
      'Guests: ' + (g('guests') || '—'),
      g('phone') ? 'Phone: ' + g('phone') : null,
      g('email') ? 'Email: ' + g('email') : null,
      g('notes') ? '' : null,
      g('notes') ? 'Notes: ' + g('notes') : null
    ].filter(function (l) { return l !== null; });
    return lines.join('\n');
  };

  var waHref = function () {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildMessage());
  };

  // keep the inline WhatsApp link live
  if (waLink) {
    waLink.addEventListener('click', function (e) {
      // require the essentials before sending to WhatsApp
      if (!form.elements['name'].value.trim() || !form.elements['event'].value || !form.elements['date'].value) {
        e.preventDefault();
        errEl.hidden = false;
        if (typeof form.reportValidity === 'function') form.reportValidity();
        return;
      }
      errEl.hidden = true;
      waLink.href = waHref();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;

      if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
        errEl.hidden = false;
        if (typeof form.reportValidity === 'function') form.reportValidity();
        return;
      }

      var name = form.elements['name'].value.trim().split(' ')[0];
      var dateTxt = prettyDate(form.elements['date'].value);
      thanksMsg.textContent =
        (name ? name + ', your' : 'Your') + ' enquiry' +
        (dateTxt ? ' for ' + dateTxt : '') +
        ' is noted. We\'ll be in touch shortly to confirm availability and share a quote.';

      thanksWa.href = waHref();
      form.inert = true; // form stays in flow (keeps panel height) but leaves the tab order
      thanks.hidden = false;
      // move focus for a11y
      thanks.setAttribute('tabindex', '-1');
      thanks.focus({ preventScroll: true });
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      thanks.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }

  if (thanksReset) {
    thanksReset.addEventListener('click', function () {
      form.inert = false;
      form.reset();
      thanks.hidden = true;
      errEl.hidden = true;
      form.elements['name'].focus();
    });
  }
})();
