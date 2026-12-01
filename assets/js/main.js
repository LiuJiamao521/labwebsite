/* Huang Lab · interactions */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ------------------------------------------------------------------ *
   * Header: shadow on scroll
   * ------------------------------------------------------------------ */
  const header = $("#siteHeader");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ------------------------------------------------------------------ *
   * Mobile menu
   * ------------------------------------------------------------------ */
  const toggle = $(".nav-toggle");
  const menu = $("#mobileMenu");
  const backdrop = $("#menuBackdrop");
  const menuLinks = menu ? $$("a", menu) : [];
  let lastFocused = null;

  const setMenu = (open) => {
    if (!toggle || !menu) return;
    document.body.classList.toggle("menu-open", open);
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.toggleAttribute("inert", !open);

    if (open) {
      lastFocused = document.activeElement;
      window.setTimeout(() => menuLinks[0]?.focus(), 260);
    } else if (lastFocused) {
      lastFocused.focus();
    }
  };

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      setMenu(!menu.classList.contains("is-open"));
    });

    backdrop?.addEventListener("click", () => setMenu(false));
    menuLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setMenu(false);
      }

      if (event.key !== "Tab" || !menu.classList.contains("is-open")) return;

      const focusable = $$('a[href], button:not([disabled])', menu);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
    if (event.matches && menu?.classList.contains("is-open")) setMenu(false);
  });

  /* ------------------------------------------------------------------ *
   * Scroll reveals
   * ------------------------------------------------------------------ */
  $$("[data-stagger]").forEach((group) => {
    $$("[data-reveal]", group).forEach((item, index) => {
      item.style.setProperty("--delay", `${Math.min(index * 70, 420)}ms`);
    });
  });

  const reveals = $$("[data-reveal]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || reduceMotion) {
    reveals.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0 }
    );

    reveals.forEach((item) => observer.observe(item));
  }

  /* ------------------------------------------------------------------ *
   * Publication filters
   * ------------------------------------------------------------------ */
  $$("[data-pub-filter]").forEach((group) => {
    const tabs = $$("[data-filter]", group);
    const rows = $$("[data-year]", group);
    const counter = $(".pub-count", group);

    const apply = (value) => {
      let visible = 0;

      rows.forEach((row) => {
        const match = value === "all" || row.dataset.year === value;
        row.classList.toggle("is-hidden", !match);
        row.setAttribute("aria-hidden", String(!match));
        if (match) visible += 1;
      });

      tabs.forEach((tab) => {
        const active = tab.dataset.filter === value;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-pressed", String(active));
      });

      if (counter) {
        counter.textContent = `${visible} publication${visible === 1 ? "" : "s"}`;
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => apply(tab.dataset.filter || "all"));
    });

    apply("all");
  });

  /* ------------------------------------------------------------------ *
   * Gentle parallax on the home hero (pointer devices only)
   * ------------------------------------------------------------------ */
  const hero = $(".hero");
  const heroVisual = $(".hero__visual");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (hero && heroVisual && finePointer && !reduceMotion) {
    let frame = 0;

    hero.addEventListener("pointermove", (event) => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        heroVisual.style.transform = `translate3d(${x * 9}px, ${y * 7}px, 0)`;
        frame = 0;
      });
    });

    hero.addEventListener("pointerleave", () => {
      heroVisual.style.transform = "";
    });
  }
})();
