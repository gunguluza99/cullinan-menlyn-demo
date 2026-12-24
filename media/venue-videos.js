/*
  Cullinan Menlyn venue videos preview (branch preview/venue-videos, NON-LIVE).
  Adds four tap-to-play vertical venue video cards to matching sections.
  Nothing is downloaded from the video files until a guest taps a card.
  Written as plain JavaScript because this repository stores only the compiled
  site build (no React source), so the cards are mounted beside the existing
  sections without modifying any existing bundle, page, image or video.
*/
(function () {
  'use strict';

  var VIDEOS = {
    tour: {
      id: 'tour',
      src: '/media/cullinan-venue-tour.mp4',
      poster: '/images/cullinan-venue-tour-poster.jpg',
      title: 'Step Inside Cullinan',
      caption: 'A short daytime tour: arrive from the mall-side entrance, pass the white diamond arch and the velvet-rope runner, then step into the glass-ceiling hall with its crystal chandeliers and lounge booths.',
      duration: '0:19',
      mutedByDefault: false,
      alt: 'Cullinan Menlyn main hall with glass ceiling, crystal chandeliers and lounge seating'
    },
    grill: {
      id: 'grill',
      src: '/media/cullinan-open-fire-grill.mp4',
      poster: '/images/cullinan-open-fire-grill-poster.jpg',
      title: 'From the Open Fire',
      caption: 'Watch the Cullinan kitchen at work, from the meat display and the open wood fire to the flames on the grill and each plate finished for the table.',
      duration: '0:17',
      mutedByDefault: false,
      alt: 'Open wood fire flames on the grill at Cullinan Menlyn'
    },
    cocktail: {
      id: 'cocktail',
      src: '/media/cullinan-signature-cocktail.mp4',
      poster: '/images/cullinan-signature-cocktail-poster.jpg',
      title: 'At the Bar',
      caption: 'Behind the bar, a Cullinan bartender mixes a signature sour cocktail, shaken, strained and finished with a garnish.',
      duration: '0:18',
      mutedByDefault: false,
      alt: 'Signature sour cocktail being finished at the Cullinan Menlyn bar'
    },
    garden: {
      id: 'garden',
      src: '/media/cullinan-garden-patio.mp4',
      poster: '/images/cullinan-garden-patio-poster.jpg',
      title: 'The Outdoor Garden Patio',
      caption: 'A walk through the outdoor garden patio, past shaded umbrellas, sofa lounges, bistro tables and the Cullinan diamond foliage wall, with glass doors opening indoors. This clip starts muted.',
      duration: '0:11',
      mutedByDefault: true,
      alt: 'Outdoor garden patio at Cullinan Menlyn with white umbrellas and lounge seating'
    }
  };

  var SECTIONS = {
    tour: {
      key: 'tour', tone: 'day', kicker: 'By Day', heading: 'Step Inside ', headingEm: 'Cullinan',
      lead: 'See the venue before you arrive, from the entrance to the dining room.',
      note: 'Tap the video to play. It loads only when you tap, so the page stays fast.'
    },
    grill: {
      key: 'grill', tone: 'night', kicker: 'From the Grill', heading: 'From the open ', headingEm: 'fire',
      lead: 'A closer look at the open-fire grill and the presentation of each plate.',
      note: 'Tap the video to play. It loads only when you tap.'
    },
    cocktail: {
      key: 'cocktail', tone: 'night', kicker: 'After Dark', heading: 'At the ', headingEm: 'Bar',
      lead: 'Signature cocktails, mixed at the Cullinan bar.',
      note: 'Tap the video to play. It loads only when you tap.'
    },
    garden: {
      key: 'garden', tone: 'night', kicker: 'Private Events', heading: 'The outdoor garden ', headingEm: 'patio',
      lead: 'A look at the outdoor garden patio for celebrations and private functions.',
      note: 'Tap the video to play. It loads only when you tap, and starts muted.'
    }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  function playIcon() {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', 'M8 5.5v13l11-6.5z');
    p.setAttribute('fill', 'currentColor');
    svg.appendChild(p);
    return svg;
  }

  /* Tell every other venue card (and ask nothing of existing site videos unless they play sound). */
  function announcePlay(card) {
    document.dispatchEvent(new CustomEvent('cullinan-venue-video-play', { detail: { card: card } }));
    var media = document.querySelectorAll('video, audio');
    for (var i = 0; i < media.length; i++) {
      var m = media[i];
      if (m.closest && m.closest('.cvv-card') === card) continue;
      if (!m.paused && !m.muted) { try { m.pause(); } catch (e) {} }
    }
  }

  /* Reusable black-and-gold vertical video card with strict load-on-tap. */
  function VenueVideoCard(v, tone) {
    var card = el('figure', 'cvv-card cvv-card-' + tone);
    card.setAttribute('data-cvv-video', v.id);

    var frame = el('div', 'cvv-frame');
    var posterBtn = el('button', 'cvv-poster');
    posterBtn.type = 'button';
    posterBtn.setAttribute('aria-label', 'Play video: ' + v.title + ', ' + v.duration + (v.mutedByDefault ? ', starts muted' : ''));

    var img = el('img', 'cvv-poster-img');
    img.src = v.poster;
    img.alt = v.alt;
    img.width = 576;
    img.height = 1024;
    img.loading = 'lazy';
    img.decoding = 'async';
    posterBtn.appendChild(img);

    var play = el('span', 'cvv-play');
    play.setAttribute('aria-hidden', 'true');
    play.appendChild(playIcon());
    posterBtn.appendChild(play);

    var badge = el('span', 'cvv-badge', v.duration);
    badge.setAttribute('aria-hidden', 'true');
    posterBtn.appendChild(badge);

    if (v.mutedByDefault) {
      var mutedTag = el('span', 'cvv-muted-tag', 'Starts muted');
      mutedTag.setAttribute('aria-hidden', 'true');
      posterBtn.appendChild(mutedTag);
    }

    frame.appendChild(posterBtn);
    card.appendChild(frame);

    var cap = el('figcaption', 'cvv-caption');
    cap.appendChild(el('span', 'cvv-title', v.title));
    cap.appendChild(el('span', 'cvv-text', v.caption));
    card.appendChild(cap);

    var video = null;
    var soundBtn = null;

    function syncSound() {
      if (!soundBtn || !video) return;
      soundBtn.textContent = video.muted ? 'Unmute' : 'Mute';
      soundBtn.setAttribute('aria-pressed', video.muted ? 'true' : 'false');
      soundBtn.setAttribute('aria-label', video.muted ? 'Unmute ' + v.title : 'Mute ' + v.title);
    }

    function mount() {
      if (video) return;
      video = document.createElement('video');
      video.className = 'cvv-video';
      video.controls = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.preload = 'metadata';
      video.poster = v.poster;
      video.setAttribute('aria-label', v.title);
      if (v.mutedByDefault) { video.muted = true; video.defaultMuted = true; }
      video.src = v.src;
      video.addEventListener('play', function () { announcePlay(card); });
      video.addEventListener('volumechange', syncSound);
      frame.replaceChild(video, posterBtn);

      if (v.mutedByDefault) {
        soundBtn = el('button', 'cvv-sound');
        soundBtn.type = 'button';
        soundBtn.addEventListener('click', function () {
          video.muted = !video.muted;
          syncSound();
        });
        frame.appendChild(soundBtn);
        syncSound();
      }
      card.classList.add('cvv-playing');
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      try { video.focus({ preventScroll: true }); } catch (e) {}
    }

    posterBtn.addEventListener('click', mount);

    document.addEventListener('cullinan-venue-video-play', function (ev) {
      if (video && ev.detail && ev.detail.card !== card && !video.paused) video.pause();
    });

    return card;
  }

  function buildSection(cfg) {
    var v = VIDEOS[cfg.key];
    var sec = el('section', 'cvv-section cvv-tone-' + cfg.tone);
    sec.setAttribute('data-cvv-section', cfg.key);
    sec.setAttribute('aria-label', v.title);
    var inner = el('div', 'cvv-inner');
    var copy = el('div', 'cvv-copy');
    copy.appendChild(el('p', 'cvv-kicker', cfg.kicker));
    var h = el('h2', 'cvv-heading');
    h.appendChild(document.createTextNode(cfg.heading));
    h.appendChild(el('em', 'cvv-heading-em', cfg.headingEm));
    copy.appendChild(h);
    copy.appendChild(el('p', 'cvv-lead', cfg.lead));
    copy.appendChild(el('p', 'cvv-note', cfg.note));
    inner.appendChild(VenueVideoCard(v, cfg.tone));
    inner.appendChild(copy);
    sec.appendChild(inner);
    return sec;
  }

  function currentRoute() {
    var path = window.location.pathname.replace(/\/+$/, '') || '/';
    return path;
  }

  function has(key) {
    return !!document.querySelector('[data-cvv-section="' + key + '"]');
  }

  var ROUTE_KEYS = { '/': ['tour', 'cocktail'], '/menu': ['grill'], '/vip': ['garden'] };

  /* Remove cards that belong to another page after in-app navigation (React keeps nodes it did not create). */
  function cleanup(route) {
    var keep = ROUTE_KEYS[route] || [];
    var all = document.querySelectorAll('[data-cvv-section]');
    for (var i = 0; i < all.length; i++) {
      if (keep.indexOf(all[i].getAttribute('data-cvv-section')) === -1) all[i].parentNode.removeChild(all[i]);
    }
  }

  function pageSection() {
    return document.querySelector('main section:not(.cvv-section)');
  }

  function place() {
    var route = currentRoute();
    cleanup(route);
    if (route === '/') {
      var day = document.getElementById('day');
      if (day && day.parentNode && !has('tour')) {
        day.parentNode.insertBefore(buildSection(SECTIONS.tour), day.nextSibling);
      }
      var evening = document.getElementById('evening');
      if (evening && !has('cocktail')) {
        evening.appendChild(buildSection(SECTIONS.cocktail));
      }
    } else if (route === '/menu') {
      var ms = pageSection();
      if (ms && ms.parentNode && !has('grill')) {
        // Place the grill reel straight after the menu introduction, before the menu list.
        var intro = ms.querySelector(':scope > p.mt-5');
        var list = ms.querySelector(':scope > div.mt-10');
        if (list) ms.insertBefore(buildSection(SECTIONS.grill), list);
        else if (intro) ms.insertBefore(buildSection(SECTIONS.grill), intro.nextSibling);
        else ms.appendChild(buildSection(SECTIONS.grill));
      }
    } else if (route === '/vip') {
      var vs = pageSection();
      if (vs && !has('garden')) {
        var form = vs.querySelector('.glass');
        var grid = vs.querySelector('.grid');
        if (form && form.parentNode === vs) vs.insertBefore(buildSection(SECTIONS.garden), form);
        else if (grid && grid.parentNode === vs) vs.insertBefore(buildSection(SECTIONS.garden), grid.nextSibling);
        else vs.appendChild(buildSection(SECTIONS.garden));
      }
    }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(function () {
      scheduled = false;
      try { place(); } catch (e) {}
    });
  }

  function start() {
    schedule();
    var root = document.getElementById('root') || document.body;
    new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    window.addEventListener('popstate', schedule);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
