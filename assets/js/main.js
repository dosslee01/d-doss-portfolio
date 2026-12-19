/* =========================================================
   d-doss.my | main.js
   Navigation, scroll effects, reveal animations, typing effect,
   and the contact form (Formspree).
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Butter-smooth page scrolling ---------- */
  if (!prefersReducedMotion && typeof window.Lenis === "function") {
    try {
      var lenis = new window.Lenis({
        duration: 1.2,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.05,
        anchors: true
      });
      window.__dDossLenis = lenis;
      function raf(time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      }
      window.requestAnimationFrame(raf);
    } catch (error) {
      /* Keep native scrolling if the enhancement cannot initialise. */
    }
  }
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- D-Doss opening animation ---------- */
  var introScreen = $("#intro-screen");
  var introSkip = $("#intro-skip");
  if (introScreen) {
    var introFinished = false;
    function finishIntro() {
      if (introFinished) return;
      introFinished = true;
      introScreen.classList.add("is-leaving");
      document.body.classList.remove("intro-active");
      window.setTimeout(function () {
        if (introScreen && introScreen.parentNode) introScreen.parentNode.removeChild(introScreen);
      }, 1100);
    }
    if (introSkip) introSkip.addEventListener("click", finishIntro);
    window.setTimeout(finishIntro, prefersReducedMotion ? 900 : 2850);
  }

  /* ---------- Back to top ---------- */
  var backTop = $(".back-top");
  if (backTop) {
    backTop.addEventListener("click", function (event) {
      event.preventDefault();
      try {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      } catch (error) {
        root.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    });
  }

  /* ---------- Interactive portfolio terminal ---------- */
  var terminalForm = $("#terminal-form");
  var terminalInput = $("#terminal-input");
  var terminalOutput = $("#terminal-output");
  if (terminalForm && terminalInput && terminalOutput) {
    var commandHistory = [];
    var historyIndex = 0;
    var terminalCommands = {
      help: "Available commands: help, whoami, cat degree.txt, ls ./skills, pwd, date, uname, echo [text], clear, about, contact, projects, sudo hire-doss",
      whoami: "dossaphorn.lee",
      "cat degree.txt": "BCS (Hons) Computer Systems & Networking\nUniversiti Malaysia Pahang Al-Sultan Abdullah (UMPSA)",
      "ls ./skills": "sql/   java/   networking/   linux/   windows-server/",
      pwd: "/home/dossaphorn/portfolio",
      uname: "D-Doss OS — curious mind, continuous learner.",
      about: "Computer Science student focused on systems, networking and technology.",
      "sudo hire-doss": "Nice choice. Let's talk! Try: contact",
      contact: "Opening the contact section..."
    };
    function addTerminalLine(text, className) {
      var line = document.createElement("div");
      line.className = "terminal-output-line" + (className ? " " + className : "");
      line.textContent = text;
      terminalOutput.appendChild(line);
    }
    terminalForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var command = terminalInput.value.trim();
      if (!command) return;
      addTerminalLine("$ " + command);
      commandHistory.push(command);
      historyIndex = commandHistory.length;
      terminalInput.value = "";
      var normalized = command.toLowerCase();
      if (normalized === "clear") {
        terminalOutput.textContent = "";
      } else if (normalized.indexOf("echo ") === 0) {
        addTerminalLine(command.slice(5));
      } else if (normalized === "date") {
        addTerminalLine(new Date().toString());
      } else if (normalized === "contact" || normalized === "projects") {
        addTerminalLine(terminalCommands[normalized]);
        var target = document.getElementById(normalized);
        if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      } else if (Object.prototype.hasOwnProperty.call(terminalCommands, normalized)) {
        terminalCommands[normalized].split("\n").forEach(function (line) { addTerminalLine(line, "t-out"); });
      } else {
        addTerminalLine("Command not found: " + command + ". Type 'help' to see available commands.");
      }
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
    });
    terminalInput.addEventListener("keydown", function (event) {
      if (event.key === "ArrowUp" && commandHistory.length) {
        event.preventDefault();
        historyIndex = Math.max(0, historyIndex - 1);
        terminalInput.value = commandHistory[historyIndex] || "";
      } else if (event.key === "ArrowDown" && commandHistory.length) {
        event.preventDefault();
        historyIndex = Math.min(commandHistory.length, historyIndex + 1);
        terminalInput.value = commandHistory[historyIndex] || "";
      }
    });
    $("#portfolio-terminal").addEventListener("click", function () { terminalInput.focus(); });
  }

  /* ---------- Footer year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: scrolled state + progress bar ---------- */
  var header = $(".site-header");
  var progressBar = $(".scroll-progress");
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 24);

    var max = root.scrollHeight - root.clientHeight;
    var pct = max > 0 ? Math.min(y / max, 1) : 0;
    if (progressBar) progressBar.style.setProperty("--progress", pct.toFixed(4));
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var toggle = $(".nav-toggle");
  var menu = $("#nav-menu");

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setMenu(false); toggle.focus(); }
    });
    window.matchMedia("(min-width: 921px)").addEventListener("change", function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ---------- Active nav link (scroll spy) ---------- */
  var navLinks = $$(".nav-link");
  var linkFor = {};
  navLinks.forEach(function (a) {
    linkFor[a.getAttribute("href").slice(1)] = a;
  });

  function setActive(id) {
    navLinks.forEach(function (a) {
      a.classList.remove("is-active");
      a.removeAttribute("aria-current");
    });
    if (linkFor[id]) {
      linkFor[id].classList.add("is-active");
      linkFor[id].setAttribute("aria-current", "true");
    }
  }

  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { sectionObserver.observe(s); });
  }

  /* Placeholder links (aria-disabled) should not jump the page */
  $$("a[aria-disabled='true']").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$(".reveal");

  // Stagger siblings slightly so grids cascade in
  revealEls.forEach(function (el) {
    var siblings = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [];
    var index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty("--delay", Math.min(index * 110, 440) + "ms");
  });

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Typing effect (hero) ---------- */
  var typed = $(".typed");
  if (typed) {
    var words = (typed.getAttribute("data-words") || "").split(",").filter(Boolean);
    if (prefersReducedMotion || words.length === 0) {
      typed.textContent = words[0] || "";
    } else {
      var wordIndex = 0, charIndex = 0, deleting = false;
      var TYPE_SPEED = 110, DELETE_SPEED = 60, HOLD = 1600;

      var tick = function () {
        var word = words[wordIndex];
        if (!deleting) {
          charIndex++;
          typed.textContent = word.slice(0, charIndex);
          if (charIndex === word.length) {
            deleting = true;
            return setTimeout(tick, HOLD);
          }
          return setTimeout(tick, TYPE_SPEED);
        }
        charIndex--;
        typed.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          return setTimeout(tick, 350);
        }
        return setTimeout(tick, DELETE_SPEED);
      };
      tick();
    }
  }

  /* =========================================================
     Contact form
     The form posts to Formspree. Replace YOUR_FORM_ID in
     index.html (both the action and data-endpoint attributes).
     ========================================================= */
  var form = $("#contact-form");
  if (form) {
    var endpoint = form.getAttribute("data-endpoint") || "";
    var statusEl = $(".form-status", form);
    var submitBtn = $("button[type='submit']", form);
    var notConfigured = endpoint === "" || endpoint.indexOf("YOUR_FORM_ID") !== -1;

    var RULES = {
      name:    { required: true, max: 100, label: "Name" },
      email:   { required: true, max: 150, label: "Email", pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ },
      subject: { required: true, max: 150, label: "Subject" },
      message: { required: true, min: 10, max: 3000, label: "Message" }
    };

    function setFieldError(name, msg) {
      var field = form.elements[name];
      var wrap = field && field.closest(".field");
      var errEl = $("[data-error-for='" + name + "']", form);
      if (wrap) wrap.classList.toggle("has-error", !!msg);
      if (field) field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (errEl) errEl.textContent = msg || "";
    }

    function validateField(name) {
      var field = form.elements[name];
      var rule = RULES[name];
      if (!field || !rule) return true;
      var value = field.value.trim();
      var msg = "";
      if (rule.required && value === "") msg = rule.label + " is required.";
      else if (rule.min && value.length < rule.min) msg = rule.label + " must be at least " + rule.min + " characters.";
      else if (rule.max && value.length > rule.max) msg = rule.label + " must be under " + (rule.max + 1) + " characters.";
      else if (rule.pattern && !rule.pattern.test(value)) msg = "Please enter a valid email address.";
      setFieldError(name, msg);
      return !msg;
    }

    function setStatus(text, type) {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.toggle("is-success", type === "success");
      statusEl.classList.toggle("is-error", type === "error");
    }

    Object.keys(RULES).forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      field.addEventListener("blur", function () { validateField(name); });
      field.addEventListener("input", function () {
        if (field.closest(".field").classList.contains("has-error")) validateField(name);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("", "");

      var valid = true, firstInvalid = null;
      Object.keys(RULES).forEach(function (name) {
        if (!validateField(name)) {
          valid = false;
          if (!firstInvalid) firstInvalid = form.elements[name];
        }
      });
      if (!valid) {
        setStatus("Please fix the highlighted fields.", "error");
        firstInvalid.focus();
        return;
      }

      // Honeypot filled in: pretend success, send nothing
      if (form.elements._gotcha && form.elements._gotcha.value) {
        form.reset();
        setStatus("Thanks! Your message has been sent.", "success");
        return;
      }

      if (notConfigured) {
        setStatus("The contact form is not connected yet. Please email the address listed above.", "error");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.classList.add("is-loading");
      setStatus("Sending...", "");

      fetch(endpoint, {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (res.ok) {
              form.reset();
              setStatus("Thanks! Your message has been sent. I will get back to you soon.", "success");
            } else {
              var reason = data && data.errors ? data.errors.map(function (er) { return er.message; }).join(" ") : "";
              setStatus(reason || "Sorry, something went wrong. Please try again or email me directly.", "error");
            }
          });
        })
        .catch(function () {
          setStatus("Network error. Please check your connection and try again.", "error");
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.classList.remove("is-loading");
        });
    });
  }
})();


/* ---------- iPhone background video playback ---------- */
(function () {
  var video = document.querySelector(".background-video");
  if (!video) return;

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "true");

  function startBackgroundVideo() {
    if (document.visibilityState === "hidden") return;
    var attempt = video.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(function () {
        /* iOS may defer autoplay until the first user interaction. */
      });
    }
  }

  video.addEventListener("loadedmetadata", startBackgroundVideo);
  video.addEventListener("canplay", startBackgroundVideo);
  document.addEventListener("visibilitychange", startBackgroundVideo);
  window.addEventListener("pageshow", startBackgroundVideo);
  window.addEventListener("touchstart", startBackgroundVideo, { once: true, passive: true });
  window.addEventListener("pointerdown", startBackgroundVideo, { once: true, passive: true });
  startBackgroundVideo();
})();
