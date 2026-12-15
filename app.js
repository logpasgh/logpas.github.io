/* Reset & Variabel Tema (Light & Dark Mode) */
:root {
  --bg-body: #f4f6f8;
  --bg-card: #ffffff;
  --bg-header: #1e293b;
  --bg-nav: #0f172a;
  --bg-code: #f1f5f9;
  --bg-box: #f0f9ff;
  --text-main: #2c3e50;
  --text-heading: #1e293b;
  --text-muted: #64748b;
  --border-color: #e2e8f0;
  --accent: #0d6efd;
  --accent-hover: #0b5ed7;
  --label-bg: #e0f2fe;
  --label-text: #0369a1;
}

body.dark-mode {
  --bg-body: #0f172a;
  --bg-card: #1e293b;
  --bg-header: #020617;
  --bg-nav: #090d16;
  --bg-code: #0f172a;
  --bg-box: #172554;
  --text-main: #cbd5e1;
  --text-heading: #f8fafc;
  --text-muted: #94a3b8;
  --border-color: #334155;
  --accent: #3b82f6;
  --accent-hover: #60a5fa;
  --label-bg: #1e3a8a;
  --label-text: #93c5fd;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: var(--bg-body);
  color: var(--text-main);
  line-height: 1.65;
  font-size: 15px;
  transition: background-color 0.25s ease, color 0.25s ease;
}

a {
  color: var(--accent);
  text-decoration: none;
  transition: color 0.2s ease;
}

a:hover {
  color: var(--accent-hover);
  text-decoration: underline;
}

.container {
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 16px;
}

/* Header */
.blog-header {
  background-color: var(--bg-header);
  color: #ffffff;
  border-bottom: 3px solid var(--accent);
}

