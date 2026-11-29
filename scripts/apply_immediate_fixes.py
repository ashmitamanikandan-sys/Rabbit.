# -*- coding: utf-8 -*-
import os
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

ROOT_DIR = r"C:\Users\Manik\.gemini\antigravity\scratch\rabbit-app"

# 1. FIX rabbit-shell.css
css_path = os.path.join(ROOT_DIR, "rabbit-shell.css")
with open(css_path, "r", encoding="utf-8") as f:
    css = f.read()

# Replace object-fit: contain with object-fit: cover for proper full covers
css = re.sub(r'(\.rabbit-cover-frame img\s*\{[^}]*object-fit:\s*)contain;', r'\1cover;', css)

if ".rabbit-saved-cover img" not in css:
    css += """
.rabbit-saved-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}
"""

with open(css_path, "w", encoding="utf-8") as f:
    f.write(css)
print("✓ Fixed rabbit-shell.css: object-fit cover")


# 2. FIX rabbit-rabbitverse.js
rverse_path = os.path.join(ROOT_DIR, "rabbit-rabbitverse.js")
with open(rverse_path, "r", encoding="utf-8") as f:
    rv = f.read()

# Add bookId to PISCES_STARS
rv_fix = """
    // Knot / Vertex
    { id: 'alrescha', bookId: 'meditations', name: 'Alrescha', nx: 0.50, ny: 0.78, r: 4.5, book: 'Meditations', ch: 'Ch. 4 — The Inner Citadel', label: 'Core Reflection' },

    // Western Ribbon to the Circlet
    { id: 'xi_psc', bookId: 'atomic-habits', name: 'ξ Piscium', nx: 0.58, ny: 0.70, r: 3.2, book: 'Atomic Habits', ch: 'Ch. 1 — Tiny Adjustments', label: 'Identity & Habit' },
    { id: 'nu_psc', bookId: 'deep-work', name: 'ν Piscium', nx: 0.65, ny: 0.62, r: 3.2, book: 'Deep Work', ch: 'Ch. 2 — Depth Over Distraction', label: 'Focus & Ritual' },
    { id: 'mu_psc', bookId: 'the-psychology-of-money', name: 'μ Piscium', nx: 0.72, ny: 0.54, r: 3.4, book: 'The Psychology of Money', ch: 'Ch. 3 — Never Enough', label: 'Wisdom & Wealth' },

    // The Circlet of Pisces (Western Fish Ring)
    { id: 'circlet_1', bookId: 'dune', name: 'γ Piscium', nx: 0.78, ny: 0.44, r: 3.8, book: 'Dune', ch: 'Part 1 — Fear is the Mind-Killer', label: 'Will & Survival' },
    { id: 'circlet_2', bookId: 'neuromancer', name: 'θ Piscium', nx: 0.85, ny: 0.40, r: 3.6, book: 'Neuromancer', ch: 'Ch. 1 — The Matrix', label: 'Digital Frontier' },
    { id: 'circlet_3', bookId: 'fahrenheit-451', name: 'ι Piscium', nx: 0.88, ny: 0.31, r: 3.6, book: 'Fahrenheit 451', ch: 'Part 1 — The Hearth & Salamander', label: 'Freedom of Thought' },
    { id: 'circlet_4', bookId: 'snow-crash', name: '19 Piscium', nx: 0.84, ny: 0.23, r: 3.4, book: 'Snow Crash', ch: 'Ch. 1 — The Deliverator', label: 'Virtual Worlds' },
    { id: 'circlet_5', bookId: 'foundation', name: 'λ Piscium', nx: 0.76, ny: 0.25, r: 3.6, book: 'Foundation', ch: 'Part 1 — Psychohistory', label: 'Calculated Future' },
    { id: 'circlet_6', bookId: 'hyperion', name: 'κ Piscium', nx: 0.73, ny: 0.35, r: 3.8, book: 'Hyperion', ch: 'Ch. 1 — The Pilgrim Story', label: 'Cosmic Pilgrimage' },

    // Northern Ribbon to Northern Fish
    { id: 'delta_psc', bookId: 'siddhartha', name: 'δ Piscium', nx: 0.42, ny: 0.66, r: 3.2, book: 'Siddhartha', ch: 'Ch. 1 — The Brahmin Son', label: 'Awakening' },
    { id: 'epsilon_psc', bookId: 'gitanjali', name: 'ε Piscium', nx: 0.35, ny: 0.54, r: 3.4, book: 'Gitanjali', ch: 'Song 1 — Thou Hast Made Me Endless', label: 'Lyric Wonder' },
    { id: 'zeta_psc', bookId: 'thirukkural', name: 'ζ Piscium', nx: 0.29, ny: 0.43, r: 3.6, book: 'Thirukkural', ch: 'Part 1 — The Praise of God', label: 'Timeless Ethics' },

    // Northern Fish (Triangle)
    { id: 'north_1', bookId: 'frankenstein', name: 'η Piscium', nx: 0.23, ny: 0.34, r: 3.8, book: 'Frankenstein', ch: 'Ch. 4 — The Spark of Being', label: 'Creation & Consequence' },
    { id: 'north_2', bookId: 'the-time-machine', name: 'ρ Piscium', nx: 0.16, ny: 0.26, r: 3.4, book: 'The Time Machine', ch: 'Ch. 3 — Forward in Time', label: 'Fourth Dimension' },
    { id: 'north_3', bookId: 'the-picture-of-dorian-gray', name: 'ψ Piscium', nx: 0.22, ny: 0.19, r: 3.6, book: 'The Picture of Dorian Gray', ch: 'Ch. 2 — Youth & Art', label: 'Ephemeral Beauty' }
"""

