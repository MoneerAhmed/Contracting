/* =====================================================================
   AL-BUNYAN — Premium Construction & Investment
   script.js | Vanilla JavaScript (no frameworks)
   ---------------------------------------------------------------------
   Modules:
   1.  Preloader fade-out
   2.  Language switcher (EN <-> AR) with RTL toggle
   3.  Sticky navbar shadow on scroll
   4.  Mobile hamburger menu
   5.  Smooth scroll for in-page links (closes mobile menu)
   6.  Scroll Reveal (IntersectionObserver)
   7.  Animated counters
   8.  Projects filter system
   9.  Testimonials slider (auto-rotate + dots)
   10. Scroll-to-top button visibility
   11. Quote form validation (frontend only)
   12. Footer current year
===================================================================== */


/* =========================================================
   1. PRELOADER — hide once the page is fully loaded
   ========================================================= */
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    setTimeout(() => preloader.classList.add('is-hidden'), 500);
});


/* =========================================================
   2. LANGUAGE SWITCHER (English <-> Arabic)
   - Walks every element carrying data-en / data-ar attributes
   - Swaps the textContent (preserving inline HTML when needed)
   - Toggles <html lang> and dir attributes for full RTL behaviour
   ========================================================= */
const html        = document.documentElement;
const langSwitch  = document.getElementById('langSwitch');
const langLabel   = document.getElementById('langLabel');

function applyLanguage(lang) {
    const isAr = lang === 'ar';

    // 1) Update root attributes
    html.setAttribute('lang', isAr ? 'ar' : 'en');
    html.setAttribute('dir',  isAr ? 'rtl' : 'ltr');
    html.setAttribute('data-lang', lang);

    // 2) Swap content of every translatable element
    document.querySelectorAll('[data-en][data-ar]').forEach(el => {
        const val = el.getAttribute(isAr ? 'data-ar' : 'data-en');
        if (val == null) return;
        // Allow basic HTML (line breaks) inside translations
        if (val.includes('<')) el.innerHTML = val;
        else                    el.textContent = val;
    });

    // 3) Swap placeholders
    document.querySelectorAll('[data-ph-en][data-ph-ar]').forEach(el => {
        el.setAttribute('placeholder',
            el.getAttribute(isAr ? 'data-ph-ar' : 'data-ph-en'));
    });

    // 4) Toggle the switch label (it shows the OTHER language)
    if (langLabel) langLabel.textContent = isAr ? 'English' : 'العربية';

    // 5) Persist preference
    try { localStorage.setItem('al_bunyan_lang', lang); } catch (e) {}
}

// Bind switch
if (langSwitch) {
    langSwitch.addEventListener('click', () => {
        const next = html.getAttribute('data-lang') === 'ar' ? 'en' : 'ar';
        applyLanguage(next);
    });
}

// Initial language: stored preference -> browser locale -> default EN
(function initLang() {
    let stored;
    try { stored = localStorage.getItem('al_bunyan_lang'); } catch (e) {}
    const browser = (navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en';
    applyLanguage(stored || browser);
})();


/* =========================================================
   3. STICKY NAVBAR — add elevation after scrolling
   ========================================================= */
const navbar = document.getElementById('navbar');
function handleNavScroll() {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 30);
}
window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll();


/* =========================================================
   4. MOBILE HAMBURGER MENU
   ========================================================= */
const hamburger = document.getElementById('hamburger');
const nav       = document.getElementById('nav');

if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        hamburger.classList.toggle('is-open', open);
        hamburger.setAttribute('aria-expanded', open);
        document.body.style.overflow = open ? 'hidden' : '';
    });
}


/* =========================================================
   5. SMOOTH SCROLL FOR ANCHOR LINKS
   Also closes mobile menu after a link is tapped.
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const targetId = link.getAttribute('href');
        if (targetId.length <= 1) return;
        const el = document.querySelector(targetId);
        if (!el) return;
        e.preventDefault();
        window.scrollTo({
            top: el.offsetTop - 70,
            behavior: 'smooth'
        });
        // Close mobile drawer if open
        if (nav && nav.classList.contains('is-open')) {
            nav.classList.remove('is-open');
            hamburger.classList.remove('is-open');
            hamburger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        }
    });
});


/* =========================================================
   6. SCROLL REVEAL with IntersectionObserver
   Honors optional data-delay (ms) on the element.
   ========================================================= */
