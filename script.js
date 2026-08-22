(() => {
  const header = document.querySelector("[data-header]");
  const progress = document.querySelector(".scroll-progress span");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const navLinks = [...document.querySelectorAll(".site-nav a")];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateScrollUi = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    progress.style.width = `${ratio * 100}%`;
    header.classList.toggle("scrolled", window.scrollY > 24);
  };

  updateScrollUi();
  window.addEventListener("scroll", updateScrollUi, { passive: true });

  navToggle?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
      navToggle?.setAttribute("aria-label", "Open navigation");
    });
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -7%" }
  );

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
      });
    },
    { rootMargin: "-25% 0px -60%", threshold: [0.05, 0.2, 0.5] }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  const year = document.querySelector("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.querySelector("#matrix-canvas");
  const context = canvas?.getContext("2d");

  if (!canvas || !context || reducedMotion.matches) return;

  const glyphs = "01{}[]<>/\\$#*+";
  let columns = [];
  let animationFrame = 0;
  let lastFrame = 0;
  const fontSize = 16;

  const resizeCanvas = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * scale);
    canvas.height = Math.floor(window.innerHeight * scale);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.ceil(window.innerWidth / fontSize);
    columns = Array.from({ length: count }, () => Math.random() * -60);
  };

  const draw = (time) => {
    if (time - lastFrame > 70) {
      context.fillStyle = "rgba(5, 10, 7, 0.13)";
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);
      context.fillStyle = "#74ff98";
      context.font = "11px Consolas, monospace";
      columns.forEach((position, index) => {
        if (index < columns.length * 0.4 && Math.random() > 0.03) return;
        const glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
        context.fillText(glyph, index * fontSize, position * fontSize);
        columns[index] = position * fontSize > window.innerHeight && Math.random() > 0.975 ? 0 : position + 0.55;
      });
      lastFrame = time;
    }
    animationFrame = requestAnimationFrame(draw);
  };

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });
  animationFrame = requestAnimationFrame(draw);

  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      cancelAnimationFrame(animationFrame);
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
  });
})();
