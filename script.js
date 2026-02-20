(function (window, document) {
  'use strict';

  window.__app = window.__app || {};

  function debounce(fn, delay) {
    var timer;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, delay);
    };
  }

  function throttle(fn, limit) {
    var lastCall = 0;
    return function () {
      var now = Date.now();
      if (now - lastCall >= limit) {
        lastCall = now;
        fn.apply(this, arguments);
      }
    };
  }

  function getHeaderHeight() {
    var header = document.querySelector('.l-header');
    return header ? header.getBoundingClientRect().height : 70;
  }

  function initBurger() {
    if (__app.burgerInit) return;
    __app.burgerInit = true;

    var toggle = document.querySelector('.navbar-toggler, .c-nav__toggle');
    var menuId = toggle ? toggle.getAttribute('data-bs-target') : null;
    var menu = menuId ? document.querySelector(menuId) : null;

    if (!toggle || !menu) return;

    var overlay = document.createElement('div');
    overlay.className = 'c-mobile-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);

    function openMenu() {
      menu.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('u-no-scroll');
      overlay.classList.add('is-visible');
    }

    function closeMenu() {
      menu.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('u-no-scroll');
      overlay.classList.remove('is-visible');
    }

    function isOpen() {
      return menu.classList.contains('show');
    }

    toggle.addEventListener('click', function () {
      if (isOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    overlay.addEventListener('click', function () {
      closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape' || e.keyCode === 27) {
        closeMenu();
        toggle.focus();
      }
    });

    var navLinks = menu.querySelectorAll('.nav-link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        if (window.innerWidth < 768) {
          closeMenu();
        }
      });
    }

    var handleResize = debounce(function () {
      if (window.innerWidth >= 768) {
        closeMenu();
      }
    }, 150);

    window.addEventListener('resize', handleResize, { passive: true });
  }

  function initScrollSpy() {
    if (__app.scrollSpyInit) return;
    __app.scrollSpyInit = true;

    var navLinks = document.querySelectorAll('.c-nav .nav-link, .navbar-nav .nav-link');
    if (!navLinks.length) return;

    var pathname = window.location.pathname;
    var isHomePage =
      pathname === '/' ||
      pathname === '/index.html' ||
      pathname.endsWith('/index.html');

    if (!isHomePage) return;

    var sections = [];
    for (var i = 0; i < navLinks.length; i++) {
      var href = navLinks[i].getAttribute('href');
      if (href && href.indexOf('#') !== -1) {
        var id = href.split('#')[1];
        var section = document.getElementById(id);
        if (section) {
          sections.push({ link: navLinks[i], section: section });
        }
      }
    }

    if (!sections.length) return;

    function updateSpy() {
      var scrollY = window.pageYOffset;
      var headerH = getHeaderHeight();
      var current = null;

      for (var j = 0; j < sections.length; j++) {
        var rect = sections[j].section.getBoundingClientRect();
        var top = rect.top + scrollY - headerH - 10;
        if (scrollY >= top) {
          current = sections[j].link;
        }
      }

      for (var k = 0; k < sections.length; k++) {
        sections[k].link.classList.remove('is-active');
        sections[k].link.removeAttribute('aria-current');
      }

      if (current) {
        current.classList.add('is-active');
        current.setAttribute('aria-current', 'page');
      }
    }

    var throttledSpy = throttle(updateSpy, 100);
    window.addEventListener('scroll', throttledSpy, { passive: true });
    updateSpy();
  }

  function initActiveMenu() {
    if (__app.activeMenuInit) return;
    __app.activeMenuInit = true;

    var links = document.querySelectorAll('.c-nav .nav-link, .navbar-nav .nav-link');
    if (!links.length) return;

    var pathname = window.location.pathname;
    var isHomePage =
      pathname === '/' ||
      pathname === '/index.html' ||
      pathname.endsWith('/index.html');

    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var linkHref = link.getAttribute('href');
      if (!linkHref) continue;

      link.removeAttribute('aria-current');
      link.classList.remove('is-active');

      var linkPath = linkHref.split('#')[0].split('?')[0];
      var normalizedLinkPath =
        linkPath === '' || linkPath === '/' || linkPath === '/index.html'
          ? '/'
          : linkPath.replace(/\/$/, '');
      var normalizedPathname =
        pathname === '/' || pathname === '/index.html'
          ? '/'
          : pathname.replace(/\/$/, '');

      if (isHomePage && (normalizedLinkPath === '/' || normalizedLinkPath === '')) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
        continue;
      }

      if (normalizedLinkPath !== '/' && normalizedLinkPath === normalizedPathname) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
      }
    }
  }

  function initSmoothScroll() {
    if (__app.smoothScrollInit) return;
    __app.smoothScrollInit = true;

    var pathname = window.location.pathname;
    var isHomePage =
      pathname === '/' ||
      pathname === '/index.html' ||
      pathname.endsWith('/index.html');

    var anchorLinks = document.querySelectorAll('a[href^="#"]');

    for (var i = 0; i < anchorLinks.length; i++) {
      (function (link) {
        var href = link.getAttribute('href');
        if (!href || href === '#' || href === '#!') return;

        if (!isHomePage) {
          link.setAttribute('href', '/' + href);
          return;
        }

        link.addEventListener('click', function (e) {
          var target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();

          var offset = getHeaderHeight();
          var top =
            target.getBoundingClientRect().top + window.pageYOffset - offset;

          window.scrollTo({ top: top, behavior: 'smooth' });

          if (history.pushState) {
            history.pushState(null, null, href);
          }
        });
      })(anchorLinks[i]);
    }
  }

  function initScrollToTop() {
    if (__app.scrollToTopInit) return;
    __app.scrollToTopInit = true;

    var btn = document.getElementById('scrollToTop');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'scrollToTop';
      btn.className = 'c-scroll-top';
      btn.setAttribute('aria-label', 'Terug naar boven');
      btn.setAttribute('type', 'button');
      btn.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><polyline points="18 15 12 9 6 15"></polyline></svg>';
      document.body.appendChild(btn);
    }

    function toggleBtn() {
      if (window.pageYOffset > 400) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    var throttledToggle = throttle(toggleBtn, 200);
    window.addEventListener('scroll', throttledToggle, { passive: true });
    toggleBtn();
  }

  function initSectionOffsets() {
    if (__app.sectionOffsetsInit) return;
    __app.sectionOffsetsInit = true;

    function updateScrollMargins() {
      var h = getHeaderHeight();
      var sections = document.querySelectorAll('section[id], div[id].anchor-section');
      for (var i = 0; i < sections.length; i++) {
        sections[i].style.scrollMarginTop = h + 'px';
      }
    }

    updateScrollMargins();

    var throttled = throttle(updateScrollMargins, 200);
    window.addEventListener('resize', throttled, { passive: true });
  }

  function initCountUp() {
    if (__app.countUpInit) return;
    __app.countUpInit = true;

    var statElements = document.querySelectorAll('.c-stat__number, .c-trust-item__number');
    if (!statElements.length) return;

    var started = false;

    function parseNumber(text) {
      return parseFloat(text.replace(/[^0-9.,]/g, '').replace(',', '.')) || 0;
    }

    function getSuffix(text) {
      return text.replace(/[d.,]/g, '').trim();
    }

    function animateCount(el, target, suffix, duration) {
      var start = 0;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var value = Math.floor(progress * target);
        el.textContent = value + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      }

      requestAnimationFrame(step);
    }

    function startCountUp() {
      if (started) return;
      started = true;

      for (var i = 0; i < statElements.length; i++) {
        (function (el) {
          var original = el.textContent;
          var target = parseNumber(original);
          var suffix = getSuffix(original);
          if (target > 0) {
            animateCount(el, target, suffix, 1800);
          }
        })(statElements[i]);
      }
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          startCountUp();
          observer.disconnect();
          break;
        }
      }
    }, { threshold: 0.3 });

    for (var j = 0; j < statElements.length; j++) {
      observer.observe(statElements[j]);
    }
  }

  function initNotify() {
    if (__app.notifyInit) return;
    __app.notifyInit = true;

    var container = document.getElementById('app-notify-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'app-notify-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      container.className = 'c-notify-container';
      document.body.appendChild(container);
    }

    __app.notify = function (message, type) {
      type = type || 'success';
      var alertEl = document.createElement('div');
      alertEl.className = 'alert alert-' + type + ' alert-dismissible shadow-sm c-notify-item';
      alertEl.setAttribute('role', 'alert');
      alertEl.innerHTML =
        message +
        '<button type="button" class="btn-close" aria-label="Sluiten"></button>';

      var closeBtn = alertEl.querySelector('.btn-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          if (alertEl.parentNode) alertEl.parentNode.removeChild(alertEl);
        });
      }

      container.appendChild(alertEl);

      setTimeout(function () {
        if (alertEl.parentNode) alertEl.parentNode.removeChild(alertEl);
      }, 6000);
    };
  }

  function validateField(field) {
    var id = field.id;
    var value = typeof field.value === 'string' ? field.value.trim() : '';
    var type = field.type ? field.type.toLowerCase() : '';
    var tagName = field.tagName ? field.tagName.toLowerCase() : '';
    var errorEl = document.getElementById(id + '-error') ||
      field.parentNode.querySelector('.invalid-feedback');
    var error = '';

    if (type === 'checkbox') {
      if (field.required && !field.checked) {
        error = 'U dient akkoord te gaan met de privacyverklaring.';
      }
    } else if (id === 'firstName' || id === 'lastName') {
      if (!value) {
        error = id === 'firstName' ? 'Voornaam is verplicht.' : 'Achternaam is verplicht.';
      } else if (value.length < 2 || value.length > 50) {
        error = 'Dit veld moet tussen 2 en 50 tekens bevatten.';
      }
    } else if (type === 'email' || id === 'email') {
      if (!value) {
        error = 'E-mailadres is verplicht.';
      } else if (!/^[^s@]+@[^s@]+.[^s@]+$/.test(value)) {
        error = 'Voer een geldig e-mailadres in.';
      }
    } else if (type === 'tel' || id === 'phone') {
      if (value && !/^[-ds+()]{7,20}$/.test(value)) {
        error = 'Voer een geldig telefoonnummer in (7-20 tekens).';
      }
    } else if (tagName === 'select' || id === 'subject') {
      if (field.required && (!value || value === '')) {
        error = 'Selecteer een onderwerp.';
      }
    } else if (tagName === 'textarea' || id === 'message') {
      if (!value) {
        error = 'Bericht is verplicht.';
      } else if (value.length < 10) {
        error = 'Uw bericht moet minimaal 10 tekens bevatten.';
      }
    } else if (field.required && !value) {
      error = 'Dit veld is verplicht.';
    }

    if (error) {
      field.classList.add('is-invalid');
      field.classList.remove('is-valid');
      if (errorEl) errorEl.textContent = error;
    } else {
      field.classList.remove('is-invalid');
      field.classList.add('is-valid');
      if (errorEl) errorEl.textContent = '';
    }

    return !error;
  }

  function initForms() {
    if (__app.formsInit) return;
    __app.formsInit = true;

    initNotify();

    var forms = document.querySelectorAll('form.c-form, form#contactForm');

    for (var i = 0; i < forms.length; i++) {
      (function (form) {
        var honeypot = document.createElement('input');
        honeypot.type = 'text';
        honeypot.name = 'website';
        honeypot.tabIndex = -1;
        honeypot.setAttribute('autocomplete', 'off');
        honeypot.className = 'u-visually-hidden';
        honeypot.setAttribute('aria-hidden', 'true');
        form.appendChild(honeypot);

        var formTimestamp = Date.now();

        var submitBtn = form.querySelector('[type="submit"], button#submitBtn');
        var successMsg = form.querySelector('#formSuccessMsg');
        var errorMsg = form.querySelector('#formErrorMsg');
        var redirectUrl = form.getAttribute('data-redirect') || 'thank_you.html';

        var fields = form.querySelectorAll('input:not([type="hidden"]):not([name="website"]), textarea, select');

        for (var f = 0; f < fields.length; f++) {
          (function (field) {
            field.addEventListener('blur', function () {
              validateField(field);
            });
          })(fields[f]);
        }

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          e.stopPropagation();

          if (honeypot.value !== '') return;

          var elapsed = Date.now() - formTimestamp;
          if (elapsed < 2000) {
            if (__app.notify) {
              __app.notify('Formulier te snel ingediend. Probeer het opnieuw.', 'warning');
            }
            return;
          }

          var allValid = true;
          var firstInvalid = null;

          for (var f = 0; f < fields.length; f++) {
            var valid = validateField(fields[f]);
            if (!valid) {
              allValid = false;
              if (!firstInvalid) firstInvalid = fields[f];
            }
          }

          if (!allValid) {
            if (firstInvalid) firstInvalid.focus();
            return;
          }

          if (!navigator.onLine) {
            if (__app.notify) {
              __app.notify('Fout verbinding, probeer later opnieuw.', 'danger');
            }
            if (errorMsg) {
              errorMsg.classList.remove('d-none');
              errorMsg.textContent = 'Fout verbinding, probeer later opnieuw.';
            }
            return;
          }

          var originalText = '';
          if (submitBtn) {
            originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML =
              '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';
          }

          var formData = {};
          var elements = form.elements;
          for (var j = 0; j < elements.length; j++) {
            var el = elements[j];
            if (!el.name || el.name === 'website') continue;
            if (el.type === 'checkbox') {
              formData[el.name] = el.checked;
            } else {
              formData[el.name] = el.value;
            }
          }

          setTimeout(function () {
            if (successMsg) successMsg.classList.remove('d-none');
            if (errorMsg) errorMsg.classList.add('d-none');

            if (__app.notify) {
              __app.notify(
                'Uw bericht is succesvol verzonden. Wij nemen spoedig contact met u op.',
                'success'
              );
            }

            form.reset();
            for (var f = 0; f < fields.length; f++) {
              fields[f].classList.remove('is-valid', 'is-invalid');
            }

            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalText;
            }

            formTimestamp = Date.now();

            setTimeout(function () {
              window.location.href = redirectUrl;
            }, 1500);
          }, 800);
        }, false);
      })(forms[i]);
    }
  }

  function initPrivacyModal() {
    if (__app.privacyModalInit) return;
    __app.privacyModalInit = true;

    var privacyLinks = document.querySelectorAll('.c-form__link, a[href*="privacy"]');
    var hasPrivacyPage = false;

    for (var i = 0; i < privacyLinks.length; i++) {
      var href = privacyLinks[i].getAttribute('href');
      if (href && href.indexOf('privacy') !== -1 && href.indexOf('#') !== 0) {
        hasPrivacyPage = true;
      }
    }

    if (hasPrivacyPage) return;

    var modal = document.createElement('div');
    modal.id = 'privacyModal';
    modal.className = 'c-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Privacybeleid');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="c-modal__backdrop"></div>' +
      '<div class="c-modal__dialog">' +
        '<div class="c-modal__header">' +
          '<h2 class="c-modal__title">Privacybeleid</h2>' +
          '<button type="button" class="c-modal__close" aria-label="Sluiten">' +
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
          '</button>' +
        '</div>' +
        '<div class="c-modal__body">' +
          '<p>Wij verwerken uw persoonsgegevens uitsluitend voor het beantwoorden van uw contactverzoek. Uw gegevens worden niet aan derden verstrekt en worden bewaard conform de AVG-wetgeving. Voor vragen kunt u contact opnemen via het contactformulier.</p>' +
          '<p><a href="privacy.html">Lees ons volledige privacybeleid</a></p>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    var backdrop = modal.querySelector('.c-modal__backdrop');
    var closeBtn = modal.querySelector('.c-modal__close');

    function openModal() {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('u-no-scroll');
      closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('u-no-scroll');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', function (e) {
      if (modal.classList.contains('is-open')) {
        if (e.key === 'Escape' || e.keyCode === 27) {
          closeModal();
        }
      }
    });

    var formPrivacyLinks = document.querySelectorAll('.c-form__link');
    for (var j = 0; j < formPrivacyLinks.length; j++) {
      (function (link) {
        var href = link.getAttribute('href');
        if (!href || href === '#' || href === '#!') {
          link.addEventListener('click', function (e) {
            e.preventDefault();
            openModal();
          });
        }
      })(formPrivacyLinks[j]);
    }
  }

  function initCookieSettings() {
    if (__app.cookieSettingsInit) return;
    __app.cookieSettingsInit = true;

    var openBtn = document.getElementById('openCookieSettings');
    if (!openBtn) return;

    openBtn.addEventListener('click', function () {
      if (__app.notify) {
        __app.notify(
          'Cookievoorkeuren: Momenteel gebruikt deze site alleen functionele cookies.',
          'info'
        );
      }
    });
  }

  function initChatbot() {
    if (__app.chatbotInit) return;
    __app.chatbotInit = true;

    var toggle = document.getElementById('chatbotToggle');
    var panel = document.getElementById('chatbotPanel');
    var input = document.getElementById('chatbotInput');
    var sendBtn = document.getElementById('chatbotSend');

    if (!toggle || !panel) return;

    var responses = [
      'Bedankt voor uw vraag! Wij helpen u graag verder. Neem contact op via het formulier of bel ons.',
      'Goedemorgen! Voor meer informatie kunt u ons bereiken via telefoon of e-mail.',
      'Wij zijn bereikbaar van maandag tot en met vrijdag. Stuur ons een bericht en wij reageren zo snel mogelijk.',
      'Heeft u een vraag over onze diensten? Kijk gerust op onze dienstenpagina of neem contact op.'
    ];

    toggle.addEventListener('click', function () {
      var isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        panel.classList.add('d-none');
        toggle.setAttribute('aria-expanded', 'false');
      } else {
        panel.classList.remove('d-none');
        toggle.setAttribute('aria-expanded', 'true');
        if (input) input.focus();
      }
    });

    function sendMessage() {
      if (!input) return;
      var message = input.value.trim();
      if (!message) return;

      var messagesArea = panel.querySelector('.c-chatbot-messages');
      if (!messagesArea) {
        messagesArea = document.createElement('div');
        messagesArea.className = 'c-chatbot-messages';
        panel.insertBefore(messagesArea, panel.querySelector('.d-flex'));
      }

      var userMsg = document.createElement('div');
      userMsg.className = 'c-chatbot-msg c-chatbot-msg--user';
      userMsg.textContent = message;
      messagesArea.appendChild(userMsg);

      input.value = '';

      setTimeout(function () {
        var botMsg = document.createElement('div');
        botMsg.className = 'c-chatbot-msg c-chatbot-msg--bot';
        var randomIndex = Math.floor(Math.random() * responses.length);
        botMsg.textContent = responses[randomIndex];
        messagesArea.appendChild(botMsg);
        messagesArea.scrollTop = messagesArea.scrollHeight;
      }, 600);

      messagesArea.scrollTop = messagesArea.scrollHeight;
    }

    if (sendBtn) {
      sendBtn.addEventListener('click', sendMessage);
    }

    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });
    }
  }

  function initFAQ() {
    if (__app.faqInit) return;
    __app.faqInit = true;

    var faqItems = document.querySelectorAll('.c-faq__item');
    if (!faqItems.length) return;

    for (var i = 0; i < faqItems.length; i++) {
      (function (item) {
        var question = item.querySelector('.c-faq__question');
        if (!question) return;

        question.addEventListener('click', function () {
          var isOpen = item.classList.contains('is-open');

          for (var j = 0; j < faqItems.length; j++) {
            faqItems[j].classList.remove('is-open');
            var q = faqItems[j].querySelector('.c-faq__question');
            if (q) q.setAttribute('aria-expanded', 'false');
          }

          if (!isOpen) {
            item.classList.add('is-open');
            question.setAttribute('aria-expanded', 'true');
          }
        });

        question.setAttribute('aria-expanded', 'false');
      })(faqItems[i]);
    }
  }

  function initRipple() {
    if (__app.rippleInit) return;
    __app.rippleInit = true;

    var buttons = document.querySelectorAll('.c-button, .btn');

    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.classList.add('c-ripple');

        btn.addEventListener('click', function (e) {
          var existing = btn.querySelector('.c-ripple__circle');
          if (existing) existing.parentNode.removeChild(existing);

          var circle = document.createElement('span');
          circle.className = 'c-ripple__circle';

          var rect = btn.getBoundingClientRect();
          var size = Math.max(rect.width, rect.height);
          var x = e.clientX - rect.left - size / 2;
          var y = e.clientY - rect.top - size / 2;

          circle.setAttribute('data-x', x);
          circle.setAttribute('data-y', y);
          circle.setAttribute('data-size', size);

          btn.appendChild(circle);

          circle.classList.add('c-ripple__circle--animate');

          setTimeout(function () {
            if (circle.parentNode) circle.parentNode.removeChild(circle);
          }, 600);
        });
      })(buttons[i]);
    }
  }

  function initImages() {
    if (__app.imagesInit) return;
    __app.imagesInit = true;

    var svgPlaceholder =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23e8e4dc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%236b7c5c' font-family='sans-serif' font-size='16'%3EAfbeelding niet beschikbaar%3C/text%3E%3C/svg%3E";

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      (function (img) {
        var isLogo =
          img.classList.contains('c-logo__img') ||
          img.closest('.c-logo') !== null;
        var isCritical = img.hasAttribute('data-critical');

        if (!isLogo && !isCritical && !img.getAttribute('loading')) {
          img.setAttribute('loading', 'lazy');
        }

        img.addEventListener('error', function () {
          if (img.src === svgPlaceholder) return;
          img.src = svgPlaceholder;
        });
      })(images[i]);
    }
  }

  function initTocLinks() {
    if (__app.tocLinksInit) return;
    __app.tocLinksInit = true;

    var tocLinks = document.querySelectorAll('.toc-link, .c-policy-toc__link');
    if (!tocLinks.length) return;

    for (var i = 0; i < tocLinks.length; i++) {
      (function (link) {
        var href = link.getAttribute('href');
        if (!href || href.indexOf('#') === -1) return;

        link.addEventListener('click', function (e) {
          var id = href.split('#')[1];
          var target = document.getElementById(id);
          if (!target) return;
          e.preventDefault();

          var offset = getHeaderHeight() + 16;
          var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });

          if (history.pushState) {
            history.pushState(null, null, '#' + id);
          }
        });
      })(tocLinks[i]);
    }
  }

  __app.init = function () {
    if (__app.initialized) return;
    __app.initialized = true;

    initBurger();
    initActiveMenu();
    initSmoothScroll();
    initScrollSpy();
    initScrollToTop();
    initSectionOffsets();
    initNotify();
    initForms();
    initCountUp();
    initPrivacyModal();
    initCookieSettings();
    initChatbot();
    initFAQ();
    initRipple();
    initImages();
    initTocLinks();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      __app.init();
    });
  } else {
    __app.init();
  }
})(window, document);