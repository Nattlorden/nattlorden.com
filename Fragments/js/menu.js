const sectionLabels = {
  sv: {
   
    nattlorden: "Nattlorden",
    croonlius: "Croonlius",
    khellendros: "Khellendros",
    disir: "Dísir",
    rappa: "Rappa på,",
    carro: "Carolines",
    other: "Övrigt"
  },
  en: {
    nattlorden: "Nattlorden",
    croonlius: "Croonlius",
       khellendros: "Khellendros",
       disir: "Dísir",
       rappa: "Rappa på,",
    carro: "Caroline's",
    other: "Other"
  }
};

const backArrows = {
  nattlorden: "assets/ui/back-arrow.png",
  croonlius: "assets/ui/Not_pil.png",
  khellendros: "assets/ui/Khellendrospil.png",
  disir: "assets/ui/Neonpil.png",
  rappa: "assets/ui/normalpil.png",
  carro: "assets/ui/normalpil.png",
  other: "assets/ui/normalpil.png"
};

const siteMeta = {
  sv: {
    missingTitle: "Saknas",
    missingText: "Innehåll kommer senare.",
    placeholder: "Stubbinnehåll. Här kan det senare läggas in fler textblock, bilder, ljudspelare, citat eller länkar.",

    sections: {
  nattlorden: {
    title: "Nattlorden",
    tagline: "Fragment, skuggor och sådant som vägrade passa in",
    headerClass: "header-nattlorden"
  },
  croonlius: {
    title: "Croonlius",
    tagline: "Rök, sammet och gamla rum med sena refränger",
    headerClass: "header-croonlius"
  },
  khellendros: {
    title: "Khellendros",
    tagline: "Minnet av spelvärldar, syntar och ouppfyllda teman",
    headerClass: "header-khellendros"
  },
  disir: {
    title: "Dísir",
    tagline: "Kvinnliga gudomliga väsen, sångfåglar av varierat slag",
    headerClass: "header-hifi"
  },
  rappa: {
    title: "Rappa på,",
    tagline: "En samling upprördheter",
    headerClass: "header-rappa"
  },
  carro: {
    title: "Carolines",
    tagline: "En samling av Carolines tankar",
    headerClass: "header-carro"
  },
  other: {
    title: "*",
    tagline: "Det övriga. Det envisa. Det användbara.",
    headerClass: "header-other"
  }
}


  },

  en: {
    missingTitle: "Missing",
    missingText: "Content will be added later.",
    placeholder: "Placeholder content. Here there can later be added more text blocks, images, audio players, quotes or links.",

    sections: {
      nattlorden: {
        title: "Nattlorden",
        tagline: "Fragments, shadows, and what refused to fit elsewhere",
        headerClass: "header-nattlorden"
      },
      croonlius: {
        title: "Croonlius",
        tagline: "Smoke, velvet, and late refrains in old rooms",
        headerClass: "header-croonlius"
      },
      khellendros: {
        title: "Khellendros",
        tagline: "Memory of game worlds, synths, and unfinished themes",
        headerClass: "header-khellendros"
      },
      disir: {
        title: "Dísir",
        tagline: "Female divine beings, songbird of varying kinds",
        headerClass: "header-hifi"
      },
      rappa: {
        title: "Rappa på,",
        tagline: "Collection of annoyances",
        headerClass: "header-rappa"
      },
      carro: {
        title: "Caroline's",
        tagline: "A collection of Caroline's thoughts",
        headerClass: "header-carro"
      },
      other: {
        title: `*`,
        tagline: "The miscellaneous. The stubborn. The useful.",
        headerClass: "header-other"
      }
    }
  }
};

// Ett kort per rad, i visningsordning. image är relativ till Fragments index.html.
// En grupp kan få title: { sv: "...", en: "..." } och pages: ["sidnyckel", ...].
// Gruppen utan pages samlar sektionens övriga sidor, även nytillkomna.
const fragmentGroups = [
  { section: "nattlorden", image: "assets/covers/Spiderfell Manor 3k.jpg" },
  { section: "croonlius", image: "assets/covers/Inside the amber smoke.jpg" },
  { section: "khellendros", image: "assets/covers/Khellendros.jpg" },
  { section: "disir", image: "assets/covers/Marie Celeste 1200.jpg" },
  { section: "rappa", image: "assets/covers/Rappa på Skånetrafiken 1200.jpg" },
  { section: "carro", image: "assets/covers/Saknad 1200.jpg" },
  { section: "other", image: "assets/ui/normalpil.png" }
];
