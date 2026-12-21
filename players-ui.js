/* ==========================================================================
   PLAYERS UI - shared enhancements for every .pl-card player
   (Compose + Production pages). Visual + accessibility layer only: the
   players' own scripts still own audio and volume. This file
     - mirrors each knob's level into CSS variables (--pl-frac, --pl-rot)
       and a live dB readout,
     - adds scroll-wheel and arrow-key control to the knobs (1 dB steps),
     - makes the Dry / Wet labels keyboard-operable.
   ========================================================================== */
(function () {
  'use strict';

  // Every player maps its knob the same way: rotate(-180deg .. +60deg),
  // with rotate(0) = 0 dB, the bottom of travel = -40 dB and the top = +12 dB
  // (one pixel of vertical drag = one degree).
  var ROT_MIN = -180, ROT_SPAN = 240, DB_MIN = -40, DB_MAX = 12;
  function rotToDb(rot) { return rot < 0 ? rot / 180 * 40 : rot / 60 * 12; }
  function dbToRot(db) { return db < 0 ? db / 40 * 180 : db / 12 * 60; }

  function readRotation(el) {
    var m = /rotate\((-?[\d.]+)deg\)/.exec(el.style.transform || '');
    return m ? parseFloat(m[1]) : 0;
  }

  function formatDb(db) {
    if (Math.abs(db) < 0.05) return '0.0 dB';
    return (db > 0 ? '+' : '\u2212') + Math.abs(db).toFixed(1) + ' dB';
  }

  // Nudge a knob through the player's own drag handlers so its volume,
  // gain and state all stay in step. Moves > 2px count as a drag (not a
  // tap-to-reset), so every step here is at least 1 dB (~4.6px).
  function nudge(knob, step) {
    var y = 5000;
    var now = rotToDb(readRotation(knob));
    var target = Math.max(DB_MIN, Math.min(DB_MAX, Math.round(now) + step));
    if (target === Math.round(now) && Math.abs(now - target) < 0.05) return;
    var dy = dbToRot(target) - readRotation(knob);
    if (Math.abs(dy) <= 2) dy = dy < 0 ? -2.5 : 2.5;
    knob.dispatchEvent(new MouseEvent('mousedown', { clientY: y, bubbles: true, cancelable: true }));
    document.dispatchEvent(new MouseEvent('mousemove', { clientY: y - dy, bubbles: true, cancelable: true }));
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
  }

  function setupKnob(knob) {
    var ring = knob.parentElement;              // *-volume-knob-container
    var control = ring && ring.parentElement;   // *-volume-control
    if (!ring || !control) return;
    ring.classList.add('pl-knob');
    control.classList.add('pl-volume');

    var readout = document.createElement('div');
    readout.className = 'pl-knob-readout';
    readout.innerHTML = '<span class="pl-knob-label">Volume</span><span class="pl-knob-value">0.0 dB</span>';
    control.appendChild(readout);
    var valueEl = readout.querySelector('.pl-knob-value');

    knob.setAttribute('role', 'slider');
    knob.setAttribute('tabindex', '0');
    knob.setAttribute('aria-label', 'Volume');
    knob.setAttribute('aria-valuemin', String(DB_MIN));
    knob.setAttribute('aria-valuemax', String(DB_MAX));
    knob.title = 'Drag up or down, scroll, or use arrow keys. Tap to reset to 0 dB.';

    function sync() {
      var rot = readRotation(knob);
      var db = rotToDb(Math.max(ROT_MIN, Math.min(ROT_MIN + ROT_SPAN, rot)));
      // Drawn sweep: -40 dB at -135deg, 0 dB straight up, +12 dB at +135deg
      var vis = db < 0 ? db / 40 * 135 : db / 12 * 135;
      var frac = (vis + 135) / 270;
      ring.style.setProperty('--pl-frac', frac.toFixed(4));
      ring.style.setProperty('--pl-rot', vis.toFixed(2) + 'deg');
      valueEl.textContent = formatDb(db);
      knob.setAttribute('aria-valuenow', db.toFixed(1));
      knob.setAttribute('aria-valuetext', formatDb(db));
      ring.classList.toggle('is-boost', db > 0.05);
    }
    sync();
    new MutationObserver(sync).observe(knob, { attributes: true, attributeFilter: ['style'] });

    ring.addEventListener('wheel', function (e) {
      e.preventDefault();
      nudge(knob, e.deltaY < 0 ? 1 : -1);
    }, { passive: false });

    knob.addEventListener('keydown', function (e) {
      var step = 0;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') step = 1;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') step = -1;
      else if (e.key === 'PageUp') step = 6;
      else if (e.key === 'PageDown') step = -6;
      if (!step) return;
      e.preventDefault();
      nudge(knob, step);
    });
  }

  function setupDryWet(card) {
    var labels = card.querySelectorAll('.ba-toggle-label');
    var toggle = card.querySelector('.ba-toggle-button');
    if (!labels.length) return;
    var group = labels[0].parentElement;
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Dry or processed signal');
    labels.forEach(function (label) {
      label.setAttribute('role', 'button');
      label.setAttribute('tabindex', '0');
      label.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); label.click(); }
      });
    });
    function syncPressed() {
      var wet = !!(toggle && toggle.classList.contains('active'));
      labels.forEach(function (label) {
        var isWet = label.classList.contains('ba-toggle-after');
        label.setAttribute('aria-pressed', String(isWet === wet));
      });
    }
    syncPressed();
    if (toggle) new MutationObserver(syncPressed).observe(toggle, { attributes: true, attributeFilter: ['class'] });
  }

  function init() {
    document.querySelectorAll('.pl-card').forEach(function (card) {
      var knob = card.querySelector('.ba-volume-knob, .design-volume-knob, .portfolio-volume-knob');
      if (knob) setupKnob(knob);
      setupDryWet(card);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
