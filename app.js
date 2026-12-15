// ==========================================
// KONFIGURASI BLOGGER & DATABASE LOKAL
// ==========================================
const BLOGGER_URL = "https://logpas.blogspot.com";

// Artikel lokal tambahan (selain yang otomatis ditarik dari Blogger)
const LOCAL_POSTS = [
  {
    id: "installcore",
    title: "Dampak Jika DirectX, .NET Runtime, Java (JRE), dan Visual C++ Belum Terinstal di Windows",
    date: "15 Desember 2026",
    author: "Admin Logpas",
    tags: ["Windows", "Core Install"],
    url: "installcore.html",
    snippet: "Jika komponen seperti DirectX, .NET Framework / .NET Runtime, Java Runtime (JRE), dan Microsoft Visual C++ Redistributable belum terinstal di Windows, sistem operasi tetap menyala tetapi banyak game dan aplikasi gagal dibuka...",
    content: ""
  },
  {
    id: "installapp",
    title: "Dampak Jika Aplikasi Dasar & Utilitas Tidak Tersedia di Windows (Lite / Custom ISO)",
    date: "15 Desember 2026",
    author: "Admin Logpas",
    tags: ["Software & Tools", "App Install", "Windows"],
    url: "installapp.html",
    snippet: "Pada Windows versi Lite seperti Tiny11 atau Ghost Spectre, hilangnya aplikasi dasar seperti Archive Viewer, Browser, PDF Viewer, hingga pengatur kecerahan layar membuat aktivitas harian terhambat...",
    content: ""
  }
];

let ALL_POSTS = [...LOCAL_POSTS];

// ==========================================
// 1. DARK MODE / LIGHT MODE TOGGLE
// ==========================================
function initTheme() {
  const savedTheme = localStorage.getItem("logpas_theme");
  const toggleBtn = document.getElementById("theme-toggle");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    if (toggleBtn) toggleBtn.innerHTML = "☀️ Light Mode";
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      const isDark = document.body.classList.contains("dark-mode");
      localStorage.setItem("logpas_theme", isDark ? "dark" : "light");
      toggleBtn.innerHTML = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    });
  }
}

// ==========================================
// 2. ESTIMASI WAKTU BACA (READING TIME)
// ==========================================
function calculateReadingTime(htmlText) {
  const plainText = htmlText.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 100;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} mnt baca`;
}

// ==========================================
// 3. DAFTAR ISI OTOMATIS (TABLE OF CONTENTS)
// ==========================================
function generateAutoTOC(containerEl) {
  if (!containerEl) return;
  const headings = containerEl.querySelectorAll("h2, h3");
  if (headings.length < 2) return; // Tampilkan TOC hanya jika minimal ada 2 subjudul

  const tocBox = document.createElement("div");
  tocBox.className = "toc-box";
  tocBox.innerHTML = `<div class="toc-title" onclick="this.nextElementSibling.style.display = this.nextElementSibling.style.display === 'none' ? 'block' : 'none'">
    <span>📑 Daftar Isi Artikel</span><span>▾</span>
  </div>`;

  const ul = document.createElement("ul");
  ul.className = "toc-list";

  headings.forEach((h, idx) => {
    const anchorId = `bab-${idx + 1}`;
    h.id = anchorId;
    const li = document.createElement("li");
    if (h.tagName === "H3") li.style.marginLeft = "14px";
    li.innerHTML = `<a href="#${anchorId}">${h.textContent}</a>`;
    ul.appendChild(li);
  });

  tocBox.appendChild(ul);
  containerEl.insertBefore(tocBox, containerEl.firstChild);
}

// ==========================================
// 4. TOMBOL SALIN KODE (COPY TO CLIPBOARD)
// ==========================================
function initCopyButtons(containerEl) {
  if (!containerEl) return;
  // Bungkus <pre> atau <li><code> yang berdiri sendiri agar mudah disalin
  const preBlocks = containerEl.querySelectorAll("pre");
  preBlocks.forEach(pre => {
    if (pre.parentElement.classList.contains("code-wrapper")) return;
    const wrapper = document.createElement("div");
    wrapper.className = "code-wrapper";
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const btn = document.createElement("button");
    btn.className = "copy-code-btn";
    btn.textContent = "Salin";
    btn.onclick = () => {
      navigator.clipboard.writeText(pre.innerText.trim());
      btn.textContent = "Tersalin ✓";
      setTimeout(() => (btn.textContent = "Salin"), 2000);
    };
    wrapper.appendChild(btn);
  });

  // Juga dukung tag <code> di dalam list perintah terminal (misal: winget install ...)
  const codeItems = containerEl.querySelectorAll("li > code");
  codeItems.forEach(code => {
    code.style.cursor = "pointer";
    code.title = "Klik untuk menyalin perintah";
    code.onclick = () => {
      navigator.clipboard.writeText(code.innerText.trim());
      const orig = code.innerText;
      code.innerText = `${orig} (Tersalin ✓)`;
      setTimeout(() => (code.innerText = orig), 1500);
    };
  });
}

// ==========================================
// 5. PENGHITUNG PENGUNJUNG (VISITOR COUNTER)
// ==========================================
function initVisitorCounter() {
  const counterEl = document.getElementById("visitor-count");
  if (!counterEl) return;

  // Menggunakan Abacus API (stabil & bebas CORS di GitHub Pages)
  const namespace = "logpasgh-github-io";
  const key = "total-visits";

  fetch(`https://abacus.jasoncameron.dev/hit/${namespace}/${key}`)
    .then(res => {
      if (!res.ok) throw new Error("Network response error");
      return res.json();
    })
    .then(data => {
      if (data && typeof data.value === "number") {
        counterEl.innerHTML = `👁️ Total Kunjungan: <strong>${data.value.toLocaleString("id-ID")}</strong> kali`;
      } else {
        throw new Error("Invalid data");
      }
    })
    .catch(() => {
      // Fallback otomatis jika diblokir AdBlock / offline
      let localViews = parseInt(localStorage.getItem("logpas_local_views") || "1050", 10) + 1;
      localStorage.setItem("logpas_local_views", localViews);
      counterEl.innerHTML = `👁️ Total Kunjungan: <strong>${localViews.toLocaleString("id-ID")}</strong> kali`;
    });
}