.header-inner {
  padding: 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.blog-title {
  line-height: 1;
  margin-bottom: 6px;
}

.blog-logo {
  max-height: 60px;
  width: auto;
  display: block;
  object-fit: contain;
}

.blog-desc {
  color: #94a3b8;
  font-size: 14px;
}

/* Tombol Dark Mode Toggle */
.theme-toggle-btn {
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s;
}

.theme-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

/* Navigation Bar */
.blog-nav {
  background-color: var(--bg-nav);
}

.blog-nav ul {
  list-style: none;
  display: flex;
  flex-wrap: wrap;
}

.blog-nav ul li a {
  display: block;
  padding: 12px 18px;
  color: #e2e8f0;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

.blog-nav ul li a:hover,
.blog-nav ul li a.active {
  background-color: var(--accent);
  color: #ffffff;
}

/* Layout Grid (Main + Sidebar) */
.main-wrapper {
  display: grid;
  grid-template-columns: 1fr 310px;
  gap: 24px;
  margin-top: 28px;
  margin-bottom: 40px;
}

/* Post Cards */
.post-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 22px 24px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.post-meta {
  font-size: 12.5px;
  color: var(--text-muted);
  margin-bottom: 8px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.post-label {
  background-color: var(--label-bg);
  color: var(--label-text);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
}

.reading-time-badge {
  background: var(--bg-code);
  color: var(--text-muted);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.post-title {
  font-size: 20px;
  line-height: 1.35;
  margin-bottom: 10px;
}

.post-title a {
  color: var(--text-heading);
}

.post-title a:hover {
  color: var(--accent);
  text-decoration: none;
}

.post-snippet {
  color: var(--text-main);
  margin-bottom: 14px;
}

.read-more {
  display: inline-block;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--accent);
}

/* Isi Artikel & Tabel */
.post-body {
  color: var(--text-main);
  font-size: 15.5px;
  line-height: 1.75;
}

.post-body h2, .post-body h3, .post-body h4 {
  color: var(--text-heading);
  margin: 22px 0 10px;
}

.post-body p {
  margin-bottom: 14px;
}

.post-body ul, .post-body ol {
  margin: 0 0 16px 22px;
}

.post-body li {
  margin-bottom: 6px;
}

.post-body img {
  max-width: 100%;
  height: auto;
  border-radius: 6px;
  margin: 12px 0;
}

.post-body table {
  width: 100%;
  border-collapse: collapse;
  margin: 16px 0;
  font-size: 14px;
}

.post-body th, .post-body td {
  border: 1px solid var(--border-color);
  padding: 10px 12px;
  text-align: left;
}

.post-body th {
  background-color: var(--bg-header);
  color: #ffffff;
}

/* Daftar Isi Otomatis (TOC) */
.toc-box {
  background: var(--bg-box);
  border: 1px solid var(--border-color);
  border-left: 4px solid var(--accent);
  border-radius: 6px;
  padding: 14px 18px;
  margin: 16px 0 22px;
}

.toc-title {
  font-weight: 700;
  font-size: 14.5px;
  color: var(--text-heading);
  margin-bottom: 8px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
}

.toc-list {
  margin: 0 0 0 18px !important;
  font-size: 14px;
}

.toc-list li {
  margin-bottom: 4px;
}

/* Blok Kode & Tombol Salin Kode */
.code-wrapper {
  position: relative;
  margin: 14px 0;
  background: var(--bg-code);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 12px 14px;
  overflow-x: auto;
}

.code-wrapper pre, .code-wrapper code {
  font-family: Consolas, Monaco, "Courier New", monospace;
  font-size: 13.5px;
  color: var(--text-heading);
  background: transparent;
}

code {
  background-color: var(--bg-code);
  color: var(--text-heading);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: Consolas, Monaco, monospace;
  font-size: 13.5px;
}

.copy-code-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  background: var(--bg-card);
  color: var(--text-heading);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 3px 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.copy-code-btn:hover {
  background: var(--accent);
  color: #ffffff;
  border-color: var(--accent);
}

/* Sidebar Widgets */
.widget {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 18px 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.widget-title {
  font-size: 15px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  color: var(--text-heading);
  border-bottom: 2px solid var(--accent);
  padding-bottom: 8px;
  margin-bottom: 14px;
}

/* Search Widget */
.search-box {
  display: flex;
  gap: 6px;
}

.search-box input {
  flex: 1;
  padding: 8px 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-body);
  color: var(--text-heading);
  border-radius: 4px;
  font-size: 14px;
}

/* Label & Popular List */
.label-list, .popular-posts {
  list-style: none;
}

.label-list li {
  border-bottom: 1px dashed var(--border-color);
  padding: 7px 0;
  font-size: 14px;
}

.label-list li:last-child, .popular-posts li:last-child {
  border-bottom: none;
}

.label-list li a {
  display: flex;
  justify-content: space-between;
  color: var(--text-main);
}

.label-list li a span {
  color: var(--text-muted);
  font-size: 12.5px;
}

.popular-posts li {
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
  font-size: 14px;
}

.popular-posts li a {
  color: var(--text-main);
  font-weight: 500;
}

.popular-posts li a:hover {
  color: var(--accent);
}

/* Banner Status Filter */
.filter-banner {
  display: none;
  background: var(--label-bg);
  color: var(--label-text);
  padding: 10px 14px;
  border-radius: 6px;
  margin-bottom: 16px;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

/* Footer */
.blog-footer {
  background-color: var(--bg-header);
  color: #94a3b8;
  text-align: center;
  padding: 20px 0;
  font-size: 13.5px;
  border-top: 1px solid #334155;
}

.blog-footer strong {
  color: #ffffff;
}

.visitor-badge {
  display: inline-block;
  margin-top: 6px;
  background: rgba(255, 255, 255, 0.08);
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12.5px;
  color: #e2e8f0;
}

@media (max-width: 768px) {
  .main-wrapper {
    grid-template-columns: 1fr;
  }
  .header-inner {
    flex-direction: column;
    align-items: flex-start;
  }
  .blog-logo {
    max-height: 50px;
  }
}
