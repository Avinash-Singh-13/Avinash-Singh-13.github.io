(function () {
  var root = document.documentElement;

  // Theme
  var toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Sticky nav border
  var nav = document.querySelector(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menuBtn = document.querySelector("[data-menu]");
  var links = document.querySelector(".nav-links");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); });
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Active nav link
  var sections = document.querySelectorAll("section[id]");
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { so.observe(s); });
  }

  // Count-up stats
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = parseFloat(el.getAttribute("data-count"));
        var dec = (el.getAttribute("data-count").split(".")[1] || "").length;
        var start = performance.now(), dur = 1400;
        (function tick(t) {
          var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(dec);
          if (p < 1) requestAnimationFrame(tick);
        })(start);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  // Certificate lightbox
  var lb = document.querySelector(".lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img"), lbTitle = lb.querySelector("h3"), lbPdf = lb.querySelector("[data-lb-pdf]");
    var lastFocus;
    var close = function () { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); if (lastFocus) lastFocus.focus(); };
    document.querySelectorAll("[data-lightbox]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lastFocus = btn;
        lbImg.src = btn.getAttribute("data-lightbox");
        lbImg.alt = btn.getAttribute("data-title");
        lbTitle.textContent = btn.getAttribute("data-title");
        var pdf = btn.getAttribute("data-pdf");
        lbPdf.style.display = pdf ? "" : "none";
        if (pdf) lbPdf.href = pdf;
        lb.classList.add("open");
        lb.setAttribute("aria-hidden", "false");
        lb.querySelector("[data-lb-close]").focus();
      });
    });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.closest("[data-lb-close]")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) close(); });
  }

  // Certificate filters + show more
  var certGrid = document.querySelector("[data-certs]");
  if (certGrid) {
    var moreWrap = document.querySelector(".cert-more");
    var moreBtn = document.querySelector("[data-cert-more]");
    var certCards = certGrid.querySelectorAll(".cert");
    document.querySelectorAll("[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        document.querySelectorAll("[data-filter]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        certCards.forEach(function (c) {
          c.classList.toggle("is-hidden", f !== "all" && c.getAttribute("data-cat") !== f);
          c.classList.add("in");
        });
        var collapse = f === "all" && !certGrid.dataset.expanded;
        certGrid.classList.toggle("collapsed", collapse);
        if (moreWrap) moreWrap.hidden = !collapse;
      });
    });
    if (moreBtn) moreBtn.addEventListener("click", function () {
      certGrid.dataset.expanded = "1";
      certGrid.classList.remove("collapsed");
      certCards.forEach(function (c) { c.classList.add("in"); });
      moreWrap.hidden = true;
    });
  }

  // Copy email
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (!navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText(btn.getAttribute("data-copy")).then(function () {
        btn.classList.add("copied");
        setTimeout(function () { btn.classList.remove("copied"); }, 1600);
      });
    });
  });

  // Year
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
