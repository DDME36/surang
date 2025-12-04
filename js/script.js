/* ============================================
   DR. SURANGRAT PONGPAN PORTFOLIO
   Luxury Minimalism Animations
   GSAP + Lenis + SplitType
   ============================================ */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    initLenis();
    initCursor();
    initPreloader();
    initMagnetic();
    initCopyEmail();
});

/* ---------- Lenis Smooth Scroll ---------- */
let lenis;

function initLenis() {
    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
    });

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
}

/* ---------- Custom Cursor ---------- */
function initCursor() {
    const cursor = document.getElementById('cursor');
    const cursorInner = cursor.querySelector('.cursor__inner');
    const cursorOuter = cursor.querySelector('.cursor__outer');
    
    // Check if device supports hover (not touch)
    if (window.matchMedia('(hover: none)').matches) return;

    let mouseX = 0, mouseY = 0;
    let innerX = 0, innerY = 0;
    let outerX = 0, outerY = 0;

    // Track mouse position
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Animate cursor with GSAP
    gsap.ticker.add(() => {
        // Inner cursor (faster)
        innerX += (mouseX - innerX) * 0.2;
        innerY += (mouseY - innerY) * 0.2;
        cursorInner.style.left = `${innerX}px`;
        cursorInner.style.top = `${innerY}px`;

        // Outer cursor (slower, trailing effect)
        outerX += (mouseX - outerX) * 0.1;
        outerY += (mouseY - outerY) * 0.1;
        cursorOuter.style.left = `${outerX}px`;
        cursorOuter.style.top = `${outerY}px`;
    });

    // Hover effects on interactive elements
    const hoverElements = document.querySelectorAll('a, button, .project__link');
    
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        gsap.to(cursor, { opacity: 0, duration: 0.3 });
    });

    document.addEventListener('mouseenter', () => {
        gsap.to(cursor, { opacity: 1, duration: 0.3 });
    });
}

/* ---------- Preloader ---------- */
function initPreloader() {
    const preloader = document.getElementById('preloader');
    const preloaderName = preloader.querySelector('.preloader__name');
    const mainContent = document.getElementById('main-content');

    // Create preloader timeline
    const tl = gsap.timeline({
        onComplete: () => {
            initScrollAnimations();
        }
    });

    // Animate preloader
    tl.to(preloaderName, {
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out'
    })
    .to(preloaderName, {
        opacity: 0,
        duration: 0.5,
        ease: 'power3.in',
        delay: 0.5
    })
    .to(preloader, {
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        onComplete: () => {
            preloader.style.display = 'none';
        }
    })
    .to(mainContent, {
        opacity: 1,
        duration: 0.6,
        ease: 'power3.out'
    }, '-=0.3');
}

