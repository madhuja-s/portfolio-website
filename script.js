document.addEventListener("DOMContentLoaded", () => {
  // --- Reveal the page (curtain lifts) ---
  const overlay = document.querySelector(".page-transition-overlay");
  const reveal = () => { if (overlay) overlay.classList.add("hidden"); };
  requestAnimationFrame(reveal);
  window.addEventListener("load", reveal);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      document.querySelectorAll(".pt-fade").forEach(el => el.classList.remove("pt-fade"));
      reveal();
    }
  });

  // --- Navigation (edit this list once to change every page) ---
  const NAV = [
    ["index.html", "Home"],
    ["about.html", "About"],
    ["education.html", "Education"],
    ["skills.html", "Skills"],
    ["experience.html", "Experience"],
    ["projects.html", "Projects"],
    ["resume.html", "Resume"],
    ["contact.html", "Contact"]
  ];

  let rawPage = window.location.pathname.split("/").pop() || "index.html";
  if (!rawPage.includes(".")) rawPage += ".html";
  const currentPage = rawPage.startsWith("project-") ? "projects.html" : rawPage;

  const header = document.getElementById("site-header");
  if (header) {
    const links = NAV.map(([href, label]) =>
      `<li><a href="${href}"${href === currentPage ? ' class="active"' : ""}>${label}</a></li>`
    ).join("");

    header.innerHTML = `
      <a href="index.html" class="fn-logo page-link" aria-label="Home">
        <img src="assets/images/avatar-bg.png" alt="MS" />
      </a>
      <nav class="fn-pill" id="fn-pill">
        <span class="fn-indicator"></span>
        <ul class="nav-links">${links}</ul>
      </nav>
      <a class="fn-download" href="assets/resume.pdf" download title="Download Resume" aria-label="Download resume">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/></svg>
      </a>
      <button class="nav-toggle" id="nav-toggle" aria-label="Toggle menu" aria-expanded="false">&#9776;</button>
    `;
  }

  // --- Sliding highlight in the nav pill ---
  const pill = document.getElementById("fn-pill");
  const indicator = pill ? pill.querySelector(".fn-indicator") : null;
  const linkEls = pill ? Array.from(pill.querySelectorAll(".nav-links a")) : [];
  const activeEl = linkEls.find(a => a.classList.contains("active"));

  function place(el, animate) {
    if (!indicator) return;
    if (!el || window.innerWidth <= 850) {
      indicator.style.opacity = 0;
      return;
    }
    if (!animate) indicator.style.transition = "none";
    indicator.style.width = el.offsetWidth + "px";
    indicator.style.transform = `translateX(${el.offsetLeft}px)`;
    indicator.style.opacity = 1;
    if (!animate) {
      void indicator.offsetWidth;
      indicator.style.transition = "";
    }
  }

  if (pill) {
    linkEls.forEach(a => a.addEventListener("mouseenter", () => place(a, true)));
    pill.addEventListener("mouseleave", () => place(activeEl, true));
    place(activeEl, false);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => place(activeEl, false));
    }
    window.addEventListener("resize", () => place(activeEl, false));
  }

  // --- Mobile menu toggle ---
  const toggleBtn = document.getElementById("nav-toggle");
  if (toggleBtn && pill) {
    toggleBtn.addEventListener("click", () => {
      const open = pill.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // --- Animated stat counters ---
  document.querySelectorAll(".stat-num").forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    let current = 0;
    const step = Math.max(1, Math.round(target / 30));
    const tick = () => {
      current += step;
      if (current >= target) {
        counter.textContent = target;
      } else {
        counter.textContent = current;
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  });

  // --- Page transition (fade curtain) ---
  const main = document.querySelector(".main");
  const nav = document.querySelector(".floatnav");

  if (overlay) {
    document.querySelectorAll(".nav-links a, .page-link").forEach(link => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || e.metaKey || e.ctrlKey || e.shiftKey || link.target === "_blank") return;
        e.preventDefault();

        const dest = new URL(href, window.location.href);
        if (dest.pathname === window.location.pathname) return;

        if (main) main.classList.add("pt-fade");
        if (nav) nav.classList.add("pt-fade");
        overlay.classList.remove("hidden");

        setTimeout(() => { window.location.href = dest.href; }, 380);
      });
    });
  }
});