/* ViaDent — interactions */
(function () {
  "use strict";

  /* Sticky header + hide the floating call button while the hero is on screen
     (the hero already has its own "Зателефонувати" button). */
  var header = document.querySelector(".header");
  var hero = document.querySelector(".hero");
  function onScroll() {
    if (window.scrollY > 30) header.classList.add("scrolled");
    else header.classList.remove("scrolled");

    if (hero) {
      var stillInHero = hero.getBoundingClientRect().bottom > 120;
      document.body.classList.toggle("at-hero", stillInHero);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var burger = document.querySelector(".burger");
  var menu = document.querySelector(".mobile-menu");
  var closeBtn = document.querySelector(".mobile-menu .close");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.add("open");
      document.body.style.overflow = "hidden";
    });
    function closeMenu() {
      menu.classList.remove("open");
      document.body.style.overflow = "";
    }
    if (closeBtn) closeBtn.addEventListener("click", closeMenu);
    menu.querySelectorAll("nav a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* Reveal on scroll */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Animated counters */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target;
        var target = parseInt(el.getAttribute("data-count"), 10);
        if (reduced) { el.textContent = target; return; }
        var start = null;
        var dur = 1400;
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* Booking form (front-end validation + success state) */
  var form = document.getElementById("booking-form");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ok = true;
      var firstBad = null;
      form.querySelectorAll(".field[data-required]").forEach(function (f) {
        var input = f.querySelector("input, select, textarea");
        var valid = input.value.trim().length > 0;
        if (input.type === "tel" && valid) {
          valid = /^[\d\s()+-]{10,}$/.test(input.value.trim());
        }
        f.classList.toggle("invalid", !valid);
        if (!valid && !firstBad) firstBad = input;
        if (!valid) ok = false;
      });
      if (!ok) { if (firstBad) firstBad.focus(); return; }
      form.style.display = "none";
      var success = document.querySelector(".form-success");
      if (success) success.classList.add("show");
    });
    form.querySelectorAll(".field input, .field select, .field textarea").forEach(function (input) {
      input.addEventListener("blur", function () {
        var f = input.closest(".field");
        if (f && f.hasAttribute("data-required") && input.value.trim())
          f.classList.remove("invalid");
      });
    });
  }

  /* Works gallery filter */
  var worksTabs = document.querySelectorAll(".works-tab");
  if (worksTabs.length) {
    var workCards = document.querySelectorAll(".work-card");
    worksTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        worksTabs.forEach(function (t) { t.classList.toggle("active", t === tab); });
        var cat = tab.dataset.work;
        workCards.forEach(function (card) {
          card.classList.toggle("works-hidden", cat !== "all" && card.dataset.cat !== cat);
        });
        var grid = document.getElementById("works-grid");
        if (grid) grid.scrollTo({ left: 0, behavior: reduced ? "auto" : "smooth" });
      });
    });
  }

  /* Before/After toggle on work cards */
  document.querySelectorAll(".work-card .work-toggle").forEach(function (toggle) {
    var card = toggle.closest(".work-card");
    toggle.querySelectorAll(".wt-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var after = btn.dataset.state === "after";
        card.classList.toggle("show-after", after);
        toggle.querySelectorAll(".wt-btn").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
    });
  });

  /* Horizontal scrollers (works, doctors) — arrows scroll one card at a time */
  document.querySelectorAll(".works-arrow").forEach(function (arrow) {
    arrow.addEventListener("click", function () {
      var track = document.getElementById(arrow.dataset.track);
      if (!track) return;
      var card = track.querySelector(":scope > *:not(.works-hidden)");
      var step = card ? card.getBoundingClientRect().width + 24 : 300;
      track.scrollBy({
        left: step * parseInt(arrow.dataset.dir, 10),
        behavior: reduced ? "auto" : "smooth"
      });
    });
  });

  /* Callback bar — "зателефонуємо за 30 секунд" */
  if (!sessionStorage.getItem("cbClosed")) {
    var bar = document.createElement("div");
    bar.className = "callback-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Замовити зворотний дзвінок");
    bar.innerHTML =
      '<div class="callback-inner">' +
        '<div class="callback-text">' +
          '<span class="cb-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/></svg></span>' +
          '<p>Хочете, зателефонуємо Вам<b>за 30 секунд?</b></p>' +
        "</div>" +
        '<form class="callback-form" novalidate>' +
          '<input type="tel" name="phone" placeholder="Ваш номер телефону" aria-label="Ваш номер телефону" autocomplete="tel">' +
          '<button class="btn btn-gold" type="submit"><span class="cb-long">Зателефонуйте</span><span class="cb-short">Дзвоніть</span></button>' +
        "</form>" +
        '<span class="callback-timer" aria-hidden="true">00:<b>29</b>.99</span>' +
        '<div class="callback-done"><span class="ck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5.5 5.5L20 6.5"/></svg></span><span>Дякуємо! Уже набираємо ваш номер.</span></div>' +
        '<button class="callback-close" type="button" aria-label="Закрити панель зворотного дзвінка"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      "</div>";
    document.body.appendChild(bar);
    document.body.classList.add("has-callback");

    setTimeout(function () { bar.classList.add("show"); }, 2500);

    /* Animated countdown 00:29.99 -> loops */
    var timerEl = bar.querySelector(".callback-timer");
    var cbReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!cbReduced) {
      var deadline = Date.now() + 30000;
      setInterval(function () {
        var left = deadline - Date.now();
        if (left <= 0) { deadline = Date.now() + 30000; left = 30000; }
        var s = Math.floor(left / 1000);
        var cs = Math.floor((left % 1000) / 10);
        timerEl.innerHTML = "00:<b>" + String(s).padStart(2, "0") + "</b>." + String(cs).padStart(2, "0");
      }, 90);
    }

    var cbForm = bar.querySelector(".callback-form");
    cbForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = cbForm.querySelector("input");
      var val = input.value.trim();
      if (!/^[\d\s()+-]{10,}$/.test(val)) {
        input.focus();
        input.style.outline = "2px solid #e2726a";
        setTimeout(function () { input.style.outline = ""; }, 1600);
        return;
      }
      bar.classList.add("done");
      setTimeout(function () {
        bar.classList.remove("show");
        document.body.classList.remove("has-callback");
      }, 4000);
    });

    bar.querySelector(".callback-close").addEventListener("click", function () {
      bar.classList.remove("show");
      document.body.classList.remove("has-callback");
      sessionStorage.setItem("cbClosed", "1");
    });
  }

  /* Active nav highlighting */
  var path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a, .mobile-menu nav a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === path) a.classList.add("active");
  });
})();
