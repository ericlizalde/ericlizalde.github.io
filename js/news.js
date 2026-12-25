const news = [
    {
        date: "2026-10-01",
        title: "Starting PhD at Imperial College London",
        text: "Officially started my PhD at Imperial College London :)",
        photos: [
            "images/imperial_queen_tower.jpg",
            "images/imperial_me.jpg"
        ]
    },
    {
        date: "2026-07-24",
        title: "Graduated from University of Cambridge with a Master In Advanced Studies in Mathematics (Theoretical Physics)",
        text: "Received the highest qualification (Distinction) and the Emmanuel College Exam Prize. Very special day with friends and family.",
        photos: [
            "images/graduacion_emma.jpg",
            "images/graduacion_entrega.jpg",
        ]
    },
    {
        date: "2026-07-09",
        title: "Received the la Caixa Postgraduate Fellowship",
        text: "I attended the fellowship ceremony at CaixaForum Madrid to receive the diplom from H. M. The King of Spain.",
        link: "https://becarios.fundacionlacaixa.org/en/web/guest/stories/ceremonia-posgrado-2026?srh=9",
        // List as many pictures as you like; leave [] for no carousel.
        photos: [
            "images/laCaixa_rey.jpg",
            "images/laCaixa_todos.jpg",
        ],
    },
    {
        date: "2026-06-01",
        title: "Awarded the Premi de la Societat Catalana de Física",
        text: "Received the runner-up prize for my undergraduate thesis.",
        link: "https://www.uab.cat/ca/ciencies/noticies/20260430/estudiants-facultat-ciencies-guardonats-premis-sant-jordi-de-iec",
        photos: [
            "images/premis_sant_jordi.jpg",
        ],
    }
];

// Newest first, so both pages are ordered by date regardless of the order above
news.sort((a, b) => b.date.localeCompare(a.date));

const SLIDE_INTERVAL_MS = 5000; // time each picture stays on screen

const newsList = document.getElementById("news-list");     // News page
const latestList = document.getElementById("latest-list"); // Home page
const LATEST_COUNT = 3;

function carouselHTML(photos, alt) {
    if (!photos || photos.length === 0) return "";

    const slides = photos.map((src, i) =>
        `<img src="${src}" alt="${alt}" class="${i === 0 ? "active" : ""}" loading="lazy">`
    ).join("");

    const controls = photos.length > 1 ? `
        <button class="carousel-btn prev" aria-label="Previous photo">‹</button>
        <button class="carousel-btn next" aria-label="Next photo">›</button>
        <div class="carousel-dots">
            ${photos.map((_, i) =>
                `<button class="${i === 0 ? "active" : ""}" aria-label="Photo ${i + 1}"></button>`
            ).join("")}
        </div>` : "";

    return `<div class="news-carousel">${slides}${controls}</div>`;
}

function startCarousel(carousel) {
    const slides = carousel.querySelectorAll("img");
    const dots = carousel.querySelectorAll(".carousel-dots button");
    if (slides.length < 2) return;

    let current = 0;
    let timer;

    const show = i => {
        slides[current].classList.remove("active");
        dots[current].classList.remove("active");
        current = (i + slides.length) % slides.length;
        slides[current].classList.add("active");
        dots[current].classList.add("active");
    };

    const play = () => { clearInterval(timer); timer = setInterval(() => show(current + 1), SLIDE_INTERVAL_MS); };
    const pause = () => clearInterval(timer);

    carousel.querySelector(".prev").addEventListener("click", () => { show(current - 1); play(); });
    carousel.querySelector(".next").addEventListener("click", () => { show(current + 1); play(); });
    dots.forEach((dot, i) => dot.addEventListener("click", () => { show(i); play(); }));

    carousel.addEventListener("mouseenter", pause);
    carousel.addEventListener("mouseleave", play);

    play();
}

if (newsList) news.forEach(item => {

    const article = document.createElement("article");

    article.classList.add("news-item");
    if (item.photos && item.photos.length) article.classList.add("has-photos");

    article.innerHTML = `
        <div class="news-date">
            ${item.date}
        </div>

        <div class="news-content">
            <h2>${item.title}</h2>

            <p>${item.text}</p>

            ${item.link
                ? `<a href="${item.link}" target="_blank">Read more ↗</a>`
                : ""
            }
        </div>

        ${carouselHTML(item.photos, item.title)}
    `;

    newsList.appendChild(article);

    const carousel = article.querySelector(".news-carousel");
    if (carousel) startCarousel(carousel);
});

// "Jul 2026" style date for the home page
function shortDate(iso) {
    const [y, m] = iso.split("-").map(Number);
    return new Date(y, m - 1).toLocaleString("en-GB", { month: "short", year: "numeric" });
}

if (latestList) news.slice(0, LATEST_COUNT).forEach(item => {

    const article = document.createElement("article");
    article.classList.add("latest-item");

    article.innerHTML = `
        <div class="latest-date">
            ${shortDate(item.date)}
        </div>

        <div class="latest-content">
            <h3>${item.title}</h3>

            <p>${item.text}</p>
        </div>
    `;

    latestList.appendChild(article);
});
