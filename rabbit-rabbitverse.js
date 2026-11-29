/**
 * ============================================================================
 * RABBIT — RABBITVERSE CELESTIAL CANVAS & PISCES CONSTELLATION (rabbit-rabbitverse.js)
 * Implements Section 16:
 * - Pure black / near-black space (#050505)
 * - Programmatic canvas with tiny, softly twinkling background stars
 * - Authentic, recognizable Pisces constellation pattern
 * - Glowing lines, pulsing white-lilac star cores, soft luminous halos
 * - Click/hover on prominent stars reveals discovery info card
 * - Efficient RAF loop with auto-pause when leaving Rabbitverse
 * ============================================================================
 */

(function(window) {
  'use strict';

  var canvas = null;
  var ctx = null;
  var animFrameId = null;
  var isActive = false;
  var width = 0;
  var height = 0;
  var dpr = 1;

  // Background stars
  var bgStars = [];
  var NUM_BG_STARS = 160;

  // Authentic Pisces constellation nodes (normalized 0 to 1)
  var PISCES_STARS = [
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
  ];

  // Connecting lines between star indices
  var PISCES_LINES = [
    // Western Ribbon
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4], // connects to circlet

    // Circlet loop
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 9],
    [9, 4], // close loop

    // Northern Ribbon
    [0, 10],
    [10, 11],
    [11, 12],
    [12, 13], // connects to northern fish

    // Northern Fish Triangle
    [13, 14],
    [14, 15],
    [15, 13]
  ];

  var hoveredStar = null;
  var selectedStar = null;

  function initBackgroundStars() {
    bgStars = [];
    for (var i = 0; i < NUM_BG_STARS; i++) {
      bgStars.push({
        x: Math.random(),
        y: Math.random(),
        baseR: Math.random() * 1.2 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function resize() {
    if (!canvas) return;
    var container = canvas.parentElement;
    if (!container) return;

    width = container.clientWidth;
    height = container.clientHeight;
    dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.scale(dpr, dpr);
  }

  function getStarCoords(star) {
    // Keep constellation well proportioned within workspace
    var padX = width * 0.1;
    var padY = height * 0.14;
    var drawW = width - padX * 2;
    var drawH = height - padY * 2;

    return {
      x: padX + star.nx * drawW,
      y: padY + star.ny * drawH
    };
  }

  function draw(time) {
    if (!isActive) return;

    ctx.clearRect(0, 0, width, height);

    // 1. Draw subtle background stars
    for (var i = 0; i < bgStars.length; i++) {
      var s = bgStars[i];
      var tw = Math.sin(time * s.twinkleSpeed + s.phase);
      var currentAlpha = Math.max(0.1, s.alpha + tw * 0.25);

      ctx.fillStyle = 'rgba(247, 244, 255, ' + currentAlpha + ')';
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.baseR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Draw glowing constellation connecting lines
    var pulse = (Math.sin(time * 0.0018) + 1) * 0.5; // 0 to 1
    var lineAlpha = 0.28 + pulse * 0.22; // subtle glowing pulse

    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(188, 166, 255, ' + lineAlpha + ')';
    ctx.shadowColor = 'rgba(188, 166, 255, 0.4)';
    ctx.shadowBlur = 8;

    for (var j = 0; j < PISCES_LINES.length; j++) {
      var pair = PISCES_LINES[j];
      var p1 = getStarCoords(PISCES_STARS[pair[0]]);
      var p2 = getStarCoords(PISCES_STARS[pair[1]]);

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.shadowBlur = 0; // reset shadow

    // 3. Draw Pisces Stars (Luminous halos & bright white-lilac cores)
    for (var k = 0; k < PISCES_STARS.length; k++) {
      var star = PISCES_STARS[k];
      var pos = getStarCoords(star);
      var isHovered = (hoveredStar === star || selectedStar === star);

      var starPulse = (Math.sin(time * 0.0025 + k * 0.7) + 1) * 0.5;
      var haloRadius = (star.r * 2.8) + (starPulse * 3.5) + (isHovered ? 6 : 0);

      // Outer soft halo
      var grad = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, haloRadius);
      grad.addColorStop(0, 'rgba(188, 166, 255, ' + (isHovered ? 0.7 : 0.45) + ')');
      grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.18)');
      grad.addColorStop(1, 'rgba(139, 92, 246, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      // Bright white-lilac core
      ctx.fillStyle = isHovered ? '#FFFFFF' : '#E8DCFF';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isHovered ? star.r + 1.5 : star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    animFrameId = requestAnimationFrame(draw);
  }

  function handlePointerMove(e) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var mx = e.clientX - rect.left;
    var my = e.clientY - rect.top;

    var found = null;
    for (var i = 0; i < PISCES_STARS.length; i++) {
      var star = PISCES_STARS[i];
      var pos = getStarCoords(star);
      var dist = Math.hypot(pos.x - mx, pos.y - my);
      if (dist < 20) {
        found = star;
        break;
      }
    }

    if (found !== hoveredStar) {
      hoveredStar = found;
      canvas.style.cursor = found ? 'pointer' : 'default';
      updateInfoCard(found || selectedStar);
    }
  }

  function handlePointerClick(e) {
    if (hoveredStar) {
      selectedStar = hoveredStar;
      updateInfoCard(selectedStar);
    }
  }

  function updateInfoCard(star) {
    var card = document.getElementById('rabbit-star-info-card');
    if (!card) return;

    if (!star) {
      card.classList.remove('visible');
      return;
    }

    card.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:3px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;color:#BCA6FF;text-transform:uppercase;">${star.label}</span>
        <strong style="font-family:'Newsreader',Georgia,serif;font-size:20px;color:#F7F4FF;">${star.book}</strong>
        <span style="font-size:13px;color:#9E96B0;">${star.ch}</span>
      </div>
      <button onclick="window.rabbitApp.jumpToBook('${star.bookId || star.book.toLowerCase().replace(/\s+/g, '-')}')" style="margin-left:auto;background:rgba(188,166,255,0.15);border:1px solid #BCA6FF;color:#BCA6FF;padding:6px 14px;border-radius:9999px;font-size:12px;font-weight:600;white-space:nowrap;cursor:pointer;">Read Chapter →</button>
    `;
    card.classList.add('visible');
  }

  window.Rabbitverse = {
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

    start: function() {
      if (isActive) return;
      isActive = true;
      resize();
      animFrameId = requestAnimationFrame(draw);
    },

    stop: function() {
      isActive = false;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      var card = document.getElementById('rabbit-star-info-card');
      if (card) card.classList.remove('visible');
    }
  };

})(window);
