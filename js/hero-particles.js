// Interactive particle wordmark for the hero section.
// Renders "USER" (vertical stack) + "INTERFACE" (horizontal) as sampled
// particles on a canvas, then repels them from the pointer on hover.
(function () {
    const canvas = document.getElementById('heroParticleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const mouse = { x: -9999, y: -9999, radius: 120 };
    let particles = [];
    let width = 0;
    let height = 0;
    let rafId = null;

    function fontStack() {
        return '"Hanken Grotesk", sans-serif';
    }

    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.baseX = x;
            this.baseY = y;
            this.color = color;
            this.size = 1.6;
            this.density = Math.random() * 30 + 4;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        update() {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = Math.max((mouse.radius - distance) / mouse.radius, 0);
            const dirX = (dx / distance) * force * this.density;
            const dirY = (dy / distance) * force * this.density;

            if (distance < mouse.radius) {
                this.x -= dirX;
                this.y -= dirY;
            } else {
                if (this.x !== this.baseX) this.x -= (this.x - this.baseX) / 10;
                if (this.y !== this.baseY) this.y -= (this.y - this.baseY) / 10;
            }
        }
    }

    function buildParticles() {
        ctx.clearRect(0, 0, width, height);
        if (width < 40 || height < 40) {
            particles = [];
            return;
        }

        const isMobile = width < 768;
        let mainSize = isMobile
            ? Math.min(96, Math.max(48, width * 0.2))
            : Math.min(240, Math.max(72, width * 0.15));
        let userSize = isMobile ? 24 : 34;

        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, '#0A0A0A');
        gradient.addColorStop(0.55, '#2C3A44');
        gradient.addColorStop(1, '#536878');
        ctx.fillStyle = gradient;
        ctx.textBaseline = 'alphabetic';

        const mainWord = 'INTERFACE';

        // Measure at the preliminary size, then shrink everything proportionally
        // if the wordmark would overflow the available canvas width — this keeps
        // "INTERFACE" from getting clipped at narrow viewports.
        function measureTotalWidth(size, uSize) {
            ctx.font = `900 ${size}px ${fontStack()}`;
            try { ctx.letterSpacing = `${(size * -0.02).toFixed(1)}px`; } catch (e) { /* unsupported */ }
            const mw = ctx.measureText(mainWord).width;
            const gap = size * 0.14;
            const uw = uSize * 0.85;
            return { mainWidth: mw, userGap: gap, userWidth: uw, total: uw + gap + mw };
        }

        const sidePadding = 16;
        const maxAllowed = Math.max(width - sidePadding * 2, 20);
        let metrics = measureTotalWidth(mainSize, userSize);
        if (metrics.total > maxAllowed) {
            const scale = maxAllowed / metrics.total;
            mainSize *= scale;
            userSize *= scale;
            metrics = measureTotalWidth(mainSize, userSize);
        }

        ctx.font = `900 ${mainSize}px ${fontStack()}`;
        try { ctx.letterSpacing = `${(mainSize * -0.02).toFixed(1)}px`; } catch (e) { /* unsupported */ }
        ctx.textAlign = 'left';
        const mainWidth = metrics.mainWidth;

        const userGap = metrics.userGap;
        const userWidth = metrics.userWidth;
        const totalWidth = metrics.total;

        const startX = Math.max((width - totalWidth) / 2, 12);
        const baselineY = height / 2 + mainSize * 0.32;

        // Vertical "USER" stack — upright glyphs, top to bottom.
        ctx.font = `700 ${userSize}px ${fontStack()}`;
        try { ctx.letterSpacing = '0px'; } catch (e) { /* unsupported */ }
        ctx.textAlign = 'center';
        const chars = 'USER'.split('');
        const lineHeight = userSize * 0.92;
        const stackHeight = chars.length * lineHeight;
        let cy = baselineY - mainSize * 0.6 - stackHeight / 2 + lineHeight / 2;
        const userX = startX + userWidth / 2;
        chars.forEach((ch) => {
            ctx.fillText(ch, userX, cy);
            cy += lineHeight;
        });

        // Horizontal "INTERFACE".
        ctx.font = `900 ${mainSize}px ${fontStack()}`;
        try { ctx.letterSpacing = `${(mainSize * -0.02).toFixed(1)}px`; } catch (e) { /* unsupported */ }
        ctx.textAlign = 'left';
        ctx.fillText(mainWord, startX + userWidth + userGap, baselineY);

        const imageData = ctx.getImageData(0, 0, width, height).data;
        ctx.clearRect(0, 0, width, height);

        particles = [];
        const step = isMobile ? 3 : 4;
        for (let y = 0; y < height; y += step) {
            for (let x = 0; x < width; x += step) {
                const i = (y * width + x) * 4;
                if (imageData[i + 3] > 128) {
                    const color = `rgb(${imageData[i]}, ${imageData[i + 1]}, ${imageData[i + 2]})`;
                    particles.push(new Particle(x, y, color));
                }
            }
        }
    }

    function drawStatic() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach((p) => p.draw());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        rafId = requestAnimationFrame(animate);
    }

    function resize() {
        width = wrap.clientWidth;
        height = wrap.clientHeight;
        canvas.width = width;
        canvas.height = height;
        buildParticles();
        if (prefersReducedMotion) drawStatic();
    }

    function handlePointerMove(e) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    }

    function handlePointerLeave() {
        mouse.x = -9999;
        mouse.y = -9999;
    }

    let resizeTimer;
    function handleResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 120);
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('resize', handleResize);

    function start() {
        resize();
        if (!prefersReducedMotion) {
            animate();
        }
    }

    // Canvas text is painted with whatever font is available the instant
    // fillText() runs — unlike DOM text it never reflows once the real
    // webfont arrives. Wait for Hanken Grotesk so the glyphs are identical
    // on every load instead of depending on font-load timing.
    if (document.fonts && document.fonts.ready) {
        Promise.all([
            document.fonts.load('900 100px "Hanken Grotesk"'),
            document.fonts.load('700 100px "Hanken Grotesk"')
        ]).catch(function () {}).then(function () {
            return document.fonts.ready;
        }).then(start, start);
    } else {
        start();
    }
})();
