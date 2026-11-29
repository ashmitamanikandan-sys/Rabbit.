/**
 * ============================================================================
 * RABBIT — UNIFIED APPLICATION CONTROLLER (rabbit-app.js)
 * Implements the full product recovery specification:
 * - Clean screen routing (welcome -> genres -> app shell)
 * - Shared desktop icon-only sidebar (Home, Genres, Warren, Clubs, Rabbitverse, Profile)
 * - Unlimited genre multi-selection with zero premature redirects
 * - Full-width desktop editorial discovery feed with ambient cover glow
 * - Free, continuous, unrestricted scrolling
 * - Perfectly aligned 4-button interaction bar (Like, Comment, Save, Share)
 * - Integrated Warren, Clubs, Rabbitverse (Pisces), and Profile
 * ============================================================================
 */

(function(window) {
  'use strict';

  // --- SVG Icons Library (Lucide-grade outline icons) ---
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
          <div class="rabbit-sidebar-logo" style="margin-bottom:28px;">
            <div class="wordmark" style="font-weight:900;font-size:26px;letter-spacing:-1.4px;display:flex;align-items:baseline;position:relative;">
              RAB<span class="ear-b" style="position:relative;color:#F7F4FF;">B</span>IT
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
    state.screen = 'genres';
    var app = document.getElementById('app');
    if (!app) return;

    var container = isInsideApp ? document.getElementById('rabbit-main-workspace') : app;
    if (!container) return;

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
          
          <div class="rabbit-chips-grid">
            ${chipsHtml}
          </div>

          <button type="button" class="rabbit-primary-btn" onclick="window.rabbitApp.confirmGenresAndEnter()">
            Enter the Rabbit Hole →
          </button>
        </div>
      </div>
    `;
  }

  // Toggle Genre state without premature redirect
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

    // Re-render chips in place
    renderGenreSelectionScreen(state.screen === 'app' || state.activeTab === 'genres');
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
            <div class="rabbit-sidebar-logo" onclick="window.rabbitApp.switchTab('home')" aria-label="RABBIT Home">
              <div class="wordmark" style="font-weight:900;font-size:20px;letter-spacing:-1.2px;color:#F7F4FF;">
                R<span class="ear-b" style="position:relative;color:#F7F4FF;">B</span>
              </div>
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

    // Fallback cover if needed
    var coverMarkup = book.cover_url ? `
      <img src="${book.cover_url}" alt="${book.title} cover" loading="${index === 0 ? 'eager' : 'lazy'}" onerror="this.onerror=null; this.parentElement.innerHTML=\`${renderTypographicCoverMarkup(book)}\`;">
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

          <div class="rabbit-insight-text">
            ${chapter.spark}
          </div>

          <button type="button" class="rabbit-readmore-trigger" onclick="window.rabbitApp.openReadMore('${book.id}')">
            Read chapter notes →
          </button>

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

  function renderTypographicCoverMarkup(book) {
    return `
      <div class="rabbit-typographic-cover">
        <span class="rabbit-typographic-genre">${book.genre}</span>
        <h3 class="rabbit-typographic-title">${book.title}</h3>
        <span class="rabbit-typographic-author">${book.author}</span>
      </div>
    `;
  }

  function setupInfiniteScroll() {
    window.removeEventListener('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  function handleScroll() {
    if (state.activeTab !== 'home') return;
    var scrollPos = window.innerHeight + window.scrollY;
    var threshold = document.documentElement.offsetHeight - 800;

    if (scrollPos >= threshold && state.renderedCount < state.feedBooks.length) {
      appendFeedBatch(4);
    }
  }

  // --- Interaction Handlers ---
  function toggleLike(bookId, btn) {
    if (state.likedBooks.has(bookId)) {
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
    }
    persist('rabbit_liked_books', Array.from(state.likedBooks));
  }

  function toggleSave(bookId, btn) {
    if (state.savedBooks.has(bookId)) {
      state.savedBooks.delete(bookId);
      if (btn) {
        btn.classList.remove('saved');
        btn.querySelector('span').textContent = 'Save';
      }
      showToast('Removed from Saved Library');
    } else {
      state.savedBooks.add(bookId);
      if (btn) {
        btn.classList.add('saved');
        btn.querySelector('span').textContent = 'Saved';
      }
      showToast('Saved to your Library');
    }
    persist('rabbit_saved_books', Array.from(state.savedBooks));
  }

  function toggleFollow(bookId) {
    var btn = document.querySelector(`#book-${bookId} .rabbit-follow-btn`);
    if (state.followedBooks.has(bookId)) {
      state.followedBooks.delete(bookId);
      if (btn) {
        btn.classList.remove('following');
        btn.textContent = '+ Follow';
      }
      showToast('Unfollowed book');
    } else {
      state.followedBooks.add(bookId);
      if (btn) {
        btn.classList.add('following');
        btn.textContent = '✓ Following';
      }
      showToast('Following book for chapter updates');
    }
    persist('rabbit_followed_books', Array.from(state.followedBooks));
  }

  function shareBook(bookId, bookTitle) {
    var shareUrl = window.location.origin + window.location.pathname + '#book-' + bookId;
    if (navigator.share) {
      navigator.share({
        title: bookTitle + ' — RABBIT',
        text: 'Read this insight from ' + bookTitle + ' on RABBIT.',
        url: shareUrl
      }).catch(function() {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(function() {
        showToast('Link copied to clipboard');
      }).catch(function() {
        showToast('Shared: ' + bookTitle);
      });
    } else {
      showToast('Shared: ' + bookTitle);
    }
  }

  // --- 13. Comments Drawer ---
  function openComments(bookId, bookTitle) {
    state.activeCommentBookId = bookId;
    var titleEl = document.getElementById('rabbit-comment-title');
    if (titleEl) titleEl.textContent = 'Reflections · ' + bookTitle;

    renderCommentList(bookId);

    var backdrop = document.getElementById('rabbit-comment-backdrop');
    var drawer = document.getElementById('rabbit-comment-drawer');
    if (backdrop) backdrop.classList.add('open');
    if (drawer) drawer.classList.add('open');
  }

  function closeComments() {
    state.activeCommentBookId = null;
    var backdrop = document.getElementById('rabbit-comment-backdrop');
    var drawer = document.getElementById('rabbit-comment-drawer');
    if (backdrop) backdrop.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
  }

  function renderCommentList(bookId) {
    var listEl = document.getElementById('rabbit-comment-list');
    if (!listEl) return;

    var comments = state.comments[bookId] || [
      { author: 'Elena R.', time: '2h ago', body: 'This completely reframed how I approach my daily morning habits.' },
      { author: 'Marcus Vance', time: '5h ago', body: 'The distinction between wanting results and designing systems is pure signal.' }
    ];

    listEl.innerHTML = comments.map(function(c) {
      return `
        <div class="rabbit-comment-item">
          <div class="rabbit-comment-meta">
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

  // --- 14. Warren View ---
  function renderWarrenView(container) {
    container.innerHTML = `
      <div class="rabbit-warren-view">
        <header class="rabbit-page-header">
          <h1 class="rabbit-page-title">The Warren</h1>
          <p class="rabbit-page-tagline">Original reader notes and reflections attached to living pages.</p>
        </header>

        <div class="rabbit-warren-grid">
          <article class="rabbit-warren-card">
            <span class="rabbit-warren-book-tag">MEDITATIONS · CH. 4</span>
            <blockquote class="rabbit-warren-quote">"The soul becomes dyed with the color of its thoughts."</blockquote>
            <p class="rabbit-warren-reflection">Marcus Aurelius wrote this in a tent in the frozen Danubian winter while leading an empire. When anxiety strikes, I remember that my perspective is the only thing within my jurisdiction.</p>
            <div class="rabbit-warren-footer">
              <span>✦ 42 readers agreed</span>
              <button onclick="window.rabbitApp.showToast('✦ Reflection amplified')">✦ Reflect</button>
            </div>
          </article>

          <article class="rabbit-warren-card">
            <span class="rabbit-warren-book-tag">ATOMIC HABITS · CH. 1</span>
            <blockquote class="rabbit-warren-quote">"You do not rise to the level of your goals. You fall to the level of your systems."</blockquote>
            <p class="rabbit-warren-reflection">Stop obsessing over January 1st goals. Build an environment where skipping the workout takes more mental effort than showing up.</p>
            <div class="rabbit-warren-footer">
              <span>✦ 88 readers agreed</span>
              <button onclick="window.rabbitApp.showToast('✦ Reflection amplified')">✦ Reflect</button>
            </div>
          </article>

          <article class="rabbit-warren-card">
            <span class="rabbit-warren-book-tag">DUNE · PART 1</span>
            <blockquote class="rabbit-warren-quote">"Fear is the mind-killer. Fear is the little-death that brings total obliteration."</blockquote>
            <p class="rabbit-warren-reflection">The Litany Against Fear isn't fantasy poetry; it's somatic grounding. Notice the fear, let it wash through you, then look at the empty path left behind.</p>
            <div class="rabbit-warren-footer">
              <span>✦ 124 readers agreed</span>
              <button onclick="window.rabbitApp.showToast('✦ Reflection amplified')">✦ Reflect</button>
            </div>
          </article>

          <article class="rabbit-warren-card">
            <span class="rabbit-warren-book-tag">DEEP WORK · CH. 2</span>
            <blockquote class="rabbit-warren-quote">"If you don't produce, you won't thrive—no matter how skilled or talented you are."</blockquote>
            <p class="rabbit-warren-reflection">Eliminated smartphone notifications for 14 straight mornings. Finished my research chapter draft in three days instead of three weeks.</p>
            <div class="rabbit-warren-footer">
              <span>✦ 61 readers agreed</span>
              <button onclick="window.rabbitApp.showToast('✦ Reflection amplified')">✦ Reflect</button>
            </div>
          </article>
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
          ${clubs.map(function(c) {
            var isJoined = state.joinedClubs.has(c.id);
            return `
              <div class="rabbit-club-card">
                <span class="rabbit-club-theme">${c.theme}</span>
                <h3 class="rabbit-club-name">${c.name}</h3>
                <p class="rabbit-club-desc">${c.desc}</p>
                <div class="rabbit-club-meta">
                  <span class="rabbit-club-members">${c.members + (isJoined ? 1 : 0)} curious readers</span>
                  <button type="button" class="rabbit-club-join-btn ${isJoined ? 'joined' : ''}" onclick="window.rabbitApp.toggleClub('${c.id}', this)">
                    ${isJoined ? '✓ Joined' : '+ Join Club'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function toggleClub(clubId, btn) {
    if (state.joinedClubs.has(clubId)) {
      state.joinedClubs.delete(clubId);
      if (btn) {
        btn.classList.remove('joined');
        btn.textContent = '+ Join Club';
      }
      showToast('Left reading club');
    } else {
      state.joinedClubs.add(clubId);
      if (btn) {
        btn.classList.add('joined');
        btn.textContent = '✓ Joined';
      }
      showToast('Joined reading club');
    }
    persist('rabbit_joined_clubs', Array.from(state.joinedClubs));
  }

  // --- 16. Rabbitverse View (Pisces Constellation) ---
  function renderRabbitverseView(container) {
    container.innerHTML = `
      <div class="rabbit-rabbitverse-view">
        <header class="rabbit-rabbitverse-header">
          <h1>Rabbitverse</h1>
          <p>every chapter leaves a little light.</p>
        </header>

        <canvas class="rabbit-rabbitverse-canvas" id="rabbitverse-canvas"></canvas>
        <div class="rabbit-star-info-card" id="rabbit-star-info-card"></div>
      </div>
    `;

    var canvas = document.getElementById('rabbitverse-canvas');
    if (canvas && window.Rabbitverse) {
      window.Rabbitverse.init(canvas);
      window.Rabbitverse.start();
    }
  }

  // --- 17. Profile View ---
  function renderProfileView(container) {
    var rawCatalog = window.RABBIT_CATALOG || [];
    var catalogMap = {};
    rawCatalog.forEach(function(b) { catalogMap[b.id] = b; });

    var savedList = Array.from(state.savedBooks).map(function(id) {
      return catalogMap[id] || { id: id, title: id.replace(/-/g, ' '), author: 'Author', cover_url: '' };
    });

    var followedList = Array.from(state.followedBooks).map(function(id) {
      return catalogMap[id] || { id: id, title: id.replace(/-/g, ' '), author: 'Author', cover_url: '' };
    });

    container.innerHTML = `
      <div class="rabbit-profile-view">
        <header class="rabbit-profile-header">
          <div class="rabbit-profile-avatar">CR</div>
          <div class="rabbit-profile-info">
            <h1 class="rabbit-profile-name">Curious Reader</h1>
            <p class="rabbit-profile-bio">Reader · Seeker of rabbit holes · Discovering ideas chapter by chapter</p>
          </div>
        </header>

        <section class="rabbit-profile-section">
          <h2 class="rabbit-profile-section-title">Saved Library (${savedList.length})</h2>
          ${savedList.length > 0 ? `
            <div class="rabbit-saved-grid">
              ${savedList.map(function(b) {
                return `
                  <div class="rabbit-saved-item" onclick="window.rabbitApp.jumpToBook('${b.title.replace(/'/g, "\\'")}')">
                    <img class="rabbit-saved-cover" src="${b.cover_url || ''}" alt="${b.title}" onerror="this.style.display='none'">
                    <span class="rabbit-saved-title">${b.title}</span>
                    <span class="rabbit-saved-author">${b.author}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <p class="rabbit-empty-state">No saved books yet. Tap Bookmark on any chapter in the feed to save it here.</p>
          `}
        </section>

        <section class="rabbit-profile-section">
          <h2 class="rabbit-profile-section-title">Following (${followedList.length})</h2>
          ${followedList.length > 0 ? `
            <div class="rabbit-saved-grid">
              ${followedList.map(function(b) {
                return `
                  <div class="rabbit-saved-item" onclick="window.rabbitApp.jumpToBook('${b.title.replace(/'/g, "\\'")}')">
                    <img class="rabbit-saved-cover" src="${b.cover_url || ''}" alt="${b.title}" onerror="this.style.display='none'">
                    <span class="rabbit-saved-title">${b.title}</span>
                    <span class="rabbit-saved-author">${b.author}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <p class="rabbit-empty-state">No followed books yet. Follow books to track future chapter releases.</p>
          `}
        </section>
      </div>
    `;
  }

  function jumpToBook(title) {
    switchTab('home');
    setTimeout(function() {
      var match = state.feedBooks.find(function(b) {
        return b.title.toLowerCase() === title.toLowerCase();
      });
      if (match) {
        var el = document.getElementById('book-' + match.id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 100);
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
      // 09. True readiness loader
      if (window.RabbitLoader) {
        window.RabbitLoader.show();

        prepareFeedCatalog();

        // Preload first book cover to guarantee zero flash
        var firstBook = state.feedBooks[0];
        var preloadPromise = firstBook && firstBook.cover_url ? 
          window.RabbitLoader.preloadCover(firstBook.cover_url) : Promise.resolve();

        preloadPromise.then(function() {
          mountAppShell();
          window.RabbitLoader.ready();
        });
      } else {
        prepareFeedCatalog();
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
    showToast: showToast,
    openReadMore: function(bookId) {
      showToast('Opening full chapter reader...');
      // Optional deep dive reader
    }
  };

  // Auto-init on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.rabbitApp.init);
  } else {
    window.rabbitApp.init();
  }

})(window);