# Replace PISCES_STARS array content
rv = re.sub(r'// Knot / Vertex[\s\S]*?\{ id: \'north_3\'[^\}]+\}', rv_fix.strip(), rv)

# Fix init method to robustly find canvas and start immediately
init_fix = """
    init: function(target) {
      if (typeof target === 'string') {
        var el = document.getElementById(target);
        if (el) {
          canvas = el.tagName.toLowerCase() === 'canvas' ? el : el.querySelector('canvas') || el;
        }
      } else if (target && target.tagName) {
        canvas = target.tagName.toLowerCase() === 'canvas' ? target : target.querySelector('canvas') || target;
      }
      if (!canvas || !canvas.getContext) return;
      ctx = canvas.getContext('2d');

      initBackgroundStars();
      resize();

      window.removeEventListener('resize', resize);
      window.addEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handlePointerMove);
      canvas.addEventListener('mousemove', handlePointerMove);
      canvas.removeEventListener('click', handlePointerClick);
      canvas.addEventListener('click', handlePointerClick);

      this.start();
    },
"""
rv = re.sub(r'init:\s*function\(canvasElement\)\s*\{[\s\S]*?canvas\.addEventListener\(\'click\',\s*handlePointerClick\);\s*\},', init_fix.strip(), rv)

# Fix updateInfoCard to use jumpToBook with star.bookId
card_btn_fix = """<button onclick="window.rabbitApp.jumpToBook('${star.bookId || star.book.toLowerCase().replace(/\\\\s+/g, '-')}')" style="margin-left:auto;background:rgba(188,166,255,0.15);border:1px solid #BCA6FF;color:#BCA6FF;padding:6px 14px;border-radius:9999px;font-size:12px;font-weight:600;white-space:nowrap;cursor:pointer;">Read Chapter →</button>"""
rv = re.sub(r'<button onclick="window\.rabbitApp\.jumpToBook\(\'\$\{star\.book\}\'\)"[^>]*>Read Chapter →</button>', card_btn_fix, rv)

with open(rverse_path, "w", encoding="utf-8") as f:
    f.write(rv)
print("✓ Fixed rabbit-rabbitverse.js: Canvas init & sync & jump navigation")


# 3. FIX rabbit-app.js
app_path = os.path.join(ROOT_DIR, "rabbit-app.js")
with open(app_path, "r", encoding="utf-8") as f:
    app = f.read()

# Fix resolveCoverUrl to check book.cover_url || book.cover
cover_fn_fix = """  function resolveCoverUrl(book) {
    if (!book) return '';
    if (window.RabbitEmbeddedCovers && window.RabbitEmbeddedCovers[book.id]) {
      return window.RabbitEmbeddedCovers[book.id];
    }
    var rawUrl = book.cover_url || book.cover || '';
    if (rawUrl && rawUrl.includes('covers.openlibrary.org')) {
      return rawUrl.replace(/-[SM]\.jpg$/, '-L.jpg');
    }
    return rawUrl;
  }"""
app = re.sub(r'  function resolveCoverUrl\(book\) \{[\s\S]*?    return book\.cover \|\| \'\';\s*\}', cover_fn_fix, app)

