/**
 * ============================================================================
 * RABBIT 2.0 — SMART VECTOR LOADER & READINESS COORDINATOR (rabbit-loader.js)
 * Implements Section 09:
 * - Pure black #050505 background
 * - Minimal code-based vector animation: small lilac rabbit hopping into an outlined hole
 * - 20 authentic randomized witty quotes
 * - Minimum 2.0-second delay AND actual data & cover asset readiness coordination
 * ============================================================================
 */

(function(window) {
  'use strict';

  var WITTY_QUOTES = [
    "good taste takes a second. yours might take two.",
    "you're cute when you're curious.",
    "finding you something worth obsessing over.",
    "emotionally unavailable? try fictional characters.",
    "setting you up with your next literary crush.",
    "plot twist: you're going to love it here.",
    "patience, pretty mind.",
    "flirting with your curiosity.",
    "your type? we're looking through the library.",
    "a little mystery looks good on you.",
    "don't rush a good plot.",
    "finding books with better chemistry.",
    "your next obsession is loading.",
    "making curiosity look good.",
    "preparing a rather attractive plot twist.",
    "consider this our first chapter.",
    "looks like you've got a thing for good stories.",
    "falling down the rabbit hole looks good on you.",
    "a little suspense never hurt a good story.",
    "currently matchmaking you with books."
  ];

  var lastQuoteIndex = -1;
  var loaderOverlay = null;
  var showStartTime = 0;
  var MIN_DURATION_MS = 2000;
  var isFeedReady = false;
  var isShowing = false;
  var readyCallback = null;

  function getRandomQuote() {
    var idx;
    do {
      idx = Math.floor(Math.random() * WITTY_QUOTES.length);
    } while (idx === lastQuoteIndex && WITTY_QUOTES.length > 1);
    lastQuoteIndex = idx;
    return WITTY_QUOTES[idx];
  }

  function ensureLoaderDOM() {
    if (loaderOverlay) return;

    var el = document.createElement('div');
    el.id = 'rabbit-smart-loader';
    el.className = 'rabbit-loader-container';
    el.innerHTML = `
      <style>
        .rabbit-loader-container {
          position: fixed;
          inset: 0;
          z-index: 999999;
          background-color: #050505;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.4s ease;
        }
        .rabbit-loader-container.active {
          opacity: 1;
          visibility: visible;
          pointer-events: all;
        }

        .rabbit-loader-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 24px;
          max-width: 420px;
        }

        /* Minimal code-based vector animation: Rabbit hopping into hole */
        .rabbit-hop-track {
          position: relative;
          width: 140px;
          height: 70px;
          margin-bottom: 28px;
        }

        /* Small outlined rabbit hole with subtle lilac glow */
        .rabbit-hole-svg {
          position: absolute;
          bottom: 4px;
          right: 16px;
          width: 46px;
          height: 14px;
        }

        .rabbit-hole-ellipse {
          fill: #000000;
          stroke: #BCA6FF;
          stroke-width: 1.5;
          filter: drop-shadow(0 0 6px rgba(188, 166, 255, 0.4));
        }

        /* Minimal lilac rabbit silhouette making short hop and jumping in */
        .rabbit-figure-wrap {
          position: absolute;
          bottom: 10px;
          left: 14px;
          width: 32px;
          height: 32px;
          animation: rabbit-dive-cycle 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          transform-origin: 50% 100%;
        }

        @keyframes rabbit-dive-cycle {
          0% {
            transform: translate(0, 0) scale(1, 1);
            opacity: 1;
          }
          25% {
            /* Short anticipation hop */
            transform: translate(16px, -18px) scale(0.95, 1.08) rotate(8deg);
            opacity: 1;
          }
          45% {
            /* Arc over the hole */
            transform: translate(44px, -24px) scale(1.05, 0.95) rotate(22deg);
            opacity: 1;
          }
          65% {
            /* Diving headfirst down into the hole */
            transform: translate(66px, -2px) scale(0.7, 1.3) rotate(65deg);
            opacity: 0.9;
          }
          75% {
            /* Disappears inside the hole */
            transform: translate(74px, 12px) scale(0.3, 0.4) rotate(85deg);
            opacity: 0;
          }
          92% {
            /* Reset underground */
            transform: translate(0, 0) scale(0.8, 0.8);
            opacity: 0;
          }
          100% {
            transform: translate(0, 0) scale(1, 1);
            opacity: 1;
          }
        }

        .rabbit-loader-quote {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          font-size: 14px;
          line-height: 1.6;
          color: #BCA6FF;
          letter-spacing: 0.2px;
          min-height: 24px;
          max-width: 340px;
          font-weight: 400;
        }

        .rabbit-loader-retry {
          margin-top: 18px;
          display: none;
        }
        .rabbit-loader-retry.show {
          display: block;
        }
        .rabbit-retry-btn {
          border: 1px solid rgba(188, 166, 255, 0.4);
          color: #BCA6FF;
          padding: 8px 18px;
          border-radius: 9999px;
          font-size: 13px;
          cursor: pointer;
        }
      </style>

      <div class="rabbit-loader-stage">
        <div class="rabbit-hop-track">
          <!-- Outlined hole -->
          <svg class="rabbit-hole-svg" viewBox="0 0 46 14">
            <ellipse class="rabbit-hole-ellipse" cx="23" cy="7" rx="21" ry="5.5" />
          </svg>

          <!-- Hopping Rabbit Silhouette -->
          <div class="rabbit-figure-wrap">
            <svg viewBox="0 0 32 32" width="32" height="32" fill="#BCA6FF">
              <!-- Minimal geometric rabbit silhouette -->
              <!-- Body -->
              <ellipse cx="14" cy="22" rx="10" ry="7" />
              <!-- Head -->
              <circle cx="21" cy="15" r="5.5" />
              <!-- Ears -->
              <path d="M19 14 C 18 8, 20 4, 21.5 3.5 C 23 4, 22 8, 21 14 Z" />
              <path d="M22 13 C 22.5 8, 25 5, 26 5.5 C 27 6.5, 25 9, 23.5 13.5 Z" />
              <!-- Tail -->
              <circle cx="4" cy="20" r="2.5" fill="#E3D7FF" />
            </svg>
          </div>
        </div>

        <div class="rabbit-loader-quote" id="rabbit-loader-quote-text"></div>
        <div class="rabbit-loader-retry" id="rabbit-loader-retry-box">
          <button class="rabbit-retry-btn" onclick="window.RabbitLoader.retry()">Tap to reload feed</button>
        </div>
      </div>
    `;

    document.body.appendChild(el);
    loaderOverlay = el;
  }

  window.RabbitLoader = {
    /**
     * Show the loader with a randomized witty quote and begin countdown
     */
    show: function(customText) {
      ensureLoaderDOM();
      isShowing = true;
      isFeedReady = false;
      showStartTime = Date.now();

      var quoteEl = document.getElementById('rabbit-loader-quote-text');
      if (quoteEl) {
        quoteEl.textContent = customText || getRandomQuote();
      }

      var retryBox = document.getElementById('rabbit-loader-retry-box');
      if (retryBox) retryBox.classList.remove('show');

      loaderOverlay.classList.add('active');

      // Safety timeout: if after 10s something failed, show retry button
      setTimeout(function() {
        if (isShowing && !isFeedReady && retryBox) {
          retryBox.classList.add('show');
        }
      }, 10000);
    },

    /**
     * Signal that data and cover images are ready
     */
    ready: function(callback) {
      isFeedReady = true;
      if (typeof callback === 'function') readyCallback = callback;

      var elapsed = Date.now() - showStartTime;
      var remaining = Math.max(0, MIN_DURATION_MS - elapsed);

      setTimeout(function() {
        if (!isShowing) return;
        loaderOverlay.classList.remove('active');
        isShowing = false;
        if (readyCallback) {
          readyCallback();
          readyCallback = null;
        }
      }, remaining);
    },

    /**
     * Preload and decode a cover image to ensure zero flash before revealing
     */
    preloadCover: function(url) {
      return new Promise(function(resolve) {
        if (!url) return resolve();
        var img = new Image();
        img.onload = function() {
          if ('decode' in img) {
            img.decode().then(resolve).catch(resolve);
          } else {
            resolve();
          }
        };
        img.onerror = resolve;
        img.src = url;
      });
    },

    retry: function() {
      if (window.rabbitApp && typeof window.rabbitApp.loadFeedContent === 'function') {
        window.rabbitApp.loadFeedContent();
      } else {
        window.location.reload();
      }
    }
  };

})(window);
