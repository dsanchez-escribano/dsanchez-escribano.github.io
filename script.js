// Barra de navegación: cambia de estilo al salir de la portada
const nav = document.querySelector('.nav');
const hero = document.querySelector('.hero');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > hero.offsetHeight - 80);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.getElementById('year').textContent = new Date().getFullYear();

// La respuesta de la API se escribe una vez al cargar la página
(function typeResponse() {
    const code = document.querySelector('#api-body code');
    const status = document.getElementById('api-code');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce) { status.classList.add('on'); return; }

    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.textContent });
    nodes.forEach(n => { n.node.textContent = ''; });

    const caret = document.createElement('span');
    caret.className = 'caret';
    caret.setAttribute('aria-hidden', 'true');
    code.after(caret);

    const total = nodes.reduce((sum, n) => sum + n.text.length, 0);
    const duration = 1600;
    let start = null;

    setTimeout(() => {
        status.classList.add('on');
        requestAnimationFrame(function step(t) {
            if (start === null) start = t;
            let budget = Math.min(total, Math.round(((t - start) / duration) * total));
            for (const n of nodes) {
                const take = Math.min(budget, n.text.length);
                n.node.textContent = n.text.slice(0, take);
                budget -= take;
            }
            if (t - start < duration) requestAnimationFrame(step);
            else setTimeout(() => caret.remove(), 2500);
        });
    }, 450);
})();
