const items = [
  // --- Articles ---
    {
        year: 2026,
        type: "Article contribution",
        title: "Small-scale priors for large-scale cosmology: the case of \\(b_\\phi\\)",
        authors: "Mathilde Pinon, Raul E. Angulo, Sergio Contreras, Azadeh Moradinezhad Dizgah",
        description: "This was the continuation of my internship at Donostia International Physics Center",
        pdf: "https://arxiv.org/abs/2611.34212",      // add link when available
    },  
  // --- Theses ---
    {
        year: 2025,
        type: "Thesis",
        title: "Searching for gravitational waves through the libration motion of satellites",
        authors: "under the supervision of Dr. Diego Blas",
        venue: "BSc Thesis in Physics, Autonomous University of Barcelona",
        description: "",
        pdf: "files/docs/BSc_phys_thesis_Eric-Lizalde.pdf",      // add link when available
        slides: "",
    },
    {
        year: 2025,
        type: "Thesis",
        title: "Splitting of separatrices: a route to chaos in near-integrable Hamiltonian systems",
        authors: "under the supervision of Dr. Joan Torregrosa and Dr. J. Tomás Lázaro",
        venue: "BSc Thesis in Mathematics, Autonomous University of Barcelona",
        description: "",
        pdf: "files/docs/BSc_math_thesis_Eric-Lizalde.pdf",
    },
    {
        year: 2026,
        type: "Thesis",
        title: "Primordial Gravitational Waves",
        authors: "under the supervision of Dr. Paul Shellard",
        venue: "Master of Advanced Study in Theoretical Physics (Part III), University of Cambridge",
        description: "",
        pdf: "files/docs/MASt_essay_Eric-Lizalde.pdf",
    },

    // --- Posters ---
    {
        year: 2025,
        type: "Poster",
        title: "Neutron Star parameter inference with AI. Constraining magnetars’ orientation in space from X-ray pulse profiles",
        authors: "E. Lizalde, C. Pardo Araujo, D. De Grandis, N. Rea, D. Viganó, F. Coti Zelati, A. Marino (ICE-CSIC), S. Ascenzi (GSSI)",
        venue: "7th IEEC Forum, Barcelona",
        description: "",
        pdf: "files/docs/IEEC_poster_Eric-Lizalde.pdf",      // poster PDF
    },

    // --- Outreach / divulgation ---
    {
        year: 2024,
        type: "Outreach",
        title: "Quina relació hi ha entre la música, la cara oculta de la Lluna i les ones gravitacionals?",
        authors: "",
        venue: "Revista de Física de la Societat Catalana de Física",
        description: "Short article in Catalan for the general public on my BSc thesis, awarded the runner-up prize of best physics project by the Institute of Catalan Studies (IEC).",
        pdf: "files/docs/IEC_outreach_GW_Eric-Lizalde.pdf"
    }
];

const publicationList = document.getElementById("publication-list");

items
  .sort((a, b) => b.year - a.year) // newest first
  .forEach(item => {
    const article = document.createElement("article");
    article.classList.add("publication");

    article.innerHTML = `
      <div class="publication-year">
        ${item.year}
      </div>

      <div class="publication-main">
        <p class="publication-type">${item.type}</p>

        <h2>${item.title}</h2>

        ${item.venue ? `<p class="venue">${item.venue}</p>` : ""}

        ${item.authors ? `<p class="authors">${item.authors}</p>` : ""}

        

        ${item.description
          ? `<p class="publication-description">${item.description}</p>`
          : ""}

        <div class="publication-links">
          ${item.arxiv ? `<a href="${item.arxiv}" target="_blank">arXiv ↗</a>` : ""}
          ${item.pdf ? `<a href="${item.pdf}" target="_blank">PDF ↗</a>` : ""}
          ${item.code ? `<a href="${item.code}" target="_blank">Code ↗</a>` : ""}
          ${item.slides ? `<a href="${item.slides}" target="_blank">Slides ↗</a>` : ""}
          ${item.video ? `<a href="${item.video}" target="_blank">Video ↗</a>` : ""}
        </div>
      </div>
    `;

    publicationList.appendChild(article);
  });