/* ---------- Scroll Animations ---------- */
function initScrollAnimations() {
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Hero name - split letters with stagger reveal
    const heroName = document.querySelector('.hero__name');
    if (heroName) {
        const splitName = new SplitType(heroName, { types: 'chars' });
        
        gsap.fromTo(splitName.chars, 
            { 
                y: '100%',
                opacity: 0 
            },
            {
                y: '0%',
                opacity: 1,
                duration: 1,
                stagger: 0.03,
                ease: 'power4.out',
                delay: 0.2
            }
        );
    }

    // Hero Thai name
    gsap.fromTo('.hero__name-th',
        {
            y: 30,
            opacity: 0
        },
        {
            y: 0,
            opacity: 0.6,
            duration: 1,
            ease: 'power3.out',
            delay: 0.6
        }
    );

    // Hero subtitle - letters animate in one by one
    const heroSubtitle = document.querySelector('.hero__subtitle');
    if (heroSubtitle) {
        const splitSubtitle = new SplitType(heroSubtitle, { types: 'chars' });
        
        gsap.fromTo(splitSubtitle.chars,
            {
                opacity: 0
            },
            {
                opacity: 1,
                duration: 0.05,
                stagger: 0.03,
                ease: 'none',
                delay: 0.8
            }
        );
    }

    // Hero CTA button
    gsap.fromTo('.hero__cta',
        {
            y: 50,
            opacity: 0
        },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            delay: 1.5
        }
    );

    // Thai titles - fade + slide animation (no SplitType to preserve Thai diacritics)
    gsap.utils.toArray('.title-th').forEach((title) => {
        gsap.fromTo(title,
            {
                y: 50,
                opacity: 0
            },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power4.out',
                scrollTrigger: {
                    trigger: title,
                    start: 'top 80%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // About image - fade + scale
    gsap.fromTo('.about__image',
        {
            scale: 0.8,
            opacity: 0
        },
        {
            scale: 1,
            opacity: 1,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.about__image',
                start: 'top 80%',
                toggleActions: 'play none none none'
            }
        }
    );

    // About paragraphs - fade + y-move stagger
    gsap.utils.toArray('.about__text').forEach((text, i) => {
        gsap.fromTo(text,
            {
                y: 50,
                opacity: 0
            },
            {
                y: 0,
                opacity: 0.7,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: text,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                },
                delay: i * 0.1
            }
        );
    });

    // Expertise items - fade + y-move
    gsap.utils.toArray('.expertise__item').forEach((item, i) => {
        gsap.fromTo(item,
            {
                y: 50,
                opacity: 0
            },
            {
                y: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                },
                delay: i * 0.1
            }
        );
    });

    // Project cards - fade + y-move
    gsap.utils.toArray('.project').forEach((project, i) => {
        gsap.fromTo(project,
            {
                y: 50,
                opacity: 0
            },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: project,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });

    // Timeline items - fade + x-move
    gsap.utils.toArray('.timeline__item').forEach((item, i) => {
        gsap.fromTo(item,
            {
                x: -30,
                opacity: 0
            },
            {
                x: 0,
                opacity: 1,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                },
                delay: i * 0.1
            }
        );
    });

    // Contact elements - fade + y-move
    gsap.fromTo('.contact__text',
        { y: 50, opacity: 0 },
        {
            y: 0,
            opacity: 0.6,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.contact__text',
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        }
    );

    gsap.fromTo('.contact__cta',
        { y: 50, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.contact__cta',
                start: 'top 90%',
                toggleActions: 'play none none none'
            }
        }
    );

    gsap.fromTo('.contact__email',
        { y: 30, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.contact__email',
                start: 'top 90%',
                toggleActions: 'play none none none'
            }
        }
    );

    gsap.fromTo('.contact__affiliation',
        { y: 30, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.contact__affiliation',
                start: 'top 95%',
                toggleActions: 'play none none none'
            }
        }
    );

    gsap.fromTo('.contact__socials',
        { y: 30, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.contact__socials',
                start: 'top 95%',
                toggleActions: 'play none none none'
            }
        }
    );
}

/* ---------- Magnetic Button Effect ---------- */
function initMagnetic() {
    const magneticElements = document.querySelectorAll('[data-magnetic]');
    
    // Check if device supports hover
    if (window.matchMedia('(hover: none)').matches) return;

    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Magnetic pull strength
            const strength = 0.3;
            
            gsap.to(el, {
                x: x * strength,
                y: y * strength,
                duration: 0.4,
                ease: 'power3.out'
            });
        });

        el.addEventListener('mouseleave', () => {
            gsap.to(el, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: 'elastic.out(1, 0.5)'
            });
        });
    });
}

/* ---------- Copy Email to Clipboard ---------- */
function initCopyEmail() {
    const copyEmailEl = document.getElementById('copy-email');
    if (!copyEmailEl) return;
    
    const tooltip = copyEmailEl.querySelector('.copy-tooltip');

    copyEmailEl.addEventListener('click', async () => {
        const email = copyEmailEl.dataset.email;
        
        try {
            await navigator.clipboard.writeText(email);
            tooltip.textContent = 'คัดลอกแล้ว!';
            
            setTimeout(() => {
                tooltip.textContent = 'คลิกเพื่อคัดลอก';
            }, 2000);
        } catch (err) {
            console.error('Failed to copy email:', err);
            tooltip.textContent = 'คัดลอกไม่สำเร็จ';
            
            setTimeout(() => {
                tooltip.textContent = 'คลิกเพื่อคัดลอก';
            }, 2000);
        }
    });
}

/* ---------- Smooth Scroll to Anchor ---------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target && lenis) {
            lenis.scrollTo(target, {
                offset: 0,
                duration: 1.5,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });
        }
    });
});

/* ---------- Resize Handler ---------- */
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        ScrollTrigger.refresh();
    }, 250);
});

/* ---------- Performance: Reduce Motion ---------- */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (prefersReducedMotion.matches) {
    // Disable Lenis smooth scroll
    if (lenis) {
        lenis.destroy();
    }
    
    // Show content immediately
    document.getElementById('preloader').style.display = 'none';
    document.getElementById('main-content').style.opacity = '1';
}