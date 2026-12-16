const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Terminal de la portada: las líneas aparecen una a una al cargar
(function revealTerminal() {
    const body = document.getElementById('term-body');
    if (!body || reduceMotion) return;
    const lines = [...body.children];
    body.classList.add('typing');
    let delay = 250;
    lines.forEach(line => {
        setTimeout(() => line.classList.add('shown'), delay);
        delay += line.classList.contains('line') ? 380 : 220;
    });
})();

// Menú con atajos de teclado
const menuBtn = document.getElementById('menu-btn');
const menu = document.getElementById('menu');
const sections = ['sobre-mi', 'experiencia', 'formacion', 'proyectos', 'stack', 'contacto'];

function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('a').focus();
}
menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(menu.hidden); });
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) setMenu(false); });

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); return; }
    const tag = (e.target.tagName || '').toLowerCase();
    if (e.metaKey || e.ctrlKey || e.altKey || tag === 'input' || tag === 'textarea') return;
    const i = Number(e.key) - 1;
    if (i >= 0 && i < sections.length) {
        document.getElementById(sections[i]).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        setMenu(false);
    }
});

// Proyectos: lista y detalle (pestañas accesibles)
const tabs = [...document.querySelectorAll('.work-list [role="tab"]')];
function selectTab(tab, focus) {
    tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
}
tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
        const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (next) {
            e.preventDefault();
            e.stopPropagation();
            selectTab(tabs[(i + next + tabs.length) % tabs.length], true);
        }
    });
});

// Email: clic para copiar
const copyBtn = document.getElementById('copy-mail');
const hint = document.getElementById('copy-hint');
copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(copyBtn.dataset.mail);
        hint.textContent = 'Copiado';
        hint.classList.add('done');
    } catch {
        window.location.href = 'mailto:' + copyBtn.dataset.mail;
    }
    setTimeout(() => { hint.textContent = 'Clic para copiar'; hint.classList.remove('done'); }, 2200);
});

// Hora local de A Coruña
const clock = document.getElementById('clock');
function tick() {
    clock.textContent = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
}
tick();
setInterval(tick, 30000);

document.getElementById('year').textContent = new Date().getFullYear();

// Galerías de TFG y TFM
document.querySelectorAll('.gallery').forEach(gallery => {
    const main = gallery.querySelector('.gal-main');
    const thumbs = gallery.querySelectorAll('.thumb');
    thumbs.forEach(btn => {
        btn.addEventListener('click', () => {
            main.src = btn.dataset.src;
            main.alt = btn.dataset.alt;
            thumbs.forEach(b => {
                b.classList.toggle('on', b === btn);
                b.setAttribute('aria-pressed', String(b === btn));
            });
        });
    });
});

// ---------- Animaciones al hacer scroll ----------
(function scrollAnimations() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('anim');

    // Barra de progreso de lectura
    const bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
    let ticking = false;
    const updateBar = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(updateBar); ticking = true; }
    }, { passive: true });
    updateBar();

    // Elementos que aparecen, con retraso escalonado dentro de cada grupo
    const groups = [
        ['.sec h2', ''],
        ['.about-text > *', ''],
        ['.place', 'from-right'],
        ['.timeline > li', ''],
        ['.certs li', ''],
        ['.featured-head', 'from-left'],
        ['.gallery', 'from-right'],
        ['.more-title', ''],
        ['.work-list button', ''],
        ['.work-detail:not([hidden])', ''],
        ['.stack div', ''],
        ['.contact-lead', ''],
        ['.contact-links .btn', ''],
    ];
    const targets = [];
    groups.forEach(([selector, extra]) => {
        document.querySelectorAll(selector).forEach((el, i) => {
            el.classList.add('reveal');
            if (extra) el.classList.add(extra);
            el.style.setProperty('--i', Math.min(i, 8));
            targets.push(el);
        });
    });
    // El email tiene su propia animación
    const mail = document.querySelector('.copy');
    if (mail) targets.push(mail);
    const sections = [...document.querySelectorAll('.sec')];

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add('in');
            const h2 = el.matches('.sec') ? el.querySelector('h2') : null;
            if (h2) setTimeout(() => h2.classList.add('settled'), 1400);
            io.unobserve(el);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    [...targets, ...sections].forEach(el => io.observe(el));
})();

// ---------- Pantallas: puntos de navegación ----------
(function screenDots() {
    const nav = document.getElementById('dots-nav');
    const screens = [...document.querySelectorAll('.screen')];
    if (!nav || !screens.length) return;
    const dots = screens.map(sec => {
        const a = document.createElement('a');
        a.href = '#' + sec.id;
        a.setAttribute('aria-label', sec.dataset.label);
        a.innerHTML = '<span></span>';
        a.querySelector('span').textContent = sec.dataset.label;
        nav.appendChild(a);
        return a;
    });
    const setActive = (i) => dots.forEach((d, j) => {
        d.classList.toggle('on', j === i);
        if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    setActive(0);
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) setActive(screens.indexOf(e.target)); });
    }, { threshold: 0, rootMargin: '-50% 0px -50% 0px' });
    screens.forEach(s => io.observe(s));
})();
