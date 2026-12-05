let lang = "sv";
let currentSection = "fragments";
let currentPage = "overview";


function getContent() {
  return lang === "sv" ? contentSV : contentEN;
}


function getSections() {
  return ["fragments", ...Object.keys(getContent())];
}


function getPages(sectionKey) {
  if (sectionKey === "fragments") return ["overview", ...fragmentGroups.map(groupKey)];
  const content = getContent();

  if (!content[sectionKey]) {
    return [];
  }

  return Object.keys(content[sectionKey]);
}


function getPage(sectionKey, pageKey) {
  const content = getContent();

  return content?.[sectionKey]?.[pageKey] || null;
}


function ensureValidState() {
  const sections = getSections();

  if (!sections.length) {
    currentSection = "";
    currentPage = "";
    return;
  }

  if (!sections.includes(currentSection)) {
    currentSection = sections[0];
  }

  const pages = getPages(currentSection);

  if (!pages.length) {
    currentPage = "";
    return;
  }

  if (!pages.includes(currentPage)) {
    currentPage = pages[0];
  }
}


function updateLanguageButtons() {
  const btnSV = document.getElementById("btn-sv");
  const btnEN = document.getElementById("btn-en");

  if (!btnSV || !btnEN) {
    return;
  }

  btnSV.classList.toggle("active", lang === "sv");
  btnEN.classList.toggle("active", lang === "en");
}


function updateTagline() {
  const tagline = document.getElementById("tagline");
  const title = document.getElementById("siteTitle");
  const meta = siteMeta?.[lang]?.sections?.[currentSection];

  if (tagline) {
    tagline.textContent = meta?.tagline || "";
  }

  if (title) {
    title.textContent = meta?.title || "Fragments";
  }

  document.documentElement.lang = lang;
}


function updateTheme() {
  if (!currentSection) {
    document.body.removeAttribute("data-theme");
    return;
  }

  document.body.dataset.theme = currentSection;
}


function updateHeaderStyle() {
  const header = document.getElementById("siteHeader");

  if (!header) {
    return;
  }

  header.className = "site-header";

  const meta = siteMeta?.[lang]?.sections?.[currentSection];

  if (meta?.headerClass) {
    header.classList.add(meta.headerClass);
  }
}

function setBackArrow(section) {
  const arrow = document.getElementById("backArrow");

  arrow.src =
    backArrows[section] ??
    "assets/ui/back-arrow.png";
}


function groupForPage(section, page) {
  const groups = fragmentGroups.filter(group => group.section === section);
  return groups.find(group => group.pages?.includes(page)) ||
    groups.find(group => !group.pages);
}

function pagesForGroup(group) {
  const visible = getVisiblePages(group.section);
  return (group.pages || visible).filter(key =>
    visible.includes(key) && groupForPage(group.section, key) === group
  );
}

function groupKey(group) {
  return group.id || (group.pages ? group.section + "-" + group.pages[0] : group.section);
}

function overviewGroup() {
  const available = fragmentGroups.filter(group =>
    isSectionVisible(group.section) && pagesForGroup(group).length
  );
  return available.find(group => groupKey(group) === currentPage) ||
    available.find(group => group.section === "nattlorden" && !group.pages) ||
    available[0];
}

