/* ============================================================
   ANDROMEDIA — interactions
   No dependencies. Everything degrades to a readable page if
   JavaScript is off.
   ============================================================ */

(function () {
  "use strict";

  var SITE = window.SITE || {};
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------------------------------------------------
     1. Brand injection: the name comes from site-config.js
     --------------------------------------------------------- */
  function paintBrand() {
    if (!SITE.brand) return;
    var upper = SITE.brandUpper || SITE.brand.toUpperCase();
    $$("[data-brand]").forEach(function (el) { el.textContent = SITE.brand; });
    $$("[data-brand-upper]").forEach(function (el) { el.textContent = upper; });
    $$(".brand__mark").forEach(function (el) { el.textContent = SITE.brandMark || SITE.brand.charAt(0); });

    var tagline = SITE.tagline || "Digital marketing agency";
    document.title = upper + " · " + tagline + ", Ulhasnagar";

    $$("[data-instagram]").forEach(function (a) {
      if (SITE.instagramUrl) a.setAttribute("href", SITE.instagramUrl);
    });

    var og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute("content", upper + " · " + tagline);
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute(
        "content",
        tagline + " in Ulhasnagar, Maharashtra. SEO, design and social media for businesses that are done being the " +
        "best-kept secret in town."
      );
    }
    var mail = $$('a[href^="mailto:"]');
    if (SITE.email) mail.forEach(function (a) { a.setAttribute("href", "mailto:" + SITE.email); });
  }

  /* ---------------------------------------------------------
     2. Preloader
     --------------------------------------------------------- */
  function preloader() {
    var loader = $("#loader");
    var countEl = $("#loader-count");
    var bar = $("#loader-bar");
    if (!loader) { document.body.classList.add("is-loaded"); return; }

    if (RM) {
      loader.classList.add("is-done");
      document.body.classList.add("is-loaded");
      return;
    }

    var target = 100;
    var start = performance.now();
    var dur = 1150;

    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = Math.round(eased * target);
      if (countEl) countEl.textContent = (v < 10 ? "0" : "") + v;
      if (bar) bar.style.width = v + "%";
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(function () {
          loader.classList.add("is-done");
          document.body.classList.add("is-loaded");
          setTimeout(function () { loader.style.display = "none"; }, 1000);
        }, 160);
      }
    }
    requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------
     3. Custom cursor
     --------------------------------------------------------- */
  function cursor() {
    var el = $("#cursor");
    if (!el || !FINE_POINTER || RM) return;
    var dot = $(".cursor__dot", el);
    var ring = $(".cursor__ring", el);
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;
    document.body.classList.add("has-cursor");

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();

    var hoverables = "a, button, [data-cursor], input, select, textarea, .chip";
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(hoverables)) document.body.classList.add("cursor-hover");
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest && e.target.closest(hoverables)) document.body.classList.remove("cursor-hover");
    });
  }

  /* ---------------------------------------------------------
     4. Scroll reveals
     --------------------------------------------------------- */
  function reveals() {
    var items = $$("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window) || RM) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     5. Number counters (prices, stats)
     --------------------------------------------------------- */
  function counters() {
    // Prices are never counted up: a price that animates can be read one rupee
    // short if a frame is dropped. They stay as written in the HTML.
    var els = $$("[data-count]").filter(function (el) {
      return !el.closest(".plan__price");
    });
    if (!els.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var finalText = target.toLocaleString("en-IN") + suffix;
      if (RM) { el.textContent = finalText; return; }
      var start = performance.now();
      var dur = 1200;

      function settle() { el.textContent = finalText; }

      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        var v = Math.round(target * eased);
        el.textContent = v.toLocaleString("en-IN") + suffix;
        if (p < 1) requestAnimationFrame(step);
        else settle();
      }
      requestAnimationFrame(step);
      // a price must never be left one rupee short if the last frame is dropped
      setTimeout(settle, dur + 120);
    }

    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     6. Card tilt + spotlight
     --------------------------------------------------------- */
  function tilt() {
    if (!FINE_POINTER || RM) return;
    $$("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ry", ((px - 0.5) * 7).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 7).toFixed(2) + "deg");
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("mouseleave", function () {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ---------------------------------------------------------
     7. Magnetic buttons
     --------------------------------------------------------- */
  function magnetic() {
    if (!FINE_POINTER || RM) return;
    $$(".btn--solid, .btn--ghost").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = "translate(" + (dx * 7).toFixed(1) + "px," + (dy * 5).toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------------------------------------------------------
     8. Header: stuck state, hide on scroll, progress bar
     --------------------------------------------------------- */
  function header() {
    var head = $("#site-header");
    var bar = $("#progress-bar");
    var last = window.scrollY;

    function onScroll() {
      var y = window.scrollY;
      if (head) {
        head.classList.toggle("is-stuck", y > 8);
        if (y > 260 && y > last + 4 && !document.body.classList.contains("menu-open")) {
          head.classList.add("is-hidden");
        } else if (y < last - 4 || y < 260) {
          head.classList.remove("is-hidden");
        }
      }
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      }
      last = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     9. Active nav link
     --------------------------------------------------------- */
  function activeNav() {
    var sections = $$("main section[id]");
    var links = $$("[data-nav]");
    if (!sections.length || !links.length || !("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------------------------------------------------------
     10. Hero: rotating line + glow parallax
     --------------------------------------------------------- */
  function hero() {
    var rot = $("#rotator");
    if (rot && !RM) {
      var words = [
        "building search visibility",
        "designing sites that convert",
        "growing local brands",
        "running social that sells",
        "making you the obvious choice"
      ];
      var i = 0;
      setInterval(function () {
        rot.classList.add("is-out");
        setTimeout(function () {
          i = (i + 1) % words.length;
          rot.textContent = words[i];
          rot.classList.remove("is-out");
        }, 360);
      }, 3400);
    }

    var glow = $(".hero__glow");
    if (!glow || RM) return;
    window.addEventListener("mousemove", function (e) {
      var dx = (e.clientX / window.innerWidth - 0.5) * 26;
      var dy = (e.clientY / window.innerHeight - 0.5) * 22;
      glow.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     11. Mobile menu
     --------------------------------------------------------- */
  function mobileMenu() {
    var toggle = $("#menu-toggle");
    var menu = $("#mobile-menu");
    if (!toggle || !menu) return;

    var head = $("#site-header");

    function setOpen(open) {
      if (open && head) {
        // keep the first link clear of the sticky header, whatever sits above it
        var bottom = head.getBoundingClientRect().bottom;
        menu.style.paddingTop = Math.round(bottom + 44) + "px";
      }
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.classList.toggle("is-locked", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("menu-open"));
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

    /* ---------------------------------------------------------
     12. "Start a project" buttons: scroll to the form and
         preselect the tier that was clicked
     --------------------------------------------------------- */
  function leadLinks() {
    $$("[data-open-lead]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();

        var pkg = btn.getAttribute("data-package") || "";
        var select = $("#f-package");
        if (pkg && select) {
          var match = Array.prototype.filter.call(select.options, function (o) {
            return o.value.toLowerCase().indexOf(pkg.toLowerCase()) === 0;
          })[0];
          if (match) select.value = match.value;
        }

        var target = $("#enquiry");
        if (!target) return;
        var top = target.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: top, behavior: RM ? "auto" : "smooth" });

        setTimeout(function () {
          var first = $("#f-first");
          if (first) first.focus({ preventScroll: true });
        }, RM ? 0 : 760);
      });
    });
  }

/* ---------------------------------------------------------
     13. Lead form: validation + delivery
     --------------------------------------------------------- */
  function fieldError(name, message) {
    var input = document.querySelector('[name="' + name + '"]');
    if (!input) return;
    var wrap = input.closest(".field");
    var slot = document.querySelector('[data-error-for="' + name + '"]');
    if (wrap) wrap.classList.toggle("has-error", !!message);
    if (slot) slot.textContent = message || "";
  }

  function validPhone(value) {
    var digits = (value || "").replace(/[^\d]/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
    if (digits.length === 11 && digits.charAt(0) === "0") digits = digits.slice(1);
    return digits.length === 10;
  }

  function validateForm(form) {
    var ok = true;
    var data = {};
    $$("input, select, textarea", form).forEach(function (el) {
      if (!el.name || el.type === "hidden") return;
      data[el.name] = (el.value || "").trim();
    });

    if (data.first_name.length < 1) { fieldError("first_name", "Your first name, please."); ok = false; } else fieldError("first_name", "");
    if (data.surname.length < 1) { fieldError("surname", "And your surname."); ok = false; } else fieldError("surname", "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { fieldError("email", "That email looks incomplete."); ok = false; } else fieldError("email", "");
    if (!validPhone(data.phone)) { fieldError("phone", "A 10-digit mobile number, please."); ok = false; } else fieldError("phone", "");
    if (data.business.length < 2) { fieldError("business", "Your business name, please."); ok = false; } else fieldError("business", "");

    return ok ? data : null;
  }

  function leadForm() {
    var form = $("#lead-form");
    if (!form) return;
    var status = $("#form-status");
    var submit = $("#lead-submit");
    var wrap = form;
    var success = $("#lead-success");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (status) status.textContent = "";

      var data = validateForm(form);
      if (!data) {
        var firstBad = $(".field.has-error input, .field.has-error select");
        if (firstBad) firstBad.focus({ preventScroll: false });
        return;
      }

      // honeypot: a real person never fills this
      if (data._honey) { showSuccess(); return; }

      var payload = {
        first_name: data.first_name,
        surname: data.surname,
        email: data.email,
        phone: data.phone,
        business: data.business,
        package: data.package || "Not sure yet",
        details: data.details || "(none)",
        _subject: SITE.leadSubject || "New lead from the website",
        _template: "table",
        page: window.location.href
      };

      if (submit) { submit.classList.add("is-loading"); submit.disabled = true; }

      // A request that never answers must not leave the button spinning forever.
      var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

      fetch(SITE.leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (json) {
          var good = json && (json.success === true || json.success === "true");
          if (good) { showSuccess(); }
          else { showFallback(); }
        })
        .catch(showFallback)
        .then(function () {
          if (timer) clearTimeout(timer);
          if (submit) { submit.classList.remove("is-loading"); submit.disabled = false; }
        });

      function showSuccess() {
        if (wrap) wrap.hidden = true;
        if (success) {
          success.hidden = false;
          success.setAttribute("tabindex", "-1");
          success.focus({ preventScroll: true });
        }
        form.reset();
      }

      function showFallback() {
        if (!status) return;
        status.innerHTML =
          "That didn't go through. Email us directly at " +
          '<a href="mailto:' + (SITE.email || "omkarworkflow@gmail.com") + '">' +
          (SITE.email || "omkarworkflow@gmail.com") + "</a> and we'll pick it up from there.";
      }
    });

    // clear an error as soon as the field is edited
    $$("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("input", function () {
        if (el.closest(".field") && el.closest(".field").classList.contains("has-error")) {
          fieldError(el.name, "");
        }
      });
    });
  }

  /* ---------------------------------------------------------
     14. Small stuff
     --------------------------------------------------------- */
  function misc() {
    var year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    // smooth anchor scroll with header offset
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (!id || id === "#") return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top: top, behavior: RM ? "auto" : "smooth" });
      });
    });
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  function boot() {
    paintBrand();
    preloader();
    cursor();
    reveals();
    counters();
    tilt();
    magnetic();
    header();
    activeNav();
    hero();
    mobileMenu();
    leadLinks();
    leadForm();
    misc();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
