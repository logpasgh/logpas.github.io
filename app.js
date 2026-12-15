// ==========================================
// KONFIGURASI BLOGGER & DATABASE LOKAL
// ==========================================
const BLOGGER_URL = "https://logpas.blogspot.com";
const POSTS_PER_PAGE = 5; // Jumlah artikel per halaman (Paginasi Otomatis)

// Kosongkan agar semua artikel diambil otomatis dari data.json & Blogger
const LOCAL_POSTS = [];

let ALL_POSTS = [...LOCAL_POSTS];
let CURRENT_FILTERED_POSTS = [];
let CURRENT_PAGE = 1;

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
  if (headings.length < 2) return;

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
      let localViews = parseInt(localStorage.getItem("logpas_local_views") || "1050", 10) + 1;
      localStorage.setItem("logpas_local_views", localViews);
      counterEl.innerHTML = `👁️ Total Kunjungan: <strong>${localViews.toLocaleString("id-ID")}</strong> kali`;
    });
}

// ==========================================
// 6. SINKRONISASI DATA.JSON LOKAL & FEED BLOGGER
// ==========================================
function loadLocalJsonData() {
  return fetch("data.json?v=" + Date.now())
    .then(res => {
      if (!res.ok) return [];
      return res.json();
    })
    .then(jsonPosts => {
      if (Array.isArray(jsonPosts)) {
        const existingTitles = new Set(ALL_POSTS.map(p => p.title.toLowerCase()));
        jsonPosts.forEach(jp => {
          if (!existingTitles.has(jp.title.toLowerCase())) {
            ALL_POSTS.push(jp);
          }
        });
      }
    })
    .catch(() => {
      // Abaikan jika data.json belum dibuat atau kosong
    });
}

function loadBloggerFeed(callback) {
  loadLocalJsonData().finally(() => {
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
    script.src = `${BLOGGER_URL}/feeds/posts/default?alt=json-in-script&max-results=50&callback=handleBloggerFeed`;
    script.onerror = () => { if (callback) callback(); };
    document.body.appendChild(script);
  });
}

// ==========================================
// 7. AUTO-RENDER, PAGINASI OTOMATIS, LIVE SEARCH & FILTER TAG
// ==========================================
function renderHomePosts(posts, page = 1) {
  const container = document.getElementById("post-container");
  if (!container) return;

  CURRENT_FILTERED_POSTS = posts;
  CURRENT_PAGE = page;

  if (posts.length === 0) {
    container.innerHTML = `<div class="post-card"><p>Tidak ada artikel yang cocok dengan kata kunci atau label tersebut.</p></div>`;
    return;
  }

  const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);
  if (CURRENT_PAGE > totalPages) CURRENT_PAGE = totalPages;
  if (CURRENT_PAGE < 1) CURRENT_PAGE = 1;

  const startIdx = (CURRENT_PAGE - 1) * POSTS_PER_PAGE;
  const paginatedPosts = posts.slice(startIdx, startIdx + POSTS_PER_PAGE);

  const postsHtml = paginatedPosts.map(post => {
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

  // Render Navigasi Paginasi Otomatis jika lebih dari 1 halaman
  let paginationHtml = "";
  if (totalPages > 1) {
    let pageNumbers = "";
    for (let i = 1; i <= totalPages; i++) {
      const activeStyle = i === CURRENT_PAGE
        ? "background: var(--accent); color: #fff; border-color: var(--accent);"
        : "background: var(--bg-card); color: var(--text-main); border-color: var(--border-color);";
      pageNumbers += `
        <button onclick="changePage(${i})" style="
          padding: 6px 12px;
          border: 1px solid;
          border-radius: 5px;
          cursor: pointer;
          font-weight: 600;
          font-size: 13.5px;
          ${activeStyle}
        ">${i}</button>
      `;
    }

    paginationHtml = `
      <div class="blog-pager" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:var(--bg-card); border:1px solid var(--border-color); border-radius:6px; padding:12px 16px;">
        <button onclick="changePage(${CURRENT_PAGE - 1})" ${CURRENT_PAGE === 1 ? "disabled" : ""} style="
          padding: 6px 12px;
          background: var(--bg-code);
          color: ${CURRENT_PAGE === 1 ? "var(--text-muted)" : "var(--text-heading)"};
          border: 1px solid var(--border-color);
          border-radius: 5px;
          cursor: ${CURRENT_PAGE === 1 ? "not-allowed" : "pointer"};
          font-size: 13.5px;
          font-weight: 500;
        ">&laquo; Sebelumnya</button>

        <div style="display:flex; gap:6px; flex-wrap:wrap;">${pageNumbers}</div>

        <button onclick="changePage(${CURRENT_PAGE + 1})" ${CURRENT_PAGE === totalPages ? "disabled" : ""} style="
          padding: 6px 12px;
          background: var(--bg-code);
          color: ${CURRENT_PAGE === totalPages ? "var(--text-muted)" : "var(--text-heading)"};
          border: 1px solid var(--border-color);
          border-radius: 5px;
          cursor: ${CURRENT_PAGE === totalPages ? "not-allowed" : "pointer"};
          font-size: 13.5px;
          font-weight: 500;
        ">Berikutnya &raquo;</button>
      </div>
    `;
  }

  container.innerHTML = postsHtml + paginationHtml;
}

function changePage(page) {
  renderHomePosts(CURRENT_FILTERED_POSTS, page);
  window.scrollTo({ top: 0, behavior: "smooth" });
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
  renderHomePosts(filtered, 1);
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
  renderHomePosts(ALL_POSTS, 1);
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

    renderHomePosts(filtered, 1);
    if (banner && labelText) {
      labelText.innerHTML = `Hasil pencarian: <strong>"${q}"</strong> (${filtered.length} ditemukan)`;
      banner.style.display = "flex";
    }
  });
}