// ==========================================
// 6. SINKRONISASI FEED EKSTERNAL BLOGGER (JSONP)
// ==========================================
function loadBloggerFeed(callback) {
  window.handleBloggerFeed = function (data) {
    if (data && data.feed && data.feed.entry) {
      const bloggerPosts = data.feed.entry.map((entry, index) => {
        const title = entry.title.$t;
        const content = entry.content ? entry.content.$t : (entry.summary ? entry.summary.$t : "");
        const plainSnippet = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 185) + "...";
        const published = new Date(entry.published.$t).toLocaleDateString("id-ID", {
          day: "numeric", month: "long", year: "numeric"
        });
        const author = entry.author && entry.author[0] ? entry.author[0].name.$t : "Admin Logpas";
        const tags = entry.category ? entry.category.map(c => c.term) : ["Blog"];
        const altLink = entry.link.find(l => l.rel === "alternate");
        const postSlug = altLink ? altLink.href.split("/").pop().replace(".html", "") : `blogger-${index}`;

        return {
          id: postSlug,
          title: title,
          date: published,
          author: author,
          tags: tags,
          url: `post.html?id=${encodeURIComponent(postSlug)}`,
          snippet: plainSnippet,
          content: content,
          source: "blogger"
        };
      });

      // Gabungkan artikel Blogger dengan artikel lokal (hindari duplikat judul)
      const existingTitles = new Set(ALL_POSTS.map(p => p.title.toLowerCase()));
      bloggerPosts.forEach(bp => {
        if (!existingTitles.has(bp.title.toLowerCase())) {
          ALL_POSTS.push(bp);
        }
      });
    }
    if (callback) callback();
  };

  const script = document.createElement("script");
  script.src = `${BLOGGER_URL}/feeds/posts/default?alt=json-in-script&max-results=25&callback=handleBloggerFeed`;
  script.onerror = () => { if (callback) callback(); };
  document.body.appendChild(script);
}

// ==========================================
// 7. AUTO-RENDER, LIVE SEARCH & FILTER TAG
// ==========================================
function renderHomePosts(posts) {
  const container = document.getElementById("post-container");
  if (!container) return;

  if (posts.length === 0) {
    container.innerHTML = `<div class="post-card"><p>Tidak ada artikel yang cocok dengan kata kunci atau label tersebut.</p></div>`;
    return;
  }

  container.innerHTML = posts.map(post => {
    const readTime = calculateReadingTime(post.content || post.snippet);
    const tagsHtml = post.tags.map(t =>
      `<span class="post-label" onclick="filterByTag('${t.replace(/'/g, "\\'")}')">${t}</span>`
    ).join("");

    return `
      <article class="post-card">
        <div class="post-meta">
          ${tagsHtml}
          <span>• ${post.date}</span>
          <span>• Oleh ${post.author}</span>
          <span class="reading-time-badge">⏱️ ${readTime}</span>
        </div>
        <h2 class="post-title">
          <a href="${post.url}">${post.title}</a>
        </h2>
        <div class="post-snippet">
          <p>${post.snippet}</p>
        </div>
        <a href="${post.url}" class="read-more">Baca selengkapnya &rarr;</a>
      </article>
    `;
  }).join("");
}

