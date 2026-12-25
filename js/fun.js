// ------------------------------------------------------------
// FUN PROJECTS
// Each project becomes a card on fun.html. Clicking it opens
// project.html?id=<id>, which shows all its photos with captions.
//
//   id:          short name used in the link (letters, numbers, dashes)
//   title:       shown on the card and the project page
//   description: one or two sentences
//   cover:       picture for the card, or "collage" for an automatic collage
//                of the project's photos (up to 9). Empty = first photo.
//   photos:      list of { src, caption }
// ------------------------------------------------------------

const projects = [
    {
        id: "optical-phenomena",
        title: "Optical phenomena",
        description: "Halos, rainbows, glories and other phenomena that I have managed to photograph.",
        cover: "",
        photos: [
            {
                src: "images/fun/optical-pheno/gloria.jpg",
                caption: "Picture of a glory from an airplane on my way to London"
            },
            {
                src: "images/fun/optical-pheno/gafas.jpg",
                caption: "Transparent objects can also create shadows! (I'm short-sighted and easily distracted)"
            },
            {
                src: "images/fun/optical-pheno/DVD.jpg",
                caption: "Just beautiful colours from a CD."
            },
            {
                src: "images/fun/optical-pheno/Aceite_charco.jpg",
                caption: "Rainbow in Budapest, Hungary"
            },
            {
                src: "images/fun/optical-pheno/eclipse_sol2.jpg",
                caption: "Total solar eclipse (12/08/26) in Lleida, Spain."
            },
            {
                src: "images/fun/optical-pheno/Grenoble_halo.jpg",
                caption: "Hiking in Grenoble, France."
            },
            {
                src: "images/fun/optical-pheno/saturn_prades.jpg",
                caption: "Very low-quality picture of Saturn in Prades, Spain."
            },
            {
                src: "images/fun/optical-pheno/moon_bcn.jpg",
                caption: "The Moon in Barcelona (taken with iPhone)."
            },
            {
                src: "images/fun/optical-pheno/moon_halo.jpg",
                caption: "Moon halo (Barcelona)"
            },
            {
                src: "images/fun/optical-pheno/moon_cloud.jpg",
                caption: "Supermoon in Barcelona (23/12/2026)"
            },
        ],
    },
    {
        id: "places",
        title: "Nature",
        description: "Places I have enjoyed a lot and I recommend",
        cover: "",
        photos: [
            {
                src: "images/fun/photography/LesDeuxAlpes.jpg",
                caption: "Les Deux Alpes 3400 m."
            },
            {
                src: "images/fun/photography/Chamrousse.jpg",
                caption: "Chamrousse"
            },
        ],
    },
];


// ------------------------------------------------------------
// Rendering (no need to edit below)
// ------------------------------------------------------------

const coverOf = p => p.cover || (p.photos[0] && p.photos[0].src) || "";

// Collage cover: up to 9 photos in a grid; the first photo grows to fill any gap
function collageHTML(p) {
    const photos = p.photos.slice(0, 9);
    const n = photos.length;
    if (n === 0) return "";

    const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const firstSpan = 1 + (cols * rows - n); // rows taken by the first photo

    const tiles = photos.map((photo, i) =>
        `<img src="${photo.src}" alt="" loading="lazy"${i === 0 && firstSpan > 1 ? ` style="grid-row: span ${firstSpan}"` : ""}>`
    ).join("");

    return `<div class="collage" style="grid-template-columns: repeat(${cols}, 1fr); grid-template-rows: repeat(${rows}, 1fr)">${tiles}</div>`;
}

// Grid of projects (fun.html)
const funGrid = document.getElementById("fun-grid");

if (funGrid) projects.forEach(p => {
    const card = document.createElement("a");
    card.className = "fun-card";
    card.href = `project.html?id=${encodeURIComponent(p.id)}`;

    const cover = coverOf(p);
    const count = p.photos.length;

    card.innerHTML = `
        <div class="fun-card-image">
            ${cover === "collage"
                ? collageHTML(p)
                : cover ? `<img src="${cover}" alt="${p.title}" loading="lazy">` : ""}
        </div>
        <div class="fun-card-body">
            <h2>${p.title}</h2>
            <p>${p.description}</p>
            <span class="fun-card-count">${count ? `${count} photo${count > 1 ? "s" : ""} →` : "Coming soon"}</span>
        </div>
    `;
    funGrid.appendChild(card);
});

// Single project gallery (project.html)
const gallery = document.getElementById("gallery");

if (gallery) {
    const id = new URLSearchParams(location.search).get("id");
    const project = projects.find(p => p.id === id);

    const titleEl = document.getElementById("project-title");
    const descEl = document.getElementById("project-description");

    if (!project) {
        titleEl.textContent = "Project not found";
        descEl.innerHTML = `<a href="fun.html">← Back to all projects</a>`;
    } else {
        document.title = `${project.title} | Eric Lizalde`;
        titleEl.textContent = project.title;
        descEl.textContent = project.description;

        if (project.photos.length === 0) {
            gallery.innerHTML = `<p class="gallery-empty">Photos coming soon.</p>`;
        }

        project.photos.forEach((photo, i) => {
            const fig = document.createElement("figure");
            fig.className = "gallery-item";
            fig.innerHTML = `
                <button class="gallery-thumb" aria-label="Open photo">
                    <img src="${photo.src}" alt="${photo.caption || project.title}" loading="lazy">
                </button>
                ${photo.caption ? `<figcaption>${photo.caption}</figcaption>` : ""}
            `;
            fig.querySelector("button").addEventListener("click", () => openLightbox(i));
            gallery.appendChild(fig);
        });

        // Lightbox: click a photo to see it large; arrows / Esc to navigate
        const box = document.getElementById("lightbox");
        const boxImg = box.querySelector("img");
        const boxCap = box.querySelector("figcaption");
        let current = 0;

        const show = i => {
            current = (i + project.photos.length) % project.photos.length;
            const photo = project.photos[current];
            boxImg.src = photo.src;
            boxImg.alt = photo.caption || project.title;
            boxCap.textContent = photo.caption || "";
        };

        function openLightbox(i) {
            show(i);
            box.classList.add("open");
            document.body.style.overflow = "hidden";
        }

        const close = () => {
            box.classList.remove("open");
            document.body.style.overflow = "";
        };

        box.querySelector(".lightbox-close").addEventListener("click", close);
        box.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
        box.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
        box.addEventListener("click", e => { if (e.target === box) close(); });

        document.addEventListener("keydown", e => {
            if (!box.classList.contains("open")) return;
            if (e.key === "Escape") close();
            if (e.key === "ArrowLeft") show(current - 1);
            if (e.key === "ArrowRight") show(current + 1);
        });
    }
}
