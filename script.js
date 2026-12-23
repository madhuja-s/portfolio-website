/* =====================================================
   Portfolio engine: builds every screen from data.js,
   runs the 3D ring menu and the 3D page transitions.
   ===================================================== */
(function () {
  "use strict";

  var D = window.PORTFOLIO;
  var Scene = window.Scene3D || { setFocus: function () {}, warp: function () {} };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var mod = function (a, n) { return ((a % n) + n) % n; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var EASE = "cubic-bezier(.2,.8,.2,1)";

  /* ---------- icons ---------- */
  var ICONS = {
    about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    education: '<path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/>',
    skills: '<path d="M12 3l2.6 5.6L21 10l-4.6 4.2L17.6 21 12 17.8 6.4 21l1.2-6.8L3 10l6.4-1.4z"/>',
    experience: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    projects: '<path d="M12 2l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
    resume: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    contact: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.7a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.4-1.4a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.8 2.2z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    trend: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>',
    shield: '<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5l-8-3z"/>',
    chain: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    tracker: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v10M12 10v7M16 13v4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 4 5.7 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.7-4-9s1.5-6.5 4-9z"/>',
    chart: '<rect x="4" y="10" width="3" height="8"/><rect x="10.5" y="6" width="3" height="12"/><rect x="17" y="13" width="3" height="5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    code: '<polyline points="8 6 2 12 8 18"/><polyline points="16 6 22 12 16 18"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    arrow: '<path d="M9 18l6-6-6-6"/>'
  };
  var GITHUB = '<path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.46-1.19-1.11-1.51-1.11-1.51-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.57 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 2.5-.35c.85 0 1.7.12 2.5.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.94-2.35 4.81-4.58 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2z"/>';

  function ico(name, cls) {
    var c = cls ? ' class="' + cls + '"' : "";
    if (name === "github") {
      return '<svg' + c + ' viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + GITHUB + "</svg>";
    }
    return '<svg' + c + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  /* ---------- sections (counts come straight from data.js) ---------- */
  var ORDER = [
    { id: "about", title: "About", sub: "Who I am", icon: "about" },
    { id: "education", title: "Education", sub: D.education.length + " stages", icon: "education" },
    { id: "skills", title: "Skills", sub: D.skills.length + " categories", icon: "skills" },
    { id: "experience", title: "Experience", sub: D.experience.length + " roles", icon: "experience" },
    { id: "projects", title: "Projects", sub: D.projects.length + " featured", icon: "projects" },
    { id: "resume", title: "Resume", sub: "PDF download", icon: "resume" },
    { id: "contact", title: "Contact", sub: "Let's connect", icon: "contact" }
  ];
  var N = ORDER.length;
  var idxOf = function (id) {
    for (var i = 0; i < N; i++) { if (ORDER[i].id === id) return i; }
    return -1;
  };

  /* ---------- static bits ---------- */
  var stage = $("#stage");
  var home = $("#home");
  var crumbEl = $("#hud-crumb");

  $("#hud-logo-img").src = D.logo;
  $("#hud-resume").href = D.resume;
  $("#hero-avatar").src = D.photo;
  $("#hero-avatar").alt = D.name;
  $("#hero-name").textContent = D.name;
  $("#hero-tagline").textContent = D.tagline;
  $("#hero-sub").textContent = D.subtext;

  var statData = [
    [D.projects.length, "Featured Projects"],
    [D.skills.length, "Skill Areas"],
    [D.experience.length, "Roles & Recognitions"]
  ];
  $("#stats").innerHTML = statData.map(function (s) {
    return '<div class="stat"><span class="stat-num" data-target="' + s[0] + '">0</span><span class="stat-label">' + s[1] + "</span></div>";
  }).join("");

  /* ---------- panel builders ---------- */
  function panelHTML(i, meta, body, cls) {
    var s = ORDER[i];
    var prev = ORDER[mod(i - 1, N)];
    var next = ORDER[mod(i + 1, N)];
    return '<section class="panel-screen" id="panel-' + s.id + '" data-id="' + s.id + '" tabindex="-1" hidden aria-label="' + s.title + '">' +
      '<div class="panel-inner">' +
      '<div class="panel-bar"><a class="back-btn" href="#home">' + ico("back") + ' Home</a>' +
      '<span class="crumb">' + pad(i + 1) + " / " + pad(N) + " · " + s.title + "</span></div>" +
      '<article class="panel-card ' + (cls || "") + '">' +
      '<header class="panel-head"><h1>' + s.title + '</h1><span class="panel-meta">' + meta + "</span></header>" +
      body +
      "</article>" +
      '<nav class="panel-foot"><a href="#' + prev.id + '">&lsaquo; ' + prev.title + '</a><a href="#' + next.id + '">' + next.title + " &rsaquo;</a></nav>" +
      "</div></section>";
  }

  function timeline(items) {
    return '<div class="timeline">' + items.map(function (it) {
      var title = it.title || it.role;
      return '<div class="tl-item"><span class="tl-dot"></span><p class="tl-date">' + it.date + "</p>" +
        '<h3 class="tl-title">' + title + "</h3>" +
        (it.org ? '<p class="tl-org">' + it.org + "</p>" : "") +
        (it.points ? "<ul>" + it.points.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  function chips(list, cls) {
    return list.map(function (t) { return '<span class="' + (cls || "chip") + '">' + t + "</span>"; }).join("");
  }

  function aboutBody() {
    var a = D.about;
    return '<div class="about-top"><div class="photo-stage"><div class="photo-frame"><img src="' + D.photo + '" alt="' + D.name + '"></div></div></div>' +
      '<div class="about-text">' +
      '<p class="about-name">' + D.name + "</p>" +
      "<p>" + a.intro + "</p>" +
      '<div class="quick-facts">' + chips(a.facts, "fact-chip") + "</div>" +
      '<blockquote class="pull-quote">' + a.quote + "</blockquote>" +
      a.more.map(function (p) { return "<p>" + p + "</p>"; }).join("") +
      "</div>";
  }

  function skillsBody() {
    return '<div class="skills-grid">' + D.skills.map(function (g) {
      return '<div class="skill-group"><div class="icon-badge">' + ico(g.icon) + "</div><h3>" + g.title + "</h3><div>" + chips(g.items) + "</div></div>";
    }).join("") + "</div>";
  }

  function projectsBody() {
    var cards = D.projects.map(function (p, i) {
      return '<a class="proj-card' + (i === 0 ? " feature" : "") + '" href="#projects/' + p.id + '">' +
        '<div class="icon-badge">' + ico(p.icon) + "</div>" +
        '<p class="proj-type">' + p.type + "</p>" +
        "<h3>" + p.title + "</h3>" +
        "<ul>" + p.summary.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>" +
        '<div class="tech-row">' + chips(p.tech, "tech-chip") + "</div>" +
        '<span class="view-link">View details ' + ico("arrow") + "</span></a>";
    }).join("");
    return '<div id="proj-wrap"><div id="proj-list"><div class="proj-grid">' + cards + "</div>" +
      '<div class="also"><strong>Also worked on:</strong> ' + chips(D.more, "tech-chip") + "</div></div>" +
      '<div id="proj-detail" hidden></div></div>';
  }

  function renderProject(id) {
    var p = null;
    for (var i = 0; i < D.projects.length; i++) { if (D.projects[i].id === id) p = D.projects[i]; }
    if (!p) return "";
    var d = p.detail;
    var links = d.links.length ? '<div class="detail-links">' + d.links.map(function (l) {
      return '<a href="' + l.url + '" target="_blank" rel="noopener" class="btn ' + (l.kind === "github" ? "btn-primary" : "btn-ghost") + ' btn-sm">' +
        ico(l.kind === "github" ? "github" : "external") + " " + l.label + "</a>";
    }).join("") + "</div>" : "";
    return '<a class="back-link" href="#projects">' + ico("back") + " Back to Projects</a>" +
      '<div class="detail-head"><div class="icon-badge">' + ico(p.icon) + "</div><h2>" + p.title + "</h2></div>" +
      '<p class="detail-type">' + d.type + "</p>" +
      '<div class="detail-body"><p>' + d.intro + "</p>" +
      "<ul>" + d.points.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
      '<div class="tech-row">' + chips(d.tech, "tech-chip") + "</div>" +
      links +
      (d.note ? '<p class="note-text">' + d.note + "</p>" : "") + "</div>";
  }

  function resumeBody() {
    return '<div class="resume-body"><div class="icon-badge big">' + ico("resume") + "</div>" +
      "<p>Download a copy of my resume for the full picture of my education, projects, and experience.</p>" +
      '<div class="detail-links center">' +
      '<a class="btn btn-primary" href="' + D.resume + '" download>' + ico("download") + " Download Resume</a>" +
      '<a class="btn btn-ghost" href="' + D.resume + '" target="_blank" rel="noopener">' + ico("external") + " Open in new tab</a>" +
      "</div></div>";
  }

  function contactBody() {
    return '<div class="contact-grid">' + D.contact.map(function (c) {
      var tag = c.href ? "a" : "div";
      var href = c.href ? ' href="' + c.href + '"' : "";
      return "<" + tag + ' class="contact-card"' + href + '><div class="icon-badge">' + ico(c.icon) + "</div><h3>" + c.label + "</h3><p>" + c.value + "</p></" + tag + ">";
    }).join("") + "</div>";
  }

  var bodies = {
    about: [aboutBody(), "Final-year student", "about"],
    education: [timeline(D.education), D.education.length + " stages", ""],
    skills: [skillsBody(), D.skills.length + " categories", ""],
    experience: [timeline(D.experience), D.experience.length + " roles", ""],
    projects: [projectsBody(), D.projects.length + " featured", ""],
    resume: [resumeBody(), "PDF", "resume"],
    contact: [contactBody(), "Let's connect", ""]
  };

  stage.insertAdjacentHTML("beforeend", ORDER.map(function (s, i) {
    var b = bodies[s.id];
    return panelHTML(i, b[1], b[0], b[2]);
  }).join(""));

  var panels = {};
  ORDER.forEach(function (s) { panels[s.id] = $("#panel-" + s.id); });

  /* =====================================================
     3D ring menu (car-select style)
     ===================================================== */
  var ring = $("#ring");
  var ringScene = $("#ring-scene");
  var selCount = $("#sel-count");
  var selTitle = $("#sel-title");
  var selSub = $("#sel-sub");
  var selInfo = $("#sel-info");
  var dotsEl = $("#dots");

  var cards = ORDER.map(function (s, i) {
    var c = document.createElement("div");
    c.className = "ring-card";
    c.setAttribute("role", "button");
    c.setAttribute("tabindex", "-1");
    c.setAttribute("aria-label", "Open " + s.title);
    c.dataset.i = i;
    c.innerHTML = '<div class="face"><span class="face-index">' + pad(i + 1) + '</span><div class="face-icon">' + ico(s.icon) + "</div><h3>" + s.title + "</h3><p>" + s.sub + '</p><span class="face-open">Open ' + ico("arrow") + "</span></div>";
    ring.appendChild(c);
    return c;
  });

  var dots = ORDER.map(function (s, i) {
    var d = document.createElement("button");
    d.className = "dot";
    d.setAttribute("aria-label", s.title);
    d.addEventListener("click", function () { rotateTo(i); });
    dotsEl.appendChild(d);
    return d;
  });

  var pos = 0;
  var sel = -1;
  var step = 360 / N;
  var R = 300;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function layout() {
    var cw = cards[0].offsetWidth || 210;
    var gap = window.innerWidth < 600 ? 58 : 150;
    R = Math.round(cw / 2 / Math.tan(Math.PI / N) + gap);
    step = 360 / N;
    cards.forEach(function (c, i) {
      c.style.transform = "rotateY(" + i * step + "deg) translateZ(" + R + "px)";
    });
    var floor = R * 2 + cw * 0.2;
    if (window.innerWidth < 600) floor = Math.min(floor, window.innerWidth * 1.05);
    ringScene.style.setProperty("--floor-d", Math.round(floor) + "px");
    applyRing();
  }

  var OPS = [1, 0.8, 0.45, 0.2];
  function applyRing() {
    ring.style.transform = "translateZ(" + -R + "px) rotateY(" + -pos * step + "deg)";
    var s = mod(Math.round(pos), N);
    cards.forEach(function (c, i) {
      var d = Math.min(Math.abs(i - s), N - Math.abs(i - s));
      c.style.opacity = OPS[Math.min(d, 3)];
      c.classList.toggle("is-front", d === 0);
      c.setAttribute("tabindex", d === 0 ? "0" : "-1");
    });
    if (s !== sel) {
      sel = s;
      selCount.textContent = pad(s + 1) + " / " + pad(N);
      selTitle.textContent = ORDER[s].title;
      selSub.textContent = ORDER[s].sub;
      selInfo.classList.remove("swap");
      void selInfo.offsetWidth;
      selInfo.classList.add("swap");
      dots.forEach(function (d, i) { d.classList.toggle("on", i === s); });
    }
  }

  function rotateTo(i) {
    var cur = mod(Math.round(pos), N);
    var d = mod(i - cur, N);
    if (d > N / 2) d -= N;
    pos = Math.round(pos) + d;
    applyRing();
  }
  function nextCard() { pos = Math.round(pos) + 1; applyRing(); }
  function prevCard() { pos = Math.round(pos) - 1; applyRing(); }
  function openSelected() { location.hash = "#" + ORDER[sel].id; }

  $("#next").addEventListener("click", nextCard);
  $("#prev").addEventListener("click", prevCard);
  $("#enter").addEventListener("click", openSelected);

  ring.addEventListener("click", function (e) {
    var c = e.target.closest(".ring-card");
    if (!c) return;
    var i = +c.dataset.i;
    if (i === sel) openSelected(); else rotateTo(i);
  });

  /* drag / swipe */
  var drag = null;
  var suppress = false;
  ringScene.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag = { x: e.clientX, lastX: e.clientX, lastT: performance.now(), v: 0, start: pos, moved: false };
  });
  window.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      ring.classList.add("dragging");
    }
    if (!drag.moved) return;
    var now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
    drag.lastX = e.clientX;
    drag.lastT = now;
    pos = drag.start - (dx * 0.35) / step;
    applyRing();
  });
  function endDrag() {
    if (!drag) return;
    if (drag.moved) {
      suppress = true;
      setTimeout(function () { suppress = false; }, 80);
      var extra = (-drag.v * 180 * 0.35) / step;
      var target = Math.round(pos + extra);
      var base = Math.round(drag.start);
      target = Math.max(base - 2, Math.min(base + 2, target));
      pos = target;
      ring.classList.remove("dragging");
      applyRing();
    }
    drag = null;
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  ringScene.addEventListener("click", function (e) {
    if (suppress) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  /* mouse wheel */
  var wheelLock = 0;
  ringScene.addEventListener("wheel", function (e) {
    e.preventDefault();
    var now = Date.now();
    if (now - wheelLock < 420) return;
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 8) return;
    wheelLock = now;
    if (d > 0) nextCard(); else prevCard();
  }, { passive: false });

  window.addEventListener("resize", layout);

  /* =====================================================
     Router + 3D transitions
     ===================================================== */
  var current = { id: null, sub: null };
  var busy = false;

  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    try { h = decodeURIComponent(h); } catch (err) {}
    var parts = h.split("/");
    var id = parts[0];
    if (id !== "home" && idxOf(id) === -1) id = "home";
    return { id: id, sub: parts[1] || null };
  }

  function elOf(id) { return id === "home" ? home : panels[id]; }

  function anim(elm, frames, ms, delay) {
    var a = elm.animate(frames, { duration: ms, delay: delay || 0, easing: EASE, fill: "both" });
    return a.finished.catch(function () {});
  }
  function clear(elm) { elm.getAnimations().forEach(function (a) { a.cancel(); }); }
  function hideEl(elm) { elm.hidden = true; clear(elm); elm.classList.remove("in"); }

  function updateChrome(id, sub) {
    var name = id === "home" ? "Home" : ORDER[idxOf(id)].title;
    var crumb = name.toUpperCase();
    if (sub) {
      for (var i = 0; i < D.projects.length; i++) {
        if (D.projects[i].id === sub) crumb += " / " + D.projects[i].short.toUpperCase();
      }
    }
    crumbEl.textContent = crumb;
    document.title = id === "home" ? D.name + " | Portfolio" : name + " | " + D.name;
    document.body.setAttribute("data-screen", id);
  }

  function applySub(sub, immediate) {
    var list = $("#proj-list");
    var det = $("#proj-detail");
    var wrap = $("#proj-wrap");
    var valid = false;
    for (var i = 0; i < D.projects.length; i++) { if (D.projects[i].id === sub) valid = true; }
    function swap() {
      if (valid) {
        det.innerHTML = renderProject(sub);
        list.hidden = true;
        det.hidden = false;
      } else {
        list.hidden = false;
        det.hidden = true;
      }
      panels.projects.scrollTop = 0;
      updateChrome("projects", valid ? sub : null);
    }
    if (immediate || !wrap.animate) { swap(); return Promise.resolve(); }
    return anim(wrap, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translate3d(0,14px,-60px)" }], 180)
      .then(function () {
        swap();
        return anim(wrap, [{ opacity: 0, transform: "translate3d(0,14px,-60px)" }, { opacity: 1, transform: "none" }], 420);
      })
      .then(function () { clear(wrap); });
  }

  var ZOOM_AWAY = { opacity: 0, transform: "translateZ(-760px) scale(.82)", filter: "blur(10px)" };
  var ZOOM_HOME = { opacity: 1, transform: "none", filter: "blur(0px)" };
  var PANEL_FROM = { opacity: 0, transform: "translate3d(0,44px,280px) rotateX(-16deg) scale(.94)" };
  var PANEL_TO = { opacity: 1, transform: "none" };
  var PANEL_OUT = { opacity: 0, transform: "translate3d(0,34px,320px) rotateX(12deg) scale(1.05)" };

  function go(from, to, sub) {
    Scene.warp(1);
    Scene.setFocus(to === "home" ? 0 : 1);

    var incoming = elOf(to);
    if (to === "projects") applySub(sub, true);
    updateChrome(to, to === "projects" ? sub : null);

    /* first load */
    if (!from) {
      incoming.hidden = false;
      if (to === "home") return Promise.resolve();
      incoming.classList.add("in");
      incoming.scrollTop = 0;
      return anim(incoming, [PANEL_FROM, PANEL_TO], 950).then(function () { clear(incoming); });
    }

    var outgoing = elOf(from);
    incoming.hidden = false;
    if (to === "home") layout();
    if (to !== "home") { incoming.classList.add("in"); incoming.scrollTop = 0; }
    var p;

    if (from === "home") {
      p = Promise.all([
        anim(outgoing, [ZOOM_HOME, ZOOM_AWAY], 650),
        anim(incoming, [PANEL_FROM, PANEL_TO], 900, 180)
      ]);
    } else if (to === "home") {
      p = Promise.all([
        anim(outgoing, [PANEL_TO, PANEL_OUT], 560),
        anim(incoming, [ZOOM_AWAY, ZOOM_HOME], 900, 220)
      ]);
    } else {
      var dir = idxOf(to) > idxOf(from) ? 1 : -1;
      p = Promise.all([
        anim(outgoing, [PANEL_TO, { opacity: 0, transform: "translate3d(" + -dir * 42 + "%,0,-520px) rotateY(" + dir * 58 + "deg)" }], 650),
        anim(incoming, [{ opacity: 0, transform: "translate3d(" + dir * 42 + "%,0,-520px) rotateY(" + -dir * 58 + "deg)" }, PANEL_TO], 820, 120)
      ]);
    }

    return p.then(function () {
      hideEl(outgoing);
      clear(incoming);
      if (incoming.focus) incoming.focus({ preventScroll: true });
    });
  }

  function sync() {
    if (busy) return;
    var want = parseHash();
    if (want.id === current.id) {
      if (want.id === "projects" && want.sub !== current.sub) {
        current = want;
        applySub(want.sub, false);
      }
      return;
    }
    busy = true;
    var from = current.id;
    go(from, want.id, want.sub).then(function () {
      current = want;
      busy = false;
      sync();
    });
  }
  window.addEventListener("hashchange", sync);

  /* keyboard */
  document.addEventListener("keydown", function (e) {
    if (busy) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;
    if (current.id === "home") {
      if (e.key === "ArrowRight") { e.preventDefault(); nextCard(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prevCard(); }
      else if (e.key === "Enter" && (tag === "body" || e.target.classList.contains("ring-card"))) { e.preventDefault(); openSelected(); }
    } else if (current.id) {
      if (e.key === "Escape") {
        if (current.id === "projects" && current.sub) location.hash = "#projects";
        else location.hash = "#home";
      } else if (e.key === "ArrowRight") { location.hash = "#" + ORDER[mod(idxOf(current.id) + 1, N)].id; }
      else if (e.key === "ArrowLeft") { location.hash = "#" + ORDER[mod(idxOf(current.id) - 1, N)].id; }
    }
  });

  /* =====================================================
     Boot: loader -> intro spin -> first screen
     ===================================================== */
  function countUp() {
    $$(".stat-num").forEach(function (el) {
      var target = parseInt(el.dataset.target, 10);
      var cur = 0;
      var stepN = Math.max(1, Math.round(target / 30));
      (function tick() {
        cur += stepN;
        if (cur >= target) { el.textContent = target; return; }
        el.textContent = cur;
        requestAnimationFrame(tick);
      })();
    });
  }

  function intro() {
    if (reduceMotion) { pos = 0; layout(); countUp(); return; }
    ring.style.transition = "none";
    pos = -N;
    applyRing();
    void ring.offsetWidth;
    ring.style.transition = "transform 2.4s cubic-bezier(.16,1,.3,1)";
    pos = 0;
    applyRing();
    Scene.warp(1);
    countUp();
    setTimeout(function () { ring.style.transition = ""; }, 2500);
  }

  function boot() {
    layout();
    var loader = $("#loader");
    var t0 = performance.now();
    var loaded = document.readyState === "complete"
      ? Promise.resolve()
      : new Promise(function (r) { window.addEventListener("load", r, { once: true }); });
    var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

    Promise.all([loaded, fonts]).then(function () {
      return wait(Math.max(0, 1500 - (performance.now() - t0)));
    }).then(function () {
      layout();
      var want = parseHash();
      if (want.id === "home") {
        ring.style.transition = "none";
        pos = -N;
        applyRing();
      }
      if (loader) {
        loader.classList.add("done");
        setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 1000);
      }
      current = { id: null, sub: null };
      busy = true;
      go(null, want.id, want.sub).then(function () {
        current = want;
        busy = false;
        if (want.id === "home") intro();
        sync();
      });
    });
  }

  boot();
})();