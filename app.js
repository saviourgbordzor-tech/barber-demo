/* ==========================================================================
   Royal Cuts Grooming Lounge — Interactions
   Theme • Mobile nav • Reveals • Tilt • Service tabs • Chair booking • WhatsApp
   ========================================================================== */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '233246625602';
  var THEME_KEY = 'rc-theme';
  var MAX_TILT_DEG = 2.5;

  var root = document.documentElement;
  var reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  function $(selector, scope) { return (scope || document).querySelector(selector); }
  function $$(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }
  function prefersReducedMotion() { return reduceMotionQuery.matches; }
  function pad2(n) { return String(n).padStart(2, '0'); }

  /* ------------------------------------------------------------------------
     Theme toggle (dark default → light, persisted)
     ------------------------------------------------------------------------ */
  (function initTheme() {
    var toggle = $('#themeToggle');
    var label = $('#themeLabel');
    var meta = $('#themeColorMeta');
    if (!toggle) return;

    function applyTheme(theme, animate) {
      var isLight = theme === 'light';
      root.setAttribute('data-theme', isLight ? 'light' : 'dark');
      toggle.setAttribute('aria-checked', isLight ? 'true' : 'false');
      toggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      if (label) label.textContent = isLight ? 'Light' : 'Dark';
      if (meta) meta.setAttribute('content', isLight ? '#F5F2EC' : '#0B0D10');

      try { localStorage.setItem(THEME_KEY, isLight ? 'light' : 'dark'); } catch (e) {}

      if (animate) {
        root.classList.add('theme-anim');
        window.clearTimeout(applyTheme._timer);
        applyTheme._timer = window.setTimeout(function () {
          root.classList.remove('theme-anim');
        }, 520);
      }
    }

    applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);

    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next, !prefersReducedMotion());
    });
  })();

  /* ------------------------------------------------------------------------
     Sticky header state + scrollspy (rAF-throttled)
     ------------------------------------------------------------------------ */
  (function initHeaderScroll() {
    var header = $('#siteHeader');
    var navLinks = $$('.nav-link[data-nav]');
    var sections = navLinks.map(function (link) {
      var id = link.getAttribute('data-nav');
      var el = document.getElementById(id);
      return el ? { id: id, el: el, link: link } : null;
    }).filter(Boolean);

    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;

      if (header) header.classList.toggle('is-scrolled', y > 8);

      if (sections.length) {
        var probe = (header ? header.offsetHeight : 78) + 150;
        var current = null;
        sections.forEach(function (section) {
          if (section.el.getBoundingClientRect().top <= probe) current = section.id;
        });
        // If we've reached the bottom of the page, favour the last section.
        if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
          current = sections[sections.length - 1].id;
        }
        navLinks.forEach(function (link) {
          var isActive = link.getAttribute('data-nav') === current;
          link.classList.toggle('is-active', isActive);
          if (isActive) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  })();

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */
  (function initMobileNav() {
    var toggle = $('#navToggle');
    var menu = $('#mobileMenu');
    var backdrop = $('#navBackdrop');
    var header = $('#siteHeader');
    if (!toggle || !menu || !backdrop) return;

    var closeTimer = null;
    var isOpen = false;

    function anchorMenuBelowHeader() {
      // The topbar sits above the sticky header at the very top of the page,
      // so pin the fixed menu to the header's real bottom edge.
      var bottom = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 78;
      menu.style.top = bottom + 'px';
      menu.style.maxHeight = 'calc(100dvh - ' + bottom + 'px)';
    }

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      window.clearTimeout(closeTimer);
      anchorMenuBelowHeader();
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      menu.removeAttribute('inert');
      menu.inert = false;
      menu.setAttribute('aria-hidden', 'false');
      backdrop.hidden = false;
      document.body.classList.add('nav-open');
      window.requestAnimationFrame(function () {
        menu.classList.add('is-open');
        backdrop.classList.add('is-visible');
      });
      var first = $('.mobile-link', menu);
      if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 120);
    }

    function closeMenu(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      menu.classList.remove('is-open');
      backdrop.classList.remove('is-visible');
      menu.setAttribute('aria-hidden', 'true');
      menu.setAttribute('inert', '');
      menu.inert = true;
      document.body.classList.remove('nav-open');
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(function () {
        if (!isOpen) backdrop.hidden = true;
      }, 320);
      if (restoreFocus) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', function () {
      if (isOpen) closeMenu(false); else openMenu();
    });

    backdrop.addEventListener('click', function () { closeMenu(true); });

    $$('.mobile-link', menu).forEach(function (link) {
      link.addEventListener('click', function () { closeMenu(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        closeMenu(true);
      }
    });

    // Close if the viewport grows into desktop layout.
    var desktopQuery = window.matchMedia('(min-width: 1024px)');
    var onDesktopChange = function (e) { if (e.matches) closeMenu(false); };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onDesktopChange);
    else if (desktopQuery.addListener) desktopQuery.addListener(onDesktopChange);
  })();

  /* ------------------------------------------------------------------------
     Scroll reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  (function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    items.forEach(function (el) { observer.observe(el); });
  })();

  /* ------------------------------------------------------------------------
     Subtle 3D tilt (max 2.5deg, fine pointers only)
     ------------------------------------------------------------------------ */
  (function initTilt() {
    if (prefersReducedMotion() || !finePointerQuery.matches) return;

    var cards = $$('[data-tilt]');

    cards.forEach(function (card) {
      var isServiceCard = card.classList.contains('service-card');
      var frame = null;
      var pending = null;

      function apply() {
        frame = null;
        if (!pending) return;
        var x = pending.x;
        var y = pending.y;
        pending = null;

        // Rotate toward the pointer, clamped to ±2.5 degrees.
        var rx = -(y - 0.5) * 2 * MAX_TILT_DEG;
        var ry = (x - 0.5) * 2 * MAX_TILT_DEG;
        rx = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, rx));
        ry = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, ry));

        card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        if (isServiceCard) {
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        }
      }

      card.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'touch') return;
        card.classList.add('is-tilting');
      });

      card.addEventListener('pointermove', function (event) {
        if (event.pointerType === 'touch') return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = (event.clientX - rect.left) / rect.width;
        var y = (event.clientY - rect.top) / rect.height;
        pending = {
          x: Math.max(0, Math.min(1, x)),
          y: Math.max(0, Math.min(1, y))
        };
        if (!frame) frame = window.requestAnimationFrame(apply);
      });

      function reset() {
        pending = null;
        if (frame) { window.cancelAnimationFrame(frame); frame = null; }
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      }

      card.addEventListener('pointerleave', reset);
      card.addEventListener('pointercancel', reset);
      card.addEventListener('blur', reset, true);
    });
  })();

  /* ------------------------------------------------------------------------
     Lookbook reel pause / play
     ------------------------------------------------------------------------ */
  (function initReel() {
    var toggle = $('#reelToggle');
    var label = $('#reelToggleLabel');
    var marquee = $('#lookbookMarquee');
    if (!toggle || !label || !marquee) return;

    toggle.addEventListener('click', function () {
      var paused = marquee.classList.toggle('is-paused');
      toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
      label.textContent = paused ? 'Play reel' : 'Pause reel';
    });
  })();

  /* ------------------------------------------------------------------------
     Services — category tabs
     ------------------------------------------------------------------------ */
  var activeFilter = 'all';

  (function initServiceTabs() {
    var tabs = $$('.filter-tab');
    var items = $$('.service-item');
    var grid = $('#serviceGrid');
    var count = $('#resultsCount');
    if (!tabs.length || !items.length) return;

    var labels = {
      all: 'all',
      haircuts: 'Haircuts & Fades',
      beard: 'Beard & Shave',
      locs: 'Dreadlocks & Braids',
      vip: 'VIP Facial & Grooming'
    };

    function applyFilter(filter) {
      activeFilter = filter;
      var shown = 0;

      tabs.forEach(function (tab) {
        var isActive = tab.getAttribute('data-filter') === filter;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
        if (isActive && grid) grid.setAttribute('aria-labelledby', tab.id);
      });

      items.forEach(function (item) {
        var match = filter === 'all' || item.getAttribute('data-category') === filter;
        item.classList.toggle('is-hidden', !match);
        if (match) {
          shown += 1;
          // Reveal immediately if a newly shown item is already in view.
          if (!prefersReducedMotion()) {
            var rect = item.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) item.classList.add('is-visible');
          } else {
            item.classList.add('is-visible');
          }
        }
      });

      if (count) {
        if (filter === 'all') count.textContent = 'Showing all ' + shown + ' services';
        else count.textContent = 'Showing ' + shown + ' in ' + labels[filter];
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        applyFilter(tab.getAttribute('data-filter'));
      });

      tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        tabs[next].focus();
        applyFilter(tabs[next].getAttribute('data-filter'));
      });
    });
  })();

  /* ------------------------------------------------------------------------
     Chair booking — selection, summary, floating bar
     ------------------------------------------------------------------------ */
  var selected = new Map();

  var els = {
    bar: $('#bookingBar'),
    barSummary: $('#bookingBarSummary'),
    barReview: $('#bookingBarReview'),
    barClear: $('#bookingBarClear'),
    summaryCount: $('#summaryCount'),
    summaryClear: $('#summaryClear'),
    summaryEmpty: $('#summaryEmpty'),
    summaryItems: $('#summaryItems'),
    summaryTotals: $('#summaryTotals'),
    summaryDuration: $('#summaryDuration'),
    summaryTotal: $('#summaryTotal')
  };

  function money(n) { return 'GHS ' + Number(n).toLocaleString('en-US'); }
  function plural(n, one, many) { return n === 1 ? one : (many || one + 's'); }

  function formatDuration(totalMinutes) {
    var hrs = Math.floor(totalMinutes / 60);
    var mins = totalMinutes % 60;
    if (hrs && mins) return hrs + ' ' + plural(hrs, 'hr') + ' ' + mins + ' min';
    if (hrs) return hrs + ' ' + plural(hrs, 'hr');
    return mins + ' min';
  }

  function getTotals() {
    var total = 0;
    var minutes = 0;
    selected.forEach(function (s) { total += s.price; minutes += s.minutes; });
    return { count: selected.size, total: total, minutes: minutes };
  }

  function renderSummary() {
    var totals = getTotals();
    var count = totals.count;

    // Floating bar
    document.body.classList.toggle('has-booking', count > 0);
    if (els.bar) {
      var summaryText = '(' + count + ' ' + plural(count, 'service') + ' \u2022 GHS ' + totals.total.toLocaleString('en-US') + ')';
      if (els.barSummary) els.barSummary.textContent = summaryText;
      els.bar.classList.toggle('is-visible', count > 0);
      if (count > 0) {
        els.bar.removeAttribute('inert');
        els.bar.inert = false;
        els.bar.setAttribute('aria-hidden', 'false');
      } else {
        els.bar.setAttribute('inert', '');
        els.bar.inert = true;
        els.bar.setAttribute('aria-hidden', 'true');
      }
    }

    // Summary card
    if (els.summaryCount) els.summaryCount.textContent = count + ' selected';
    if (els.summaryClear) els.summaryClear.hidden = count === 0;
    if (els.summaryEmpty) els.summaryEmpty.hidden = count > 0;
    if (els.summaryTotals) els.summaryTotals.hidden = count === 0;
    if (els.summaryDuration) els.summaryDuration.textContent = formatDuration(totals.minutes);
    if (els.summaryTotal) els.summaryTotal.textContent = money(totals.total);

    if (els.summaryItems) {
      els.summaryItems.textContent = '';
      selected.forEach(function (s) {
        var li = document.createElement('li');
        li.className = 'summary-item';

        var info = document.createElement('div');
        info.className = 'summary-item-info';
        var name = document.createElement('span');
        name.className = 'summary-item-name';
        name.textContent = s.name;
        var meta = document.createElement('span');
        meta.className = 'summary-item-meta';
        meta.textContent = s.categoryLabel + ' \u2022 ' + s.duration;
        info.appendChild(name);
        info.appendChild(meta);

        var price = document.createElement('span');
        price.className = 'summary-item-price';
        price.textContent = money(s.price);

        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'summary-remove';
        remove.setAttribute('data-remove-id', s.id);
        remove.setAttribute('aria-label', 'Remove ' + s.name);
        remove.title = 'Remove ' + s.name;
        remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-close"></use></svg>';

        li.appendChild(info);
        li.appendChild(price);
        li.appendChild(remove);
        els.summaryItems.appendChild(li);
      });
    }
  }

  function setButtonState(id, isSelected) {
    var btn = $('.select-btn[data-service-id="' + id + '"]');
    if (!btn) return;
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    var label = $('.select-btn-label', btn);
    if (label) label.textContent = isSelected ? 'Service Selected' : 'Select Service';
    var card = btn.closest('.service-card');
    if (card) card.classList.toggle('is-selected', isSelected);
  }

  function addService(btn) {
    var id = btn.getAttribute('data-service-id');
    if (selected.has(id)) return;
    selected.set(id, {
      id: id,
      name: btn.getAttribute('data-name'),
      price: Number(btn.getAttribute('data-price')) || 0,
      duration: btn.getAttribute('data-duration') || '',
      minutes: Number(btn.getAttribute('data-minutes')) || 0,
      categoryLabel: btn.getAttribute('data-category-label') || ''
    });
    setButtonState(id, true);
    renderSummary();
  }

  function removeService(id) {
    if (!selected.has(id)) return;
    selected.delete(id);
    setButtonState(id, false);
    renderSummary();
  }

  function clearAllServices() {
    selected.forEach(function (_value, id) { setButtonState(id, false); });
    selected.clear();
    renderSummary();
  }

  function initBookingSelection() {
    // Pull the human category label from each card's tag so the summary reads nicely.
    $$('.select-btn').forEach(function (btn) {
      var item = btn.closest('.service-item');
      var catEl = item ? $('.service-cat', item) : null;
      if (catEl) btn.setAttribute('data-category-label', catEl.textContent.trim());
    });

    $$('.select-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-service-id');
        if (selected.has(id)) removeService(id);
        else addService(btn);
      });
    });

    if (els.summaryItems) {
      els.summaryItems.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-remove-id]');
        if (btn) removeService(btn.getAttribute('data-remove-id'));
      });
    }

    if (els.barClear) els.barClear.addEventListener('click', clearAllServices);
    if (els.summaryClear) els.summaryClear.addEventListener('click', clearAllServices);

    if (els.barReview) {
      els.barReview.addEventListener('click', function (event) {
        var target = $('#bookingFormCard') || $('#booking');
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
        target.classList.remove('is-prompted');
        // Restart the pulse animation.
        void target.offsetWidth;
        target.classList.add('is-prompted');
        window.setTimeout(function () { target.classList.remove('is-prompted'); }, 1400);
      });
    }

    renderSummary();
  }

  initBookingSelection();

  /* ------------------------------------------------------------------------
     Booking form — date, time slots, validation, WhatsApp handoff
     ------------------------------------------------------------------------ */
  (function initBookingForm() {
    var form = $('#bookingForm');
    if (!form) return;

    var dateInput = $('#preferredDate');
    var timeSelect = $('#preferredTime');
    var nameInput = $('#customerName');
    var noteInput = $('#bookingNote');
    var confirmBtn = $('#confirmBtn');
    var confirmLabel = $('#confirmBtnLabel');
    var feedback = $('#formFeedback');
    var fallback = $('#whatsappFallback');
    var formCard = $('#bookingFormCard');

    var errorEls = {
      date: $('#dateError'),
      time: $('#timeError'),
      name: $('#nameError')
    };

    function startOfToday() {
      var now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    function addDays(date, days) {
      var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      d.setDate(d.getDate() + days);
      return d;
    }

    function toISODate(date) {
      return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
    }

    function parseISODate(value) {
      if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
      var parts = value.split('-').map(Number);
      var d = new Date(parts[0], parts[1] - 1, parts[2]);
      if (d.getFullYear() !== parts[0] || d.getMonth() !== parts[1] - 1 || d.getDate() !== parts[2]) return null;
      return d;
    }

    function formatLongDate(date) {
      try {
        return new Intl.DateTimeFormat('en-GB', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        }).format(date);
      } catch (e) {
        var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return days[date.getDay()] + ', ' + date.getDate() + ' ' + months[date.getMonth()] + ' ' + date.getFullYear();
      }
    }

    // --- Time slots: 8:00 AM → 8:00 PM, hourly ---
    function buildTimeSlots() {
      if (!timeSelect) return;
      var fragment = document.createDocumentFragment();
      for (var hour = 8; hour <= 20; hour++) {
        var h12 = hour % 12 === 0 ? 12 : hour % 12;
        var suffix = hour < 12 ? 'AM' : 'PM';
        var label = h12 + ':00 ' + suffix;
        var option = document.createElement('option');
        option.value = label;
        option.textContent = label + (hour === 20 ? ' (last seating)' : '');
        fragment.appendChild(option);
      }
      timeSelect.appendChild(fragment);
    }

    // --- Date setup: min = today; default = today (or next Monday if Sunday) ---
    function setupDate() {
      if (!dateInput) return;
      var today = startOfToday();
      dateInput.min = toISODate(today);
      var initial = today.getDay() === 0 ? addDays(today, 1) : today;
      dateInput.value = toISODate(initial);
    }

    // --- Error helpers ---
    function setFieldError(field, message) {
      var wrap = $('.field[data-field="' + field + '"]', form);
      var errorEl = errorEls[field];
      if (errorEl) errorEl.textContent = message || '';
      if (wrap) wrap.classList.toggle('has-error', Boolean(message));
      var control = field === 'date' ? dateInput : field === 'time' ? timeSelect : field === 'name' ? nameInput : null;
      if (control) {
        if (message) control.setAttribute('aria-invalid', 'true');
        else control.removeAttribute('aria-invalid');
      }
    }

    function clearFeedback() {
      if (!feedback) return;
      feedback.className = 'form-feedback';
      feedback.textContent = '';
      if (fallback) fallback.hidden = true;
    }

    function showFeedback(message, type) {
      if (!feedback) return;
      feedback.textContent = message;
      feedback.className = 'form-feedback is-visible ' + (type === 'error' ? 'is-error' : 'is-success');
    }

    function validate() {
      var errors = {};
      var today = startOfToday();

      // Services
      if (selected.size === 0) {
        errors.services = 'Your chair is empty. Select at least one service from the Royal Menu first.';
      }

      // Date
      var dateValue = dateInput ? dateInput.value : '';
      var date = parseISODate(dateValue);
      if (!dateValue || !date) {
        errors.date = 'Please choose your preferred date.';
      } else if (date.getDay() === 0) {
        errors.date = 'We are closed on Sundays. Please pick Monday to Saturday.';
      } else if (date < today) {
        errors.date = 'Please choose today or a future date.';
      }

      // Time
      if (!timeSelect || !timeSelect.value) {
        errors.time = 'Please choose a time slot.';
      }

      // Name
      var nameValue = nameInput ? nameInput.value.trim().replace(/\s+/g, ' ') : '';
      if (nameValue.length < 2) {
        errors.name = 'Please enter your name (at least 2 characters).';
      }

      return { errors: errors, date: date, name: nameValue };
    }

    function buildMessage(date, name) {
      var totals = getTotals();
      var lines = [];
      lines.push('Hello Royal Cuts Grooming Lounge, I\'d like to book a chair.');
      lines.push('');
      lines.push('Name: ' + name);
      lines.push('Services:');
      selected.forEach(function (s) {
        lines.push('\u2022 ' + s.name + ' \u2014 GHS ' + s.price);
      });
      lines.push('Total estimate: GHS ' + totals.total);
      lines.push('Preferred date: ' + formatLongDate(date));
      lines.push('Preferred time: ' + timeSelect.value);
      var note = noteInput ? noteInput.value.trim().replace(/\s+/g, ' ') : '';
      if (note) lines.push('Note: ' + note);
      lines.push('');
      lines.push('Please confirm my chair. Thank you!');
      return lines.join('\n');
    }

    function buildWhatsAppUrl(message) {
      return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
    }

    // --- Live clearing of errors ---
    if (dateInput) dateInput.addEventListener('input', function () { setFieldError('date', ''); });
    if (dateInput) dateInput.addEventListener('change', function () { setFieldError('date', ''); });
    if (timeSelect) timeSelect.addEventListener('change', function () { setFieldError('time', ''); });
    if (nameInput) nameInput.addEventListener('input', function () { setFieldError('name', ''); });

    // Clear stale field errors when services change.
    $$('.select-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (selected.size > 0) clearFeedback();
      });
    });

    // --- Submit ---
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearFeedback();

      var result = validate();
      var errors = result.errors;

      setFieldError('date', errors.date || '');
      setFieldError('time', errors.time || '');
      setFieldError('name', errors.name || '');

      var firstErrorField = errors.services ? 'services' : errors.date ? 'date' : errors.time ? 'time' : errors.name ? 'name' : null;

      if (firstErrorField) {
        var message = errors.services || errors.date || errors.time || errors.name;
        showFeedback(message, 'error');

        if (firstErrorField === 'services') {
          var services = $('#services');
          if (services) services.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        } else {
          var control = firstErrorField === 'date' ? dateInput : firstErrorField === 'time' ? timeSelect : nameInput;
          if (control) control.focus({ preventScroll: false });
        }
        return;
      }

      var url = buildWhatsAppUrl(buildMessage(result.date, result.name));

      if (fallback) {
        fallback.href = url;
        fallback.hidden = false;
      }

      showFeedback('Your chair request is ready. WhatsApp is opening in a new tab — press send to confirm your slot.', 'success');

      if (confirmBtn && confirmLabel) {
        confirmBtn.disabled = true;
        confirmLabel.textContent = 'Opening WhatsApp\u2026';
        window.setTimeout(function () {
          confirmBtn.disabled = false;
          confirmLabel.textContent = 'Confirm Chair on WhatsApp';
        }, 1800);
      }

      var opened = null;
      try {
        opened = window.open(url, '_blank', 'noopener,noreferrer');
      } catch (e) {
        opened = null;
      }

      if (!opened) {
        // Popup blocked (or opened with noopener) — highlight the form and keep the
        // ready-to-tap fallback link visible so the request is never lost.
        if (formCard) {
          formCard.classList.add('is-prompted');
          window.setTimeout(function () { formCard.classList.remove('is-prompted'); }, 1400);
        }
      }
    });

    buildTimeSlots();
    setupDate();
  })();

  /* ------------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------------ */
  (function initFooterYear() {
    var year = $('#footerYear');
    if (year) year.textContent = String(new Date().getFullYear());
  })();

})();
