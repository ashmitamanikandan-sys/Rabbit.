/**
 * RABBIT 2.0 — Final Consolidated Application Controller
 * Version Consolidation: Version A Foundation + Version B Restorations
 */

(function(window) {
  'use strict';

  // --- 01. Icons (Minimal SVG System) ---
  var ICONS = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z"/></svg>',
    genres: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    warren: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8.5z"/></svg>',
    clubs: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    rabbitverse: '<svg viewBox="0 0 24 24"><circle cx="5" cy="18" r="2.2"/><circle cx="12" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><line x1="6.8" y1="16.5" x2="10.2" y2="13.5"/><line x1="13.8" y1="10.5" x2="17.2" y2="7.5"/><line x1="12" y1="14.5" x2="18" y2="18"/></svg>',
    profile: '<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    message: '<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    close: '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  // 21 Available Genres
  var ALL_GENRES = [
    "Adventure", "Biography & Memoir", "Business & Money", "Classics", "Fantasy",
    "Historical Fiction", "History", "Horror", "Literary Fiction", "Mystery & Thriller",
    "Philosophy", "Poetry", "Politics & Society", "Romance", "Science",
    "Science Fiction", "Self Discovery", "Self-Help", "The Human Mind", "True Crime", "Young Adult"
  ];

  // Palette mapping for subtle ambient glow
  var GENRE_GLOWS = {
    "The Human Mind": "rgba(45, 212, 191, 0.22)",
    "Self Discovery": "rgba(244, 114, 182, 0.22)",
    "Science Fiction": "rgba(56, 189, 248, 0.22)",
    "Classics": "rgba(52, 211, 153, 0.22)",
    "Philosophy": "rgba(167, 139, 250, 0.24)",
    "Business & Money": "rgba(251, 191, 36, 0.20)",
    "History": "rgba(245, 158, 11, 0.20)",
    "Fantasy": "rgba(192, 132, 252, 0.22)",
    "Mystery & Thriller": "rgba(129, 140, 248, 0.22)",
    "Science": "rgba(56, 189, 248, 0.20)",
    "default": "rgba(188, 166, 255, 0.20)"
  };

  // State Management
  var state = {
    screen: 'welcome', // 'welcome' | 'genres' | 'app'
    activeTab: 'home', // 'home' | 'genres' | 'warren' | 'clubs' | 'rabbitverse' | 'profile'
    selectedGenres: new Set(['The Wild Burrow']),
    renderedCount: 0,
    feedBooks: [],
    savedBooks: new Set(),
    likedBooks: new Set(),
    followedBooks: new Set(),
    joinedClubs: new Set(['the-deep-thinkers', 'sci-fi-frontiers']),
    warrenLikes: new Set(),
    warrenSaves: new Set(),
    warrenComments: {},
    bookInsights: {},
    comments: {},
    activeCommentBookId: null,
    homeScrollY: 0
  };

  // Load persisted user activity & URL parameters
  function loadPersistedState() {
    try {
      var saved = JSON.parse(localStorage.getItem('rabbit_saved_books') || '[]');
      saved.forEach(function(id) { state.savedBooks.add(id); });

      var liked = JSON.parse(localStorage.getItem('rabbit_liked_books') || '[]');
      liked.forEach(function(id) { state.likedBooks.add(id); });

      var followed = JSON.parse(localStorage.getItem('rabbit_followed_books') || '[]');
      followed.forEach(function(id) { state.followedBooks.add(id); });

      var joined = JSON.parse(localStorage.getItem('rabbit_joined_clubs') || '[]');
      joined.forEach(function(id) { state.joinedClubs.add(id); });

      var wLikes = JSON.parse(localStorage.getItem('rabbit_warren_likes') || '[]');
      wLikes.forEach(function(id) { state.warrenLikes.add(id); });

      var wSaves = JSON.parse(localStorage.getItem('rabbit_warren_saves') || '[]');
      wSaves.forEach(function(id) { state.warrenSaves.add(id); });

      state.warrenComments = JSON.parse(localStorage.getItem('rabbit_warren_comments') || '{}');
      state.comments = JSON.parse(localStorage.getItem('rabbit_local_comments') || '{}');

      var genres = JSON.parse(localStorage.getItem('rabbit_selected_genres') || '[]');
      if (genres.length > 0) {
        state.selectedGenres = new Set(genres);
      }
    } catch (e) {}

    // Support competition demo mode (?demo=1) and deep link hashes
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get('demo') === '1' || state.savedBooks.size === 0) {
        state.savedBooks.add('atomic-habits');
        state.savedBooks.add('meditations');
        state.savedBooks.add('dune');
        state.followedBooks.add('deep-work');
        state.followedBooks.add('the-psychology-of-money');
      }
    } catch(e) {}
  }

  function persist(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch(e) {}
  }

  // --- 07. Welcome Screen ---
  function renderWelcomeScreen() {
    state.screen = 'welcome';
    var app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div class="rabbit-landing-screen">
        <div class="rabbit-landing-content">
          <div class="rabbit-eyebrow">WELCOME TO RABBIT</div>
          <div class="rabbit-welcome-logo" style="margin:28px 0 18px;">
            <div class="wordmark" aria-label="RABBIT">
              <img class="rabbit-original-logo" alt="RABBIT" src="./assets/rabbit-og-logo.png" style="width:175px;max-width:60vw;height:auto;object-fit:contain;display:block;filter:drop-shadow(0 4px 20px rgba(167, 139, 250, 0.2));cursor:pointer;">
            </div>
          </div>
          <h1 class="rabbit-hero-title">Go down<br>the <span class="accent">rabbit hole.</span></h1>
          <p class="rabbit-hero-desc">A feed of ideas worth getting lost in. Find your next obsession, one chapter at a time.</p>
          <button type="button" class="rabbit-primary-btn" onclick="window.rabbitApp.openGenreSelection()">
            Take me to the rabbit hole →
          </button>
          <p class="rabbit-subtle-hint">Stories are everywhere. Follow your curiosity.</p>
        </div>
      </div>
    `;
  }

  // --- 08. Unlimited Genre Selection ---
  function renderGenreSelectionScreen(isInsideApp) {
    var inApp = (typeof isInsideApp === 'boolean') ? isInsideApp : (document.getElementById('rabbit-main-workspace') !== null);
    var app = document.getElementById('app');
    if (!app) return;

    var container = inApp ? document.getElementById('rabbit-main-workspace') : app;
    if (!container) return;

    if (!inApp) {
      state.screen = 'genres';
    }

    var isWild = state.selectedGenres.has('The Wild Burrow') || state.selectedGenres.size === 0;

    var chipsHtml = `
      <button type="button" class="rabbit-chip wild-burrow ${isWild ? 'active' : ''}" onclick="window.rabbitApp.toggleGenre('The Wild Burrow')">
        ✦ The Wild Burrow (All Genres)
      </button>
    `;

    chipsHtml += ALL_GENRES.map(function(g) {
      var active = !isWild && state.selectedGenres.has(g);
      return `<button type="button" class="rabbit-chip ${active ? 'active' : ''}" onclick="window.rabbitApp.toggleGenre('${g.replace(/'/g, "\\'")}')">${g}</button>`;
    }).join('');

    container.innerHTML = `
      <div class="rabbit-genres-screen">
        <div class="rabbit-genres-box">
          <div class="rabbit-eyebrow">CURATE YOUR DISCOVERY</div>
          <h2 style="font-family:'Newsreader',Georgia,serif;font-size:38px;letter-spacing:-1px;margin-bottom:12px;color:#F7F4FF;">What are you curious about?</h2>
          <p style="font-size:15px;color:#9E96B0;max-width:500px;">Select one, four, ten, or explore across the entire library with The Wild Burrow.</p>
          
          <div class="rabbit-chips-grid" id="rabbit-chips-grid">
            ${chipsHtml}
          </div>

          <button type="button" class="rabbit-primary-btn" onclick="window.rabbitApp.confirmGenresAndEnter()">
            Enter the Rabbit Hole →
          </button>
        </div>
      </div>
    `;
  }

  // Toggle Genre state without screen re-creation or layout flicker
  function toggleGenre(genre) {
    if (genre === 'The Wild Burrow') {
      state.selectedGenres.clear();
      state.selectedGenres.add('The Wild Burrow');
    } else {
      if (state.selectedGenres.has('The Wild Burrow')) {
        state.selectedGenres.clear();
      }

      if (state.selectedGenres.has(genre)) {
        state.selectedGenres.delete(genre);
        if (state.selectedGenres.size === 0) {
          state.selectedGenres.add('The Wild Burrow');
        }
      } else {
        state.selectedGenres.add(genre);
      }
    }

    persist('rabbit_selected_genres', Array.from(state.selectedGenres));

    // Update active class directly in DOM to eliminate flash
    updateGenreChipsDom();
  }

  function updateGenreChipsDom() {
    var isWild = state.selectedGenres.has('The Wild Burrow') || state.selectedGenres.size === 0;
    var chips = document.querySelectorAll('.rabbit-chip');
    chips.forEach(function(chip) {
      if (chip.classList.contains('wild-burrow')) {
        chip.classList.toggle('active', isWild);
      } else {
        var gName = chip.textContent.trim();
        chip.classList.toggle('active', !isWild && state.selectedGenres.has(gName));
      }
    });
  }

  // --- 05 & 06. Mount Shared Application Shell ---
  function mountAppShell() {
    state.screen = 'app';
    var app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div id="rabbit-app-shell">
        <!-- Persistent Left Desktop Sidebar (Icon-Only, 72px) -->
        <aside class="rabbit-sidebar" id="rabbit-sidebar">
          <div class="rabbit-sidebar-top">
            <div class="rabbit-sidebar-logo" onclick="window.rabbitApp.switchTab('home')" aria-label="RABBIT Home" style="cursor:pointer;display:flex;justify-content:center;align-items:center;padding:0 8px;">
              <img class="rabbit-sidebar-og-logo" alt="RABBIT" src="./assets/rabbit-og-logo.png" style="width:52px;max-width:100%;height:auto;object-fit:contain;display:block;filter:drop-shadow(0 2px 10px rgba(188,166,255,0.2));">
            </div>

            <nav class="rabbit-sidebar-nav" aria-label="Main Destinations">
              <button type="button" class="rabbit-nav-item ${state.activeTab === 'home' ? 'active' : ''}" data-tooltip="Home" onclick="window.rabbitApp.switchTab('home')" aria-label="Home">
                ${ICONS.home}
              </button>
              <button type="button" class="rabbit-nav-item ${state.activeTab === 'genres' ? 'active' : ''}" data-tooltip="Genres" onclick="window.rabbitApp.switchTab('genres')" aria-label="Genres">
                ${ICONS.genres}
              </button>
              <button type="button" class="rabbit-nav-item ${state.activeTab === 'warren' ? 'active' : ''}" data-tooltip="Warren" onclick="window.rabbitApp.switchTab('warren')" aria-label="The Warren">
                ${ICONS.warren}
              </button>
              <button type="button" class="rabbit-nav-item ${state.activeTab === 'clubs' ? 'active' : ''}" data-tooltip="Clubs" onclick="window.rabbitApp.switchTab('clubs')" aria-label="Clubs">
                ${ICONS.clubs}
              </button>
              <button type="button" class="rabbit-nav-item ${state.activeTab === 'rabbitverse' ? 'active' : ''}" data-tooltip="Rabbitverse" onclick="window.rabbitApp.switchTab('rabbitverse')" aria-label="Rabbitverse">
                ${ICONS.rabbitverse}
              </button>
            </nav>
          </div>

          <div class="rabbit-sidebar-bottom">
            <button type="button" class="rabbit-nav-item ${state.activeTab === 'profile' ? 'active' : ''}" data-tooltip="Profile" onclick="window.rabbitApp.switchTab('profile')" aria-label="Profile">
              ${ICONS.profile}
            </button>
          </div>
        </aside>

        <!-- Main Content Workspace (Uses all remaining space beside sidebar) -->
        <main class="rabbit-main-workspace" id="rabbit-main-workspace"></main>
      </div>

      <!-- Comment Drawer Overlay -->
      <div class="rabbit-comment-drawer-backdrop" id="rabbit-comment-backdrop" onclick="window.rabbitApp.closeComments()"></div>
      <div class="rabbit-comment-drawer" id="rabbit-comment-drawer">
        <div class="rabbit-comment-header">
          <h3 id="rabbit-comment-title">Discussion</h3>
          <button class="rabbit-comment-close" onclick="window.rabbitApp.closeComments()" aria-label="Close">${ICONS.close}</button>
        </div>
        <div class="rabbit-comment-list" id="rabbit-comment-list"></div>
        <div class="rabbit-comment-input-box">
          <input type="text" class="rabbit-comment-input" id="rabbit-comment-input" placeholder="Share a reflection..." onkeydown="if(event.key==='Enter') window.rabbitApp.submitComment()">
          <button type="button" class="rabbit-comment-send" onclick="window.rabbitApp.submitComment()">Post</button>
        </div>
      </div>

      <!-- Toast Notification -->
      <div id="rabbit-toast"></div>
    `;

    renderActiveTabContent();
  }

  // Instant client-side tab switching
  function switchTab(tabName) {
    if (state.activeTab === 'home' && tabName !== 'home') {
      state.homeScrollY = window.scrollY;
    }

    if (state.activeTab === 'rabbitverse' && tabName !== 'rabbitverse') {
      if (window.Rabbitverse && typeof window.Rabbitverse.stop === 'function') {
        window.Rabbitverse.stop();
      }
    }

    state.activeTab = tabName;

    // Update active icon
    document.querySelectorAll('.rabbit-nav-item').forEach(function(item) {
      var tooltip = item.getAttribute('data-tooltip') || '';
      item.classList.toggle('active', tooltip.toLowerCase() === tabName.toLowerCase());
    });

    renderActiveTabContent();

    if (tabName === 'home') {
      window.scrollTo({ top: state.homeScrollY, behavior: 'auto' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function renderActiveTabContent() {
    var workspace = document.getElementById('rabbit-main-workspace');
    if (!workspace) return;

    if (state.activeTab === 'home') {
      renderFeedView(workspace);
    } else if (state.activeTab === 'genres') {
      renderGenreSelectionScreen(true);
    } else if (state.activeTab === 'warren') {
      renderWarrenView(workspace);
    } else if (state.activeTab === 'clubs') {
      renderClubsView(workspace);
    } else if (state.activeTab === 'rabbitverse') {
      renderRabbitverseView(workspace);
    } else if (state.activeTab === 'profile') {
      renderProfileView(workspace);
    }
  }

  // --- 10 & 11. Full-Screen Editorial Infinite Feed ---
  function prepareFeedCatalog() {
    var rawCatalog = window.RABBIT_CATALOG || [];
    var isWild = state.selectedGenres.has('The Wild Burrow') || state.selectedGenres.size === 0;

    if (isWild) {
      state.feedBooks = rawCatalog.slice();
    } else {
      var selectedList = Array.from(state.selectedGenres);
      // Group books by selected genre
      var grouped = {};
      selectedList.forEach(function(g) { grouped[g] = []; });
      rawCatalog.forEach(function(b) {
        if (grouped[b.genre]) grouped[b.genre].push(b);
      });

      // Round-robin interleaving
      var interleaved = [];
      var maxLen = 0;
      selectedList.forEach(function(g) {
        if (grouped[g].length > maxLen) maxLen = grouped[g].length;
      });

      for (var i = 0; i < maxLen; i++) {
        for (var j = 0; j < selectedList.length; j++) {
          var genreBooks = grouped[selectedList[j]];
          if (genreBooks && genreBooks[i]) {
            interleaved.push(genreBooks[i]);
          }
        }
      }
      state.feedBooks = interleaved;
    }
    state.renderedCount = 0;
  }

  function renderFeedView(container) {
    if (!state.feedBooks || state.feedBooks.length === 0) {
      prepareFeedCatalog();
    }

    container.innerHTML = `
      <div class="rabbit-feed-container" id="rabbit-feed-container"></div>
    `;

    appendFeedBatch(6);
    setupInfiniteScroll();
  }

  function appendFeedBatch(count) {
    var feedEl = document.getElementById('rabbit-feed-container');
    if (!feedEl) return;

    var start = state.renderedCount;
    var end = Math.min(state.feedBooks.length, start + count);

    for (var i = start; i < end; i++) {
      var book = state.feedBooks[i];
      var screenEl = createBookScreenElement(book, i);
      feedEl.appendChild(screenEl);
    }

    state.renderedCount = end;
  }

var VERIFIED_COVERS = {
    'emotional-intelligence': 'https://covers.openlibrary.org/b/isbn/9780553383713-L.jpg',
    'atomic-habits': 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
    'the-psychology-of-money': 'https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg',
    'the-48-laws-of-power': 'https://covers.openlibrary.org/b/isbn/9780140280197-L.jpg',
    'the-subtle-art-of-not-giving-a-fuck': 'https://covers.openlibrary.org/b/id/8231996-L.jpg',
    'surrounded-by-idiots': 'https://covers.openlibrary.org/b/id/10255860-L.jpg',
    'meditations': 'https://covers.openlibrary.org/b/isbn/9780140449334-L.jpg',
    'deep-work': 'https://covers.openlibrary.org/b/isbn/9781455586691-L.jpg',
    'dune': 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
    'thinking-fast-and-slow': 'https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg',
    'the-power-of-habit': 'https://covers.openlibrary.org/b/isbn/9780812981605-L.jpg',
    'the-body-keeps-the-score': 'https://covers.openlibrary.org/b/isbn/9780143127741-L.jpg',
    'flow': 'https://covers.openlibrary.org/b/isbn/9780061339202-L.jpg',
    'quiet-power-of-introverts': 'https://covers.openlibrary.org/b/isbn/9780307352156-L.jpg',
    'man-search-for-meaning': 'https://covers.openlibrary.org/b/isbn/9780807014295-L.jpg',
    'sapiens': 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
    'mindset-psychology-of-success': 'https://covers.openlibrary.org/b/isbn/9780345472327-L.jpg',
    'predictably-irrational': 'https://covers.openlibrary.org/b/isbn/9780061353246-L.jpg',
    'the-laws-of-human-nature': 'https://covers.openlibrary.org/b/isbn/9780525428145-L.jpg',
    'the-art-of-seduction': 'https://covers.openlibrary.org/b/isbn/9780142001196-L.jpg',
    'influence-psychology-of-persuasion': 'https://covers.openlibrary.org/b/isbn/9780061241895-L.jpg',
    'nudge': 'https://covers.openlibrary.org/b/isbn/9780143115267-L.jpg',
    'blink-power-of-thinking': 'https://covers.openlibrary.org/b/isbn/9780316010665-L.jpg',
    'switch-how-to-change': 'https://covers.openlibrary.org/b/isbn/9780385528757-L.jpg'
  };

  // Helper: resolve authentic high-resolution book cover
  function resolveCoverUrl(book) {
    if (!book) return '';
    if (VERIFIED_COVERS[book.id]) {
      return VERIFIED_COVERS[book.id];
    }
    if (window.RABBIT_EMBEDDED_COVERS) {
      if (window.RABBIT_EMBEDDED_COVERS[book.id]) return window.RABBIT_EMBEDDED_COVERS[book.id].cover;
      var shortId = book.id.split('-')[0];
      if (window.RABBIT_EMBEDDED_COVERS[shortId]) return window.RABBIT_EMBEDDED_COVERS[shortId].cover;
    }
    var url = book.cover_url || book.cover || '';
    if (!url) return '';
    if (url.indexOf('covers.openlibrary.org') !== -1 && url.endsWith('-M.jpg')) {
      return url.substring(0, url.length - 6) + '-L.jpg';
    }
    return url;
  }

  // Helper: editorial preview (~10-15 readable lines, preserving cohesive thoughts)
  function getInsightPreview(text) {
    if (!text) return { preview: '', isTrimmed: false, full: '' };
    var paragraphs = text.split('\n\n').filter(Boolean);
    if (paragraphs.length <= 1) {
      var lines = text.split('\n').filter(Boolean);
      if (lines.length > 5) {
        return {
          preview: lines.slice(0, 5).join('\n\n'),
          isTrimmed: true,
          full: text
        };
      }
      return { preview: text, isTrimmed: false, full: text };
    }
    if (paragraphs.length > 3) {
      return {
        preview: paragraphs.slice(0, 3).join('\n\n'),
        isTrimmed: true,
        full: text
      };
    }
    return { preview: text, isTrimmed: false, full: text };
  }

  function createBookScreenElement(book, index) {
    var el = document.createElement('article');
    el.className = 'rabbit-book-screen';
    el.id = 'book-' + book.id;

    var chapter = (book.chapters && book.chapters[0]) || {
      n: 1,
      title: 'The Core Insight',
      hook: book.hook || 'Ideas that reshape perspective.',
      spark: book.preview || 'Every life-changing book centers on one unforgettable revelation.',
      line: { text: 'True mastery is quiet consistency.', type: 'rabbit_take' }
    };

    var ambientColor = GENRE_GLOWS[book.genre] || GENRE_GLOWS['default'];
    var isLiked = state.likedBooks.has(book.id);
    var isSaved = state.savedBooks.has(book.id);
    var isFollowing = state.followedBooks.has(book.id);

    // Editorial preview (~10-15 readable lines, preserving cohesive thoughts)
    var insightObj = getInsightPreview(chapter.spark);
    state.bookInsights[book.id] = {
      preview: insightObj.preview,
      full: chapter.spark,
      isTrimmed: insightObj.isTrimmed,
      expanded: false
    };

    // High-resolution authentic book cover with graceful fallback
    var resolvedCover = resolveCoverUrl(book);
    var coverMarkup = resolvedCover ? `
      <img src="${resolvedCover}" alt="${book.title} cover" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async" onerror="window.rabbitApp.handleCoverError(this, '${book.id}')">
    ` : renderTypographicCoverMarkup(book);

    el.innerHTML = `
      <div class="rabbit-book-composition">
        <!-- 42% Left Column: Large Book Cover with Ambient Glow -->
        <div class="rabbit-book-visual">
          <div class="rabbit-ambient-glow" style="--ambient-color: ${ambientColor};"></div>
          <div class="rabbit-cover-frame">
            ${coverMarkup}
          </div>
        </div>

        <!-- 58% Right Column: Metadata, Insight, Interaction Bar -->
        <div class="rabbit-book-details">
          <div class="rabbit-meta-row">
            <span class="rabbit-genre-pill">${book.genre}</span>
            <span class="rabbit-chapter-pill">Chapter ${chapter.n} · ${chapter.title}</span>
            <button type="button" class="rabbit-follow-btn ${isFollowing ? 'following' : ''}" onclick="window.rabbitApp.toggleFollow('${book.id}')">
              ${isFollowing ? '✓ Following' : '+ Follow'}
            </button>
          </div>

          <h2 class="rabbit-book-title">${book.title}</h2>
          <div class="rabbit-book-author">by ${book.author}</div>

          <div class="rabbit-hook-box">
            "${chapter.hook}"
          </div>

          <div class="rabbit-insight-text" id="insight-text-${book.id}">
            ${insightObj.preview}
          </div>

          ${insightObj.isTrimmed ? `
          <button type="button" class="rabbit-readmore-trigger" id="readmore-btn-${book.id}" onclick="window.rabbitApp.toggleInsightExpand('${book.id}')">
            Read chapter notes →
          </button>
          ` : ''}

          <!-- 12. Shared Interaction Bar (Like · Comment · Save · Share) -->
          <div class="rabbit-actions-bar">
            <button type="button" class="rabbit-action-btn ${isLiked ? 'liked' : ''}" onclick="window.rabbitApp.toggleLike('${book.id}', this)" aria-label="Like">
              ${ICONS.heart}
              <span>${isLiked ? 'Liked' : 'Like'}</span>
            </button>
            <button type="button" class="rabbit-action-btn" onclick="window.rabbitApp.openComments('${book.id}', '${book.title.replace(/'/g, "\\'")}')" aria-label="Comment">
              ${ICONS.message}
              <span>Comment</span>
            </button>
            <button type="button" class="rabbit-action-btn ${isSaved ? 'saved' : ''}" onclick="window.rabbitApp.toggleSave('${book.id}', this)" aria-label="Save">
              ${ICONS.bookmark}
              <span>${isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button type="button" class="rabbit-action-btn" onclick="window.rabbitApp.shareBook('${book.id}', '${book.title.replace(/'/g, "\\'")}')" aria-label="Share">
              ${ICONS.share}
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>
    `;

    return el;
  }


  function handleCoverError(img, bookId) {
    if (!img) return;
    if (img.src && img.src.indexOf('-L.jpg') !== -1) {
      img.src = img.src.replace('-L.jpg', '-M.jpg');
      return;
    }
    img.onerror = null;
    var container = img.closest('.rabbit-cover-frame') || img.parentElement;
    if (container) {
      var book = (state.feedBooks || []).find(function(b) { return b.id === bookId; }) ||
                 (window.RABBIT_CATALOG || []).find(function(b) { return b.id === bookId; }) ||
                 { title: 'RABBIT Book', author: '', genre: 'Reading' };
      container.innerHTML = renderTypographicCoverMarkup(book);
    }
  }

  function renderTypographicCoverMarkup(book) {
    return `
      <div class="rabbit-typographic-cover">
        <div class="rabbit-typo-genre">${book.genre || 'RABBIT'}</div>
        <div class="rabbit-typo-title">${book.title}</div>
        <div class="rabbit-typo-author">${book.author}</div>
      </div>
    `;
  }

  function setupInfiniteScroll() {
    window.addEventListener('scroll', function() {
      if (state.activeTab !== 'home') return;
      var scrollY = window.scrollY || window.pageYOffset;
      var totalH = document.documentElement.scrollHeight;
      var winH = window.innerHeight;

      if (scrollY + winH >= totalH - 600) {
        if (state.renderedCount < state.feedBooks.length) {
          appendFeedBatch(4);
        }
      }
    }, { passive: true });
  }

  // --- 12. Interaction Handlers ---
  function toggleLike(bookId, btn) {
    var isLiked = state.likedBooks.has(bookId);
    if (isLiked) {
      state.likedBooks.delete(bookId);
      if (btn) {
        btn.classList.remove('liked');
        btn.querySelector('span').textContent = 'Like';
      }
    } else {
      state.likedBooks.add(bookId);
      if (btn) {
        btn.classList.add('liked');
        btn.querySelector('span').textContent = 'Liked';
      }
      showToast('Liked chapter');
    }
    persist('rabbit_liked_books', Array.from(state.likedBooks));
  }

  function toggleSave(bookId, btn) {
    var isSaved = state.savedBooks.has(bookId);
    if (isSaved) {
      state.savedBooks.delete(bookId);
      if (btn) {
        btn.classList.remove('saved');
        btn.querySelector('span').textContent = 'Save';
      }
      showToast('Removed from Library');
    } else {
      state.savedBooks.add(bookId);
      if (btn) {
        btn.classList.add('saved');
        btn.querySelector('span').textContent = 'Saved';
      }
      showToast('Saved to Library');
    }
    persist('rabbit_saved_books', Array.from(state.savedBooks));
  }

  function toggleFollow(bookId) {
    var isFollowing = state.followedBooks.has(bookId);
    if (isFollowing) {
      state.followedBooks.delete(bookId);
      showToast('Unfollowed book');
    } else {
      state.followedBooks.add(bookId);
      showToast('Following book updates');
    }
    persist('rabbit_followed_books', Array.from(state.followedBooks));

    document.querySelectorAll('.rabbit-follow-btn').forEach(function(b) {
      var screen = b.closest('.rabbit-book-screen');
      if (screen && screen.id === 'book-' + bookId) {
        b.classList.toggle('following', !isFollowing);
        b.textContent = !isFollowing ? '✓ Following' : '+ Follow';
      }
    });
  }

  function shareBook(bookId, title) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin + window.location.pathname + '#book-' + bookId);
    }
    showToast('Link copied to clipboard');
  }

  function openComments(bookId, title) {
    state.activeCommentBookId = bookId;
    var drawer = document.getElementById('rabbit-comment-drawer');
    var backdrop = document.getElementById('rabbit-comment-backdrop');
    var titleEl = document.getElementById('rabbit-comment-title');
    if (!drawer || !backdrop) return;

    if (titleEl) titleEl.textContent = 'Reflections on ' + title;
    renderCommentList(bookId);

    backdrop.classList.add('open');
    drawer.classList.add('open');
  }

  function closeComments() {
    state.activeCommentBookId = null;
    var drawer = document.getElementById('rabbit-comment-drawer');
    var backdrop = document.getElementById('rabbit-comment-backdrop');
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  }

  function renderCommentList(bookId) {
    var list = document.getElementById('rabbit-comment-list');
    if (!list) return;

    var comments = state.comments[bookId] || [
      { author: 'Marcus Chen', time: '4h ago', body: 'The distinction between systems and goals altered how I structure my day entirely.' },
      { author: 'Sarah Jenkins', time: '1d ago', body: 'This chapter alone saved me months of unproductive friction.' }
    ];

    list.innerHTML = comments.map(function(c) {
      return `
        <div class="rabbit-comment-item">
          <div class="rabbit-comment-author-row">
            <span class="rabbit-comment-author">${c.author}</span>
            <span class="rabbit-comment-time">${c.time}</span>
          </div>
          <div class="rabbit-comment-body">${c.body}</div>
        </div>
      `;
    }).join('');
  }

  function submitComment() {
    var input = document.getElementById('rabbit-comment-input');
    if (!input || !input.value.trim() || !state.activeCommentBookId) return;

    var text = input.value.trim();
    var bId = state.activeCommentBookId;

    if (!state.comments[bId]) {
      state.comments[bId] = [
        { author: 'Elena R.', time: '2h ago', body: 'This completely reframed how I approach my daily morning habits.' }
      ];
    }

    state.comments[bId].unshift({
      author: 'You (Curious Reader)',
      time: 'Just now',
      body: text
    });

    persist('rabbit_local_comments', state.comments);
    input.value = '';
    renderCommentList(bId);
    showToast('Reflection posted');
  }

  // --- 14. Warren Social Community View ---
  var WARREN_POSTS = [
    {
      id: 'warren-1',
      author: 'Maya S.',
      handle: '@caffeinatedpages',
      avatarBg: 'linear-gradient(135deg, #FF6B6B, #FFE66D)',
      avatarInitial: 'M',
      time: '2h ago',
      book: 'Emotional Intelligence 2.0',
      chapter: 'Ch. 3 · Self-Management',
      photo: 'assets/warren/coffee_book.jpg',
      caption: 'read a chapter about emotional intelligence over coffee this morning and realized i react to minor inconveniences like they\'re personal vendettas from the universe. working on pausing before spiraling ☕️📖',
      likes: 284,
      comments: [
        { handle: '@chapterafterdark', text: 'the pause between stimulus and response is where sanity lives' },
        { handle: '@softcover', text: 'need this tattooed on the inside of my eyelids' }
      ]
    },
    {
      id: 'warren-2',
      author: 'Julian K.',
      handle: '@plotwist',
      avatarBg: 'linear-gradient(135deg, #4E65FF, #92EFFD)',
      avatarInitial: 'J',
      time: '4h ago',
      book: 'Dune · Frank Herbert',
      chapter: 'Part 1 · The Litany',
      photo: 'assets/warren/bedside_reading.jpg',
      caption: 'told myself one more chapter at 11 pm. it\'s 3 am and i am physically incapable of putting this down. frank herbert was possessed when he wrote this chapter',
      likes: 512,
      comments: [
        { handle: '@inkandchaos', text: 'the classic 11pm lie we all tell ourselves' },
        { handle: '@bookmarked', text: 'welcome to the sleeper has awakened club' }
      ]
    },
    {
      id: 'warren-3',
      author: 'Rhea T.',
      handle: '@somewhereinfiction',
      avatarBg: 'linear-gradient(135deg, #F9D423, #FF4E50)',
      avatarInitial: 'R',
      time: '7h ago',
      book: 'The Psychology of Money',
      chapter: 'Ch. 7 · Freedom',
      photo: 'assets/warren/rainy_train.jpg',
      caption: 'started reading on the train instead of checking my phone. accidentally missed my stop because morgan housel\'s chapter on \'freedom\' felt like a wake up call. 10/10 would miss my stop again 🌧️🚆',
      likes: 396,
      comments: [
        { handle: '@unreadmessages', text: 'missing a stop because of a book is the highest compliment an author can receive' },
        { handle: '@paperandcoffee', text: 'that chapter changed how i think about my entire savings account' }
      ]
    },
    {
      id: 'warren-4',
      author: 'Leo V.',
      handle: '@marginnotes',
      avatarBg: 'linear-gradient(135deg, #A8EDEA, #FED6E3)',
      avatarInitial: 'L',
      time: '9h ago',
      book: 'Meditations · Marcus Aurelius',
      chapter: 'Book 4',
      photo: null,
      caption: 'sometimes a book doesn\'t teach you anything new. it just puts into words something you\'ve been feeling for years in a way that makes you feel suddenly less alone in your own head.',
      likes: 847,
      comments: [
        { handle: '@softcover', text: 'articulating the unsaid is the whole reason we read' },
        { handle: '@chapterafterdark', text: 'this hits so hard today' }
      ]
    },
    {
      id: 'warren-5',
      author: 'Chloe M.',
      handle: '@literaryghost',
      avatarBg: 'linear-gradient(135deg, #C471ED, #F64F59)',
      avatarInitial: 'C',
      time: '12h ago',
      book: 'The 48 Laws of Power',
      chapter: 'Law 4 · Say Less',
      photo: 'assets/warren/desk_notes.jpg',
      caption: 'currently accepting book recommendations that will either change my life or emotionally inconvenience me for the next two weeks. current status: analyzing human psychology at 2am 📝🕯️',
      likes: 319,
      comments: [
        { handle: '@plotwist', text: 'if you want emotional damage, start Crime and Punishment tomorrow' },
        { handle: '@caffeinatedpages', text: 'The Courage to Be Disliked will rewire your brain entirely' }
      ]
    }
  ];

  function toggleWarrenLike(postId) {
    var isLiked = state.warrenLikes.has(postId);
    if (isLiked) {
      state.warrenLikes.delete(postId);
    } else {
      state.warrenLikes.add(postId);
      showToast('✦ Liked post');
    }
    persist('rabbit_warren_likes', Array.from(state.warrenLikes));
    
    var btn = document.getElementById('warren-like-btn-' + postId);
    var countEl = document.getElementById('warren-like-count-' + postId);
    var post = WARREN_POSTS.find(function(p) { return p.id === postId; });
    if (btn && countEl && post) {
      var baseLikes = post.likes;
      var currentCount = state.warrenLikes.has(postId) ? baseLikes + 1 : baseLikes;
      countEl.textContent = currentCount;
      if (state.warrenLikes.has(postId)) {
        btn.classList.add('liked');
      } else {
        btn.classList.remove('liked');
      }
    }
  }

  function toggleWarrenSave(postId) {
    var isSaved = state.warrenSaves.has(postId);
    if (isSaved) {
      state.warrenSaves.delete(postId);
      showToast('Removed from Warren saves');
    } else {
      state.warrenSaves.add(postId);
      showToast('✦ Saved to your Warren collection');
    }
    persist('rabbit_warren_saves', Array.from(state.warrenSaves));

    var btn = document.getElementById('warren-save-btn-' + postId);
    if (btn) {
      if (state.warrenSaves.has(postId)) {
        btn.classList.add('saved');
      } else {
        btn.classList.remove('saved');
      }
    }
  }

  function shareWarrenPost(postId) {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.origin + window.location.pathname + '#warren=' + postId);
      }
    } catch(e) {}
    showToast('✦ Post link copied to clipboard');
  }

  function submitWarrenComment(postId, evt) {
    if (evt && evt.preventDefault) evt.preventDefault();
    var input = document.getElementById('warren-input-' + postId);
    if (!input || !input.value.trim()) return;

    var text = input.value.trim();
    if (!state.warrenComments[postId]) {
      state.warrenComments[postId] = [];
    }
    state.warrenComments[postId].push({
      handle: '@you',
      text: text
    });
    persist('rabbit_warren_comments', state.warrenComments);

    var container = document.getElementById('warren-comments-box-' + postId);
    if (container) {
      var row = document.createElement('div');
      row.className = 'rabbit-warren-comment-row';
      row.innerHTML = `<span class="rabbit-warren-comment-author">@you</span><span>${text}</span>`;
      container.appendChild(row);
    }
    input.value = '';
    showToast('✦ Thought shared with The Warren');
  }

  function renderWarrenView(container) {
    var postsHtml = WARREN_POSTS.map(function(p) {
      var isLiked = state.warrenLikes.has(p.id);
      var isSaved = state.warrenSaves.has(p.id);
      var likesCount = isLiked ? p.likes + 1 : p.likes;
      var allComments = (p.comments || []).concat(state.warrenComments[p.id] || []);

      return `
        <article class="rabbit-warren-social-post" id="${p.id}">
          <div class="rabbit-warren-post-header">
            <div class="rabbit-warren-author-info">
              <div class="rabbit-warren-avatar" style="background: ${p.avatarBg};">${p.avatarInitial}</div>
              <div class="rabbit-warren-author-text">
                <div class="rabbit-warren-name-row">
                  <span class="rabbit-warren-name">${p.author}</span>
                  <span class="rabbit-warren-handle">${p.handle}</span>
                </div>
                <span class="rabbit-warren-time">${p.time}</span>
              </div>
            </div>
            <span class="rabbit-warren-book-pill">${p.book}</span>
          </div>

          ${p.photo ? `
            <img class="rabbit-warren-post-photo" src="${p.photo}" alt="Reading reflection by ${p.handle}" loading="lazy">
          ` : `
            <div class="rabbit-warren-text-quote">
              "${p.caption}"
            </div>
          `}

          ${p.photo ? `
            <p class="rabbit-warren-caption">${p.caption}</p>
          ` : ''}

          <div class="rabbit-warren-actions">
            <button type="button" class="rabbit-warren-action-btn ${isLiked ? 'liked' : ''}" id="warren-like-btn-${p.id}" onclick="window.rabbitApp.toggleWarrenLike('${p.id}')">
              ${ICONS.heart}
              <span id="warren-like-count-${p.id}">${likesCount}</span>
            </button>
            <button type="button" class="rabbit-warren-action-btn" onclick="document.getElementById('warren-input-${p.id}')?.focus()">
              ${ICONS.message}
              <span>${allComments.length}</span>
            </button>
            <button type="button" class="rabbit-warren-action-btn ${isSaved ? 'saved' : ''}" id="warren-save-btn-${p.id}" onclick="window.rabbitApp.toggleWarrenSave('${p.id}')">
              ${ICONS.bookmark}
              <span>Save</span>
            </button>
            <button type="button" class="rabbit-warren-action-btn" onclick="window.rabbitApp.shareWarrenPost('${p.id}')">
              ${ICONS.share}
              <span>Share</span>
            </button>
          </div>

          <div class="rabbit-warren-comments-preview" id="warren-comments-box-${p.id}">
            ${allComments.map(function(c) {
              return `
                <div class="rabbit-warren-comment-row">
                  <span class="rabbit-warren-comment-author">${c.handle}</span>
                  <span>${c.text}</span>
                </div>
              `;
            }).join('')}
          </div>

          <form class="rabbit-warren-quick-comment" onsubmit="window.rabbitApp.submitWarrenComment('${p.id}', event)">
            <input type="text" class="rabbit-warren-comment-input" id="warren-input-${p.id}" placeholder="Add a reader note..." autocomplete="off">
            <button type="submit" class="rabbit-warren-comment-btn">Reply</button>
          </form>
        </article>
      `;
    }).join('');

    container.innerHTML = `
      <div class="rabbit-warren-view">
        <header class="rabbit-page-header">
          <span class="rabbit-warren-demo-badge">✦ Reader Community Demo</span>
          <h1 class="rabbit-page-title">The Warren</h1>
          <p class="rabbit-page-tagline">Real readers, late nights, unfinished thoughts. The underground book club.</p>
        </header>

        <div class="rabbit-warren-social-feed">
          ${postsHtml}
        </div>
      </div>
    `;
  }

  // --- 15. Clubs View ---
  function renderClubsView(container) {
    var clubs = [
      { id: 'deep-thinkers', name: 'The Deep Thinkers', theme: 'PHILOSOPHY & MIND', desc: 'Reading one timeless chapter of stoic and cognitive wisdom every evening.', members: 342 },
      { id: 'scifi-frontiers', name: 'Cosmic Horizons', theme: 'SCIENCE FICTION', desc: 'Exploring speculative futures from Dune to Foundation and Neuromancer.', members: 512 },
      { id: 'mastery-lab', name: 'Mastery & Focus', theme: 'SELF DISCOVERY', desc: 'Tactical systems for deep work, habit architecture, and relentless craft.', members: 289 },
      { id: 'classic-souls', name: 'The Antiquity Circle', theme: 'CLASSICS & POETRY', desc: 'Unearthing Homer, Shelley, Tagore, and Thirukkural in modern translation.', members: 198 }
    ];

    container.innerHTML = `
      <div class="rabbit-clubs-view">
        <header class="rabbit-page-header">
          <h1 class="rabbit-page-title">Clubs</h1>
          <p class="rabbit-page-tagline">Find your people between the pages.</p>
        </header>

        <div class="rabbit-clubs-grid">
          ${clubs.map(function(club) {
            var isMember = state.joinedClubs.has(club.id);
            return `
              <div class="rabbit-club-card" id="club-${club.id}">
                <div class="rabbit-club-meta">
                  <span class="rabbit-club-theme">${club.theme}</span>
                  <span class="rabbit-club-count">${club.members + (isMember ? 1 : 0)} readers</span>
                </div>
                <h3 class="rabbit-club-name">${club.name}</h3>
                <p class="rabbit-club-desc">${club.desc}</p>
                <button type="button" class="rabbit-club-btn ${isMember ? 'joined' : ''}" onclick="window.rabbitApp.toggleClub('${club.id}', this)">
                  ${isMember ? '✓ Joined' : 'Join Club'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function toggleClub(clubId, btn) {
    var isMember = state.joinedClubs.has(clubId);
    if (isMember) {
      state.joinedClubs.delete(clubId);
      if (btn) {
        btn.classList.remove('joined');
        btn.textContent = 'Join Club';
      }
      showToast('Left club');
    } else {
      state.joinedClubs.add(clubId);
      if (btn) {
        btn.classList.add('joined');
        btn.textContent = '✓ Joined';
      }
      showToast('Joined club');
    }
    persist('rabbit_joined_clubs', Array.from(state.joinedClubs));
  }

  // --- 16. Rabbitverse View (Pisces Knot Star Constellation) ---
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
  }

  // --- 17. Profile View ---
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
  }

  function jumpToBook(bookId) {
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
  }

  function showToast(msg) {
    var toast = document.getElementById('rabbit-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function() {
      toast.classList.remove('show');
    }, 2400);
  }

  // --- Public Entrypoint API ---
  window.rabbitApp = {
    init: function() {
      loadPersistedState();

      // Check for deep links in URL hash
      var hash = window.location.hash.replace('#', '').toLowerCase();
      var validTabs = ['home', 'genres', 'warren', 'clubs', 'rabbitverse', 'profile'];
      if (validTabs.indexOf(hash) !== -1) {
        state.activeTab = hash;
        prepareFeedCatalog();
        mountAppShell();
      } else {
        renderWelcomeScreen();
      }
    },

    openGenreSelection: function() {
      renderGenreSelectionScreen(false);
    },

    toggleGenre: toggleGenre,

    confirmGenresAndEnter: function() {
      state.screen = 'app';
      state.activeTab = 'home';
      prepareFeedCatalog();

      // True readiness loader with cover preload
      if (window.RabbitLoader) {
        window.RabbitLoader.show();
        var firstBook = state.feedBooks[0];
        var coverUrl = firstBook ? resolveCoverUrl(firstBook) : null;
        var preloadPromise = coverUrl ? window.RabbitLoader.preloadCover(coverUrl) : Promise.resolve();

        preloadPromise.then(function() {
          mountAppShell();
          window.RabbitLoader.ready();
        });
      } else {
        mountAppShell();
      }
    },

    switchTab: switchTab,
    toggleLike: toggleLike,
    toggleSave: toggleSave,
    toggleFollow: toggleFollow,
    shareBook: shareBook,
    openComments: openComments,
    closeComments: closeComments,
    submitComment: submitComment,
    toggleClub: toggleClub,
    jumpToBook: jumpToBook,
    handleCoverError: handleCoverError,
    showToast: showToast,
    toggleWarrenLike: toggleWarrenLike,
    toggleWarrenSave: toggleWarrenSave,
    shareWarrenPost: shareWarrenPost,
    submitWarrenComment: submitWarrenComment,
    toggleInsightExpand: function(bookId) {
      var info = state.bookInsights && state.bookInsights[bookId];
      if (!info) return;
      var el = document.getElementById('insight-text-' + bookId);
      var btn = document.getElementById('readmore-btn-' + bookId);
      if (!el) return;
      info.expanded = !info.expanded;
      if (info.expanded) {
        el.innerHTML = info.full;
        if (btn) btn.innerHTML = 'Show less notes ↑';
        showToast('Full chapter notes revealed');
      } else {
        el.innerHTML = info.preview;
        if (btn) btn.innerHTML = 'Read chapter notes →';
      }
    },
    openReadMore: function(bookId) {
      window.rabbitApp.toggleInsightExpand(bookId);
    }
  };

  // Auto-init on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.rabbitApp.init);
  } else {
    window.rabbitApp.init();
  }

})(window);
