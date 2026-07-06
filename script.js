/* ============================================================
   SEYED MOHAMAD MOGHADAS - PhD Portfolio
   script.js - Minimal interactions
   ============================================================ */

(function () {
    'use strict';

    // ---- DOM Elements ----
    const html = document.documentElement;
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const themeToggle = document.getElementById('themeToggle');
    const sections = document.querySelectorAll('.section, .hero');
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

    // ============================================================
    // THEME TOGGLE (Dark / Light)
    // ============================================================
    function getStoredTheme() {
        try {
            return localStorage.getItem('theme');
        } catch (e) {
            return null;
        }
    }

    function setStoredTheme(theme) {
        try {
            localStorage.setItem('theme', theme);
        } catch (e) {
            // localStorage not available
        }
    }

    function initTheme() {
        var stored = getStoredTheme();
        if (stored === 'dark' || stored === 'light') {
            html.setAttribute('data-theme', stored);
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            html.setAttribute('data-theme', 'dark');
        }
    }

    function toggleTheme() {
        var current = html.getAttribute('data-theme');
        var next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        setStoredTheme(next);
    }

    initTheme();

    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Listen for system theme changes
    if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
            if (!getStoredTheme()) {
                html.setAttribute('data-theme', e.matches ? 'dark' : 'light');
            }
        });
    }

    // ============================================================
    // MOBILE NAVIGATION TOGGLE
    // ============================================================
    function closeMobileNav() {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    function openMobileNav() {
        navToggle.classList.add('active');
        navLinks.classList.add('active');
        navToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    if (navToggle) {
        navToggle.addEventListener('click', function () {
            if (navLinks.classList.contains('active')) {
                closeMobileNav();
            } else {
                openMobileNav();
            }
        });
    }

    // Close mobile nav on link click
    navAnchors.forEach(function (anchor) {
        anchor.addEventListener('click', function () {
            if (navLinks.classList.contains('active')) {
                closeMobileNav();
            }
        });
    });

    // Close mobile nav on outside click
    document.addEventListener('click', function (e) {
        if (
            navLinks.classList.contains('active') &&
            !navLinks.contains(e.target) &&
            !navToggle.contains(e.target)
        ) {
            closeMobileNav();
        }
    });

    // Close mobile nav on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navLinks.classList.contains('active')) {
            closeMobileNav();
            navToggle.focus();
        }
    });

    // ============================================================
    // NAVBAR SCROLL EFFECT
    // ============================================================
    var lastScrollY = 0;

    function onScroll() {
        var scrollY = window.pageYOffset || document.documentElement.scrollTop;

        // Add shadow when scrolled
        if (scrollY > 10) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScrollY = scrollY;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ============================================================
    // ACTIVE NAV LINK HIGHLIGHTING
    // ============================================================
    function updateActiveLink() {
        var scrollPos = window.pageYOffset || document.documentElement.scrollTop;
        var navHeight = navbar ? navbar.offsetHeight : 72;
        var current = '';

        sections.forEach(function (section) {
            var top = section.offsetTop - navHeight - 100;
            var bottom = top + section.offsetHeight;
            if (scrollPos >= top && scrollPos < bottom) {
                current = section.getAttribute('id');
            }
        });

        navAnchors.forEach(function (anchor) {
            anchor.classList.remove('active');
            if (anchor.getAttribute('href') === '#' + current) {
                anchor.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();

    // ============================================================
    // SCROLL ANIMATIONS (IntersectionObserver)
    // ============================================================
    var animatedElements = document.querySelectorAll('.animate-on-scroll');

    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                root: null,
                rootMargin: '0px 0px -60px 0px',
                threshold: 0.1
            }
        );

        animatedElements.forEach(function (el) {
            observer.observe(el);
        });
    } else {
        // Fallback: show all elements immediately
        animatedElements.forEach(function (el) {
            el.classList.add('is-visible');
        });
    }

    // ============================================================
    // HERO AI CHAT INTRODUCTION
    //
    // Progressive enhancement: #chatFallbackText is the real intro text
    // and is what's in the DOM by default, for search engines, no-JS
    // visitors, and anyone who prefers reduced motion. When JS is
    // available and motion isn't disabled, we swap it for a small
    // ChatGPT-style pair of cards: the prompt "Introduce Seyed Mohamad
    // Moghadas." types itself out, then the assistant "thinks" briefly
    // and streams its reply in, word by word.
    // ============================================================
    (function initHeroChatIntro() {
        var demo = document.getElementById('aiChatDemo');
        var fallback = document.getElementById('chatFallbackText');
        var inputFake = document.getElementById('chatInputFake');
        var responseBox = document.getElementById('chatResponseBox');
        var responseText = document.getElementById('chatResponseText');
        var replayBtn = document.getElementById('chatReplayBtn');

        if (!demo || !fallback || !inputFake || !responseBox || !responseText) {
            return;
        }

        var prefersReducedMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion) {
            // Leave the static fallback paragraph visible; don't animate.
            return;
        }

        var PROMPT_TEXT = 'Introduce Seyed Mohamad Moghadas.';
        var RESPONSE_HTML =
            '<strong>Seyed</strong> is a PhD researcher at <strong>VUB (ETRO)</strong> working on ' +
            'deep generative models\u2014<strong>diffusion models</strong>, <strong>flow matching</strong>, ' +
            'and <strong>LLMs</strong>\u2014for probabilistic spatio-temporal forecasting. He has published ' +
            'at <strong>NeurIPS Workshops</strong> and <strong>IEEE MDM</strong>, and is currently seeking ' +
            'a research stay or visiting position.';

        var isPlaying = false;
        var timers = [];

        function wait(fn, delay) {
            var id = window.setTimeout(fn, delay);
            timers.push(id);
            return id;
        }

        function clearTimers() {
            timers.forEach(function (id) { window.clearTimeout(id); });
            timers = [];
        }

        // Reveal the words inside `root` one at a time, preserving nested
        // tags like <strong>, by walking the real DOM instead of the raw
        // HTML string.
        function wrapWordsForReveal(root) {
            var words = [];

            function walk(node) {
                var child = node.firstChild;
                while (child) {
                    var next = child.nextSibling;
                    if (child.nodeType === Node.TEXT_NODE) {
                        var text = child.textContent;
                        if (text && /\S/.test(text)) {
                            var frag = document.createDocumentFragment();
                            var parts = text.split(/(\s+)/);
                            parts.forEach(function (part) {
                                if (part === '') { return; }
                                if (/^\s+$/.test(part)) {
                                    frag.appendChild(document.createTextNode(part));
                                } else {
                                    var span = document.createElement('span');
                                    span.className = 'chat-word';
                                    span.textContent = part;
                                    frag.appendChild(span);
                                    words.push(span);
                                }
                            });
                            node.replaceChild(frag, child);
                        }
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                        walk(child);
                    }
                    child = next;
                }
            }

            walk(root);
            return words;
        }

        function revealWords(words, cursor, perWordDelay, onDone) {
            var i = 0;
            function step() {
                if (i >= words.length) {
                    if (cursor && cursor.parentNode) {
                        cursor.parentNode.removeChild(cursor);
                    }
                    if (onDone) { onDone(); }
                    return;
                }
                words[i].classList.add('is-visible');
                i += 1;
                var jitter = perWordDelay + Math.floor(Math.random() * 24) - 12;
                wait(step, Math.max(12, jitter));
            }
            step();
        }

        function typePrompt(onDone) {
            var i = 0;
            inputFake.textContent = '';
            var caret = document.createElement('span');
            caret.className = 'chat-caret';
            inputFake.appendChild(caret);

            function step() {
                if (i >= PROMPT_TEXT.length) {
                    wait(function () {
                        if (caret.parentNode) {
                            caret.parentNode.removeChild(caret);
                        }
                        if (onDone) { onDone(); }
                    }, 300);
                    return;
                }
                inputFake.textContent = PROMPT_TEXT.slice(0, i + 1);
                inputFake.appendChild(caret);
                i += 1;
                wait(step, 30 + Math.floor(Math.random() * 28));
            }
            step();
        }

        function showTypingThenStream(onDone) {
            responseText.innerHTML =
                '<span class="chat-typing-dots"><span></span><span></span><span></span></span>';
            responseBox.classList.add('is-visible');

            wait(function () {
                responseText.innerHTML = RESPONSE_HTML;
                var words = wrapWordsForReveal(responseText);
                var cursor = document.createElement('span');
                cursor.className = 'chat-stream-cursor';
                responseText.appendChild(cursor);
                revealWords(words, cursor, 32, onDone);
            }, 1000);
        }

        function playSequence() {
            if (isPlaying) { return; }
            isPlaying = true;
            clearTimers();
            responseBox.classList.remove('is-visible');
            responseText.innerHTML = '';
            inputFake.textContent = '';

            wait(function () {
                typePrompt(function () {
                    showTypingThenStream(function () {
                        isPlaying = false;
                    });
                });
            }, 500);
        }

        // Swap the static fallback for the animated widget, then play.
        fallback.style.display = 'none';
        demo.style.display = 'flex';
        playSequence();

        if (replayBtn) {
            replayBtn.addEventListener('click', playSequence);
        }
    })();

    // ============================================================
    // SMOOTH SCROLL (fallback for browsers without CSS scroll-behavior)
    // ============================================================
    navAnchors.forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href && href.startsWith('#')) {
                var target = document.getElementById(href.slice(1));
                if (target) {
                    e.preventDefault();
                    var navHeight = navbar ? navbar.offsetHeight : 72;
                    var targetPos = target.offsetTop - navHeight;
                    window.scrollTo({
                        top: targetPos,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

})();
