// Sparkling stars + scroll animations. Load after the page content, before </body>.
(() => {
    // Skip all motion for visitors who turned on "reduce motion"
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const style = document.createElement('style');
    style.textContent = `
        #stars { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; }
        .reveal { opacity: 0; translate: 0 3rem; transition: opacity .7s, translate .7s, transform .3s, border-color .3s; }
        .reveal.show { opacity: 1; translate: 0 0; }
        .card.show:hover { translate: 0 -.6rem; }
        .bar-fill { transform: scaleX(0); transform-origin: left; transition: transform 1.2s ease .3s; }
        .show .bar-fill { transform: scaleX(1); }
        .tags li { transition: .3s; }
        .tags li:hover { background: var(--navy); color: var(--light); translate: 0 -.4rem; }
        .home-img { animation: float 5s ease-in-out infinite; }
        @keyframes float { 50% { translate: 0 -1.4rem; } }
    `;
    document.head.appendChild(style);

    // Fade and slide in as you scroll
    const reveal = new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('show');
            reveal.unobserve(e.target);
        }
    }), { threshold: 0.15 });
    document.querySelectorAll('.section-title, .card, .tags, .certificate-item, .design-carousel, .figma-embed')
        .forEach(el => { el.classList.add('reveal'); reveal.observe(el); });

    // Stars
    const canvas = document.createElement('canvas');
    canvas.id = 'stars';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#778da9', '#778da9', '#0d1b2a'];
    let width, height;

    function resize() {
        const ratio = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    window.addEventListener('resize', resize);
    resize();

    const makeStar = (x = Math.random() * width, y = Math.random() * height) => ({
        x, y,
        size: 3 + Math.random() * 6,
        speed: 0.2 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
    });

    // Change these numbers for more or fewer stars
    const stars = Array.from({ length: width < 700 ? 30 : 70 }, () => makeStar());
    let trail = [];

    // Little sparkles that follow the mouse
    let last = 0;
    window.addEventListener('pointermove', e => {
        if (e.timeStamp - last < 60) return;
        last = e.timeStamp;
        trail.push({ ...makeStar(e.clientX, e.clientY), life: 1 });
    });

    function draw({ x, y, size, color }, alpha) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.quadraticCurveTo(x, y, x + size, y);
        ctx.quadraticCurveTo(x, y, x, y + size);
        ctx.quadraticCurveTo(x, y, x - size, y);
        ctx.quadraticCurveTo(x, y, x, y - size);
        ctx.fill();
    }

    (function animate(time = 0) {
        ctx.clearRect(0, 0, width, height);
        stars.forEach(s => {
            s.y += s.speed;
            if (s.y > height + s.size) Object.assign(s, makeStar(undefined, -10));
            draw(s, 0.25 + 0.75 * Math.abs(Math.sin(time / 600 + s.phase)));
        });
        trail = trail.filter(s => s.life > 0);
        trail.forEach(s => {
            s.y += 1;
            s.life -= 0.02;
            draw(s, Math.max(s.life, 0));
        });
        requestAnimationFrame(animate);
    })();
})();