const revealEls = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.delay || '0', 10);
                setTimeout(() => entry.target.classList.add('is-visible'), delay);
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => io.observe(el));
} else {
    // Fallback for very old browsers
    revealEls.forEach(el => el.classList.add('is-visible'));
}


/* =========================================================
   7. ANIMATED COUNTERS
   Easing: easeOutExpo for a satisfying decel.
   ========================================================= */
const counterNums = document.querySelectorAll('.counter__num');

function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = 1800;
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        // easeOutExpo
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        el.textContent = Math.floor(target * eased);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
    }
    requestAnimationFrame(step);
}

if ('IntersectionObserver' in window && counterNums.length) {
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });
    counterNums.forEach(el => counterObserver.observe(el));
}


/* =========================================================
   8. PROJECTS FILTER SYSTEM
   ========================================================= */
const filters = document.querySelectorAll('.filter');
const projects = document.querySelectorAll('.project');

filters.forEach(btn => {
    btn.addEventListener('click', () => {
        // Set active state
        filters.forEach(f => f.classList.remove('is-active'));
        btn.classList.add('is-active');

        const filter = btn.dataset.filter;
        projects.forEach(p => {
            const show = (filter === 'all') || (p.dataset.cat === filter);
            p.classList.toggle('is-hidden', !show);
        });
    });
});


/* =========================================================
   9. TESTIMONIALS SLIDER
   Simple horizontal translate + auto-rotate, with dots.
   ========================================================= */
const slider = document.getElementById('testiSlider');
if (slider) {
    const track = slider.querySelector('.slider__track');
    const slides = track.querySelectorAll('.testi');
    const dotsHost = document.getElementById('testiDots');
    let idx = 0;
    let autoTimer = null;

    // Build dots
    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', `Slide ${i+1}`);
        if (i === 0) dot.classList.add('is-active');
        dot.addEventListener('click', () => goTo(i));
        dotsHost.appendChild(dot);
    });

    function goTo(i) {
        idx = (i + slides.length) % slides.length;
        // Respect RTL when translating
        const dir = document.documentElement.getAttribute('dir') === 'rtl' ? 1 : -1;
        track.style.transform = `translateX(${dir * idx * 100}%)`;
        dotsHost.querySelectorAll('button').forEach((d, n) =>
            d.classList.toggle('is-active', n === idx));
    }

    function next() { goTo(idx + 1); }

    function startAuto() {
        stopAuto();
        autoTimer = setInterval(next, 6000);
    }
    function stopAuto() {
        if (autoTimer) clearInterval(autoTimer);
    }

    // Pause on hover
    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);

    // Recompute on language change (RTL flips direction)
    if (langSwitch) langSwitch.addEventListener('click', () => setTimeout(() => goTo(idx), 50));

    startAuto();
}


/* =========================================================
   10. SCROLL-TO-TOP BUTTON
   ========================================================= */
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
    if (!toTop) return;
    toTop.classList.toggle('is-visible', window.scrollY > 600);
}, { passive: true });


/* =========================================================
   11. QUOTE FORM — frontend-only validation & feedback
   ========================================================= */
const quoteForm = document.getElementById('quoteForm');
const formMsg   = document.getElementById('formMsg');

if (quoteForm) {
    quoteForm.addEventListener('submit', e => {
        e.preventDefault();

        // Naive validation: ensure all required fields have a value
        const fields = quoteForm.querySelectorAll('[required]');
        let valid = true;
        fields.forEach(f => {
            if (!f.value.trim()) {
                valid = false;
                f.style.borderColor = '#d4534f';
            } else {
                f.style.borderColor = '';
            }
        });

        if (!valid) {
            const isAr = document.documentElement.getAttribute('dir') === 'rtl';
            formMsg.style.color = '#d4534f';
            formMsg.textContent = isAr
                ? 'الرجاء تعبئة جميع الحقول المطلوبة.'
                : 'Please complete all required fields.';
            return;
        }

        const isAr = document.documentElement.getAttribute('dir') === 'rtl';
        formMsg.style.color = '';   // restore default success color
        formMsg.textContent = isAr
            ? '✓ تم استلام طلبك بنجاح. سنتواصل معك خلال 24 ساعة.'
            : '✓ Request received successfully. We will reach out within 24 hours.';
        quoteForm.reset();

        // Auto-clear the message after a moment
        setTimeout(() => { formMsg.textContent = ''; }, 6000);
    });
}


/* =========================================================
   12. FOOTER YEAR
   ========================================================= */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
