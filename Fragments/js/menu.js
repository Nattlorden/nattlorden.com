const sectionLabels = {
  sv: {
    carro: "Carolines/Gränsland",
    nattlorden: "Nattlorden",
    nattis_elidor: "Elidor",
    nattis_lisa: "En lisa för själen",
    nattis_familj: "Familj",
    nattis_halloween: "Halloween",
    nattis_politik: "Politik",
    croonlius: "Croonlius",
    khellendros: "Khellendros",
    disir: "Dísir",
    rappa: "Rappa på,",
        other: "Övrigt"
  },
  en: {
    carro: "Caroline's/Gränsland",
    nattlorden: "Nattlorden",
    nattis_elidor: "Elidor",
    nattis_lisa: "A Lisa for the Soul", 
    nattis_familj: "Family",
    nattis_halloween: "Halloween",
    nattis_politik: "Politics",
    croonlius: "Croonlius",
       khellendros: "Khellendros",
       disir: "Dísir",
       rappa: "Rappa på,",    
    other: "Other"
  }
};

const backArrows = {
    nattlorden: "assets/ui/back-arrow.png",
    nattis_elidor: "assets/ui/back-arrow.png",  
    nattis_lisa: "assets/ui/back-arrow.png",
    nattis_familj: "assets/ui/back-arrow.png",
    nattis_halloween: "assets/ui/back-arrow.png",
    nattis_politik: "assets/ui/back-arrow.png",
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
  nattis_elidor: {
    title: "Elidor",
    tagline: "En femspårs mini-LP baserad på en bok som betytt mycket för mig",
    headerClass: "header-nattis_elidor"
  },
  nattis_lisa: {
    title: "En lisa för själen",
    tagline: "En samling av tankar och känslor",
    headerClass: "header-nattis_lisa"
  },
  nattis_familj: {
    title: "Familj",
    tagline: "En samling om familjen - tankar och känslor",
    headerClass: "header-nattis_familj"
  },
  nattis_halloween: {
    title: "Halloween",
    tagline: "En speciell högtid som kommit att betyda mycket för oss alla",
    headerClass: "header-nattis_halloween"
  },
  nattis_politik: {
    title: "Politik",
    tagline: "Historia, samhälle och politik",
    headerClass: "header-nattis_politik"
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
      nattis_elidor: {
        title: "Elidor",
        tagline: "A five-track mini-LP based on a book that has meant a lot to me",
        headerClass: "header-nattis_elidor"
      },
      nattis_lisa: {
        title: "A Lisa for the Soul",
        tagline: "A collection of thoughts and feelings",
        headerClass: "header-nattis_lisa"
      },
      nattis_familj: {
        title: "Family",
        tagline: "A collection about the family - thoughts and feelings",
        headerClass: "header-nattis_familj"
      },
      nattis_halloween: {
        title: "Halloween",
        tagline: "A special holiday that has come to mean a lot to us all",
        headerClass: "header-nattis_halloween"
      },
      nattis_politik: {
        title: "Politik",
        tagline: "History, society, and politics",
        headerClass: "header-nattis_politik"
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
  { section: "carro", image: "assets/covers/Saknad 1200.jpg" },
  { section: "croonlius", image: "assets/covers/Inside the amber smoke.jpg" },
  { section: "disir", image: "assets/covers/Marie Celeste 1200.jpg" },
  { section: "nattis_elidor", image: "assets/covers/Elidor 3k 2.jpg" },
  { section: "nattis_lisa", image: "assets/covers/Farväl 3k.jpg" },
  { section: "nattis_familj", image: "assets/covers/Yule 3k.jpg" },
  { section: "nattis_halloween", image: "assets/covers/Spiderfell Manor 3k.jpg" },
  { section: "nattis_politik", image: "assets/covers/cry a river 1200.jpg" },
  { section: "khellendros", image: "assets/covers/Khellendros.jpg" },
  { section: "nattlorden", image: "assets/covers/Moonlight moves 1200.jpg" },
    { section: "rappa", image: "assets/covers/Rappa på Skånetrafiken 1200.jpg" },
  { section: "other", image: "assets/covers/malmo.jpg" }
];
