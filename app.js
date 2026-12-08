/* Controlador compartilhado para Início, Modelos (2000), Carta de Apresentação e ATS */
(function () {
  "use strict";

  const {
    TEMPLATES,
    CATEGORIES,
    LAYOUTS,
    PALETTES,
    SAMPLE_PROFILES,
    COVER_LETTER_TEMPLATES,
    PHRASE_BANK,
    getTemplateById
  } = window.NexoData;

  const {
    loadResumeState,
    loadCoverState,
    saveCoverState,
    renderResumeHTML,
    renderCoverLetterHTML,
    evaluateResumeATS,
    escapeHTML
  } = window.NexoRenderer;

  const page = document.body.dataset.page;

  // 9. PWA: registra o service worker em qualquer página que carrega app.js
  if ("serviceWorker" in navigator && !location.protocol.startsWith("file")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  // 6. TOGGLE DE TEMA (toda página que carrega app.js)
  const THEME_KEY = "nexo_theme";
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem(THEME_KEY) || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  rootEl.setAttribute("data-theme", savedTheme);

  function initThemeToggle() {
    const toggleBtn = document.getElementById("theme-toggle");
    if (!toggleBtn) return;
    toggleBtn.addEventListener("click", () => {
      const next = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      rootEl.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    });
  }
  initThemeToggle();

  // Cabeçalho fixo com separação no scroll e menu móvel
  const header = document.getElementById("site-header");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (header && header.classList.contains("header-hero")) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(open));
    });
  }

  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
  }

  // 1. PÁGINA INICIAL: Bancada interativa (estilos + paletas ao vivo), vitrine preguiçosa,
  //    banner de retomada, comparador, atalho de vaga e compartilhamento via link
  if (page === "home") {
    const mount = document.getElementById("hero-preview-mount");
    const nameEl = document.getElementById("hero-tpl-name");
    const descEl = document.getElementById("hero-tpl-desc");
    const inspEl = document.getElementById("hero-tpl-insp");
    const colsEl = document.getElementById("hero-tpl-cols");
    const atsEl = document.getElementById("hero-tpl-ats");
    const catEl = document.getElementById("hero-tpl-cat");
    const useBtn = document.getElementById("hero-use-tpl");
    const paletteDotsWrap = document.getElementById("hero-palette-dots");

    // Estado do currículo local (para banner de retomada + comparador + share)
    const localState = loadResumeState();
    const localTpl = getTemplateById(localState.templateId);
    const hasLocal = !!(localState.name && localState.name !== "Seu Nome Completo");

    // 3. BANNER DE RETOMADA
    const banner = document.getElementById("resume-banner");
    const bannerText = document.getElementById("resume-banner-text");
    const bannerClose = document.getElementById("resume-banner-close");
    const bannerDismissed = sessionStorage.getItem("nexo_banner_dismissed");
    if (banner && bannerText && hasLocal && !bannerDismissed) {
      bannerText.textContent = `Continuar como ${localState.name}${localState.role ? " — " + localState.role : ""} (modelo ${localTpl.name})`;
      banner.hidden = false;
      if (bannerClose) bannerClose.addEventListener("click", () => {
        banner.hidden = true;
        sessionStorage.setItem("nexo_banner_dismissed", "1");
      });
    }

    const tabBtns = document.querySelectorAll("#hero-style-tabs button");
    let currentHeroBaseId = tabBtns[0].dataset.heroTpl;
    let currentHeroPalette = "cobalto";

    function resolveHeroTpl(baseId, paletteId) {
      const base = getTemplateById(baseId);
      const customId = `${base.layout}--${base.stylePreset}--${paletteId}`;
      return getTemplateById(customId);
    }

    function renderHeroPaletteDots() {
      if (!paletteDotsWrap) return;
      const quickPalettes = PALETTES.slice(0, 6);
      paletteDotsWrap.innerHTML = quickPalettes.map((p) => `
        <button type="button" class="${p.id === currentHeroPalette ? "active" : ""}" style="background:${p.accent};" title="${escapeHTML(p.name)}" aria-label="Paleta ${escapeHTML(p.name)}" data-hero-pal="${p.id}"></button>
      `).join("");
      paletteDotsWrap.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          currentHeroPalette = b.dataset.heroPal;
          renderHeroPaletteDots();
          renderHeroStage();
        });
      });
    }

    function renderHeroStage() {
      const tpl = resolveHeroTpl(currentHeroBaseId, currentHeroPalette);
      const profileKey = tpl.category.includes("Executivo") ? "executivo"
        : tpl.category.includes("Tech") ? "tech"
        : "produto";
      const sample = SAMPLE_PROFILES[profileKey];
      mount.innerHTML = renderResumeHTML(sample, tpl, { ignoreCustomAccent: true });
      nameEl.textContent = tpl.name;
      descEl.textContent = tpl.description;
      inspEl.textContent = tpl.inspiration;
      colsEl.textContent = tpl.columns === 1 ? "1 coluna" : "2 colunas";
      atsEl.textContent = tpl.atsLevel;
      catEl.textContent = tpl.category;
      useBtn.href = `editor.html?modelo=${encodeURIComponent(tpl.id)}`;
    }

    // 5. TABS ACESSÍVEIS: aria-selected, tabindex e navegação por setas
    function activateTab(btn) {
      tabBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      currentHeroBaseId = btn.dataset.heroTpl;
      currentHeroPalette = getTemplateById(currentHeroBaseId).paletteId;
      renderHeroPaletteDots();
      renderHeroStage();
    }

    tabBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => activateTab(btn));
      btn.addEventListener("keydown", (e) => {
        const isLeft = e.key === "ArrowLeft" || e.key === "ArrowUp";
        const isRight = e.key === "ArrowRight" || e.key === "ArrowDown";
        const isHome = e.key === "Home";
        const isEnd = e.key === "End";
        if (!isLeft && !isRight && !isHome && !isEnd) return;
        e.preventDefault();
        let idx = i;
        if (isLeft) idx = (i - 1 + tabBtns.length) % tabBtns.length;
        else if (isRight) idx = (i + 1) % tabBtns.length;
        else if (isHome) idx = 0;
        else if (isEnd) idx = tabBtns.length - 1;
        tabBtns[idx].focus();
        activateTab(tabBtns[idx]);
      });
    });
    currentHeroPalette = getTemplateById(currentHeroBaseId).paletteId;
    renderHeroPaletteDots();
    renderHeroStage();

    // 4. VITRINE PREGUIÇOSA: tiles só renderizam quando entram na tela (IntersectionObserver)
    const archGrid = document.getElementById("home-arch-grid");
    const featuredIds = [
      "classic-harvard--serif-editorial--grafite",
      "modern-sidebar-left--display-modern--cobalto",
      "modern-sidebar-right--sans-clean--petroleo",
      "timeline-modern--sans-clean--esmeralda",
      "duotone-split--display-modern--indigo",
      "editorial-swiss--serif-editorial--terracota",
      "europass-structured--sans-clean--oceano",
      "bold-block-canva--display-modern--borgonha"
    ];

    const previewForTpl = (tpl) => (tpl.category.includes("Executivo") ? SAMPLE_PROFILES.executivo
      : tpl.category.includes("Tech") || tpl.category.includes("Engenharia") ? SAMPLE_PROFILES.tech
      : SAMPLE_PROFILES.produto);

    function renderArchTile(tpl, el) {
      el.classList.add("arch-tile");
      el.innerHTML = `
        <div class="arch-thumb">
          <div class="arch-thumb-inner">${renderResumeHTML(previewForTpl(tpl), tpl, { ignoreCustomAccent: true })}</div>
        </div>
        <div class="arch-tile-body">
          <h3>${escapeHTML(tpl.layoutLabel)}</h3>
          <p>${escapeHTML(tpl.inspiration)} · ${tpl.columns} ${tpl.columns === 1 ? "coluna" : "colunas"}</p>
          <a class="arch-tile-link" href="editor.html?modelo=${encodeURIComponent(tpl.id)}">Usar modelo</a>
        </div>
      `;
      el.classList.remove("arch-tile-skeleton");
    }

    featuredIds.forEach((id, idx) => {
      const tpl = getTemplateById(id);
      const el = document.createElement("article");
      el.className = "arch-tile arch-tile-skeleton";
      // Skeleton leve para não bloquear a carga
      el.innerHTML = `
        <div class="arch-thumb"><div class="arch-thumb-inner arch-skeleton-placeholder"></div></div>
        <div class="arch-tile-body">
          <h3>${escapeHTML(tpl.layoutLabel)}</h3>
          <p>${escapeHTML(tpl.inspiration)} · ${tpl.columns} ${tpl.columns === 1 ? "coluna" : "colunas"}</p>
          <a class="arch-tile-link" href="editor.html?modelo=${encodeURIComponent(tpl.id)}">Usar modelo</a>
        </div>
      `;
      el.dataset.archId = id;
      archGrid.appendChild(el);
      // Renderiza só o thumbnail quando o tile for visível
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              renderArchTile(tpl, el);
              obs.unobserve(el);
            }
          });
        }, { rootMargin: "200px" });
        io.observe(el);
      } else {
        renderArchTile(tpl, el);
      }
    });

    // 7. COMPARADOR LADO A LADO (usa os dados do próprio usuário quando existem)
    const comparator = document.getElementById("hero-comparator");
    const compToggle = document.getElementById("hero-comparator-toggle");
    const compGrid = document.getElementById("hero-comparator-grid");
    const selA = document.getElementById("hero-compare-a");
    const selB = document.getElementById("hero-compare-b");
    const prevA = document.getElementById("hero-compare-preview-a");
    const prevB = document.getElementById("hero-compare-preview-b");
    const useA = document.getElementById("hero-compare-use-a");
    const useB = document.getElementById("hero-compare-use-b");

    const compareOptions = [
      "modern-sidebar-left--display-modern--cobalto",
      "classic-harvard--serif-editorial--grafite",
      "modern-sidebar-right--sans-clean--petroleo",
      "editorial-swiss--serif-editorial--terracota",
      "europass-structured--sans-clean--indigo",
      "timeline-modern--sans-clean--esmeralda",
      "duotone-split--display-modern--indigo"
    ];

    if (comparator && selA && selB && compToggle && compGrid) {
      const fillSelect = (sel, defId) => {
        sel.innerHTML = compareOptions.map((id) => {
          const t = getTemplateById(id);
          return `<option value="${escapeHTML(id)}" ${id === defId ? "selected" : ""}>${escapeHTML(t.name)}</option>`;
        }).join("");
      };
      fillSelect(selA, compareOptions[0]);
      fillSelect(selB, compareOptions[1]);

      // Se houver currículo salvo, usa os dados reais do usuário nas prévias
      const compData = hasLocal ? localState : SAMPLE_PROFILES.produto;

      function renderComp(which, sel, prev, useLink) {
        const tpl = getTemplateById(sel.value);
        prev.innerHTML = renderResumeHTML(compData, tpl, { ignoreCustomAccent: true });
        useLink.href = `editor.html?modelo=${encodeURIComponent(tpl.id)}`;
      }

      function toggleComparator() {
        const open = compGrid.hasAttribute("hidden");
        if (open) {
          compGrid.removeAttribute("hidden");
          compToggle.setAttribute("aria-pressed", "true");
          renderComp("a", selA, prevA, useA);
          renderComp("b", selB, prevB, useB);
        } else {
          compGrid.setAttribute("hidden", "");
          compToggle.setAttribute("aria-pressed", "false");
        }
      }
      compToggle.addEventListener("click", toggleComparator);
      selA.addEventListener("change", () => renderComp("a", selA, prevA, useA));
      selB.addEventListener("change", () => renderComp("b", selB, prevB, useB));
    }

    // 8. ATALHO DE VAGA: cola a descrição e cai no ATS já preenchida
    const vagaInput = document.getElementById("hero-vaga-input");
    const vagaGo = document.getElementById("hero-vaga-go");
    function goATS() {
      const text = vagaInput ? vagaInput.value.trim() : "";
      try { sessionStorage.setItem("nexo_vaga_paste", text); } catch (_) {}
      const href = text
        ? `ats.html?vaga=${encodeURIComponent(text)}`
        : "ats.html";
      window.location.href = href;
    }
    if (vagaGo) vagaGo.addEventListener("click", goATS);
    if (vagaInput) vagaInput.addEventListener("keydown", (e) => { if (e.key === "Enter") goATS(); });

    // 10. COMPARTILHAMENTO VIA LINK: serializa o estado local para ?compartilhado=
    const shareBtn = document.getElementById("cta-share-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", async () => {
        if (!hasLocal) {
          showToast("Preencha seu currículo antes de compartilhar.");
          window.location.href = "editor.html";
          return;
        }
        // Limpa campos sensíveis de contato para o link não vazar e-mail/telefone
        const clean = JSON.parse(JSON.stringify(localState));
        delete clean.email;
        delete clean.phone;
        delete clean.link;
        delete clean.photo;
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(clean))));
        const url = `${window.location.origin}${window.location.pathname.replace(/index\.html$/, "")}editor.html?compartilhado=${encodeURIComponent(encoded)}`;
        try {
          await navigator.clipboard.writeText(url);
          showToast("Link do seu currículo copiado.");
        } catch (_) {
          // Fallback: abrir a página do link
          window.open(url, "_blank");
        }
      });
    }
  }

  // 2. PÁGINA MODELOS (2000 MODELOS)
  if (page === "catalog") {
    const PAGE_SIZE = 24;
    let activeCategory = "Todos";
    let previewSource = "sample";
    let currentPage = 1;

    const catTabs = document.getElementById("catalog-category-tabs");
    const searchInput = document.getElementById("catalog-search");
    const layoutSelect = document.getElementById("filter-layout");
    const paletteSelect = document.getElementById("filter-palette");
    const colsSelect = document.getElementById("filter-columns");
    const photoSelect = document.getElementById("filter-photo");
    const grid = document.getElementById("models-grid");
    const countEl = document.getElementById("catalog-count");
    const pageInfoEl = document.getElementById("catalog-page-info");
    const paginationBar = document.getElementById("pagination-bar");

    // Preencher selects e abas de categoria
    CATEGORIES.forEach((cat) => {
      const count = cat === "Todos" ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === cat).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.textContent = `${cat} (${count})`;
      btn.className = cat === activeCategory ? "active" : "";
      btn.addEventListener("click", () => {
        activeCategory = cat;
        currentPage = 1;
        catTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        renderCatalog();
      });
      catTabs.appendChild(btn);
    });

    LAYOUTS.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.id;
      opt.textContent = `${l.label} (${l.inspiration})`;
      layoutSelect.appendChild(opt);
    });

    PALETTES.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      paletteSelect.appendChild(opt);
    });

    function getPreviewData(tpl) {
      if (previewSource === "user") {
        return loadResumeState();
      }
      if (tpl.category.includes("Executivo")) return SAMPLE_PROFILES.executivo;
      if (tpl.category.includes("Tech") || tpl.category.includes("Engenharia")) return SAMPLE_PROFILES.tech;
      if (tpl.category.includes("Primeiro")) return SAMPLE_PROFILES.estagio;
      return SAMPLE_PROFILES.produto;
    }

    function getFilteredTemplates() {
      const q = searchInput.value.trim().toLowerCase();
      const lay = layoutSelect.value;
      const pal = paletteSelect.value;
      const col = colsSelect.value;
      const pho = photoSelect.value;

      return TEMPLATES.filter((t) => {
        if (activeCategory !== "Todos" && t.category !== activeCategory) return false;
        if (lay !== "all" && t.layout !== lay) return false;
        if (pal !== "all" && t.paletteId !== pal) return false;
        if (col !== "all" && String(t.columns) !== col) return false;
        if (pho === "yes" && !t.supportsPhoto) return false;
        if (pho === "no" && t.supportsPhoto) return false;
        if (q) {
          const haystack = `${t.name} ${t.layoutLabel} ${t.category} ${t.inspiration} ${t.roles} ${t.paletteName} ${t.styleLabel}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
    }

    // Modal de inspeção
    const modal = document.getElementById("template-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalDesc = document.getElementById("modal-desc");
    const modalSpecs = document.getElementById("modal-specs");
    const modalUseBtn = document.getElementById("modal-use-btn");
    const modalMount = document.getElementById("modal-preview-mount");

    function openTemplateModal(tpl) {
      modalTitle.textContent = tpl.name;
      modalDesc.textContent = tpl.description;
      modalSpecs.innerHTML = `
        <div><span>Arquitetura</span><strong>${escapeHTML(tpl.layoutLabel)}</strong></div>
        <div><span>Acabamento</span><strong>${escapeHTML(tpl.styleLabel)}</strong></div>
        <div><span>Paleta</span><strong>${escapeHTML(tpl.paletteName)}</strong></div>
        <div><span>Estrutura</span><strong>${tpl.columns} ${tpl.columns === 1 ? "coluna" : "colunas"}</strong></div>
        <div><span>Compatibilidade</span><strong>${escapeHTML(tpl.atsLevel)}</strong></div>
        <div><span>Referência</span><strong>${escapeHTML(tpl.inspiration)}</strong></div>
      `;
      modalUseBtn.href = `editor.html?modelo=${encodeURIComponent(tpl.id)}`;
      modalMount.innerHTML = renderResumeHTML(getPreviewData(tpl), tpl, { ignoreCustomAccent: true });
      modal.classList.add("open");
    }

    document.getElementById("modal-close-btn").addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });

    function renderPagination(totalPages) {
      if (totalPages <= 1) {
        paginationBar.innerHTML = "";
        return;
      }
      const buttons = [];
      buttons.push(`<button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Anterior</button>`);
      const maxShown = 7;
      let start = Math.max(1, currentPage - 3);
      let end = Math.min(totalPages, start + maxShown - 1);
      if (end - start < maxShown - 1) start = Math.max(1, end - maxShown + 1);
      for (let i = start; i <= end; i++) {
        buttons.push(`<button type="button" data-page="${i}" class="${i === currentPage ? "active" : ""}">${i}</button>`);
      }
      buttons.push(`<button type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Próxima</button>`);
      paginationBar.innerHTML = buttons.join("");
      paginationBar.querySelectorAll("button[data-page]").forEach((b) => {
        b.addEventListener("click", () => {
          const p = Number(b.dataset.page);
          if (p >= 1 && p <= totalPages) {
            currentPage = p;
            renderCatalog();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        });
      });
    }

    function renderCatalog() {
      const list = getFilteredTemplates();
      const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      const start = (currentPage - 1) * PAGE_SIZE;
      const slice = list.slice(start, start + PAGE_SIZE);

      countEl.textContent = `${list.length} modelos encontrados (de ${TEMPLATES.length} no catálogo)`;
      pageInfoEl.textContent = `Página ${currentPage} de ${totalPages}`;

      if (!slice.length) {
        grid.innerHTML = `<div class="panel-box" style="grid-column:1/-1;"><p style="margin:0;">Nenhum modelo corresponde aos filtros atuais. Tente limpar a busca.</p></div>`;
        renderPagination(0);
        return;
      }

      grid.innerHTML = slice.map((tpl) => `
        <article class="model-card">
          <div class="model-preview-box" data-inspect="${escapeHTML(tpl.id)}" title="Clique para ampliar">
            <div class="model-scale-frame">
              ${renderResumeHTML(getPreviewData(tpl), tpl, { ignoreCustomAccent: true })}
            </div>
          </div>
          <div class="model-card-body">
            <h3 class="model-card-title" style="display:flex;align-items:center;gap:8px;"><i style="width:10px;height:10px;border-radius:50%;background:${tpl.accent};flex-shrink:0;"></i><span>${escapeHTML(tpl.name)}</span></h3>
            <p class="model-card-meta">${escapeHTML(tpl.layoutLabel)} · ${escapeHTML(tpl.atsLevel)}</p>
            <p class="model-card-meta">${escapeHTML(tpl.inspiration)}</p>
            <div class="model-card-actions">
              <a class="button button-accent" href="editor.html?modelo=${encodeURIComponent(tpl.id)}">Usar modelo</a>
              <button type="button" class="button button-outline" data-inspect="${escapeHTML(tpl.id)}">Ampliar</button>
            </div>
          </div>
        </article>
      `).join("");

      grid.querySelectorAll("[data-inspect]").forEach((el) => {
        el.addEventListener("click", () => {
          const tpl = getTemplateById(el.dataset.inspect);
          openTemplateModal(tpl);
        });
      });

      renderPagination(totalPages);
    }

    [searchInput, layoutSelect, paletteSelect, colsSelect, photoSelect].forEach((ctrl) => {
      ctrl.addEventListener("input", () => { currentPage = 1; renderCatalog(); });
      ctrl.addEventListener("change", () => { currentPage = 1; renderCatalog(); });
    });

    document.getElementById("reset-filters").addEventListener("click", () => {
      activeCategory = "Todos";
      searchInput.value = "";
      layoutSelect.value = "all";
      paletteSelect.value = "all";
      colsSelect.value = "all";
      photoSelect.value = "all";
      currentPage = 1;
      catTabs.querySelectorAll("button").forEach((b, i) => b.classList.toggle("active", i === 0));
      renderCatalog();
    });

    document.querySelectorAll("#catalog-preview-source button").forEach((btn) => {
      btn.addEventListener("click", () => {
        previewSource = btn.dataset.previewSrc;
        document.querySelectorAll("#catalog-preview-source button").forEach((b) => b.classList.toggle("active", b === btn));
        renderCatalog();
      });
    });

    renderCatalog();
  }

  // 3. PÁGINA CARTA DE APRESENTAÇÃO
  if (page === "cover") {
    const resumeState = loadResumeState();
    let letter = loadCoverState();
    const tpl = getTemplateById(resumeState.templateId);

    const presetTabs = document.getElementById("cover-preset-tabs");
    presetTabs.innerHTML = COVER_LETTER_TEMPLATES.map((p) => `
      <button type="button" role="tab" class="${p.id === letter.presetId ? "active" : ""}" data-preset="${escapeHTML(p.id)}">${escapeHTML(p.title)}</button>
    `).join("");

    function syncCoverInputs() {
      document.querySelectorAll("[data-cover-field]").forEach((el) => {
        el.value = letter[el.dataset.coverField] || "";
      });
    }

    function renderCoverPreview() {
      document.getElementById("carta-preview-mount").innerHTML = renderCoverLetterHTML(resumeState, letter, tpl);
    }

    function applyPreset(presetId) {
      const preset = COVER_LETTER_TEMPLATES.find((p) => p.id === presetId) || COVER_LETTER_TEMPLATES[0];
      const role = letter.targetRole || resumeState.role || "a vaga";
      const company = letter.company || "sua empresa";
      letter.presetId = preset.id;
      letter.subject = preset.subject.replace(/\{\{role\}\}/g, role).replace(/\{\{company\}\}/g, company);
      letter.greeting = preset.greeting.replace(/\{\{company\}\}/g, company);
      letter.opening = preset.opening.replace(/\{\{role\}\}/g, role).replace(/\{\{company\}\}/g, company);
      letter.body = preset.body;
      letter.closing = preset.closing.replace(/\{\{company\}\}/g, company);
      saveCoverState(letter);
      syncCoverInputs();
      renderCoverPreview();
    }

    presetTabs.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        presetTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        applyPreset(btn.dataset.preset);
        showToast("Roteiro aplicado à carta.");
      });
    });

    document.querySelectorAll("[data-cover-field]").forEach((el) => {
      el.addEventListener("input", () => {
        letter[el.dataset.coverField] = el.value;
        saveCoverState(letter);
        renderCoverPreview();
      });
    });

    document.getElementById("carta-sync-btn").addEventListener("click", () => {
      applyPreset(letter.presetId || "corporativo");
      showToast("Campos atualizados com empresa e vaga.");
    });

    const copyBtn = document.getElementById("carta-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const plain = [
          letter.cityDate,
          "",
          `Para: ${letter.recipient} (${letter.company})`,
          `Assunto: ${letter.subject}`,
          "",
          letter.greeting,
          "",
          letter.opening,
          "",
          letter.body,
          "",
          letter.closing,
          "",
          "Atenciosamente,",
          resumeState.name || ""
        ].join("\n").trim();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(plain).then(() => showToast("Texto da carta copiado."));
        } else {
          showToast("Use Ctrl+C para copiar o texto da carta.");
        }
      });
    }

    document.getElementById("carta-print-btn").addEventListener("click", () => window.print());

    syncCoverInputs();
    renderCoverPreview();
  }

  // 4. PÁGINA VERIFICADOR ATS E BANCO DE FRASES
  if (page === "ats") {
    const resumeState = loadResumeState();
    const matcherView = document.getElementById("ats-matcher-view");
    const phrasesView = document.getElementById("ats-phrases-view");

    // 8. Preenche a textarea com o texto vindo do atalho da home (?vaga= ou sessionStorage)
    let prefillJob = "";
    try {
      const q = new URLSearchParams(window.location.search).get("vaga");
      if (q) prefillJob = q;
      else {
        const stored = sessionStorage.getItem("nexo_vaga_paste");
        if (stored) prefillJob = stored;
      }
      if (prefillJob) {
        const jobInput = document.getElementById("job-desc-input");
        if (jobInput) jobInput.value = prefillJob;
      }
    } catch (_) {}

    document.querySelectorAll("#ats-page-tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#ats-page-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
        const tab = btn.dataset.atsTab;
        matcherView.hidden = tab !== "matcher";
        phrasesView.hidden = tab !== "phrases";
      });
    });

    function updateATSView() {
      const jobText = document.getElementById("job-desc-input").value;
      const result = evaluateResumeATS(resumeState, jobText);
      document.getElementById("ats-score-val").textContent = String(result.score);
      const progressFill = document.getElementById("ats-progress-fill");
      if (progressFill) progressFill.style.width = `${result.score}%`;
      document.getElementById("ats-checklist").innerHTML = result.checks.map((c) => `
        <li class="${c.ok ? "ok" : "warn"}">${escapeHTML(c.label)}</li>
      `).join("");

      const kwBox = document.getElementById("ats-keyword-results");
      if (result.match) {
        kwBox.hidden = false;
        document.getElementById("ats-match-pct").textContent = `${result.match.pct}%`;
        document.getElementById("ats-found-list").innerHTML = result.match.found.length
          ? result.match.found.map((w) => `<li>${escapeHTML(w)}</li>`).join("")
          : "<li>Nenhuma correspondência ainda</li>";
        document.getElementById("ats-missing-list").innerHTML = result.match.missing.length
          ? result.match.missing.map((w) => `<li>${escapeHTML(w)}</li>`).join("")
          : "<li>Ótimo! Principais palavras já presentes</li>";
      } else {
        kwBox.hidden = true;
      }
    }

    document.getElementById("run-ats-match").addEventListener("click", updateATSView);
    document.getElementById("fill-sample-job").addEventListener("click", () => {
      document.getElementById("job-desc-input").value =
        "Procuramos Product Designer Sênior para atuar com Figma, Design Systems, pesquisa com usuários, prototipagem interativa, métricas de produto, acessibilidade WCAG e colaboração próxima a engenharia e produto em plataforma SaaS B2B.";
      updateATSView();
    });
    updateATSView();

    // Banco de frases por área
    const areas = Object.keys(PHRASE_BANK);
    let activeArea = areas[0];
    const areaTabs = document.getElementById("phrase-area-tabs");
    const phraseList = document.getElementById("phrase-bank-list");

    function renderPhrases() {
      areaTabs.innerHTML = areas.map((a) => `
        <button type="button" class="${a === activeArea ? "active" : ""}" data-area="${escapeHTML(a)}">${escapeHTML(a)}</button>
      `).join("");
      areaTabs.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          activeArea = b.dataset.area;
          renderPhrases();
        });
      });

      const items = PHRASE_BANK[activeArea] || [];
      phraseList.innerHTML = items.map((text, idx) => `
        <div class="phrase-row">
          <p>${escapeHTML(text)}</p>
          <button type="button" class="button button-outline" data-copy-idx="${idx}" style="min-height:36px;padding:0 12px;">Copiar</button>
        </div>
      `).join("");

      phraseList.querySelectorAll("[data-copy-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const phrase = items[Number(btn.dataset.copyIdx)];
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(phrase).then(() => showToast("Frase copiada para a área de transferência."));
          } else {
            showToast("Selecione e copie o texto da frase.");
          }
        });
      });
    }
    renderPhrases();
  }
})();