// ==========================================
// 8. TOMBOL BERBAGI CEPAT (SHARE BUTTONS)
// ==========================================
function buildShareButtonsHtml(title, url) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return `
    <div style="margin-top: 24px; padding: 14px 16px; background: var(--bg-code); border: 1px solid var(--border-color); border-radius: 6px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
      <span style="font-size: 13.5px; font-weight: 700; color: var(--text-heading);">📤 Bagikan Artikel:</span>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <a href="https://api.whatsapp.com/send?text=${encodedTitle}%20-%20${encodedUrl}" target="_blank" rel="noopener" style="background: #25D366; color: #fff; padding: 6px 12px; border-radius: 5px; font-size: 13px; font-weight: 600; text-decoration: none;">WhatsApp</a>
        <a href="https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}" target="_blank" rel="noopener" style="background: #0088cc; color: #fff; padding: 6px 12px; border-radius: 5px; font-size: 13px; font-weight: 600; text-decoration: none;">Telegram</a>
        <a href="https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}" target="_blank" rel="noopener" style="background: #0f172a; color: #fff; padding: 6px 12px; border-radius: 5px; font-size: 13px; font-weight: 600; text-decoration: none;">X / Twitter</a>
        <button onclick="copyPostLink(this, '${url.replace(/'/g, "\\'")}')" style="background: var(--accent); color: #fff; border: none; padding: 6px 12px; border-radius: 5px; font-size: 13px; font-weight: 600; cursor: pointer;">🔗 Salin Link</button>
      </div>
    </div>
  `;
}

function copyPostLink(btn, url) {
  navigator.clipboard.writeText(url);
  const orig = btn.innerHTML;
  btn.innerHTML = "✅ Link Tersalin";
  setTimeout(() => (btn.innerHTML = orig), 2000);
}

// ==========================================
// 9. ARTIKEL TERKAIT (RELATED POSTS)
// ==========================================
function buildRelatedPostsHtml(currentPost) {
  const others = ALL_POSTS.filter(p => p.id !== currentPost.id);
  if (others.length === 0) return "";

  let related = others.filter(p =>
    p.tags.some(t => currentPost.tags.some(ct => ct.toLowerCase() === t.toLowerCase()))
  );

  if (related.length < 3) {
    const existingIds = new Set(related.map(r => r.id));
    others.forEach(o => {
      if (related.length < 3 && !existingIds.has(o.id)) {
        related.push(o);
      }
    });
  } else {
    related = related.slice(0, 3);
  }

  return `
    <div class="post-card" style="margin-top: 20px;">
      <h3 class="widget-title" style="margin-bottom: 12px;">📚 Artikel Terkait</h3>
      <ul style="list-style: none; padding: 0; margin: 0;">
        ${related.map(r => `
          <li style="padding: 9px 0; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 10px;">
            <a href="${r.url}" style="font-weight: 600; font-size: 14.5px; color: var(--text-heading);">${r.title}</a>
            <span style="font-size: 12px; color: var(--text-muted); white-space: nowrap;">${r.date}</span>
          </li>
        `).join("")}
      </ul>
    </div>
  `;
}

