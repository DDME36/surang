/* ============================================
   Surangrat Pongpan — portfolio
   Vanilla JS, no dependencies.
   ============================================ */

(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Hero name: split letters for the load sequence ---------- */
    let letterIndex = 0;
    document.querySelectorAll('[data-letters]').forEach((line) => {
        const text = line.textContent.trim();
        line.textContent = '';
        [...text].forEach((ch) => {
            const span = document.createElement('span');
            span.className = 'l';
            span.setAttribute('aria-hidden', 'true');
            span.style.setProperty('--i', letterIndex++);
            span.textContent = ch;
            line.appendChild(span);
        });
    });

    /* ---------- ROC curve ---------- */
    const SIZE = 400;
    const K = 4; // illustrative curve: TPR = 1 - (1 - FPR)^K
    const tpr = (fpr) => 1 - Math.pow(1 - fpr, K);
    const toX = (fpr) => fpr * SIZE;
    const toY = (t) => SIZE - t * SIZE;

    const plot = document.getElementById('roc-plot');
    const curve = document.getElementById('roc-curve');
    const area = document.getElementById('roc-area');
    const marker = document.getElementById('roc-marker');
    const halo = document.getElementById('roc-halo');
    const guideX = document.getElementById('roc-guide-x');
    const guideY = document.getElementById('roc-guide-y');
    const sensOut = document.getElementById('roc-sens');
    const specOut = document.getElementById('roc-spec');

    if (plot && curve) {
        const pts = [];
        for (let i = 0; i <= 120; i++) {
            const f = i / 120;
            pts.push(`${toX(f).toFixed(2)},${toY(tpr(f)).toFixed(2)}`);
        }
        const d = `M${pts.join(' L')}`;
        curve.setAttribute('d', d);
        curve.setAttribute('pathLength', '1');
        area.setAttribute('d', `${d} L${SIZE},${SIZE} L0,${SIZE} Z`);

        let current = 0.22;
        let target = current;
        let rafId = null;

        const render = (fpr) => {
            const t = tpr(fpr);
            const x = toX(fpr);
            const y = toY(t);
            marker.setAttribute('cx', x);
            marker.setAttribute('cy', y);
            halo.setAttribute('cx', x);
            halo.setAttribute('cy', y);
            guideX.setAttribute('x1', x);
            guideX.setAttribute('x2', x);
            guideX.setAttribute('y1', y);
            guideY.setAttribute('x2', x);
            guideY.setAttribute('y1', y);
            guideY.setAttribute('y2', y);

            const sens = Math.round(t * 100);
            const spec = Math.round((1 - fpr) * 100);
            sensOut.textContent = `${sens}%`;
            specOut.textContent = `${spec}%`;
            plot.setAttribute('aria-valuenow', Math.round(fpr * 100));
            plot.setAttribute('aria-valuetext', `ความไว ${sens}% ความจำเพาะ ${spec}%`);
        };

        const tick = () => {
            current += (target - current) * 0.18;
            if (Math.abs(target - current) < 0.0005) current = target;
            render(current);
            rafId = current === target ? null : requestAnimationFrame(tick);
        };

        const setTarget = (fpr) => {
            target = Math.min(1, Math.max(0, fpr));
            if (reduceMotion) {
                current = target;
                render(current);
                return;
            }
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        const fromPointer = (e) => {
            const rect = plot.getBoundingClientRect();
            setTarget((e.clientX - rect.left) / rect.width);
        };

        plot.addEventListener('pointermove', fromPointer);
        plot.addEventListener('pointerdown', (e) => {
            plot.setPointerCapture(e.pointerId);
            fromPointer(e);
        });

        plot.addEventListener('keydown', (e) => {
            const step = e.shiftKey ? 0.1 : 0.02;
            const keys = {
                ArrowRight: target + step, ArrowUp: target + step,
                ArrowLeft: target - step, ArrowDown: target - step,
                Home: 0, End: 1,
            };
            if (e.key in keys) {
                e.preventDefault();
                setTarget(keys[e.key]);
            }
        });

        render(current);
    }

    /* ---------- Header: background once scrolled ---------- */
    const header = document.querySelector('.site-header');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Nav: mark the section in view ---------- */
    const navLinks = [...document.querySelectorAll('.site-nav a')];
    const sections = navLinks
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((a) => {
                    const on = a.getAttribute('href') === `#${entry.target.id}`;
                    a.classList.toggle('is-active', on);
                    if (on) a.setAttribute('aria-current', 'true');
                    else a.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach((s) => io.observe(s));
    }

    /* ---------- Publications filter ---------- */
    const chips = [...document.querySelectorAll('.pubs__filter .chip')];
    const pubs = [...document.querySelectorAll('.pub')];

    const groupYears = () => {
        let prev = null;
        pubs.forEach((p) => {
            if (p.hidden) return;
            const year = p.querySelector('.pub__year').textContent;
            p.classList.toggle('same-year', year === prev);
            prev = year;
        });
    };

    const applyFilter = (topic) => {
        chips.forEach((c) => {
            const on = c.dataset.filter === topic;
            c.classList.toggle('is-active', on);
            c.setAttribute('aria-pressed', String(on));
        });
        pubs.forEach((p) => {
            const show = topic === 'all' || p.dataset.topic === topic;
            const wasHidden = p.hidden;
            p.hidden = !show;
            p.classList.remove('is-entering');
            if (show && wasHidden && !reduceMotion) {
                void p.offsetWidth;
                p.classList.add('is-entering');
            }
        });
        groupYears();
    };

    chips.forEach((c) => c.addEventListener('click', () => applyFilter(c.dataset.filter)));

    // "ผลงาน N เรื่อง" links in research areas jump to a filtered list
    document.querySelectorAll('.areas__link[data-filter]').forEach((a) => {
        a.addEventListener('click', () => applyFilter(a.dataset.filter));
    });

    groupYears();

    // Keep the external-link glyph attached to the title's last word
    document.querySelectorAll('.pub__title').forEach((a) => {
        const words = a.textContent.trim().split(/\s+/);
        const last = words.pop();
        a.textContent = `${words.join(' ')} `;
        const tail = document.createElement('span');
        tail.className = 'pub__tail';
        tail.textContent = last;
        a.appendChild(tail);
    });

    /* ---------- Copy email ---------- */
    const copyBtn = document.getElementById('copy-email');
    const status = document.getElementById('copy-status');
    if (copyBtn) {
        const label = copyBtn.querySelector('.copy-label');
        let timer;
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.dataset.email;
            let msg;
            try {
                await navigator.clipboard.writeText(email);
                msg = 'คัดลอกแล้ว';
            } catch {
                msg = 'คัดลอกไม่ได้ ลองเลือกอีเมลด้านบนแทน';
            }
            label.textContent = msg;
            status.textContent = msg;
            clearTimeout(timer);
            timer = setTimeout(() => { label.textContent = 'คัดลอกอีเมล'; }, 2200);
        });
    }
})();
