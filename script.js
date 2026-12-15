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