// ==========================================
// 10. RENDER HALAMAN BACA ARTIKEL (post.html)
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
  const shareHtml = buildShareButtonsHtml(post.title, window.location.href);
  const relatedHtml = buildRelatedPostsHtml(post);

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
      ${shareHtml}
      <div style="margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between;">
        <a href="index.html">&larr; Kembali ke Beranda</a>
        <span>Sumber: <strong>Logpas</strong></span>
      </div>
    </article>
    ${relatedHtml}
  `;

  const bodyEl = document.getElementById("post-content-body");
  generateAutoTOC(bodyEl);
  initCopyButtons(bodyEl);
  initAutoWebP(bodyEl);
}

// ==========================================
// 11. READING PROGRESS BAR & TOMBOL BACK TO TOP
// ==========================================
function initReadingProgressAndBackToTop() {
  const progressBar = document.createElement("div");
  progressBar.id = "logpas-reading-progress";
  progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0%;
    height: 3.5px;
    background: linear-gradient(90deg, #0d6efd, #38bdf8);
    z-index: 99998;
    transition: width 0.1s ease-out;
  `;
  document.body.appendChild(progressBar);

  const backBtn = document.createElement("button");
  backBtn.id = "logpas-back-to-top";
  backBtn.title = "Kembali ke Atas";
  backBtn.innerHTML = "&#8679;";
  backBtn.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--accent, #0d6efd);
    color: #ffffff;
    border: none;
    font-size: 22px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    z-index: 99997;
    opacity: 0;
    visibility: hidden;
    transform: translateY(12px);
    transition: opacity 0.25s, transform 0.25s, visibility 0.25s;
  `;
  backBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(backBtn);

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, scrollPercent))}%`;

    if (scrollTop > 300) {
      backBtn.style.opacity = "1";
      backBtn.style.visibility = "visible";
      backBtn.style.transform = "translateY(0)";
    } else {
      backBtn.style.opacity = "0";
      backBtn.style.visibility = "hidden";
      backBtn.style.transform = "translateY(12px)";
    }
  });
}

// ==========================================
// 12. FITUR ANTI-ADBLOCKER (BAIT + NETWORK CHECK)
// ==========================================
function initAntiAdBlock() {
  const bait = document.createElement("div");
  bait.className = "adsbox ad-banner ad-placement pub_300x250 pub_728x90 text-ad";
  bait.style.cssText = "width: 1px !important; height: 1px !important; position: absolute !important; left: -10000px !important; top: -1000px !important;";
  bait.innerHTML = "&nbsp;";
  document.body.appendChild(bait);

  setTimeout(() => {
    const isBlockedByCSS =
      !bait ||
      bait.offsetParent === null ||
      bait.offsetHeight === 0 ||
      bait.offsetWidth === 0 ||
      window.getComputedStyle(bait).display === "none" ||
      window.getComputedStyle(bait).visibility === "hidden";

    if (bait && bait.parentNode) {
      bait.parentNode.removeChild(bait);
    }

    if (isBlockedByCSS) {
      showAdBlockModal();
    } else {
      fetch("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js", {
        method: "HEAD",
        mode: "no-cors"
      }).catch(() => {
        showAdBlockModal();
      });
    }
  }, 300);
}

