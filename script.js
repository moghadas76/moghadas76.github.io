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
    // AI CHAT INTRODUCTION DEMO
    //
    // Progressive enhancement: the real introduction text always lives in
    // #aboutTextContent for search engines, no-JS visitors, and anyone who
    // prefers reduced motion. When JS + IntersectionObserver are available
    // and the user hasn't asked for reduced motion, we swap in a small
    // ChatGPT-style chat window: the prompt "Introduce Seyed Mohamad
    // Moghadas." is typed, "sent", the assistant shows a typing indicator,
    // then streams the same introduction back in, word by word.
    // ============================================================
    (function initAIChatDemo() {
        var demo = document.getElementById('aiChatDemo');
        var staticContent = document.getElementById('aboutTextContent');
        var chatBody = document.getElementById('chatBody');
        var inputFake = document.getElementById('chatInputFake');
        var replayBtn = document.getElementById('chatReplayBtn');

        if (!demo || !staticContent || !chatBody) {
            return;
        }

        var prefersReducedMotion = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            // Leave the static paragraphs visible; don't run the animation.
            return;
        }

        var PROMPT_TEXT = 'Introduce Seyed Mohamad Moghadas.';
        var hasRun = false;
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

        function scrollChatToBottom() {
            chatBody.scrollTop = chatBody.scrollHeight;
        }

        // Reveal the words of `element` (already containing the final HTML)
        // one by one, preserving any nested tags like <strong> or <a>, by
        // walking the real DOM rather than the raw HTML string.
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
                            var parts = text.split(/(\s+)/); // keep whitespace tokens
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
                scrollChatToBottom();
                // Slight natural variance so it doesn't feel robotic.
                var jitter = perWordDelay + Math.floor(Math.random() * 24) - 12;
                wait(step, Math.max(12, jitter));
            }
            step();
        }

        function addUserMessage(text, onDone) {
            var msg = document.createElement('div');
            msg.className = 'chat-msg chat-msg-user';
            msg.innerHTML =
                '<div class="chat-avatar"><i class="fas fa-user" aria-hidden="true"></i></div>' +
                '<div class="chat-bubble"></div>';
            chatBody.appendChild(msg);
            var bubble = msg.querySelector('.chat-bubble');
            bubble.textContent = text;
            scrollChatToBottom();
            if (onDone) { wait(onDone, 250); }
        }

        function addTypingIndicator() {
            var msg = document.createElement('div');
            msg.className = 'chat-msg chat-msg-assistant';
            msg.id = 'chatTypingIndicator';
            msg.innerHTML =
                '<div class="chat-avatar"><i class="fas fa-microchip" aria-hidden="true"></i></div>' +
                '<div class="chat-bubble"><span class="chat-typing-dots"><span></span><span></span><span></span></span></div>';
            chatBody.appendChild(msg);
            scrollChatToBottom();
            return msg;
        }

        function addAssistantResponse(onDone) {
            var typingMsg = addTypingIndicator();

            wait(function () {
                if (typingMsg && typingMsg.parentNode) {
                    typingMsg.parentNode.removeChild(typingMsg);
                }

                var msg = document.createElement('div');
                msg.className = 'chat-msg chat-msg-assistant';
                msg.innerHTML =
                    '<div class="chat-avatar"><i class="fas fa-microchip" aria-hidden="true"></i></div>' +
                    '<div class="chat-bubble"></div>';
                chatBody.appendChild(msg);

                var bubble = msg.querySelector('.chat-bubble');
                // Clone the *real* content so there is a single source of truth.
                bubble.innerHTML = staticContent.innerHTML;

                var words = wrapWordsForReveal(bubble);
                var cursor = document.createElement('span');
                cursor.className = 'chat-stream-cursor';
                bubble.appendChild(cursor);

                scrollChatToBottom();
                revealWords(words, cursor, 34, onDone);
            }, 1100);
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
                        var sendBtn = demo.querySelector('.chat-send-btn');
                        if (sendBtn) {
                            sendBtn.classList.add('is-sending');
                            wait(function () { sendBtn.classList.remove('is-sending'); }, 200);
                        }
                        inputFake.textContent = '';
                        if (onDone) { onDone(); }
                    }, 300);
                    return;
                }
                inputFake.textContent = PROMPT_TEXT.slice(0, i + 1);
                inputFake.appendChild(caret);
                i += 1;
                wait(step, 32 + Math.floor(Math.random() * 30));
            }
            step();
        }

        function playSequence() {
            if (isPlaying) { return; }
            isPlaying = true;
            clearTimers();
            chatBody.innerHTML = '';

            wait(function () {
                typePrompt(function () {
                    addUserMessage(PROMPT_TEXT, function () {
                        addAssistantResponse(function () {
                            isPlaying = false;
                        });
                    });
                });
            }, 500);
        }

        function activateDemo() {
            staticContent.classList.add('is-hidden-for-demo');
            // Avoid double-announcing the same text to screen readers: the
            // chat's aria-live region now carries it instead.
            staticContent.setAttribute('aria-hidden', 'true');
            demo.style.display = 'block';
            demo.setAttribute('aria-hidden', 'false');
        }

        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting && !hasRun) {
                        hasRun = true;
                        activateDemo();
                        playSequence();
                        observer.unobserve(entry.target);
                    }
                });
            },
            { root: null, rootMargin: '0px 0px -80px 0px', threshold: 0.3 }
        );

        // The demo container is `display:none` until activated, so it has no
        // layout box to intersect. Observe the always-visible static content
        // instead, then swap it out for the chat demo once in view.
        observer.observe(staticContent);

        if (replayBtn) {
            replayBtn.addEventListener('click', function () {
                if (!hasRun) {
                    activateDemo();
                    hasRun = true;
                }
                playSequence();
            });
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
