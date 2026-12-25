// ------------------------------------------------------------
// Background: a binary system emitting gravitational waves,
// drawn in the page's accent colour (set in css/style.css).
// Also: highlights the current page in the menu and fades
// content in as you scroll.
// ------------------------------------------------------------

(function () {

    const page = document.body.dataset.page || "home";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Where the binary sits on each page (fractions of the banner width/height)
    // Add an entry like  home: { x: 0.5, y: 0.4 }  to place it differently on one page.
    const POSITION = {
        default: { x: 0.80, y: 0.30 },
    };

    // Look and feel
    const ORBIT_PERIOD = 7;      // seconds per orbit
    const WAVELENGTH = 230;      // px between wave crests
    const ORBIT_RADIUS = 16;     // px
    const MAX_ALPHA = 0.20;      // strength of the waves (0–1)
    const CELL = 4;              // render resolution in px (bigger = faster, blurrier)
    const SPIN_SECONDS = 5;      // how long it spins on arrival and after each hover
    const HOVER_RADIUS = 140;    // px around the binary that count as "hovering it"
    const SLOW_DOWN = 1.2;       // seconds it takes to come gently to a stop


    // ---------- Current page in the menu ----------

    const current = page === "project" ? "fun" : page;
    document.querySelectorAll("nav a").forEach(a => {
        const name = a.getAttribute("href").replace(".html", "");
        if (name === current || (current === "home" && name === "index")) a.classList.add("active");
    });

    // On phones the menu scrolls sideways: bring the current page into view
    const activeLink = document.querySelector("nav a.active");
    const navBar = document.querySelector("nav");
    if (activeLink && navBar && navBar.scrollWidth > navBar.clientWidth) {
        navBar.scrollLeft = activeLink.offsetLeft - navBar.offsetLeft - 20;
    }


    // ---------- Gravitational-wave background ----------

    const canvas = document.createElement("canvas");
    canvas.className = "wave-bg";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");
    const field = document.createElement("canvas");     // low-resolution wave field
    const fctx = field.getContext("2d");

    function accentRGB() {
        const hex = getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#2563eb";
        const n = parseInt(hex.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    const [R, G, B] = accentRGB();
    const pos = POSITION[page] || POSITION.default;
    const omega = 2 * Math.PI / ORBIT_PERIOD;           // orbital angular frequency
    const k = 2 * Math.PI / WAVELENGTH;                 // GW wavenumber (GW freq = 2 × orbital)

    let W, H, fw, fh, image, dpr;
    let simTime = 2;             // the binary's own clock: only advances while spinning

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = document.documentElement.clientWidth;
        H = Math.min(Math.max(window.innerHeight, 560), 950);
        canvas.style.height = H + "px";
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        fw = Math.ceil(W / CELL);
        fh = Math.ceil(H / CELL);
        field.width = fw;
        field.height = fh;
        image = fctx.createImageData(fw, fh);
        draw(simTime);           // resizing clears the canvas, so redraw the current frame
    }

    function draw(t) {
        const cx = pos.x * W, cy = pos.y * H;
        const orbitPhase = omega * t;
        const data = image.data;

        // Quadrupole radiation: two-armed spiral, h ∝ cos(2(Ωt − φ) − kr) / r
        for (let j = 0; j < fh; j++) {
            const dy = j * CELL - cy;
            for (let i = 0; i < fw; i++) {
                const dx = i * CELL - cx;
                const r = Math.sqrt(dx * dx + dy * dy);
                const phi = Math.atan2(dy, dx);

                const wave = 0.5 + 0.5 * Math.cos(2 * (orbitPhase - phi) - k * r);
                const falloff = 260 / (r + 260);                         // ~1/r far away
                const nearFade = Math.min(1, Math.max(0, (r - 25) / 60)); // hide the messy centre

                const a = MAX_ALPHA * wave * wave * wave * falloff * nearFade;

                const p = 4 * (j * fw + i);
                data[p] = R; data[p + 1] = G; data[p + 2] = B;
                data[p + 3] = a * 255;
            }
        }
        fctx.putImageData(image, 0, 0);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(field, 0, 0, fw * CELL, fh * CELL);

        // The two bodies (unequal masses: the lighter one orbits further out)
        const bodies = [
            { m: 1.0, size: 6 },
            { m: 0.6, size: 4.5 },
        ];
        const mTot = bodies[0].m + bodies[1].m;
        bodies.forEach((b, idx) => {
            const dist = 2 * ORBIT_RADIUS * (mTot - b.m) / mTot;
            const ang = orbitPhase + idx * Math.PI;
            const x = cx + dist * Math.cos(ang);
            const y = cy + dist * Math.sin(ang);

            const glow = ctx.createRadialGradient(x, y, 0, x, y, b.size * 4);
            glow.addColorStop(0, `rgba(${R},${G},${B},0.35)`);
            glow.addColorStop(1, `rgba(${R},${G},${B},0)`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(x, y, b.size * 4, 0, 2 * Math.PI);
            ctx.fill();

            ctx.fillStyle = `rgba(${R},${G},${B},0.85)`;
            ctx.beginPath();
            ctx.arc(x, y, b.size, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    resize();
    window.addEventListener("resize", resize);

    // Spin for SPIN_SECONDS, then slow down and stop. Hovering (or tapping)
    // near the binary spins it again for another SPIN_SECONDS.
    if (!reduceMotion) {
        let spinUntil = performance.now() + SPIN_SECONDS * 1000;
        let last = null;
        let running = false;

        const speedAt = now => {
            const left = (spinUntil - now) / 1000;      // seconds of spinning left
            if (left >= 0) return 1;
            return Math.max(0, 1 + left / SLOW_DOWN);   // ease down to 0
        };

        const loop = now => {
            const speed = speedAt(now);
            if (last !== null) simTime += speed * (now - last) / 1000;
            last = now;

            if (window.scrollY < H) draw(simTime);      // skip drawing when scrolled past

            if (speed > 0) {
                requestAnimationFrame(loop);
            } else {
                running = false;                        // stopped: no more work until hovered
                last = null;
            }
        };

        const spin = () => {
            spinUntil = performance.now() + SPIN_SECONDS * 1000;
            if (!running) {
                running = true;
                requestAnimationFrame(loop);
            }
        };

        const nearBinary = e => {
            const dx = e.pageX - pos.x * W;
            const dy = e.pageY - pos.y * H;
            return dx * dx + dy * dy < HOVER_RADIUS * HOVER_RADIUS;
        };

        document.addEventListener("pointermove", e => { if (nearBinary(e)) spin(); });
        document.addEventListener("pointerdown", e => { if (nearBinary(e)) spin(); });

        spin();
    }


    // ---------- Fade content in on scroll ----------

    if (!reduceMotion && "IntersectionObserver" in window) {
        const targets = document.querySelectorAll(
            ".timeline-item, .news-item, .publication, .research-card, " +
            ".fun-card, .gallery-item, .latest-item, .prose > *"
        );

        const observer = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add("visible");
                    observer.unobserve(e.target);
                }
            });
        }, { rootMargin: "0px 0px -40px 0px" });

        targets.forEach(el => {
            el.classList.add("reveal");
            observer.observe(el);
        });
    }

})();