function showAdBlockModal() {
  if (document.getElementById("logpas-adblock-overlay")) return;

  document.body.style.overflow = "hidden";

  const overlay = document.createElement("div");
  overlay.id = "logpas-adblock-overlay";
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: rgba(15, 23, 42, 0.88);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  `;

  overlay.innerHTML = `
    <div style="
      background: var(--bg-card, #ffffff);
      color: var(--text-main, #2c3e50);
      border: 1px solid var(--border-color, #e2e8f0);
      border-top: 4px solid #ef4444;
      max-width: 440px;
      width: 100%;
      border-radius: 10px;
      padding: 26px 24px;
      text-align: center;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.35);
      font-family: inherit;
    ">
      <div style="
        width: 54px;
        height: 54px;
        margin: 0 auto 14px;
        background: #fee2e2;
        color: #dc2626;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        font-weight: bold;
      ">🛡️</div>

      <h2 style="
        color: var(--text-heading, #1e293b);
        font-size: 20px;
        margin-bottom: 10px;
      ">AdBlocker Terdeteksi!</h2>

      <p style="
        font-size: 14.5px;
        line-height: 1.6;
        margin-bottom: 18px;
        color: var(--text-main, #475569);
      ">
        Mohon nonaktifkan ekstensi <strong>AdBlock / Brave Shield</strong> pada situs <strong>Logpas</strong> untuk mendukung keberlangsungan konten tutorial dan dokumentasi utilitas gratis kami.
      </p>

      <div style="
        background: var(--bg-code, #f1f5f9);
        padding: 10px 12px;
        border-radius: 6px;
        font-size: 13px;
        margin-bottom: 20px;
        text-align: left;
      ">
        <strong>Cara Menonaktifkan:</strong>
        <ol style="margin: 6px 0 0 18px; padding: 0;">
          <li>Klik ikon ekstensi AdBlock di pojok kanan atas browser.</li>
          <li>Pilih <em>"Pause on this site"</em> atau matikan untuk situs ini.</li>
          <li>Klik tombol <strong>Muat Ulang Halaman</strong> di bawah.</li>
        </ol>
      </div>

      <button onclick="window.location.reload()" style="
        background: #0d6efd;
        color: #ffffff;
        border: none;
        padding: 11px 22px;
        border-radius: 6px;
        font-size: 14.5px;
        font-weight: 600;
        cursor: pointer;
        width: 100%;
        transition: background 0.2s;
      " onmouseover="this.style.background='#0b5ed7'" onmouseout="this.style.background='#0d6efd'">
        🔄 Saya Sudah Matikan AdBlock (Muat Ulang)
      </button>
    </div>
  `;

  document.body.appendChild(overlay);
}

// ==========================================
// 13. AUTO-OPTIMASI GAMBAR KE WEBP & LAZY LOAD
// ==========================================
function convertBloggerUrlToWebP(url) {
  if (!url || (!url.includes("googleusercontent.com") && !url.includes("blogspot.com"))) {
    return url;
  }
  if (url.includes("-rw/")) return url;
  return url.replace(/\/([swh]\d+[^/]*)\//, "/$1-rw/");
}

function initAutoWebP(rootElement = document) {
  const canvas = document.createElement("canvas");
  const supportsWebP = canvas.toDataURL && canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0;
  if (!supportsWebP) return;

  const images = rootElement.querySelectorAll("img");
  images.forEach(img => {
    const originalSrc = img.getAttribute("src");
    if (!originalSrc) return;

    if (!img.hasAttribute("loading") && !img.classList.contains("blog-logo")) {
      img.setAttribute("loading", "lazy");
      img.setAttribute("decoding", "async");
    }

    const webpSrc = convertBloggerUrlToWebP(originalSrc);
    if (webpSrc !== originalSrc) {
      img.onerror = function () {
        this.onerror = null;
        this.src = originalSrc;
      };
      img.src = webpSrc;
    }
  });
}

// ==========================================
// INISIALISASI SAAT HALAMAN DIMUAT
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initAutoWebP(document);
  initReadingProgressAndBackToTop();
  initAntiAdBlock();
  initVisitorCounter();
  initLiveSearch();

  // Jika halaman statis (seperti about.html) memiliki .post-body, aktifkan TOC, Copy Code & Share Buttons
  const staticBody = document.querySelector(".post-body");
  if (staticBody && !document.getElementById("dynamic-article")) {
    generateAutoTOC(staticBody);
    initCopyButtons(staticBody);
    initAutoWebP(staticBody);
    staticBody.insertAdjacentHTML("afterend", buildShareButtonsHtml(document.title, window.location.href));
  }

  // Tarik data.json lokal & feed Blogger otomatis lalu render beranda & halaman artikel
  loadBloggerFeed(() => {
    renderHomePosts(ALL_POSTS, 1);
    renderSidebarWidgets();
    renderSinglePostPage();
  });
});
