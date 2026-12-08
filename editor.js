/* Lógica interativa do editor multi-abas do Nexo */
(function () {
  "use strict";

  const { TEMPLATES, CATEGORIES, PALETTES, SAMPLE_PROFILES, PHRASE_BANK, getTemplateById } = window.NexoData;
  const {
    createDefaultResume,
    loadResumeDocs,
    getActiveDocId,
    saveResumeDocs,
    exportPlainTextATS,
    loadCoverState,
    renderResumeHTML,
    renderCoverLetterHTML,
    evaluateResumeATS,
    escapeHTML
  } = window.NexoRenderer;

  const SECTION_ORDER = [
    { id: "personal", label: "Dados pessoais" },
    { id: "summary", label: "Resumo" },
    { id: "experience", label: "Experiência" },
    { id: "education", label: "Formação" },
    { id: "skills", label: "Habilidades" },
    { id: "languages", label: "Idiomas" },
    { id: "projects", label: "Projetos" },
    { id: "design", label: "2.000 Modelos e Cor" },
    { id: "ats", label: "Análise ATS" }
  ];

  let docs = loadResumeDocs();
  let activeDocId = getActiveDocId(docs);
  function getActiveDoc() {
    return docs.find((d) => d.id === activeDocId) || docs[0];
  }
  let state = JSON.parse(JSON.stringify(getActiveDoc().data));
  let coverState = loadCoverState();
  let activeSection = "personal";
  let previewMode = "resume";
  let zoom = 0.72;
  let compareSecondId = TEMPLATES[80].id;

  // Pilha de Desfazer / Refazer
  const undoStack = [];
  const redoStack = [];
  let lastSnapshot = JSON.stringify(state);

  function updateUndoButtons() {
    const undoBtn = document.getElementById("undo-button");
    const redoBtn = document.getElementById("redo-button");
    if (undoBtn) undoBtn.disabled = undoStack.length === 0;
    if (redoBtn) redoBtn.disabled = redoStack.length === 0;
  }

  function recordSnapshot() {
    const now = JSON.stringify(state);
    if (now !== lastSnapshot) {
      undoStack.push(lastSnapshot);
      if (undoStack.length > 40) undoStack.shift();
      redoStack.length = 0;
      lastSnapshot = now;
      updateUndoButtons();
    }
  }

  function applySnapshot(jsonStr) {
    state = JSON.parse(jsonStr);
    lastSnapshot = jsonStr;
    syncInputsFromState();
    renderAllRepeaters();
    renderSkillsEditor();
    renderLanguagesEditor();
    renderEditorModelPicker();
    renderColorSwatches();
    persistAndRender(true);
    updateUndoButtons();
  }

  // 9. PWA: registra o service worker no editor também
  if ("serviceWorker" in navigator && !location.protocol.startsWith("file")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  // 6. Toggle de tema (o editor carrega editor.js, não app.js)
  const THEME_KEY = "nexo_theme";
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    });
  }

  // Se vier ?modelo=... na URL, aplica imediatamente
  const urlParams = new URLSearchParams(window.location.search);
  const paramModelo = urlParams.get("modelo");
  if (paramModelo) {
    const resolved = getTemplateById(paramModelo);
    state.templateId = resolved.id;
    state.customAccent = "";
    getActiveDoc().data = state;
    saveResumeDocs(docs, activeDocId);
    lastSnapshot = JSON.stringify(state);
  }

  // 10. Suporte a link compartilhado (?compartilhado=base64 do estado)
  const paramShare = urlParams.get("compartilhado");
  if (paramShare) {
    try {
      const shared = JSON.parse(decodeURIComponent(escape(atob(paramShare))));
      if (shared && typeof shared === "object") {
        // Mescla o estado compartilhado com a estrutura atual (mantém chaves válidas)
        Object.keys(shared).forEach((k) => {
          if (k in state || k in createDefaultResume()) state[k] = shared[k];
        });
        getActiveDoc().data = state;
        saveResumeDocs(docs, activeDocId);
        lastSnapshot = JSON.stringify(state);
      }
    } catch (_) {
      // Link inválido: segue com o estado local
    }
  }

  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function renderDocSwitcher() {
    const sel = document.getElementById("doc-switcher");
    if (!sel) return;
    sel.innerHTML = docs.map((d) => `
      <option value="${escapeHTML(d.id)}" ${d.id === activeDocId ? "selected" : ""}>${escapeHTML(d.title)}</option>
    `).join("");
  }

  function persistAndRender(skipHistory) {
    if (!skipHistory) recordSnapshot();
    const activeDoc = getActiveDoc();
    activeDoc.data = JSON.parse(JSON.stringify(state));
    activeDoc.updatedAt = Date.now();
    if (state.name || state.role) {
      activeDoc.title = state.role ? `${state.name || "Currículo"} (${state.role})` : state.name;
    }
    saveResumeDocs(docs, activeDocId);
    renderDocSwitcher();
    renderPreview();
    renderATS();
    const tpl = getTemplateById(state.templateId);
    document.getElementById("active-model-badge").textContent = `${tpl.name} (${tpl.layoutLabel})`;
  }

  // Navegação por abas laterais
  function switchSection(sectionId) {
    activeSection = sectionId;
    document.querySelectorAll(".section-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === sectionId);
    });
    SECTION_ORDER.forEach((sec) => {
      const panel = document.getElementById(`${sec.id}-panel`);
      if (panel) panel.hidden = sec.id !== sectionId;
    });
    const idx = SECTION_ORDER.findIndex((s) => s.id === sectionId);
    const prevBtn = document.getElementById("prev-section");
    const nextBtn = document.getElementById("next-section");
    prevBtn.disabled = idx <= 0;
    if (idx < SECTION_ORDER.length - 1) {
      nextBtn.disabled = false;
      nextBtn.textContent = `Próximo: ${SECTION_ORDER[idx + 1].label}`;
    } else {
      nextBtn.disabled = false;
      nextBtn.textContent = "Baixar PDF";
    }
  }

  document.querySelectorAll(".section-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.section));
  });

  document.getElementById("prev-section").addEventListener("click", () => {
    const idx = SECTION_ORDER.findIndex((s) => s.id === activeSection);
    if (idx > 0) switchSection(SECTION_ORDER[idx - 1].id);
  });

  document.getElementById("next-section").addEventListener("click", () => {
    const idx = SECTION_ORDER.findIndex((s) => s.id === activeSection);
    if (idx < SECTION_ORDER.length - 1) {
      switchSection(SECTION_ORDER[idx + 1].id);
    } else {
      window.print();
    }
  });

  // Campos simples (dados pessoais e resumo)
  function syncInputsFromState() {
    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.dataset.field;
      el.value = state[key] || "";
    });
    const summaryCount = document.getElementById("summary-count");
    if (summaryCount) summaryCount.textContent = (state.summary || "").length;
    document.getElementById("toggle-photo").checked = state.showPhoto !== false;
    document.getElementById("font-scale-select").value = state.fontScale || "normal";
    updatePhotoPreview();
  }

  document.querySelectorAll("[data-field]").forEach((el) => {
    el.addEventListener("input", () => {
      const key = el.dataset.field;
      state[key] = el.value;
      if (key === "summary") {
        document.getElementById("summary-count").textContent = el.value.length;
      }
      if (key === "name") updatePhotoPreview();
      persistAndRender();
    });
  });

  // Foto de perfil
  function updatePhotoPreview() {
    const box = document.getElementById("photo-preview-box");
    if (state.photo) {
      box.innerHTML = `<img src="${escapeHTML(state.photo)}" alt="Foto do perfil">`;
    } else {
      const parts = (state.name || "NC").trim().split(/\s+/).filter(Boolean);
      const initials = parts.length >= 2 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || "NC").slice(0, 2);
      box.textContent = initials.toUpperCase();
    }
  }

  document.getElementById("photo-input").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.photo = String(reader.result || "");
      state.showPhoto = true;
      document.getElementById("toggle-photo").checked = true;
      updatePhotoPreview();
      persistAndRender();
      showToast("Foto adicionada ao currículo.");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("photo-remove").addEventListener("click", () => {
    state.photo = "";
    updatePhotoPreview();
    persistAndRender();
    showToast("Foto removida.");
  });

  document.getElementById("toggle-photo").addEventListener("change", (e) => {
    state.showPhoto = e.target.checked;
    persistAndRender();
  });

  // Sugestões de frases para resumo
  document.getElementById("summary-area-select").addEventListener("change", (e) => {
    const area = e.target.value;
    const container = document.getElementById("summary-suggestions");
    const list = PHRASE_BANK[area] || [];
    if (!list.length) {
      container.innerHTML = "";
      return;
    }
    container.innerHTML = list.map((phrase, i) => `
      <div class="phrase-row">
        <p>${escapeHTML(phrase)}</p>
        <button type="button" class="button button-outline" data-use-phrase="${i}" style="min-height:34px;padding:0 10px;">Adicionar</button>
      </div>
    `).join("");
    container.querySelectorAll("[data-use-phrase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = list[Number(btn.dataset.usePhrase)];
        state.summary = state.summary ? `${state.summary.trim()} ${text}` : text;
        syncInputsFromState();
        persistAndRender();
        showToast("Frase adicionada ao resumo.");
      });
    });
  });

  // Listas dinâmicas: Experiência, Formação, Projetos
  function renderRepeater(listKey, containerId, fieldsConfig, itemTitle) {
    const container = document.getElementById(containerId);
    const items = state[listKey] || [];
    if (!items.length) {
      container.innerHTML = `<p style="color:var(--muted);font-size:0.875rem;">Nenhum item adicionado ainda.</p>`;
      return;
    }
    container.innerHTML = items.map((item, idx) => `
      <div class="entry-card" data-idx="${idx}">
        <div class="entry-card-bar">
          <strong>${itemTitle} ${idx + 1}</strong>
          <div class="entry-mini-actions">
            ${idx > 0 ? `<button type="button" data-move="up">Subir</button>` : ""}
            ${idx < items.length - 1 ? `<button type="button" data-move="down">Descer</button>` : ""}
            <button type="button" class="danger" data-remove="1">Remover</button>
          </div>
        </div>
        <div class="form-grid">
          ${fieldsConfig.map((f) => `
            <label class="field ${f.full ? "full" : ""}">
              <span>${f.label}</span>
              ${f.type === "textarea"
                ? `<textarea rows="3" data-prop="${f.prop}" placeholder="${escapeHTML(f.placeholder || "")}">${escapeHTML(item[f.prop] || "")}</textarea>`
                : `<input type="text" data-prop="${f.prop}" value="${escapeHTML(item[f.prop] || "")}" placeholder="${escapeHTML(f.placeholder || "")}">`}
            </label>
          `).join("")}
        </div>
      </div>
    `).join("");

    container.querySelectorAll(".entry-card").forEach((card) => {
      const idx = Number(card.dataset.idx);
      card.querySelectorAll("[data-prop]").forEach((input) => {
        input.addEventListener("input", () => {
          state[listKey][idx][input.dataset.prop] = input.value;
          persistAndRender();
        });
      });
      const removeBtn = card.querySelector("[data-remove]");
      if (removeBtn) {
        removeBtn.addEventListener("click", () => {
          state[listKey].splice(idx, 1);
          renderAllRepeaters();
          persistAndRender();
        });
      }
      card.querySelectorAll("[data-move]").forEach((moveBtn) => {
        moveBtn.addEventListener("click", () => {
          const dir = moveBtn.dataset.move === "up" ? -1 : 1;
          const target = idx + dir;
          const arr = state[listKey];
          [arr[idx], arr[target]] = [arr[target], arr[idx]];
          renderAllRepeaters();
          persistAndRender();
        });
      });
    });
  }

  function renderAllRepeaters() {
    renderRepeater("experiences", "experience-list", [
      { prop: "role", label: "Cargo", placeholder: "Ex.: Analista Pleno" },
      { prop: "company", label: "Empresa", placeholder: "Ex.: Empresa XYZ" },
      { prop: "period", label: "Período", placeholder: "Jan 2022 - Atual" },
      { prop: "location", label: "Cidade / Modelo", placeholder: "São Paulo ou Remoto" },
      { prop: "description", label: "Principais entregas e resultados", type: "textarea", full: true, placeholder: "Descreva resultados com números e verbos de ação..." }
    ], "Experiência");

    renderRepeater("education", "education-list", [
      { prop: "degree", label: "Curso ou título", placeholder: "Ex.: Engenharia de Produção" },
      { prop: "institution", label: "Instituição", placeholder: "Ex.: USP" },
      { prop: "period", label: "Período", placeholder: "2018 - 2022" },
      { prop: "details", label: "Detalhes (opcional)", placeholder: "TCC, bolsa ou ênfase" }
    ], "Formação");

    renderRepeater("projects", "projects-list", [
      { prop: "name", label: "Nome do projeto ou certificação", placeholder: "Ex.: Certificação AWS Solutions Architect" },
      { prop: "period", label: "Ano", placeholder: "2025" },
      { prop: "description", label: "Descrição curta", type: "textarea", full: true, placeholder: "Resumo de impacto, tecnologias ou instituição emissora" }
    ], "Projeto");
  }

  document.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.add;
      if (kind === "experience") {
        state.experiences.push({ role: "", company: "", period: "", location: "", description: "" });
      } else if (kind === "education") {
        state.education.push({ degree: "", institution: "", period: "", details: "" });
      } else if (kind === "projects") {
        state.projects.push({ name: "", period: "", description: "" });
      }
      renderAllRepeaters();
      persistAndRender();
    });
  });

  // Habilidades com nível
  function renderSkillsEditor() {
    const listEl = document.getElementById("skills-list");
    if (!state.skills.length) {
      listEl.innerHTML = `<p style="color:var(--muted);font-size:0.875rem;">Nenhuma habilidade adicionada.</p>`;
      return;
    }
    listEl.innerHTML = state.skills.map((sk, idx) => `
      <div class="skill-editor-row" data-idx="${idx}">
        <strong>${escapeHTML(sk.name)}</strong>
        <div class="skill-editor-controls">
          <span class="tabular" style="color:var(--muted);">Nível ${sk.level}/5</span>
          <input type="range" min="1" max="5" value="${sk.level}" aria-label="Nível de ${escapeHTML(sk.name)}">
          <button type="button" class="button button-outline" style="min-height:30px;padding:0 10px;">Remover</button>
        </div>
      </div>
    `).join("");

    listEl.querySelectorAll(".skill-editor-row").forEach((row) => {
      const idx = Number(row.dataset.idx);
      row.querySelector("input[type='range']").addEventListener("input", (e) => {
        state.skills[idx].level = Number(e.target.value);
        row.querySelector("span").textContent = `Nível ${state.skills[idx].level}/5`;
        persistAndRender();
      });
      row.querySelector("button").addEventListener("click", () => {
        state.skills.splice(idx, 1);
        renderSkillsEditor();
        persistAndRender();
      });
    });
  }

  function addSkill() {
    const input = document.getElementById("skill-input");
    const val = input.value.trim();
    if (!val) return;
    state.skills.push({ name: val, level: 4 });
    input.value = "";
    renderSkillsEditor();
    persistAndRender();
  }
  document.getElementById("add-skill").addEventListener("click", addSkill);
  document.getElementById("skill-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  });

  // Idiomas
  function renderLanguagesEditor() {
    const listEl = document.getElementById("languages-list");
    if (!state.languages.length) {
      listEl.innerHTML = `<p style="color:var(--muted);font-size:0.875rem;">Nenhum idioma adicionado.</p>`;
      return;
    }
    listEl.innerHTML = state.languages.map((lang, idx) => `
      <div class="skill-editor-row" data-idx="${idx}">
        <span><strong>${escapeHTML(lang.name)}</strong> (${escapeHTML(lang.level)})</span>
        <button type="button" class="button button-outline" style="min-height:30px;padding:0 10px;">Remover</button>
      </div>
    `).join("");

    listEl.querySelectorAll(".skill-editor-row").forEach((row) => {
      const idx = Number(row.dataset.idx);
      row.querySelector("button").addEventListener("click", () => {
        state.languages.splice(idx, 1);
        renderLanguagesEditor();
        persistAndRender();
      });
    });
  }

  document.getElementById("add-language").addEventListener("click", () => {
    const input = document.getElementById("language-input");
    const level = document.getElementById("language-level").value;
    const val = input.value.trim();
    if (!val) return;
    state.languages.push({ name: val, level });
    input.value = "";
    renderLanguagesEditor();
    persistAndRender();
  });

  // Seletor de 2.000 modelos na aba Design
  const catSelect = document.getElementById("editor-model-category");
  CATEGORIES.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    catSelect.appendChild(opt);
  });

  function renderEditorModelPicker() {
    const query = document.getElementById("editor-model-search").value.trim().toLowerCase();
    const cat = catSelect.value || "Todos";
    const allMatches = TEMPLATES.filter((t) => {
      const catMatch = cat === "Todos" || t.category === cat;
      const textMatch = !query || `${t.name} ${t.layoutLabel} ${t.roles} ${t.paletteName} ${t.inspiration}`.toLowerCase().includes(query);
      return catMatch && textMatch;
    });
    const filtered = (!query && cat === "Todos")
      ? allMatches.filter((_, idx) => idx % 16 === 0).slice(0, 100)
      : allMatches.slice(0, 100);

    const grid = document.getElementById("editor-model-grid");
    grid.innerHTML = filtered.map((t) => `
      <button type="button" class="mini-pick-card ${t.id === state.templateId ? "active" : ""}" data-pick-tpl="${escapeHTML(t.id)}">
        <strong style="display:flex;align-items:center;gap:6px;"><i style="width:10px;height:10px;border-radius:50%;background:${t.accent};display:inline-block;"></i>${escapeHTML(t.name)}</strong>
        <span>${escapeHTML(t.layoutLabel)} · ${t.columns} col</span>
      </button>
    `).join("");

    grid.querySelectorAll("[data-pick-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.templateId = btn.dataset.pickTpl;
        state.customAccent = "";
        renderEditorModelPicker();
        renderColorSwatches();
        persistAndRender();
      });
    });
  }

  document.getElementById("editor-model-search").addEventListener("input", renderEditorModelPicker);
  catSelect.addEventListener("change", renderEditorModelPicker);

  function renderColorSwatches() {
    const wrap = document.getElementById("color-options");
    const tpl = getTemplateById(state.templateId);
    const activeColor = state.customAccent || tpl.accent;
    wrap.innerHTML = PALETTES.map((p) => `
      <button type="button" class="color-swatch ${activeColor.toLowerCase() === p.accent.toLowerCase() ? "active" : ""}" style="background:${p.accent};" title="${escapeHTML(p.name)}" data-color="${p.accent}"></button>
    `).join("");
    wrap.querySelectorAll(".color-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        state.customAccent = sw.dataset.color;
        renderColorSwatches();
        persistAndRender();
      });
    });
  }

  document.getElementById("font-scale-select").addEventListener("change", (e) => {
    state.fontScale = e.target.value;
    persistAndRender();
  });

  // Análise ATS no editor
  function renderATS() {
    const result = evaluateResumeATS(state, "");
    document.getElementById("editor-ats-score").textContent = String(result.score);
    const fill = document.getElementById("editor-ats-fill");
    if (fill) fill.style.width = `${result.score}%`;
    document.getElementById("editor-ats-checklist").innerHTML = result.checks.map((c) => `
      <li class="${c.ok ? "ok" : "warn"}">${escapeHTML(c.label)}</li>
    `).join("");
  }

  // Visualização direita (Currículo A4 / Carta / Comparar 2 Modelos) + detector de 1 página A4
  function checkPageFit() {
    const fitBox = document.getElementById("page-fit-status");
    const fitLabel = document.getElementById("page-fit-label");
    const autoFitBtn = document.getElementById("auto-fit-btn");
    const sheet = document.querySelector("#resume-preview-mount .resume-sheet");
    if (!fitBox || !sheet || previewMode !== "resume") {
      if (fitBox) fitBox.style.visibility = "hidden";
      return;
    }
    fitBox.style.visibility = "visible";
    const ratio = sheet.scrollHeight / 1123;
    if (ratio <= 1.03) {
      fitBox.className = "fit-status fit-ok";
      fitLabel.textContent = "Cabe em 1 página A4";
      autoFitBtn.hidden = true;
    } else {
      const estPages = Math.ceil(ratio);
      fitBox.className = "fit-status fit-over";
      fitLabel.textContent = `Aprox. ${estPages} páginas A4`;
      autoFitBtn.hidden = state.fontScale === "compact";
    }
  }

  function applyZoom() {
    const mount = document.getElementById("resume-preview-mount");
    mount.style.transform = `scale(${zoom})`;
    document.getElementById("zoom-label").textContent = `${Math.round(zoom * 100)}%`;
  }

  function renderPreview() {
    const tpl = getTemplateById(state.templateId);
    const mount = document.getElementById("resume-preview-mount");
    const compareMount = document.getElementById("compare-mount");

    if (previewMode === "resume") {
      mount.hidden = false;
      compareMount.hidden = true;
      mount.innerHTML = renderResumeHTML(state, tpl);
      applyZoom();
      requestAnimationFrame(checkPageFit);
    } else if (previewMode === "cover") {
      mount.hidden = false;
      compareMount.hidden = true;
      coverState = loadCoverState();
      mount.innerHTML = renderCoverLetterHTML(state, coverState, tpl);
      applyZoom();
      checkPageFit();
    } else {
      mount.hidden = true;
      compareMount.hidden = false;
      checkPageFit();
      const secondTpl = getTemplateById(compareSecondId);
      compareMount.innerHTML = `
        <div class="compare-slot">
          <strong>Modelo A (ativo): ${escapeHTML(tpl.name)}</strong>
          <div class="compare-frame">${renderResumeHTML(state, tpl)}</div>
        </div>
        <div class="compare-slot">
          <label class="field">
            <span>Modelo B para comparar</span>
            <select id="compare-second-select">
              ${TEMPLATES.filter((_, idx) => idx % 8 === 0).map((t) => `<option value="${escapeHTML(t.id)}" ${t.id === secondTpl.id ? "selected" : ""}>${escapeHTML(t.name)} (${escapeHTML(t.layoutLabel)})</option>`).join("")}
            </select>
          </label>
          <div class="compare-frame">${renderResumeHTML(state, secondTpl, { ignoreCustomAccent: true })}</div>
          <button type="button" class="button button-accent" id="apply-compare-b">Usar Modelo B</button>
        </div>
      `;
      document.getElementById("compare-second-select").addEventListener("change", (e) => {
        compareSecondId = e.target.value;
        renderPreview();
      });
      document.getElementById("apply-compare-b").addEventListener("click", () => {
        state.templateId = compareSecondId;
        state.customAccent = "";
        previewMode = "resume";
        document.querySelectorAll("#preview-mode-tabs button").forEach((b) => {
          b.classList.toggle("active", b.dataset.previewMode === "resume");
        });
        renderEditorModelPicker();
        renderColorSwatches();
        persistAndRender();
        showToast("Modelo aplicado com sucesso.");
      });
    }
  }

  document.querySelectorAll("#preview-mode-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      previewMode = btn.dataset.previewMode;
      document.querySelectorAll("#preview-mode-tabs button").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderPreview();
    });
  });

  document.getElementById("zoom-in").addEventListener("click", () => {
    zoom = Math.min(1.1, Number((zoom + 0.08).toFixed(2)));
    applyZoom();
  });
  document.getElementById("zoom-out").addEventListener("click", () => {
    zoom = Math.max(0.45, Number((zoom - 0.08).toFixed(2)));
    applyZoom();
  });

  // Ações da barra superior (Exemplos, Exportar, Importar, Limpar, PDF)
  document.getElementById("sample-loader").addEventListener("change", (e) => {
    const key = e.target.value;
    if (!key || !SAMPLE_PROFILES[key]) return;
    const sample = JSON.parse(JSON.stringify(SAMPLE_PROFILES[key]));
    state = { ...state, ...sample };
    e.target.value = "";
    syncInputsFromState();
    renderAllRepeaters();
    renderSkillsEditor();
    renderLanguagesEditor();
    persistAndRender();
    showToast("Perfil de exemplo carregado.");
  });

  document.getElementById("export-button").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "curriculo-nexo-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Backup JSON exportado.");
  });

  document.getElementById("import-button").addEventListener("click", () => {
    document.getElementById("import-file").click();
  });
  document.getElementById("import-file").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        state = { ...createDefaultResume(), ...parsed };
        syncInputsFromState();
        renderAllRepeaters();
        renderSkillsEditor();
        renderLanguagesEditor();
        renderEditorModelPicker();
        renderColorSwatches();
        persistAndRender();
        showToast("Backup importado com sucesso.");
      } catch (_) {
        showToast("Arquivo JSON inválido.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-button").addEventListener("click", () => {
    state = {
      ...createDefaultResume(),
      name: "",
      role: "",
      email: "",
      phone: "",
      location: "",
      link: "",
      photo: "",
      summary: "",
      experiences: [{ role: "", company: "", period: "", location: "", description: "" }],
      education: [{ degree: "", institution: "", period: "", details: "" }],
      skills: [],
      languages: [],
      projects: []
    };
    syncInputsFromState();
    renderAllRepeaters();
    renderSkillsEditor();
    renderLanguagesEditor();
    persistAndRender();
    showToast("Campos limpos para um novo currículo.");
  });

  document.getElementById("print-button").addEventListener("click", () => window.print());

  // Botões pro: Ajuste 1 página, Texto ATS, Desfazer/Refazer, Multi-currículos e Modo Móvel
  document.getElementById("auto-fit-btn").addEventListener("click", () => {
    state.fontScale = "compact";
    document.getElementById("font-scale-select").value = "compact";
    persistAndRender();
    showToast("Escala compacta aplicada para ajustar à folha A4.");
  });

  document.getElementById("copy-ats-text-btn").addEventListener("click", () => {
    const plain = exportPlainTextATS(state);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(plain).then(() => showToast("Texto ATS copiado para a área de transferência."));
    } else {
      showToast("Use o botão Exportar para salvar seus dados.");
    }
  });

  function doUndo() {
    if (!undoStack.length) return;
    redoStack.push(lastSnapshot);
    applySnapshot(undoStack.pop());
  }
  function doRedo() {
    if (!redoStack.length) return;
    undoStack.push(lastSnapshot);
    applySnapshot(redoStack.pop());
  }
  document.getElementById("undo-button").addEventListener("click", doUndo);
  document.getElementById("redo-button").addEventListener("click", doRedo);
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
      if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      e.preventDefault();
      doUndo();
    } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) {
      if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      e.preventDefault();
      doRedo();
    }
  });

  const docSwitcher = document.getElementById("doc-switcher");
  docSwitcher.addEventListener("change", () => {
    activeDocId = docSwitcher.value;
    state = JSON.parse(JSON.stringify(getActiveDoc().data));
    undoStack.length = 0;
    redoStack.length = 0;
    lastSnapshot = JSON.stringify(state);
    updateUndoButtons();
    syncInputsFromState();
    renderAllRepeaters();
    renderSkillsEditor();
    renderLanguagesEditor();
    renderEditorModelPicker();
    renderColorSwatches();
    persistAndRender(true);
    showToast("Currículo alternado.");
  });

  document.getElementById("doc-new-btn").addEventListener("click", () => {
    const newId = `doc-${Date.now()}`;
    const blank = {
      ...createDefaultResume(),
      name: "",
      role: "Novo Currículo",
      summary: "",
      experiences: [{ role: "", company: "", period: "", location: "", description: "" }],
      education: [{ degree: "", institution: "", period: "", details: "" }],
      skills: [],
      languages: [],
      projects: []
    };
    docs.push({ id: newId, title: `Currículo ${docs.length + 1}`, updatedAt: Date.now(), data: blank });
    activeDocId = newId;
    state = JSON.parse(JSON.stringify(blank));
    undoStack.length = 0;
    redoStack.length = 0;
    lastSnapshot = JSON.stringify(state);
    updateUndoButtons();
    syncInputsFromState();
    renderAllRepeaters();
    renderSkillsEditor();
    renderLanguagesEditor();
    persistAndRender(true);
    showToast("Novo currículo criado.");
  });

  document.getElementById("doc-dup-btn").addEventListener("click", () => {
    const newId = `doc-${Date.now()}`;
    const copyData = JSON.parse(JSON.stringify(state));
    const title = `${getActiveDoc().title} (cópia)`;
    docs.push({ id: newId, title, updatedAt: Date.now(), data: copyData });
    activeDocId = newId;
    saveResumeDocs(docs, activeDocId);
    renderDocSwitcher();
    showToast("Cópia do currículo criada.");
  });

  document.querySelectorAll("#mobile-view-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mobile-view-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
      const shell = document.getElementById("editor-shell");
      const mode = btn.dataset.mobileView;
      shell.classList.toggle("mobile-mode-edit", mode === "edit");
      shell.classList.toggle("mobile-mode-preview", mode === "preview");
    });
  });

  // Inicialização
  renderDocSwitcher();
  updateUndoButtons();
  syncInputsFromState();
  renderAllRepeaters();
  renderSkillsEditor();
  renderLanguagesEditor();
  renderEditorModelPicker();
  renderColorSwatches();
  switchSection("personal");
  persistAndRender();
})();