function markSelectedCard() {
  const group = overviewGroup();
  for (const link of document.querySelectorAll("#content .card a[data-page]")) {
    if (group && link.dataset.page === groupKey(group)) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function renderLocalTopMenu() {
  const menu = document.getElementById("topMenu");
  if (!menu) return;
  menu.hidden = currentSection === "fragments" &&
    (!mobileMedia.matches || currentPage === "overview");
  const group = groupForPage(currentSection, currentPage);
  const target = group && !mobileMedia.matches ? groupKey(group) : "overview";
  menu.innerHTML = menu.hidden ? "" :
    `<a class="top-menu-item" href="#fragments/${target}" data-section="fragments" data-page="${target}">&larr; Fragments</a>`;
}

function renderFragmentsOverview() {
  const cards = [];
  for (const group of fragmentGroups) {
    if (!isSectionVisible(group.section)) continue;
    const [page] = pagesForGroup(group);
    if (!page) continue;
    cards.push({
      section: "fragments",
      page: groupKey(group),
      image: group.image,
      title: group.title?.[lang] || sectionLabels[lang][group.section]
    });
  }
  return renderCardGrid(cards, 4);
}

function renderSideMenu() {
  const sideMenu = document.getElementById("sideMenu");

  if (!sideMenu) {
    return;
  }

  sideMenu.innerHTML = "";

  const overview = currentSection === "fragments";
  const group = overview ? overviewGroup() : groupForPage(currentSection, currentPage);
  if (overview && !group) return;
  const section = group?.section || currentSection;
  const pages = group ? pagesForGroup(group) : getVisiblePages(currentSection);

  pages.forEach(pageKey => {
    const page = getPage(section, pageKey);

    if (!page) {
      return;
    }

    const item = document.createElement("div");
    item.className = "side-menu-item";
    item.textContent =
      page.menuTitle ||
      page.title ||
      pageKey;

    if (!overview && pageKey === currentPage) {
      item.classList.add("active");
    }

    item.onclick = function () {
      navigateTo(
        section,
        pageKey
      );
    };

    sideMenu.appendChild(item);
  });
}


function renderContent() {
  const main = document.getElementById("content");

  if (!main) {
    return;
  }

  if (currentSection === "fragments") {
    main.innerHTML = renderFragmentsOverview();
    markSelectedCard();
    return;
  }

  const page = getPage(
    currentSection,
    currentPage
  );

  if (!page) {
    main.innerHTML = `
      <h2>${siteMeta?.[lang]?.missingTitle || "Saknas"}</h2>
      <p>${siteMeta?.[lang]?.missingText || "Innehåll kommer senare."}</p>
    `;
    return;
  }

  let html = `
    ${document.getElementById("sideMenu")?.childElementCount > 1 ? getMobileMenuButtonHtml() : ""}
    <h2>${page.title || ""}</h2>
  `;

  if (page.blocks && page.blocks.length > 0) {
    page.blocks.forEach(block => {

      if (block.type === "text") {
        html += `
          <div class="text-block">
            ${block.content || ""}
          </div>
        `;
      }

      if (block.type === "image") {
        const imageSize =
          block.size
            ? `image-${block.size}`
            : "image-full";

        html += `
          <figure class="image-block ${imageSize}">
            <img src="${block.src}" alt="${block.alt || ""}">
            ${block.caption ? `<figcaption>${block.caption}</figcaption>` : ""}
          </figure>
        `;
      }

      if (block.type === "divider") {
        html += `<hr>`;
      }
    });
  } else {

    if (page.text) {
      html += `
        <div class="text-block">
          ${page.text}
        </div>
      `;
    }

    if (page.images && page.images.length > 0) {
      html += `<div class="image-gallery">`;

      page.images.forEach(src => {
        html += `<img src="${src}" alt="">`;
      });

      html += `</div>`;
    }
  }

  if (page.showPlaceholder !== false) {
    html += `
      <div class="placeholder-box">
        ${siteMeta?.[lang]?.placeholder || ""}
      </div>
    `;
  }

  main.innerHTML = html;
}


function renderAll() {
  ensureValidState();
  updateLanguageButtons();
  updateTagline();
  updateTheme();
  updateHeaderStyle();
  setBackArrow(currentSection);
  renderTopMenu();
  renderSideMenu();
  renderContent();
  syncFragmentsView();
}

function syncFragmentsView() {
  if (currentSection === "fragments") {
    mobileView = currentPage === "overview" ? "content" : "menu";
  }
  updateMobileView();
}


function setLang(newLang) {
  lang = newLang;
  renderAll();
}


document.addEventListener("click", function (e) {
  const link = e.target.closest(
    "a[data-section][data-page]"
  );

  if (!link || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
    return;
  }

  e.preventDefault();

  const { section, page } = link.dataset;
  if (!mobileMedia.matches && section === "fragments" && currentSection === "fragments") {
    currentPage = page;
    renderSideMenu();
    markSelectedCard();
    updateRouteInUrl();
    return;
  }
  navigateTo(section, page);
});


// Gör startsidan till den första historikposten även vid besök utan hash.
if (!window.location.hash) {
  history.replaceState(null, "", "#fragments/overview");
}

// Markera de faktiska layoutkolumnerna även om menyerna ligger i wrappers.
const side = document.getElementById("sideMenu");
const mainContent = document.getElementById("content");
if (side && mainContent) {
  let column = side;
  while (column.parentElement && !column.parentElement.contains(mainContent)) {
    column = column.parentElement;
  }
  if (!column.contains(mainContent) && !mainContent.contains(column)) {
    column.classList.add("fragments-side-column");
    const layout = column.parentElement;
    layout.classList.add("fragments-layout");
    let contentColumn = mainContent;
    while (contentColumn.parentElement !== layout) {
      contentColumn = contentColumn.parentElement;
    }
    contentColumn.classList.add("fragments-content-column");
  }
}

mobileMedia.addEventListener("change", () => {
  renderLocalTopMenu();
  syncFragmentsView();
});

initCommonNavigation();