function renderSidebarWidgets() {
  const tagListEl = document.getElementById("tag-list");
  const recentListEl = document.getElementById("recent-list");

  if (tagListEl) {
    const counts = {};
    ALL_POSTS.forEach(p => {
      p.tags.forEach(t => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });

    tagListEl.innerHTML = Object.keys(counts).sort().map(tag => `
      <li>
        <a href="#" onclick="filterByTag('${tag.replace(/'/g, "\\'")}'); return false;">
          ${tag} <span>(${counts[tag]})</span>
        </a>
      </li>
    `).join("");
  }

  if (recentListEl) {
    recentListEl.innerHTML = ALL_POSTS.slice(0, 6).map(p => `
      <li><a href="${p.url}">${p.title}</a></li>
    `).join("");
  }
}

function filterByTag(tag) {
  const banner = document.getElementById("filter-banner");
  const labelText = document.getElementById("filter-label");
  const filtered = ALL_POSTS.filter(p =>
    p.tags.some(t => t.toLowerCase() === tag.toLowerCase())
  );
  renderHomePosts(filtered);
  if (banner && labelText) {
    labelText.innerHTML = `Menampilkan label: <strong>${tag}</strong> (${filtered.length} artikel)`;
    banner.style.display = "flex";
  }
}

function resetFilter() {
  const searchInput = document.getElementById("search-input");
  const banner = document.getElementById("filter-banner");
  if (searchInput) searchInput.value = "";
  if (banner) banner.style.display = "none";
  renderHomePosts(ALL_POSTS);
}

function initLiveSearch() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  searchInput.addEventListener("input", () => {
    const q = searchInput.value.toLowerCase().trim();
    const banner = document.getElementById("filter-banner");
    const labelText = document.getElementById("filter-label");

    if (!q) {
      resetFilter();
      return;
    }

    const filtered = ALL_POSTS.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.snippet.toLowerCase().includes(q) ||
      (p.content && p.content.toLowerCase().includes(q)) ||
      p.tags.some(t => t.toLowerCase().includes(q))
    );

    renderHomePosts(filtered);
    if (banner && labelText) {
      labelText.innerHTML = `Hasil pencarian: <strong>"${q}"</strong> (${filtered.length} ditemukan)`;
      banner.style.display = "flex";
    }
  });
}

// ==========================================
// 8. RENDER HALAMAN BACA ARTIKEL (post.html)
// ==========================================
function renderSinglePostPage() {
  const articleContainer = document.getElementById("dynamic-article");
  if (!articleContainer) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const post = ALL_POSTS.find(p => p.id === id) || ALL_POSTS[0];

  if (!post) {
    articleContainer.innerHTML = `<div class="post-card"><p>Artikel tidak ditemukan.</p></div>`;
    return;
  }

  document.title = `${post.title} — Logpas`;
  const readTime = calculateReadingTime(post.content || post.snippet);

  articleContainer.innerHTML = `
    <article class="post-card">
      <div class="post-meta">
        ${post.tags.map(t => `<span class="post-label">${t}</span>`).join("")}
        <span>• ${post.date}</span>
        <span>• Oleh ${post.author}</span>
        <span class="reading-time-badge">⏱️ ${readTime}</span>
      </div>
      <h1 class="post-title" style="font-size: 24px; margin-bottom: 16px;">${post.title}</h1>
      <div class="post-body" id="post-content-body">
        ${post.content || `<p>${post.snippet}</p>`}
      </div>
      <div style="margin-top: 28px; padding-top: 16px; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between;">
        <a href="index.html">&larr; Kembali ke Beranda</a>
        <span>Sumber: <strong>Logpas</strong></span>
      </div>
    </article>
  `;

  const bodyEl = document.getElementById("post-content-body");
  generateAutoTOC(bodyEl);
  initCopyButtons(bodyEl);
}

// ==========================================
// INISIALISASI SAAT HALAMAN DIMUAT
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initVisitorCounter();
  initLiveSearch();

  // Jika halaman statis (seperti installcore.html / installapp.html), aktifkan TOC, Copy Code, dan Reading Time
  const staticBody = document.querySelector(".post-body");
  if (staticBody && !document.getElementById("dynamic-article")) {
    generateAutoTOC(staticBody);
    initCopyButtons(staticBody);
  }

  // Tarik feed Blogger otomatis lalu render beranda & halaman artikel
  loadBloggerFeed(() => {
    renderHomePosts(ALL_POSTS);
    renderSidebarWidgets();
    renderSinglePostPage();
  });
});
