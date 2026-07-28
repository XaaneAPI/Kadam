/* KadamOne marketing site behaviour.
   All motion checks prefers-reduced-motion first; with motion reduced the page
   still reaches the same final state, just without the animation. */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Sticky navigation ──────────────────────────────────────────────── */
  var nav = document.getElementById("nav");
  var onScroll = function () {
    nav.classList.toggle("stuck", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Mobile menu ────────────────────────────────────────────────────── */
  var toggle = document.querySelector(".nav-toggle");
  var mobile = document.getElementById("nav-mobile");
  if (toggle && mobile) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobile.hidden = open;
    });
    mobile.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        toggle.setAttribute("aria-expanded", "false");
        mobile.hidden = true;
      }
    });
  }

  /* ── Scroll reveal ──────────────────────────────────────────────────── */
  var revealables = document.querySelectorAll(".reveal");
  function revealAll() {
    revealables.forEach(function (el) {
      el.classList.add("in");
    });
  }
  // Anything already on screen is shown straight away, so the first paint is never
  // an empty page while we wait for a scroll event.
  function revealInViewport() {
    var height = window.innerHeight || document.documentElement.clientHeight;
    revealables.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < height && rect.bottom > 0) el.classList.add("in");
    });
  }

  if (reduced || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealables.forEach(function (el) {
      revealObserver.observe(el);
    });
    revealInViewport();
    window.addEventListener("load", revealInViewport);

    // Scroll-based fallback. Some embedded, backgrounded and non-compositing
    // rendering contexts never generate intersections, which would otherwise leave
    // the whole page blank as the reader scrolls. Revealing is idempotent, so
    // running both paths is harmless.
    //
    // Deliberately throttled on a timestamp rather than requestAnimationFrame:
    // rAF is suspended in exactly the contexts this fallback exists for.
    var lastRun = 0;
    window.addEventListener(
      "scroll",
      function () {
        var now = Date.now();
        if (now - lastRun < 100) return;
        lastRun = now;
        revealInViewport();
      },
      { passive: true }
    );
  }

  /* ── Counters ───────────────────────────────────────────────────────── */
  function runCounter(el) {
    var target = Number(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = suffix === "₹" ? "₹" : "";
    var tail = suffix === "₹" ? "" : suffix;

    if (reduced || target === 0) {
      el.textContent = prefix + target + tail;
      return;
    }
    var start = performance.now();
    var duration = 1400;
    var settled = false;
    function settle() {
      if (settled) return;
      settled = true;
      el.textContent = prefix + target + tail;
    }
    function frame(now) {
      if (settled) return;
      var progress = Math.min((now - start) / duration, 1);
      // Ease-out cubic so the number settles rather than stopping dead.
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + Math.round(target * eased) + tail;
      if (progress < 1) requestAnimationFrame(frame);
      else settled = true;
    }
    requestAnimationFrame(frame);
    // requestAnimationFrame is suspended in background tabs and non-compositing
    // contexts. Without this the figure would sit on "0" and read as broken data.
    setTimeout(settle, duration + 250);
  }

  var counters = document.querySelectorAll("[data-count]");
  var counted = new WeakSet();
  function countOnce(el) {
    if (counted.has(el)) return;
    counted.add(el);
    runCounter(el);
  }

  if (!("IntersectionObserver" in window)) {
    counters.forEach(countOnce);
  } else {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            countOnce(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) {
      countObserver.observe(el);
    });
    // Same fallback as the reveals: a stat stuck on "0" reads as broken data.
    var countVisible = function () {
      var height = window.innerHeight || document.documentElement.clientHeight;
      counters.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < height && rect.bottom > 0) countOnce(el);
      });
    };
    countVisible();
    window.addEventListener("scroll", countVisible, { passive: true });
  }

  /* ── Hero progress ring ─────────────────────────────────────────────── */
  var ring = document.getElementById("demo-ring");
  if (ring) {
    var circumference = 327; // matches stroke-dasharray in the stylesheet
    var fill = function () {
      ring.style.strokeDashoffset = String(circumference * (1 - 75 / 120));
    };
    if (reduced) fill();
    else setTimeout(fill, 900);
  }

  /* ── Rotating "next action" in the hero mockup ──────────────────────── */
  var demos = [
    {
      title: "Write a small program using a loop",
      subject: "Programming foundations",
      mins: "45 min",
      reason: "Chosen because it unlocks four later topics."
    },
    {
      title: "Revise Unit 2 before Friday's test",
      subject: "Database Systems",
      mins: "40 min",
      reason: "Due in 3 days and you rated it difficult last time."
    },
    {
      title: "Finish the calculator project milestone",
      subject: "Personal project",
      mins: "35 min",
      reason: "One milestone away from something you can show."
    },
    {
      title: "Practise 5 problems on linked lists",
      subject: "Data Structures",
      mins: "30 min",
      reason: "Needs independent practice before it counts as learned."
    }
  ];
  var titleEl = document.getElementById("demo-title");
  var subjectEl = document.getElementById("demo-subject");
  var minsEl = document.getElementById("demo-mins");
  var reasonEl = document.getElementById("demo-reason");

  if (!reduced && titleEl && subjectEl && minsEl && reasonEl) {
    var index = 0;
    var fields = [titleEl, subjectEl, minsEl, reasonEl];
    setInterval(function () {
      index = (index + 1) % demos.length;
      var next = demos[index];
      fields.forEach(function (el) {
        el.style.transition = "opacity .35s ease, transform .35s ease";
        el.style.opacity = "0";
        el.style.transform = "translateY(-6px)";
      });
      setTimeout(function () {
        titleEl.textContent = next.title;
        subjectEl.textContent = next.subject;
        minsEl.textContent = next.mins;
        reasonEl.textContent = next.reason;
        fields.forEach(function (el) {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      }, 380);
    }, 4200);
  }

  /* ── Accordion: keep one answer open at a time ──────────────────────── */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ── Highlight the section currently in view ────────────────────────── */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav-links a");
  if ("IntersectionObserver" in window && navLinks.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle("current", link.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ── Downloads ──────────────────────────────────────────────────────── */
  // Highlight the build that matches the visitor's device, so a student on a phone
  // is not offered a Windows installer first.
  var isAndroid = /android/i.test(navigator.userAgent);
  var isWindows = /windows|win32|win64/i.test(navigator.userAgent);
  var yours = isAndroid ? "android" : isWindows ? "windows" : null;

  if (yours) {
    var option = document.querySelector('.dl-option[data-platform="' + yours + '"]');
    if (option) {
      option.classList.add("is-yours");
      // Put the matching build first without touching the source order for
      // everyone else.
      option.style.order = "-1";
    }
    var note = document.querySelector("[data-download-note]");
    if (note) {
      note.textContent =
        yours === "android"
          ? "You are on Android, so the APK is highlighted below."
          : "You are on Windows, so the installer is highlighted below.";
    }
  }

  // Release assets are published separately. Until URLs are configured the buttons
  // explain where to get the file rather than silently doing nothing.
  var urls = {
    windows: document.documentElement.getAttribute("data-download-url-windows"),
    android: document.documentElement.getAttribute("data-download-url-android")
  };
  document.querySelectorAll("[data-download]").forEach(function (link) {
    var platform = link.getAttribute("data-download") || "windows";
    var url = urls[platform];
    if (url) {
      link.setAttribute("href", url);
      // Ask the browser to save the file rather than try to display it. Without this
      // some browsers navigate to the binary instead of downloading it.
      link.setAttribute("download", "");
      return;
    }
    link.addEventListener("click", function (event) {
      event.preventDefault();
      var target = document.querySelector("[data-download-note]");
      if (target) {
        target.textContent =
          "Downloads are not published yet — ask the person who shared KadamOne with you for the " +
          (platform === "android" ? "APK." : "ZIP.");
        target.style.color = "var(--accent-deep)";
      }
    });
  });
})();
