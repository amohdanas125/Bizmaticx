// script.js - Cinematic Scroll-Based Website JS

document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       1. Custom Cursor
    ========================================= */
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
    
    if (cursorDot && cursorRing && !isTouchDevice) {
        let mouseX = 0;
        let mouseY = 0;
        let ringX = 0;
        let ringY = 0;
        
        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = mouseX + 'px';
            cursorDot.style.top = mouseY + 'px';
        }, { passive: true });

        const lerp = (a, b, t) => a + (b - a) * t;

        const updateCursor = () => {
            ringX = lerp(ringX, mouseX, 0.12);
            ringY = lerp(ringY, mouseY, 0.12);
            cursorRing.style.left = ringX + 'px';
            cursorRing.style.top = ringY + 'px';
            requestAnimationFrame(updateCursor);
        };
        requestAnimationFrame(updateCursor);
    }

    /* =========================================
       2. Star Canvas
    ========================================= */
    const starCanvas = document.getElementById('star-canvas');
    if (starCanvas) {
        const ctx = starCanvas.getContext('2d');
        let width = starCanvas.width = window.innerWidth;
        let height = starCanvas.height = window.innerHeight;
        let stars = [];
        let starsVisible = true;

        window.addEventListener('resize', () => {
            width = starCanvas.width = window.innerWidth;
            height = starCanvas.height = window.innerHeight;
            initStars();
        });

        const STAR_COUNT = isTouchDevice ? 60 : 180;

        const initStars = () => {
            stars = [];
            for (let i = 0; i < STAR_COUNT; i++) {
                stars.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: Math.random() * 1.4 + 0.2,
                    alpha: Math.random(),
                    speed: Math.random() * 0.02 + 0.01,
                    dir: Math.random() < 0.5 ? 1 : -1
                });
            }
        };

        const animateStars = () => {
            if (!starsVisible) {
                requestAnimationFrame(animateStars);
                return;
            }
            ctx.clearRect(0, 0, width, height);
            
            stars.forEach(star => {
                star.alpha += star.speed * star.dir;
                if (star.alpha >= 1) {
                    star.alpha = 1;
                    star.dir = -1;
                } else if (star.alpha <= 0) {
                    star.alpha = 0;
                    star.dir = 1;
                }

                ctx.beginPath();
                ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
                ctx.fill();
            });
            requestAnimationFrame(animateStars);
        };

        // Pause stars when hero is not visible
        if ('IntersectionObserver' in window) {
            const heroEl = document.getElementById('hero');
            if (heroEl) {
                const starObserver = new IntersectionObserver((entries) => {
                    starsVisible = entries[0].isIntersecting;
                }, { threshold: 0.01 });
                starObserver.observe(heroEl);
            }
        }

        initStars();
        animateStars();
    }

    /* =========================================
       3. Navbar Scroll
    ========================================= */
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 60) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }, { passive: true });
    }

    /* =========================================
       4. Hero Animation End Handler
    ========================================= */
    const shimmerElements = document.querySelectorAll('.hero-h1 .shimmer');
    shimmerElements.forEach(el => {
        el.addEventListener('animationend', (e) => {
            if (e.animationName === 'fadeInUp' || e.animationName.includes('fadeIn')) {
                el.style.animation = 'shimmer 4s linear infinite';
            }
        });
    });

    const heroStoppers = document.querySelectorAll('.hero-tag, .hero-badge, .hero-btns, .hero-line');
    heroStoppers.forEach(el => {
        el.addEventListener('animationend', () => {
            el.style.animation = 'none'; // Release CSS hold
        });
    });

    /* =========================================
       5. Mobile Menu
    ========================================= */
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobileNav');
    const mobileClose = document.getElementById('mobileClose');
    const mobLinks = document.querySelectorAll('.mob-link');

    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', () => mobileNav.classList.add('open'));
    }
    if (mobileClose && mobileNav) {
        mobileClose.addEventListener('click', () => mobileNav.classList.remove('open'));
    }
    mobLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileNav) mobileNav.classList.remove('open');
        });
    });

    // Smooth scroll for anchor links (avoids CSS scroll-behavior conflict with GSAP)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId !== '#' && targetId.length > 1) {
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    targetEl.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    /* =========================================
       6. GSAP ScrollTrigger System
    ========================================= */
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // 6a. Counter Animation
        const counters = document.querySelectorAll('.counter[data-target]');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            if (reduceMotion) {
                counter.textContent = target;
            } else {
                let obj = { val: 0 };
                ScrollTrigger.create({
                    trigger: counter,
                    start: 'top 90%',
                    onEnter: () => {
                        gsap.to(obj, {
                            val: target,
                            duration: 1, // approx 60 frames
                            ease: 'power1.out',
                            onUpdate: () => {
                                counter.textContent = Math.floor(obj.val);
                            }
                        });
                    }
                });
            }
        });

        // 6b. Reduced Motion Fallback
        if (reduceMotion) {
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
            const pkgChecklistLis = document.querySelectorAll('#pkgChecklist li');
            pkgChecklistLis.forEach(li => {
                li.style.opacity = 1;
                li.style.transform = 'none';
            });
            const checklistFill = document.getElementById('checklistFill');
            if (checklistFill) checklistFill.style.height = '100%';
            
            // Return early to skip complex animations
            return;
        }

        // 6c. Generic Reveal on Scroll
        const revealElements = document.querySelectorAll('.reveal');
        const isSmallScreen = isTouchDevice || window.innerWidth <= 960;
        revealElements.forEach(el => {
            let xOffset = 0;
            let yOffset = isSmallScreen ? 24 : 40;
            
            if (!isSmallScreen) {
                if (el.classList.contains('from-left')) { xOffset = -40; yOffset = 0; }
                if (el.classList.contains('from-right')) { xOffset = 40; yOffset = 0; }
            }

            gsap.fromTo(el, 
                { opacity: 0, x: xOffset, y: yOffset },
                { 
                    opacity: 1, x: 0, y: 0, 
                    duration: 0.9, 
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 88%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        });

        // 6h. Clip-Path Reveal for Section Headers
        const clipReveals = document.querySelectorAll('.clip-reveal');
        clipReveals.forEach(el => {
            gsap.fromTo(el,
                { clipPath: 'inset(0 100% 0 0)' },
                {
                    clipPath: 'inset(0 0% 0 0)',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        end: 'top 55%',
                        scrub: true
                    }
                }
            );
        });

        // 6l. Why Us Cards — Underline Sweep
        const whyCards = document.querySelectorAll('.why-card');
        whyCards.forEach(card => {
            gsap.fromTo(card,
                { '--underline': 0 },
                {
                    '--underline': 1,
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 88%',
                        end: 'top 55%',
                        scrub: true
                    }
                }
            );
        });

        // 6m. CTA Scale Settle
        const ctaTitle = document.querySelector('.cta-title');
        if (ctaTitle) {
            gsap.fromTo(ctaTitle,
                { scale: 0.9 },
                {
                    scale: 1,
                    scrollTrigger: {
                        trigger: ctaTitle,
                        start: 'top 80%',
                        end: 'top 30%',
                        scrub: true
                    }
                }
            );
        }

        // 13. Why Card Video Play on Scroll (if any video exists)
        const whyVideos = document.querySelectorAll('video.why-video');
        whyVideos.forEach(vid => {
            if (typeof vid.play === 'function') {
                ScrollTrigger.create({
                    trigger: vid,
                    start: 'top 90%',
                    end: 'bottom 10%',
                    onEnter: () => { vid.play().catch(()=>{}); },
                    onEnterBack: () => { vid.play().catch(()=>{}); },
                    onLeave: () => vid.pause(),
                    onLeaveBack: () => vid.pause()
                });
            }
        });

        const cinematicEl = document.getElementById('cinematic-scroll');
        if (cinematicEl) {
            const isMobileView = isTouchDevice || window.innerWidth <= 960;
            // Proportional scroll distance for 180 frames
            const cinematicEnd = isMobileView ? '+=300%' : '+=1000%';
            // Use top 70px on mobile so it pins neatly under the fixed navbar
            const startPos = isMobileView ? 'top 70px' : 'top top';
            
            ScrollTrigger.create({
                trigger: cinematicEl,
                start: startPos,
                end: cinematicEnd,
                pin: true,
                scrub: 0.5,
                onUpdate: function(self) {
                    if (window.__cinematicOnScroll) {
                        window.__cinematicOnScroll(self.progress);
                    }
                }
            });
        }

        // 6i. Video Showcase Horizontal Scroll (Both Desktop & Mobile - created in exact DOM order)
        const showcase = document.getElementById('showcase');
        const showcaseTrack = document.getElementById('showcaseTrack');
        const showcaseWrapper = showcase ? showcase.querySelector('.showcase-wrapper') : null;

        if (showcase && showcaseTrack) {
            const getTotalWidth = () => {
                const visibleWidth = showcaseWrapper ? showcaseWrapper.clientWidth : showcase.clientWidth;
                return Math.max(0, showcaseTrack.scrollWidth - visibleWidth);
            };
            
            let checkShowcaseTicking = false;

            const checkVisibleShowcaseVideos = () => {
                if (!isSmallDevice()) return;
                if (checkShowcaseTicking) return;
                checkShowcaseTicking = true;

                requestAnimationFrame(() => {
                    checkShowcaseTicking = false;
                    const screenW = window.innerWidth;
                    const screenH = window.innerHeight;
                    const cards = showcaseTrack.querySelectorAll('.showcase-card');

                    cards.forEach(card => {
                        const vid = card.querySelector('.showcase-video');
                        if (!vid) return;

                        const cardRect = card.getBoundingClientRect();
                        // Card is in view if comfortable margin inside screen viewport horizontally & vertically
                        const inViewH = cardRect.right > 50 && cardRect.left < (screenW - 50);
                        const inViewV = cardRect.bottom > 50 && cardRect.top < (screenH - 50);
                        const inView = inViewH && inViewV;

                        if (inView && !card._showcaseInView) {
                            card._showcaseInView = true;
                            safePlayVideo(vid);
                        } else if (!inView && card._showcaseInView) {
                            card._showcaseInView = false;
                            safePauseVideo(vid);
                        }
                    });
                });
            };

            const pauseAllShowcaseVideos = () => {
                const cards = showcaseTrack.querySelectorAll('.showcase-card');
                cards.forEach(card => {
                    card._showcaseInView = false;
                    const vid = card.querySelector('.showcase-video');
                    if (vid) safePauseVideo(vid);
                });
            };

            gsap.to(showcaseTrack, {
                x: () => -getTotalWidth(),
                ease: 'none',
                scrollTrigger: {
                    trigger: showcase,
                    pin: true,
                    start: 'top top',
                    end: () => `+=${getTotalWidth()}`,
                    scrub: 1,
                    invalidateOnRefresh: true,
                    onUpdate: checkVisibleShowcaseVideos,
                    onEnter: checkVisibleShowcaseVideos,
                    onEnterBack: checkVisibleShowcaseVideos,
                    onLeave: pauseAllShowcaseVideos,
                    onLeaveBack: pauseAllShowcaseVideos
                }
            });
        }

        // 6d. GSAP matchMedia (Desktop vs Mobile)
        let mm = gsap.matchMedia();
        mm.add({
            isDesktop: '(min-width: 961px)',
            isMobile: '(max-width: 960px)'
        }, (context) => {
            const { isDesktop, isMobile } = context.conditions;

            if (isDesktop) {
                // 6e. HERO Pin + Parallax (Desktop only)
                const hero = document.getElementById('hero');
                if (hero) {
                    let heroTl = gsap.timeline({
                        scrollTrigger: {
                            trigger: hero,
                            start: 'top top',
                            end: '+=100%',
                            pin: true,
                            scrub: true
                        }
                    });

                    const heroShimmers = document.querySelectorAll('.hero-h1 .shimmer');
                    if(heroShimmers.length) {
                        heroTl.to(heroShimmers, { opacity: 0.12, scale: 0.82, filter: 'blur(6px)', stagger: 0.06 }, 0);
                    }

                    const heroUI = document.querySelectorAll('.hero-tag, .hero-badge, .hero-line, .hero-btns');
                    if (heroUI.length) {
                        heroTl.to(heroUI, { opacity: 0, y: -24 }, 0);
                    }

                    const canvasEl = document.getElementById('star-canvas');
                    if (canvasEl) {
                        heroTl.to(canvasEl, { yPercent: 18 }, 0);
                    }

                    const heroVid = document.getElementById('hero-video');
                    if (heroVid) {
                        heroTl.to(heroVid, { scale: 1.15 }, 0);
                    }
                }

                // 6g. Service Cards 3D Entrance
                const svcCards = document.querySelectorAll('.svc-card');
                svcCards.forEach(card => {
                    gsap.fromTo(card,
                        { autoAlpha: 0, rotateX: 10, y: 0 },
                        {
                            autoAlpha: 1, rotateX: 0, y: 0,
                            scrollTrigger: {
                                trigger: card,
                                start: 'top 90%',
                                end: 'top 60%',
                                scrub: true
                            }
                        }
                    );
                });

                // 6j. Package Pin + Checklist Assembly (Desktop)
                const packageSec = document.getElementById('package');
                const pkgChecklistLi = document.querySelectorAll('#pkgChecklist li');
                const checkFill = document.getElementById('checklistFill');
                
                if (packageSec && pkgChecklistLi.length && checkFill) {
                    let pkgTl = gsap.timeline({
                        scrollTrigger: {
                            trigger: packageSec,
                            start: 'top top',
                            end: '+=100%',
                            pin: true,
                            scrub: true
                        }
                    });
                    
                    pkgTl.fromTo(pkgChecklistLi,
                        { opacity: 0.35, x: -14 },
                        { opacity: 1, x: 0, stagger: 0.09 }, 0
                    );
                    
                    pkgTl.fromTo(checkFill,
                        { height: '0%' },
                        { height: '100%' }, 0
                    );
                }

                // 6k. Website Dev Browser Mockup (Desktop)
                const webdev = document.getElementById('webdev');
                const webdevVisual = document.querySelector('.webdev-visual');
                if (webdev && webdevVisual) {
                    gsap.fromTo(webdevVisual,
                        { scale: 0.85, opacity: 0.35 },
                        {
                            scale: 1, opacity: 1,
                            scrollTrigger: {
                                trigger: webdevVisual,
                                start: 'top 85%',
                                end: 'top 30%',
                                scrub: true
                            }
                        }
                    );
                }

            } else {
                // Mobile specific alternatives
                
                // 6g. Service Cards Entrance (Mobile)
                const svcCards = document.querySelectorAll('.svc-card');
                svcCards.forEach(card => {
                    gsap.fromTo(card,
                        { autoAlpha: 0, rotateX: 0, y: 24 },
                        {
                            autoAlpha: 1, rotateX: 0, y: 0,
                            scrollTrigger: {
                                trigger: card,
                                start: 'top 90%',
                                end: 'top 60%',
                                toggleActions: 'play none none reverse'
                            }
                        }
                    );
                });

                // 6j. Package Checklist Assembly (Mobile without pin)
                const pkgChecklistLi = document.querySelectorAll('#pkgChecklist li');
                const checkFill = document.getElementById('checklistFill');
                
                if (pkgChecklistLi.length) {
                    pkgChecklistLi.forEach(li => {
                        gsap.fromTo(li,
                            { opacity: 0.35, x: -14 },
                            {
                                opacity: 1, x: 0,
                                scrollTrigger: {
                                    trigger: li,
                                    start: 'top 90%',
                                    end: 'top 60%',
                                    scrub: true
                                }
                            }
                        );
                    });
                }
                
                if (checkFill) {
                    gsap.fromTo(checkFill,
                        { height: '0%' },
                        {
                            height: '100%',
                            scrollTrigger: {
                                trigger: '#pkgChecklist',
                                start: 'top 80%',
                                end: 'bottom 60%',
                                scrub: true
                            }
                        }
                    );
                }
            }
        });
    }

    /* =========================================
       Helpers for Small Device Video Autoplay
    ========================================= */
    const isSmallDevice = () => window.innerWidth <= 960 || isTouchDevice;

    function safePlayVideo(vid) {
        if (!vid) return;

        if (!vid._attrsConfigured) {
            vid.muted = true;
            vid.playsInline = true;
            vid.setAttribute('playsinline', '');
            vid.setAttribute('webkit-playsinline', '');
            vid.setAttribute('muted', '');
            vid._attrsConfigured = true;
        }

        // If video has not loaded src yet from data-src, load it immediately
        if (!vid.src && vid.getAttribute('data-src')) {
            vid.src = vid.getAttribute('data-src');
            vid.removeAttribute('data-src');
            vid.load();
        }

        if (vid.paused) {
            const playPromise = vid.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    const onReady = () => {
                        vid.removeEventListener('loadeddata', onReady);
                        vid.removeEventListener('canplay', onReady);
                        if (vid._wantsPlay) {
                            vid.play().catch(() => {});
                        }
                    };
                    vid._wantsPlay = true;
                    vid.addEventListener('loadeddata', onReady, { once: true });
                    vid.addEventListener('canplay', onReady, { once: true });
                });
            }
        }
    }

    function safePauseVideo(vid, resetTime = false) {
        if (!vid) return;
        vid._wantsPlay = false;
        if (!vid.paused) {
            try {
                vid.pause();
                if (resetTime) {
                    vid.currentTime = 0;
                }
            } catch (e) {}
        }
    }

    /* =========================================
       7. Service Card 3D Tilt on Mousemove
    ========================================= */
    const svcCards = document.querySelectorAll('.svc-card');
    svcCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if (isSmallDevice()) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // ±6deg
            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;
            
            card.style.transform = `translateY(-8px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    /* =========================================
       8. Service Card Video Autoplay (Scroll on Small Devices, Hover on Desktop)
    ========================================= */
    svcCards.forEach(card => {
        const vid = card.querySelector('.svc-video');
        if (vid) {
            // Desktop hover play
            card.addEventListener('mouseenter', () => {
                if (!isSmallDevice()) {
                    safePlayVideo(vid);
                }
            });
            card.addEventListener('mouseleave', () => {
                if (!isSmallDevice()) {
                    safePauseVideo(vid, true);
                }
            });
        }
    });

    // Auto-play svc videos when scrolled into view on small devices
    if ('IntersectionObserver' in window) {
        const svcVidObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const vid = entry.target;
                if (isSmallDevice()) {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
                        safePlayVideo(vid);
                    } else if (!entry.isIntersecting) {
                        safePauseVideo(vid);
                    }
                }
            });
        }, { threshold: [0, 0.15, 0.5], rootMargin: '30px 0px 30px 0px' });

        document.querySelectorAll('.svc-video').forEach(vid => svcVidObserver.observe(vid));
    }

    // ScrollTrigger fallback / complement for svc videos
    if (typeof ScrollTrigger !== 'undefined') {
        document.querySelectorAll('.svc-card').forEach(card => {
            const vid = card.querySelector('.svc-video');
            if (vid) {
                ScrollTrigger.create({
                    trigger: card,
                    start: 'top 85%',
                    end: 'bottom 15%',
                    onEnter: () => { if (isSmallDevice()) safePlayVideo(vid); },
                    onEnterBack: () => { if (isSmallDevice()) safePlayVideo(vid); },
                    onLeave: () => { if (isSmallDevice()) safePauseVideo(vid); },
                    onLeaveBack: () => { if (isSmallDevice()) safePauseVideo(vid); }
                });
            }
        });
    }

    /* =========================================
       9. Showcase Card Video Autoplay (Scroll on Small Devices, Hover on Desktop)
    ========================================= */
    const showcaseCards = document.querySelectorAll('.showcase-card');
    showcaseCards.forEach(card => {
        const vid = card.querySelector('.showcase-video');
        if (vid) {
            // Desktop hover play
            card.addEventListener('mouseenter', () => {
                if (!isSmallDevice()) {
                    safePlayVideo(vid);
                }
            });
            card.addEventListener('mouseleave', () => {
                if (!isSmallDevice()) {
                    safePauseVideo(vid, true);
                }
            });
        }
    });

    /* =========================================
       10. Video Lightbox
    ========================================= */
    const lightbox = document.getElementById('lightbox');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxVideo = document.getElementById('lightbox-video');

    if (lightbox && lightboxVideo) {
        const closeLightbox = () => {
            lightbox.classList.remove('active');
            lightboxVideo.pause();
            lightboxVideo.removeAttribute('src'); // clear src
            lightboxVideo.load();
        };

        // Event delegation for static and dynamically rendered showcase play buttons
        document.addEventListener('click', (e) => {
            const playBtn = e.target.closest('.showcase-play-btn');
            if (playBtn) {
                e.preventDefault();
                const videoSrc = playBtn.getAttribute('data-video');
                if (videoSrc) {
                    lightboxVideo.src = videoSrc;
                    lightbox.classList.add('active');
                    lightboxVideo.play().catch(()=>{});
                }
            }
        });

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }

        // Click outside video
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    /* =========================================
       11. Lazy Video Loading & Autoplay Init
    ========================================= */
    if ('IntersectionObserver' in window) {
        const lazyVideos = document.querySelectorAll('video[data-src]');
        const videoObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const video = entry.target;
                    const src = video.getAttribute('data-src');
                    if (src) {
                        video.src = src;
                        video.removeAttribute('data-src');
                        video.load();
                    }
                    observer.unobserve(video);

                    // If it's a small device and it's an svc video in viewport, autoplay immediately
                    if (isSmallDevice() && video.classList.contains('svc-video')) {
                        safePlayVideo(video);
                    }
                }
            });
        }, { rootMargin: '200px' });

        lazyVideos.forEach(video => {
            videoObserver.observe(video);
        });
    } else {
        // Fallback for no intersection observer
        const lazyVideos = document.querySelectorAll('video[data-src]');
        lazyVideos.forEach(video => {
            const src = video.getAttribute('data-src');
            if (src) {
                video.src = src;
                video.removeAttribute('data-src');
            }
        });
    }

    // Touch / First Gesture Trigger for Mobile Autoplay Policy Unlock
    const primeAndAutoplayVideos = () => {
        if (isSmallDevice()) {
            document.querySelectorAll('.svc-video, .showcase-video').forEach(vid => {
                vid.muted = true;
                vid.playsInline = true;
                vid.setAttribute('playsinline', '');
                vid.setAttribute('webkit-playsinline', '');
                vid.setAttribute('muted', '');
                
                const rect = vid.getBoundingClientRect();
                const inView = rect.top < window.innerHeight && rect.bottom > 0 && rect.left < window.innerWidth && rect.right > 0;
                if (inView) {
                    safePlayVideo(vid);
                }
            });
        }
    };
    window.addEventListener('touchstart', primeAndAutoplayVideos, { passive: true, once: true });
    window.addEventListener('scroll', primeAndAutoplayVideos, { passive: true, once: true });

    /* =========================================
       CINEMATIC SCROLL-CONTROLLED FRAME ANIMATION
       Apple-style frame-by-frame scroll cinema
       183 frames - pin first, load frames in background
    ========================================= */
    const cinematicSection = document.getElementById('cinematic-scroll');
    const cinematicCanvas = document.getElementById('cinematic-canvas');
    const cinematicLoader = document.getElementById('cinematic-loader');

    if (cinematicCanvas && cinematicSection) {
        const cCtx = cinematicCanvas.getContext('2d');
        const FRAME_COUNT = 180;
        const FRAME_EXT = '.jpg';
        const cinematicFrames = new Array(FRAME_COUNT).fill(null);
        const frameLoaded = new Array(FRAME_COUNT).fill(false);
        let cLoadedCount = 0;
        let cCurrentFrame = -1;
        let cTargetFrame = 0;

        // Build frame path from index (files start at frame_00016.jpg)
        function framePath(i) {
            return 'frames/frame_' + String(i + 16).padStart(5, '0') + FRAME_EXT;
        }

        // High-DPI canvas sizing
        function resizeCinematicCanvas() {
            if (isTouchDevice || window.innerWidth <= 960) {
                if (cinematicFrames[0] && frameLoaded[0]) {
                    const img = cinematicFrames[0];
                    // Force exact pixel height based on width to avoid aspect-ratio support issues
                    const expectedH = (cinematicSection.offsetWidth * img.height) / img.width;
                    cinematicSection.style.setProperty('height', expectedH + 'px', 'important');
                }
            } else {
                cinematicSection.style.height = ''; // clear on desktop
            }

            const dpr = window.devicePixelRatio || 1;
            const rect = cinematicSection.getBoundingClientRect(); // use section rect for safety
            cinematicCanvas.width = rect.width * dpr;
            cinematicCanvas.height = rect.height * dpr;
            cCtx.scale(dpr, dpr);
            cinematicCanvas._cssW = rect.width;
            cinematicCanvas._cssH = rect.height;
            if (cCurrentFrame >= 0) drawCinematicFrame(cCurrentFrame, true);
        }
        resizeCinematicCanvas();
        window.addEventListener('resize', resizeCinematicCanvas);

        // Update loader progress bar
        function updateLoader() {
            const pct = (cLoadedCount / FRAME_COUNT * 100);
            const loaderBar = document.querySelector('.cinematic-loader-bar');
            if (loaderBar) {
                let fill = loaderBar.querySelector('.cinematic-fill');
                if (!fill) {
                    fill = document.createElement('div');
                    fill.className = 'cinematic-fill';
                    fill.style.cssText = 'position:absolute;top:0;left:0;height:100%;background:linear-gradient(90deg,#00BFFF,#CC00FF);border-radius:2px;transition:width 0.15s ease;';
                    loaderBar.appendChild(fill);
                }
                fill.style.width = pct + '%';
            }
            const loaderText = document.querySelector('.cinematic-loader-text');
            if (loaderText) {
                loaderText.textContent = Math.round(pct) + '% loaded';
            }
            // Hide loader as soon as the first frame is ready
            if (cLoadedCount >= 1 && cinematicLoader && !cinematicLoader.classList.contains('hidden')) {
                cinematicLoader.classList.add('hidden');
            }
        }
        // Safety timeout to ensure loader never hangs
        setTimeout(() => {
            if (cinematicLoader && !cinematicLoader.classList.contains('hidden')) {
                cinematicLoader.classList.add('hidden');
            }
        }, 600);

        // Load a single frame by index
        function loadFrame(index) {
            if (index < 0 || index >= FRAME_COUNT || frameLoaded[index]) return;
            const img = new Image();
            img.decoding = 'async';
            img.onload = function() {
                cinematicFrames[index] = img;
                frameLoaded[index] = true;
                cLoadedCount++;
                updateLoader();
                // Draw immediately if frame 0 or canvas is not yet rendered
                if (index === 0 || cCurrentFrame < 0) {
                    if (isTouchDevice || window.innerWidth <= 960) {
                        resizeCinematicCanvas();
                    }
                    drawCinematicFrame(0, true);
                    if (cinematicLoader) cinematicLoader.classList.add('hidden');
                }
            };
            img.onerror = function() {
                cLoadedCount++;
                updateLoader();
            };
            img.src = framePath(index);
        }

        // Draw a frame on the canvas — cover on desktop, contain on mobile
        function drawCinematicFrame(index, force) {
            if (index === cCurrentFrame && !force) return;
            if (index < 0 || index >= FRAME_COUNT) return;

            const img = cinematicFrames[index];
            if (!img || !img.complete || !img.naturalWidth) return;

            const canvasW = cinematicCanvas._cssW || cinematicCanvas.width;
            const canvasH = cinematicCanvas._cssH || cinematicCanvas.height;
            const imgW = img.naturalWidth;
            const imgH = img.naturalHeight;

            // On portrait/mobile screens, use contain so the full laptop is visible
            const isPortrait = canvasW < canvasH;
            const useMobile = isTouchDevice || canvasW <= 960;
            const scale = (useMobile && isPortrait)
                ? Math.min(canvasW / imgW, canvasH / imgH)
                : Math.max(canvasW / imgW, canvasH / imgH);
            const drawW = imgW * scale;
            const drawH = imgH * scale;
            const x = (canvasW - drawW) / 2;
            const y = (canvasH - drawH) / 2;

            cCtx.clearRect(0, 0, canvasW, canvasH);
            cCtx.drawImage(img, x, y, drawW, drawH);
            cCurrentFrame = index;
        }

        // Render loop — draws target frame every animation frame
        function cinematicRenderLoop() {
            if (cTargetFrame !== cCurrentFrame || cCurrentFrame < 0) {
                if (frameLoaded[cTargetFrame]) {
                    drawCinematicFrame(cTargetFrame);
                } else if (frameLoaded[0] && cCurrentFrame < 0) {
                    drawCinematicFrame(0, true);
                }
            }
            requestAnimationFrame(cinematicRenderLoop);
        }
        requestAnimationFrame(cinematicRenderLoop);

        // Priority-load frames near the current scroll position
        function ensureNearbyFrames(center) {
            for (let offset = 0; offset <= 10; offset++) {
                const fwd = center + offset;
                const bwd = center - offset;
                if (fwd < FRAME_COUNT && !frameLoaded[fwd]) loadFrame(fwd);
                if (bwd >= 0 && !frameLoaded[bwd]) loadFrame(bwd);
            }
        }

        // ===== Connect to the ScrollTrigger created in the main GSAP block =====
        window.__cinematicOnScroll = function(progress) {
            var rawIndex = progress * (FRAME_COUNT - 1);
            var frameIndex = Math.round(rawIndex);
            cTargetFrame = Math.min(Math.max(frameIndex, 0), FRAME_COUNT - 1);
            ensureNearbyFrames(cTargetFrame);
        };

        // ===== Start loading frames in background =====
        // Load first 30 frames with high priority
        for (var i = 0; i < Math.min(30, FRAME_COUNT); i++) {
            loadFrame(i);
        }
        // Then load the rest in staggered batches
        var batchStart = 30;
        var BATCH_SIZE = 20;
        function loadNextBatch() {
            if (batchStart >= FRAME_COUNT) return;
            var end = Math.min(batchStart + BATCH_SIZE, FRAME_COUNT);
            for (var i = batchStart; i < end; i++) {
                loadFrame(i);
            }
            batchStart = end;
            setTimeout(loadNextBatch, 50);
        }
        setTimeout(loadNextBatch, 100);
    }

    /* =========================================
       12. ScrollTrigger Refresh on Load
    ========================================= */
    window.addEventListener('load', () => {
        if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.refresh();
        }
    });

    /* =========================================
       13. Email Us Handler & Public Toast
    ========================================= */
    function showPublicToast(msg) {
        let container = document.getElementById('publicToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'publicToastContainer';
            container.style.cssText = 'position:fixed;bottom:2rem;right:2rem;z-index:99999;display:flex;flex-direction:column;gap:0.5rem;pointer-events:none;';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.style.cssText = 'background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;padding:0.85rem 1.35rem;border-radius:10px;font-family:Inter,sans-serif;font-size:0.85rem;font-weight:500;box-shadow:0 10px 30px rgba(0,0,0,0.4);opacity:0;transform:translateY(10px);transition:all 0.3s cubic-bezier(0.16,1,0.3,1);pointer-events:auto;';
        toast.textContent = msg;
        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    function handleEmailUsClick(e) {
        if (e) {
            e.preventDefault();
        }
        const email = 'bizmaticxmarketing@gmail.com';
        const subject = encodeURIComponent('Business Inquiry - BizmaticX');
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${subject}`;
        const mailtoUrl = `mailto:${email}?subject=${subject}`;

        // 1. Copy to clipboard
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).catch(() => {});
        }

        // 2. Open Gmail compose directly in new tab
        window.open(gmailUrl, '_blank', 'noopener,noreferrer');

        // 3. Fallback to desktop mail client
        setTimeout(() => {
            try {
                const iframe = document.createElement('iframe');
                iframe.style.display = 'none';
                iframe.src = mailtoUrl;
                document.body.appendChild(iframe);
                setTimeout(() => iframe.remove(), 1000);
            } catch (err) {}
        }, 100);

        // 4. User feedback
        showPublicToast('✉ Email: bizmaticxmarketing@gmail.com (copied to clipboard)');
    }

    window.handleEmailUsClick = handleEmailUsClick;
    window.showPublicToast = showPublicToast;

    // Attach click listeners to all email us buttons
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
        link.addEventListener('click', handleEmailUsClick);
    });

});
