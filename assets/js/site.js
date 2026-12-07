(function () {
  "use strict";

  // 1. Light / Dark Theme Toggle
  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function setTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem("theme", mode);
    } catch (e) {}
  }

  function handleThemeToggle() {
    setTheme(getCurrentTheme() === "dark" ? "light" : "dark");
  }

  var themeBtn = document.getElementById("themeToggle");
  var themeBtnMob = document.getElementById("themeToggleMobile");
  if (themeBtn) themeBtn.addEventListener("click", handleThemeToggle);
  if (themeBtnMob) themeBtnMob.addEventListener("click", handleThemeToggle);

  // 2. Mobile Navigation Dropdown
  var mobileMenuBtn = document.getElementById("mobileMenuBtn");
  var mobileMenu = document.getElementById("mobileMenu");
  var menuIconOpen = document.getElementById("menuIconOpen");
  var menuIconClose = document.getElementById("menuIconClose");

  function setMobileMenu(open) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle("is-hidden", !open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    if (menuIconOpen) menuIconOpen.classList.toggle("is-hidden", open);
    if (menuIconClose) menuIconClose.classList.toggle("is-hidden", !open);
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", function () {
      setMobileMenu(mobileMenu.classList.contains("is-hidden"));
    });
    var mobileLinks = mobileMenu.querySelectorAll("a");
    mobileLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMobileMenu(false);
      });
    });
  }

  // 3. One-Click Email Copy
  var copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    var emailValue = copyEmailBtn.getAttribute("data-email") || "";
    var emailText = document.getElementById("emailText");
    var copyWord = document.getElementById("copyWord");
    var copyIcon = document.getElementById("copyIcon");
    var checkIcon = document.getElementById("checkIcon");
    var copyTimer = null;

    copyEmailBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText && emailValue) {
        navigator.clipboard.writeText(emailValue).catch(function () {});
      }
      if (emailText) emailText.textContent = "Copied to clipboard";
      if (copyWord) copyWord.textContent = "Done";
      if (copyIcon) copyIcon.classList.add("is-hidden");
      if (checkIcon) checkIcon.classList.remove("is-hidden");

      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () {
        if (emailText) emailText.textContent = emailValue;
        if (copyWord) copyWord.textContent = "Copy";
        if (copyIcon) copyIcon.classList.remove("is-hidden");
        if (checkIcon) checkIcon.classList.add("is-hidden");
      }, 1800);
    });
  }

  // 4. Abstract Expand / Collapse (Individual & Per-Section)
  function markLastVisible(container) {
    if (!container) return;
    var rows = Array.prototype.slice.call(container.querySelectorAll(".paper-row"));
    var lastVisible = null;
    rows.forEach(function (row) {
      row.classList.remove("is-last-visible");
      if (!row.classList.contains("is-hidden")) {
        lastVisible = row;
      }
    });
    if (lastVisible) {
      lastVisible.classList.add("is-last-visible");
    }
  }

  function setAbstractOpen(btn, isOpen) {
    var panelId = btn.getAttribute("aria-controls");
    var panel = panelId ? document.getElementById(panelId) : null;
    btn.setAttribute("aria-expanded", String(isOpen));
    if (panel) {
      panel.setAttribute("aria-hidden", String(!isOpen));
      panel.classList.toggle("open", isOpen);
    }
  }

  function syncSectionToggle(container, labelEl) {
    if (!container || !labelEl) return false;
    var visibleBtns = Array.prototype.slice.call(
      container.querySelectorAll(".paper-row:not(.is-hidden) .abstract-btn")
    );
    var openCount = 0;
    visibleBtns.forEach(function (btn) {
      if (btn.getAttribute("aria-expanded") === "true") openCount++;
    });
    var allOpen = visibleBtns.length > 0 && openCount === visibleBtns.length;
    labelEl.innerHTML = allOpen
      ? 'Collapse all<span class="label-desktop"> abstracts</span>'
      : 'Expand all<span class="label-desktop"> abstracts</span>';
    return allOpen;
  }

  var wpListEl = document.getElementById("wpList");
  var pubListEl = document.getElementById("pubList");
  var toggleWpBtn = document.getElementById("toggleWpAbstracts");
  var toggleWpLabel = document.getElementById("toggleWpLabel");
  var togglePubBtn = document.getElementById("togglePubAbstracts");
  var togglePubLabel = document.getElementById("togglePubLabel");

  markLastVisible(wpListEl);

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".abstract-btn") : null;
    if (!btn) return;
    var expanded = btn.getAttribute("aria-expanded") === "true";
    setAbstractOpen(btn, !expanded);
    syncSectionToggle(wpListEl, toggleWpLabel);
    syncSectionToggle(pubListEl, togglePubLabel);
  });

  if (toggleWpBtn && wpListEl) {
    toggleWpBtn.addEventListener("click", function () {
      var allOpen = syncSectionToggle(wpListEl, toggleWpLabel);
      var btns = wpListEl.querySelectorAll(".paper-row:not(.is-hidden) .abstract-btn");
      btns.forEach(function (btn) {
        setAbstractOpen(btn, !allOpen);
      });
      syncSectionToggle(wpListEl, toggleWpLabel);
    });
  }

  if (togglePubBtn && pubListEl) {
    togglePubBtn.addEventListener("click", function () {
      var allOpen = syncSectionToggle(pubListEl, togglePubLabel);
      var btns = pubListEl.querySelectorAll(".paper-row:not(.is-hidden) .abstract-btn");
      btns.forEach(function (btn) {
        setAbstractOpen(btn, !allOpen);
      });
      syncSectionToggle(pubListEl, togglePubLabel);
    });
  }

  // 5. Publications Filter (Selected by default, plus All and Topic Attributes)
  var pubFilterBtns = document.querySelectorAll("[data-pub-filter]");

  function applyPubFilter(filterKey) {
    if (!pubListEl) return;
    pubFilterBtns.forEach(function (btn) {
      var isActive = btn.getAttribute("data-pub-filter") === filterKey;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    var rows = pubListEl.querySelectorAll(".paper-row");
    rows.forEach(function (row) {
      var show = false;
      if (filterKey === "all") {
        show = true;
      } else if (filterKey === "selected") {
        show = row.getAttribute("data-selected") === "true";
      } else {
        var topics = (row.getAttribute("data-topics") || "").split(",");
        show = topics.indexOf(filterKey) !== -1;
      }
      row.classList.toggle("is-hidden", !show);
    });

    markLastVisible(pubListEl);
    syncSectionToggle(pubListEl, togglePubLabel);
  }

  if (pubFilterBtns.length > 0 && pubListEl) {
    pubFilterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPubFilter(btn.getAttribute("data-pub-filter"));
      });
    });
    applyPubFilter("selected");
  }

  // 6. Scroll-Spy for Top Navigation
  var navLinks = document.querySelectorAll("nav a[data-nav]");
  if ("IntersectionObserver" in window && navLinks.length > 0) {
    var sectionIds = ["about", "working-papers", "publications", "teaching"];
    var sections = [];
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sections.push(el);
    });

    if (sections.length > 0) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var activeId = entry.target.id;
              navLinks.forEach(function (link) {
                link.classList.toggle("active", link.getAttribute("data-nav") === activeId);
              });
            }
          });
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
      );
      sections.forEach(function (sec) {
        observer.observe(sec);
      });
    }
  }
})();