# Fix welcome screen wordmark to original usual logo: RA<span class="ear-b">B</span><span class="ear-b second">B</span>IT<span class="accent">.</span>
app = app.replace(
    '<div class="wordmark" style="font-weight:900;font-size:32px;letter-spacing:-1.4px;display:flex;align-items:baseline;position:relative;">\n              RA<span class="ear-b">B</span><span class="ear-b second">B</span>IT\n            </div>',
    '<div class="wordmark" style="font-weight:900;font-size:32px;letter-spacing:-1.4px;display:flex;align-items:baseline;position:relative;">RA<span class="ear-b">B</span><span class="ear-b second">B</span>IT<span class="accent" style="color:#BCA6FF;">.</span></div>'
)

# Fix sidebar logo to original usual logo
app = re.sub(
    r'<div class="wordmark compact"[^>]*>[\s\S]*?</div>\s*</div>',
    '''<div class="wordmark" style="font-weight:900;font-size:16px;letter-spacing:-1px;display:flex;align-items:baseline;">RA<span class="ear-b">B</span><span class="ear-b second">B</span>IT<span class="accent" style="color:#BCA6FF;">.</span></div>\n            </div>''',
    app
)

# Fix jumpToBook in rabbit-app.js to ensure activeTab and screen are home and app
jump_fn_fix = """  function jumpToBook(bookId) {
    state.activeTab = 'home';
    state.screen = 'app';
    mountAppShell();
    setTimeout(function() {
      var target = document.getElementById('book-' + bookId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 120);
  }"""
app = re.sub(r'  function jumpToBook\(bookId\) \{[\s\S]*?    \}, 120\);\s*\}', jump_fn_fix, app)

# Fix renderRabbitverseView to pass canvas element directly
rverse_view_fix = """  // --- 16. Rabbitverse View (Pisces Knot Star Constellation) ---
  function renderRabbitverseView(container) {
    container.innerHTML = `
      <div class="rabbit-rabbitverse-view">
        <header class="rabbit-page-header" style="position:relative;z-index:10;">
          <div class="rabbit-eyebrow" style="color:var(--rabbit-lilac);font-size:11px;letter-spacing:2px;font-weight:700;margin-bottom:6px;">CELESTIAL CONSTELLATION</div>
          <h1 class="rabbit-page-title">Rabbitverse</h1>
          <p class="rabbit-page-tagline">Your reading universe charted in the celestial Pisces constellation. Click any star to travel to that chapter.</p>
        </header>

        <div class="rabbit-canvas-wrapper" id="rabbitverse-canvas-container" style="position:relative;width:100%;height:calc(100vh - 200px);min-height:550px;background:#050505;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);">
          <canvas id="rabbit-starfield-canvas" style="width:100%;height:100%;display:block;"></canvas>
          <div class="rabbit-star-info-card" id="rabbit-star-info-card"></div>
        </div>
      </div>
    `;

    if (window.Rabbitverse && typeof window.Rabbitverse.init === 'function') {
      setTimeout(function() {
        var c = document.getElementById('rabbit-starfield-canvas');
        window.Rabbitverse.init(c || 'rabbitverse-canvas-container');
      }, 50);
    }
  }"""
app = re.sub(r'  // --- 16\. Rabbitverse View \(Pisces Knot Star Constellation\) ---[\s\S]*?    \}\s*  \}', rverse_view_fix, app)

