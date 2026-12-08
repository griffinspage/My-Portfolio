// Mobile menu
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav-links');

if (toggle && nav) {
    const setMenu = (open) => {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    const isOpen = () => nav.classList.contains('open');

    toggle.addEventListener('click', () => setMenu(!isOpen()));

    nav.addEventListener('click', (event) => {
        if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('click', (event) => {
        if (isOpen() && !event.target.closest('.site-header')) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen()) {
            setMenu(false);
            toggle.focus();
        }
    });
}

// Project filter (Projects page)
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card[data-type]');

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        const type = button.dataset.filter;
        projectCards.forEach((card) => {
            card.hidden = type !== 'all' && card.dataset.type !== type;
        });
    });
});

// ---------- Motion ----------
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pointer glow on cards
document.querySelectorAll('.info-card, .project-card, .value-card, .fact-box').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - box.left}px`);
        card.style.setProperty('--my', `${event.clientY - box.top}px`);
    });
});

// Fade sections and cards in as they are scrolled to
if (!calm && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll(
        '.block-head, .info-card, .forest-panel, .butter-cta, .fact-box, .story > *, .split-col, ' +
        '.about-toolkit, .process-list li, .value-card, .faq details, .about-cta, ' +
        '.project-featured, .project-card, .contact-intro, .contact-left > *, .mail-frame, .contact-channels li'
    );
    const revealer = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry, order) => {
            revealer.unobserve(entry.target);
            entry.target.classList.remove('await-reveal');
            entry.target.animate(
                [{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }],
                { duration: 650, delay: Math.min(order, 6) * 90, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' }
            );
        });
    }, { threshold: 0.08 });

    targets.forEach((target) => {
        target.classList.add('await-reveal');
        revealer.observe(target);
    });
}

// Glass pane that shatters (Home page)
const stage = document.querySelector('.idea-stage');
const ideaPanel = document.querySelector('.idea-panel');

if (stage && ideaPanel && !calm) {
    const face = '<div class="glass-face"><b>Your idea</b><i>Tap to break the glass</i></div>';
    const hit = [53, 44];
    const edge = [[0, 0], [28, 0], [61, 0], [100, 0], [100, 36], [100, 72], [100, 100], [67, 100], [33, 100], [0, 100], [0, 68], [0, 31]];
    const reach = [0.42, 0.55, 0.36, 0.5, 0.4, 0.58, 0.45, 0.35, 0.52, 0.41, 0.56, 0.38];
    const mid = edge.map(([x, y], i) => [hit[0] + (x - hit[0]) * reach[i], hit[1] + (y - hit[1]) * reach[i]]);
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    let glass;

    const setGlass = () => {
        glass = document.createElement('div');
        glass.className = 'glass';
        glass.setAttribute('aria-hidden', 'true');
        glass.innerHTML = face;
        stage.append(glass);
    };

    const breakGlass = async () => {
        // 1. Cracks spread from the point of impact
        const spokes = edge.map((p, i) => `M${hit}L${mid[i]}L${p}`).join('');
        const ring = `M${mid.join('L')}Z`;
        glass.insertAdjacentHTML('beforeend',
            `<svg class="cracks" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${spokes}${ring}"/></svg>`);
        glass.lastElementChild.animate(
            [{ clipPath: `circle(0% at ${hit[0]}% ${hit[1]}%)` }, { clipPath: `circle(100% at ${hit[0]}% ${hit[1]}%)` }],
            { duration: 380, easing: 'ease-out' }
        );
        await wait(560);

        // 2. The pane becomes shards that fly outwards and fall
        const shapes = edge.flatMap((p, i) => {
            const n = (i + 1) % edge.length;
            return [[hit, mid[i], mid[n]], [mid[i], p, edge[n], mid[n]]];
        });
        glass.replaceChildren();
        const flights = shapes.map((points) => {
            const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
            const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
            const dx = (cx - hit[0]) * 1.5;
            const dy = (cy - hit[1]) * 1.2;
            const spin = () => (Math.random() - 0.5) * 240;
            const shard = document.createElement('div');
            shard.className = 'shard';
            shard.innerHTML = face;
            shard.style.clipPath = `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(',')})`;
            shard.style.transformOrigin = `${cx}% ${cy}%`;
            glass.append(shard);
            return shard.animate([
                { transform: 'none', opacity: 1 },
                { transform: `translate(${dx}px, ${dy}px) rotate(${dx / 12}deg)`, opacity: 1, offset: 0.25, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
                { transform: `translate(${dx * 2}px, ${dy + 300}px) rotateX(${spin()}deg) rotateY(${spin()}deg) rotate(${spin() / 3}deg)`, opacity: 0 }
            ], { duration: 1300 + Math.random() * 500, fill: 'forwards', easing: 'ease-out' }).finished;
        });
        await Promise.all(flights);
        glass.remove();
        glass = null;
    };

    // Clicking anywhere in the section breaks the glass; clicking again
    // puts a new pane in and breaks that one too.
    let breaking = false;
    const smash = async () => {
        if (breaking) return;
        breaking = true;
        if (!glass) {
            setGlass();
            glass.animate([{ opacity: 0 }, { opacity: 1 }], 300);
            await wait(600);
        }
        await breakGlass();
        breaking = false;
    };

    setGlass();
    ideaPanel.classList.add('breakable');
    stage.tabIndex = 0;
    stage.setAttribute('role', 'button');
    stage.setAttribute('aria-label', 'Break the glass to see a finished website');

    ideaPanel.addEventListener('click', smash);
    stage.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            smash();
        }
    });
}
