/**
 * showcase.js - Public Video Portfolio Showcase Engine
 * BizmaticX Digital Marketing Agency
 *
 * Dynamically fetches and renders showcase cards from Supabase (ordered by display_order),
 * integrating with GSAP horizontal scroll pinning, mobile scroll autoplay, and lightbox playback.
 */

(function () {
  'use strict';

  let showcaseSection = null;
  let showcaseTrack = null;
  let showcaseWrapper = null;
  let isRendered = false;

  document.addEventListener('DOMContentLoaded', () => {
    initDOMElements();
    loadAndRenderShowcaseVideos();
  });

  function initDOMElements() {
    showcaseSection = document.getElementById('showcase');
    showcaseTrack = document.getElementById('showcaseTrack');
    if (showcaseSection) {
      showcaseWrapper = showcaseSection.querySelector('.showcase-wrapper');
    }
  }

  /**
   * Fetch showcase videos from Supabase backend and render into horizontal scroll track
   */
  async function loadAndRenderShowcaseVideos() {
    if (!showcaseTrack || !showcaseSection) return;

    try {
      const backend = window.BizmaticSupabase || window.BizmaticFirebase || window.BizmaticBackend;
      let videos = [];
      
      if (backend && typeof backend.fetchShowcaseVideos === 'function') {
        videos = await backend.fetchShowcaseVideos();
      }

      // If zero videos, hide section cleanly
      if (!videos || videos.length === 0) {
        showcaseSection.style.display = 'none';
        if (typeof ScrollTrigger !== 'undefined') {
          ScrollTrigger.refresh();
        }
        return;
      }

      showcaseSection.style.display = '';
      showcaseTrack.innerHTML = '';

      videos.forEach((item, index) => {
        const card = createShowcaseCard(item, index);
        showcaseTrack.appendChild(card);
      });

      isRendered = true;

      // Initialize interactions on newly rendered cards
      initShowcaseInteractions();

      // Recalculate GSAP ScrollTrigger measurements for horizontal scroll pin
      if (typeof ScrollTrigger !== 'undefined') {
        setTimeout(() => {
          ScrollTrigger.refresh();
        }, 150);
      }

    } catch (err) {
      console.error('Error loading showcase videos:', err);
    }
  }

  /**
   * Construct DOM element for a single showcase card matching existing classes
   */
  function createShowcaseCard(item, index) {
    const card = document.createElement('div');
    card.className = 'showcase-card';
    card.id = `showcase-card-${item.id || index}`;
    card.setAttribute('data-order', item.display_order || index + 1);

    const videoUrl = item.video_url || item.videoUrl || '';
    const title = item.title ? item.title.trim() : '';

    card.innerHTML = `
      <video class="showcase-video" muted loop playsinline webkit-playsinline data-src="${escapeHtml(videoUrl)}" poster=""></video>
      <div class="showcase-card-overlay">
        ${title ? `<span class="showcase-card-title">${escapeHtml(title)}</span>` : ''}
        <button class="showcase-play-btn" data-video="${escapeHtml(videoUrl)}" aria-label="${title ? 'Play ' + escapeHtml(title) : 'Play Video'}">▶ Play</button>
      </div>
    `;

    return card;
  }

  /**
   * Bind hover playback for desktop and IntersectionObserver lazy loading
   */
  function initShowcaseInteractions() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 960;
    const cards = showcaseTrack.querySelectorAll('.showcase-card');

    cards.forEach(card => {
      const vid = card.querySelector('.showcase-video');
      if (!vid) return;

      // Configure inline playback attributes
      vid.muted = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.setAttribute('muted', '');

      // Desktop hover preview
      card.addEventListener('mouseenter', () => {
        if (!isTouch && window.innerWidth > 960) {
          safePlayVideo(vid);
        }
      });

      card.addEventListener('mouseleave', () => {
        if (!isTouch && window.innerWidth > 960) {
          safePauseVideo(vid, true);
        }
      });
    });

    // Lazy load videos using IntersectionObserver
    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const vid = entry.target;
            const src = vid.getAttribute('data-src');
            if (src && !vid.src) {
              vid.src = src;
              vid.removeAttribute('data-src');
              vid.load();
            }
            observer.unobserve(vid);
          }
        });
      }, { rootMargin: '300px' });

      showcaseTrack.querySelectorAll('.showcase-video[data-src]').forEach(vid => {
        videoObserver.observe(vid);
      });
    } else {
      showcaseTrack.querySelectorAll('.showcase-video[data-src]').forEach(vid => {
        const src = vid.getAttribute('data-src');
        if (src) {
          vid.src = src;
          vid.removeAttribute('data-src');
        }
      });
    }
  }

  function safePlayVideo(vid) {
    if (!vid) return;
    if (!vid.src && vid.getAttribute('data-src')) {
      vid.src = vid.getAttribute('data-src');
      vid.removeAttribute('data-src');
      vid.load();
    }
    if (vid.paused) {
      const p = vid.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
    }
  }

  function safePauseVideo(vid, resetTime = false) {
    if (!vid) return;
    if (!vid.paused) {
      try {
        vid.pause();
        if (resetTime) vid.currentTime = 0;
      } catch (e) {}
    }
  }

  function escapeHtml(text) {
    if (!text) return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
  }

  // Global exposure for re-render if needed
  window.BizmaticShowcase = {
    loadAndRender: loadAndRenderShowcaseVideos
  };

})();