# Fix renderProfileView to include full sync telemetry and uncropped saved covers
profile_view_fix = """  // --- 17. Profile View ---
  function renderProfileView(container) {
    var savedList = Array.from(state.savedBooks);
    var followedList = Array.from(state.followedBooks);

    var rawCatalog = window.RABBIT_CATALOG || [];
    var catalogMap = {};
    rawCatalog.forEach(function(b) { catalogMap[b.id] = b; });

    container.innerHTML = `
      <div class="rabbit-profile-view" style="max-width:960px;margin:0 auto;padding:40px 24px 80px;">
        <header class="rabbit-profile-header" style="display:flex;align-items:center;gap:24px;margin-bottom:36px;padding-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.08);">
          <div class="rabbit-avatar-circle" style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg, #1d1829 0%, #2e2447 100%);border:2px solid #BCA6FF;display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 0 20px rgba(188,166,255,0.3);">
            🐇
          </div>
          <div>
            <h1 class="rabbit-page-title" style="margin:0 0 6px;font-size:28px;">Curious Reader</h1>
            <p class="rabbit-page-tagline" style="margin:0;color:var(--rabbit-muted);font-size:14px;">@curious_reader • Following curiosity across the Pisces Constellation</p>
          </div>
          <button type="button" onclick="window.rabbitApp.switchTab('rabbitverse')" style="margin-left:auto;background:rgba(188,166,255,0.12);border:1px solid #BCA6FF;color:#BCA6FF;padding:10px 18px;border-radius:9999px;font-size:13px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;transition:all 0.2s;">
            <span>✦ View Rabbitverse</span>
          </button>
        </header>

        <div class="rabbit-profile-stats" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:16px;margin-bottom:40px;">
          <div class="rabbit-stat-card" style="background:#14121b;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:20px;text-align:center;">
            <span class="rabbit-stat-value" style="display:block;font-size:32px;font-weight:800;color:#F7F4FF;font-family:'Newsreader',Georgia,serif;">${savedList.length}</span>
            <span class="rabbit-stat-label" style="font-size:12px;color:var(--rabbit-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600;">Saved in Library</span>
          </div>
          <div class="rabbit-stat-card" style="background:#14121b;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:20px;text-align:center;">
            <span class="rabbit-stat-value" style="display:block;font-size:32px;font-weight:800;color:#BCA6FF;font-family:'Newsreader',Georgia,serif;">${state.likedBooks.size}</span>
            <span class="rabbit-stat-label" style="font-size:12px;color:var(--rabbit-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600;">Liked Chapters</span>
          </div>
          <div class="rabbit-stat-card" style="background:#14121b;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:20px;text-align:center;">
            <span class="rabbit-stat-value" style="display:block;font-size:32px;font-weight:800;color:#F7F4FF;font-family:'Newsreader',Georgia,serif;">14</span>
            <span class="rabbit-stat-label" style="font-size:12px;color:var(--rabbit-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600;">Pisces Stars Charted</span>
          </div>
          <div class="rabbit-stat-card" style="background:#14121b;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:20px;text-align:center;">
            <span class="rabbit-stat-value" style="display:block;font-size:32px;font-weight:800;color:#F7F4FF;font-family:'Newsreader',Georgia,serif;">${state.joinedClubs.size}</span>
            <span class="rabbit-stat-label" style="font-size:12px;color:var(--rabbit-muted);text-transform:uppercase;letter-spacing:1px;font-weight:600;">Active Clubs</span>
          </div>
        </div>

        <section class="rabbit-profile-section">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
            <h3 class="rabbit-section-heading" style="margin:0;font-size:20px;font-family:'Newsreader',Georgia,serif;">Saved Library (${savedList.length})</h3>
            <span style="font-size:12px;color:var(--rabbit-muted);">Full Original Editions</span>
          </div>
          <div class="rabbit-saved-grid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(200px, 1fr));gap:20px;">
            ${savedList.length === 0 ? '<p style="color:var(--rabbit-muted);grid-column:1/-1;">No books saved yet. Tap the bookmark on any chapter in the feed to save it to your sanctuary.</p>' : ''}
            ${savedList.map(function(id) {
              var book = catalogMap[id] || { id: id, title: id.replace(/-/g, ' '), author: 'Curated Author', genre: 'Philosophy' };
              var coverUrl = resolveCoverUrl(book);
              return `
                <div class="rabbit-saved-card" onclick="window.rabbitApp.jumpToBook('${book.id}')" style="background:#14121b;border:1px solid rgba(255,255,255,0.07);border-radius:12px;overflow:hidden;cursor:pointer;transition:transform 0.2s, border-color 0.2s;">
                  <div class="rabbit-saved-cover" style="width:100%;aspect-ratio:2/3;overflow:hidden;background:#0d0a14;">
                    ${coverUrl ? `<img src="${coverUrl}" alt="${book.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">` : renderTypographicCoverMarkup(book)}
                  </div>
                  <div class="rabbit-saved-info" style="padding:14px;">
                    <span class="rabbit-saved-genre" style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#BCA6FF;font-weight:700;">${book.genre}</span>
                    <h4 class="rabbit-saved-title" style="margin:4px 0 2px;font-size:15px;color:#F7F4FF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${book.title}</h4>
                    <span class="rabbit-saved-author" style="font-size:12px;color:var(--rabbit-muted);">${book.author}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;
  }"""
app = re.sub(r'  // --- 17\. Profile View ---[\s\S]*?    \}\s*  \}', profile_view_fix, app)

with open(app_path, "w", encoding="utf-8") as f:
    f.write(app)
print("✓ Fixed rabbit-app.js: Covers, Usual Logo with dot, Rabbitverse and Profile sync")
