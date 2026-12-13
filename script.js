document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;

  // Ikon Lucide
  const refreshIcons = () => window.lucide && lucide.createIcons();
  refreshIcons();

  // ===== Toggle tema (tersimpan di localStorage) =====
  const themeBtn = document.getElementById("themeToggle");
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);

  const setThemeIcon = () => {
    const dark = root.getAttribute("data-theme") === "dark";
    themeBtn.innerHTML = `<i data-lucide="${dark ? "sun" : "moon"}"></i>`;
    refreshIcons();
  };
  setThemeIcon();

  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    setThemeIcon();
  });

  // ===== Menu mobile =====
  const navLinks = document.getElementById("navLinks");
  document.getElementById("menuBtn").addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));

  // ===== Efek mengetik =====
  const typed = document.getElementById("typed");
  const words = ["Microsoft Word", "Desain Grafis", "Computer Networking", "Fiber Optic Installation"];
  let w = 0, c = 0, del = false;
  (function type() {
    const word = words[w];
    typed.textContent = word.slice(0, c);
    if (!del && c < word.length) c++;
    else if (!del) { del = true; return setTimeout(type, 1400); }
    else if (c > 0) c--;
    else { del = false; w = (w + 1) % words.length; }
    setTimeout(type, del ? 40 : 90);
  })();

  // ===== Active link saat scroll =====
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-links a");
  window.addEventListener("scroll", () => {
    let current = "home";
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  });

  // ===== Animasi muncul + progress bar skill =====
  document.querySelectorAll(".section .card, .section-title, .section-sub").forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("show");
      const fill = e.target.querySelector?.(".fill");
      if (fill) fill.style.width = e.target.dataset.level + "%";
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // ===== Filter project =====
  const chips = document.querySelectorAll(".chip");
  const projects = document.querySelectorAll(".project");
  chips.forEach(chip => chip.addEventListener("click", () => {
    chips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    const f = chip.dataset.filter;
    projects.forEach(p => p.classList.toggle("hide", f !== "all" && p.dataset.category !== f));
  }));

   // ===== Sertifikat PDF (dirender ke canvas dengan PDF.js) =====
  const pdfjs = window.pdfjsLib;
  if (pdfjs) pdfjs.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const pdfCache = new Map();
  const loadPdf = url => {
    if (!pdfCache.has(url)) pdfCache.set(url, pdfjs.getDocument(encodeURI(url)).promise);
    return pdfCache.get(url);
  };

  async function renderPage(pdf, num, canvas, targetWidth) {
    const page = await pdf.getPage(num);
    const base = page.getViewport({ scale: 1 });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vp = page.getViewport({ scale: (targetWidth / base.width) * dpr });
    canvas.width = vp.width;
    canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
  }

  // Thumbnail: render halaman 1 saat kartu mulai terlihat (lazy)
  const thumbObserver = new IntersectionObserver(entries => {
    entries.forEach(async en => {
      if (!en.isIntersecting) return;
      thumbObserver.unobserve(en.target);
      try {
        const pdf = await loadPdf(en.target.dataset.pdf);
        await renderPage(pdf, 1, en.target.querySelector("canvas"), 600);
      } catch (err) { console.error("Gagal memuat PDF:", err); }
    });
  }, { rootMargin: "200px" });
  if (pdfjs) document.querySelectorAll("[data-pdf]").forEach(el => thumbObserver.observe(el));
 
  // ===== Modal sertifikat (PDF) =====
  const modal = document.getElementById("modal");
  const modalPdf = document.getElementById("modalPdf");
  const modalTitle = document.getElementById("modalTitle");

  const closeModal = () => {
    modal.classList.remove("open");
    modalPdf.src = "";
  };

  document.querySelectorAll("[data-cert]").forEach(btn => btn.addEventListener("click", () => {
    modalPdf.src = btn.dataset.cert + "#toolbar=0&navpanes=0&view=FitH";
    modalOpen.href = btn.dataset.cert;
    modalTitle.textContent = btn.dataset.title;
    modal.classList.add("open");
    refreshIcons();
  }));
  document.getElementById("modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  // ===== Proteksi dasar: blokir klik kanan & drag gambar/PDF =====
  document.addEventListener("contextmenu", e => {
    if (e.target.closest("img, iframe, .thumb, .modal-box")) e.preventDefault();
  });
  document.addEventListener("dragstart", e => {
    if (e.target.tagName === "IMG") e.preventDefault();
  });
});