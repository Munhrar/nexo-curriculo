/* Motor de renderização A4, estado persistente e análise ATS do Nexo */
(function (global) {
  "use strict";

  const STORAGE_KEY = "nexo_resume_v2";
  const DOCS_KEY = "nexo_resume_docs_v1";
  const ACTIVE_DOC_KEY = "nexo_resume_active_id_v1";
  const COVER_KEY = "nexo_cover_v2";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    const parts = (name || "NC").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "NC";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function createDefaultResume() {
    const sample = clone(global.NexoData.SAMPLE_PROFILES.produto);
    const defaultTpl = global.NexoData.TEMPLATES[0];
    return {
      templateId: defaultTpl.id,
      customAccent: "",
      showPhoto: true,
      fontScale: "normal",
      ...sample
    };
  }

  function normalizeSkills(skills) {
    if (!Array.isArray(skills)) return [];
    return skills.map((s) => {
      if (typeof s === "string") return { name: s, level: 4 };
      return { name: String(s.name || ""), level: Math.min(5, Math.max(1, Number(s.level) || 4)) };
    }).filter((s) => s.name.trim());
  }

  function loadResumeState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultResume();
      const parsed = JSON.parse(raw);
      const base = createDefaultResume();
      const merged = {
        ...base,
        ...parsed,
        experiences: Array.isArray(parsed.experiences) ? parsed.experiences : base.experiences,
        education: Array.isArray(parsed.education) ? parsed.education : base.education,
        skills: parsed.skills ? normalizeSkills(parsed.skills) : base.skills,
        languages: Array.isArray(parsed.languages) ? parsed.languages : base.languages,
        projects: Array.isArray(parsed.projects) ? parsed.projects : base.projects
      };
      return merged;
    } catch (_) {
      return createDefaultResume();
    }
  }

  function saveResumeState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  function createDefaultCover() {
    const tpl = global.NexoData.COVER_LETTER_TEMPLATES[0];
    return {
      presetId: tpl.id,
      recipient: "Equipe de Recrutamento",
      company: "Empresa Exemplo S.A.",
      targetRole: "Product Designer Sênior",
      cityDate: "São Paulo, dezembro de 2026",
      subject: "Candidatura para a vaga de Product Designer Sênior",
      greeting: tpl.greeting,
      opening: tpl.opening.replace(/\{\{role\}\}/g, "Product Designer Sênior").replace(/\{\{company\}\}/g, "Empresa Exemplo S.A."),
      body: tpl.body,
      closing: tpl.closing.replace(/\{\{company\}\}/g, "Empresa Exemplo S.A.")
    };
  }

  function loadCoverState() {
    try {
      const raw = localStorage.getItem(COVER_KEY);
      if (!raw) return createDefaultCover();
      return { ...createDefaultCover(), ...JSON.parse(raw) };
    } catch (_) {
      return createDefaultCover();
    }
  }

  function saveCoverState(state) {
    try {
      localStorage.setItem(COVER_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadResumeDocs() {
    try {
      const raw = localStorage.getItem(DOCS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      // Fallback para criação inicial
    }
    const current = loadResumeState();
    const initialDoc = {
      id: "doc-principal",
      title: current.role ? `${current.name || "Currículo"} (${current.role})` : "Currículo Principal",
      updatedAt: Date.now(),
      data: current
    };
    saveResumeDocs([initialDoc], initialDoc.id);
    return [initialDoc];
  }

  function getActiveDocId(docs) {
    try {
      const saved = localStorage.getItem(ACTIVE_DOC_KEY);
      if (saved && docs.some((d) => d.id === saved)) return saved;
    } catch (_) {}
    return docs[0].id;
  }

  function saveResumeDocs(docs, activeId) {
    try {
      localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
      if (activeId) localStorage.setItem(ACTIVE_DOC_KEY, activeId);
      const active = docs.find((d) => d.id === activeId) || docs[0];
      if (active) localStorage.setItem(STORAGE_KEY, JSON.stringify(active.data));
      return true;
    } catch (_) {
      return false;
    }
  }

  function exportPlainTextATS(data) {
    const lines = [];
    lines.push((data.name || "").toUpperCase());
    if (data.role) lines.push(data.role);
    const contacts = [data.email, data.phone, data.location, data.link].filter(Boolean);
    if (contacts.length) lines.push(contacts.join(" | "));
    if (data.summary) {
      lines.push("", "RESUMO PROFISSIONAL", data.summary);
    }
    if (data.experiences && data.experiences.length) {
      lines.push("", "EXPERIÊNCIA PROFISSIONAL");
      data.experiences.forEach((e) => {
        lines.push(`${e.role || ""} | ${e.company || ""} (${e.period || ""})`);
        if (e.description) lines.push(e.description);
      });
    }
    if (data.education && data.education.length) {
      lines.push("", "FORMAÇÃO ACADÊMICA");
      data.education.forEach((ed) => {
        lines.push(`${ed.degree || ""} | ${ed.institution || ""} (${ed.period || ""})`);
        if (ed.details) lines.push(ed.details);
      });
    }
    if (data.skills && data.skills.length) {
      lines.push("", "COMPETÊNCIAS", data.skills.map((s) => s.name).join(", "));
    }
    if (data.languages && data.languages.length) {
      lines.push("", "IDIOMAS", data.languages.map((l) => `${l.name}: ${l.level}`).join(" | "));
    }
    if (data.projects && data.projects.length) {
      lines.push("", "PROJETOS E CERTIFICAÇÕES");
      data.projects.forEach((p) => {
        lines.push(`${p.name || ""} (${p.period || ""})`);
        if (p.description) lines.push(p.description);
      });
    }
    return lines.join("\n").trim();
  }

  const CONTACT_ICONS = {
    email: `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="3" width="13" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="m2 4 6 4.5L14 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
    phone: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h2.4l1.1 3-1.4 1.1a8.5 8.5 0 0 0 3.8 3.8l1.1-1.4 3 1.1v2.4a1.5 1.5 0 0 1-1.6 1.5C6.5 13.7 2.3 9.5 2 4.1A1.5 1.5 0 0 1 3.5 2.5Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
    location: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14s4.5-4.2 4.5-7.8A4.5 4.5 0 1 0 3.5 6.2C3.5 9.8 8 14 8 14Z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="6.2" r="1.4" fill="currentColor"/></svg>`,
    link: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 9.5 9.5 6.5M5.3 7.2 4 8.5a2.5 2.5 0 0 0 3.5 3.5l1.3-1.3M10.7 8.8 12 7.5A2.5 2.5 0 0 0 8.5 4L7.2 5.3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`
  };

  function renderContactItems(data, useIcons) {
    const entries = [
      { key: "email", val: (data.email || "").trim() },
      { key: "phone", val: (data.phone || "").trim() },
      { key: "location", val: (data.location || "").trim() },
      { key: "link", val: (data.link || "").trim() }
    ].filter((item) => item.val);

    return entries.map((item) => `
      <span class="cv-contact-item ${useIcons ? "has-icon" : ""}">
        ${useIcons ? CONTACT_ICONS[item.key] : ""}${escapeHTML(item.val)}
      </span>
    `).join("");
  }

  function renderDescription(text) {
    if (!text || !text.trim()) return "";
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const bulletLines = lines.filter((l) => /^[-•*]\s+/.test(l));
    if (bulletLines.length >= 1 && bulletLines.length === lines.length) {
      return `<ul class="cv-bullets">${bulletLines.map((l) => `<li>${escapeHTML(l.replace(/^[-•*]\s+/, ""))}</li>`).join("")}</ul>`;
    }
    if (lines.length > 1) {
      return `<ul class="cv-bullets">${lines.map((l) => `<li>${escapeHTML(l.replace(/^[-•*]\s+/, ""))}</li>`).join("")}</ul>`;
    }
    return `<p class="cv-entry-desc">${escapeHTML(text.trim())}</p>`;
  }

  function renderAvatar(data, tpl, forceHide) {
    if (forceHide) return "";
    if (data.showPhoto !== false && data.photo) {
      return `<div class="cv-avatar has-photo"><img src="${escapeHTML(data.photo)}" alt="Foto de ${escapeHTML(data.name || "perfil")}"></div>`;
    }
    if (tpl.supportsPhoto && data.showPhoto !== false) {
      return `<div class="cv-avatar cv-monogram">${escapeHTML(getInitials(data.name))}</div>`;
    }
    return "";
  }

  function renderExperiences(exps, isTimeline) {
    if (!exps || !exps.length) return "";
    return exps.map((exp) => `
      <div class="cv-entry ${isTimeline ? "cv-timeline-entry" : ""}">
        <div class="cv-entry-head">
          <div>
            <strong class="cv-entry-title">${escapeHTML(exp.role || "Cargo")}</strong>
            <span class="cv-entry-sub">${escapeHTML(exp.company || "")}${exp.location ? ` · ${escapeHTML(exp.location)}` : ""}</span>
          </div>
          <span class="cv-entry-date">${escapeHTML(exp.period || "")}</span>
        </div>
        ${renderDescription(exp.description)}
      </div>
    `).join("");
  }

  function renderEducation(eduList) {
    if (!eduList || !eduList.length) return "";
    return eduList.map((ed) => `
      <div class="cv-entry">
        <div class="cv-entry-head">
          <div>
            <strong class="cv-entry-title">${escapeHTML(ed.degree || "Curso")}</strong>
            <span class="cv-entry-sub">${escapeHTML(ed.institution || "")}</span>
          </div>
          <span class="cv-entry-date">${escapeHTML(ed.period || "")}</span>
        </div>
        ${ed.details ? `<p class="cv-entry-desc">${escapeHTML(ed.details)}</p>` : ""}
      </div>
    `).join("");
  }

  function renderProjects(projects) {
    if (!projects || !projects.length) return "";
    return projects.map((p) => `
      <div class="cv-entry">
        <div class="cv-entry-head">
          <strong class="cv-entry-title">${escapeHTML(p.name || "Projeto")}</strong>
          <span class="cv-entry-date">${escapeHTML(p.period || "")}</span>
        </div>
        ${renderDescription(p.description)}
      </div>
    `).join("");
  }

  function renderSkills(skills, mode) {
    if (!skills || !skills.length) return "";
    if (mode === "bars") {
      return `<div class="cv-skill-bars">${skills.map((s) => `
        <div class="cv-skill-bar-row">
          <div class="cv-skill-bar-label"><span>${escapeHTML(s.name)}</span></div>
          <div class="cv-skill-track"><i style="width:${(s.level || 4) * 20}%"></i></div>
        </div>
      `).join("")}</div>`;
    }
    if (mode === "dots") {
      return `<div class="cv-skill-dots">${skills.map((s) => {
        const lvl = s.level || 4;
        const dots = [1, 2, 3, 4, 5].map((n) => `<i class="${n <= lvl ? "filled" : ""}"></i>`).join("");
        return `<div class="cv-skill-dot-row"><span>${escapeHTML(s.name)}</span><div class="cv-dots">${dots}</div></div>`;
      }).join("")}</div>`;
    }
    if (mode === "inline") {
      return `<p class="cv-inline-list">${skills.map((s) => escapeHTML(s.name)).join(" · ")}</p>`;
    }
    return `<ul class="cv-skill-grid">${skills.map((s) => `<li>${escapeHTML(s.name)}</li>`).join("")}</ul>`;
  }

  function renderLanguages(langs, inSidebar) {
    if (!langs || !langs.length) return "";
    return `<ul class="cv-lang-list ${inSidebar ? "in-sidebar" : ""}">${langs.map((l) => `
      <li><strong>${escapeHTML(l.name)}</strong><span>${escapeHTML(l.level)}</span></li>
    `).join("")}</ul>`;
  }

  function sectionBlock(title, bodyHTML, extraClass) {
    if (!bodyHTML || !bodyHTML.trim()) return "";
    return `
      <section class="cv-section ${extraClass || ""}">
        <h3 class="cv-section-title">${escapeHTML(title)}</h3>
        <div class="cv-section-body">${bodyHTML}</div>
      </section>
    `;
  }

  function renderResumeHTML(data, templateObj, options) {
    const opts = options || {};
    const tpl = templateObj || global.NexoData.TEMPLATES[0];
    const accent = opts.ignoreCustomAccent ? tpl.accent : (data.customAccent || tpl.accent);
    const accentDark = tpl.accentDark;
    const accentSoft = tpl.accentSoft;
    const sidebarBg = tpl.sidebarBg;
    const inkOnDark = tpl.inkOnDark || "#f8fafc";
    const scale = data.fontScale || "normal";

    const nameHTML = escapeHTML(data.name || "Seu Nome Completo");
    const roleHTML = escapeHTML(data.role || "Cargo desejado");
    const summaryHTML = data.summary ? `<p class="cv-summary-text">${escapeHTML(data.summary)}</p>` : "";
    const isTimeline = tpl.layout === "timeline-modern";
    const hasBars = ["modern-sidebar-left", "modern-sidebar-right", "infographic-bars", "bold-block-canva", "duotone-split"].includes(tpl.layout);
    const hasDots = ["split-header-two-col", "pastel-soft-card", "timeline-modern", "creative-diagonal"].includes(tpl.layout);
    const isATS = ["classic-harvard", "clean-ats-pure", "academic-lattes", "minimal-centered-serif", "legal-formal"].includes(tpl.layout);
    const skillMode = isATS ? "inline" : hasBars ? "bars" : hasDots ? "dots" : "grid";
    const contactHTML = renderContactItems(data, !isATS);

    const expSection = sectionBlock("Experiência Profissional", renderExperiences(data.experiences, isTimeline));
    const eduSection = sectionBlock("Formação Acadêmica", renderEducation(data.education));
    const projSection = sectionBlock("Projetos e Certificações", renderProjects(data.projects));
    const summarySection = sectionBlock("Resumo Profissional", summaryHTML);
    const skillsSection = sectionBlock("Competências", renderSkills(data.skills, skillMode));
    const langSection = sectionBlock("Idiomas", renderLanguages(data.languages, false));
    const contactSection = sectionBlock("Contato", `<div class="cv-sidebar-contact">${contactHTML}</div>`);

    let innerHTML = "";
    const avatar = renderAvatar(data, tpl, false);

    if (tpl.layout === "modern-sidebar-left" || tpl.layout === "bold-block-canva" || tpl.layout === "timeline-modern" || tpl.layout === "duotone-split") {
      innerHTML = `
        <div class="cv-two-col-shell cv-left-rail">
          <aside class="cv-sidebar">
            ${avatar}
            <div class="cv-side-identity">
              <h1 class="cv-name">${nameHTML}</h1>
              <p class="cv-role">${roleHTML}</p>
            </div>
            ${contactSection}
            ${sectionBlock("Competências", renderSkills(data.skills, hasBars ? "bars" : "dots"))}
            ${sectionBlock("Idiomas", renderLanguages(data.languages, true))}
          </aside>
          <div class="cv-main">
            ${summarySection}
            ${expSection}
            ${eduSection}
            ${projSection}
          </div>
        </div>
      `;
    } else if (tpl.layout === "modern-sidebar-right" || tpl.layout === "split-header-two-col" || tpl.layout === "pastel-soft-card" || tpl.layout === "infographic-bars" || tpl.layout === "creative-diagonal") {
      innerHTML = `
        <header class="cv-header cv-header-split">
          <div class="cv-header-title-group">
            ${avatar}
            <div>
              <h1 class="cv-name">${nameHTML}</h1>
              <p class="cv-role">${roleHTML}</p>
            </div>
          </div>
          <div class="cv-contact-bar">${contactHTML}</div>
        </header>
        <div class="cv-two-col-shell cv-right-rail">
          <div class="cv-main">
            ${summarySection}
            ${expSection}
            ${eduSection}
          </div>
          <aside class="cv-sidebar">
            ${skillsSection}
            ${sectionBlock("Idiomas", renderLanguages(data.languages, true))}
            ${projSection}
          </aside>
        </div>
      `;
    } else if (tpl.layout === "editorial-swiss" || tpl.layout === "europass-structured" || tpl.layout === "corporate-grid") {
      innerHTML = `
        <header class="cv-header cv-header-swiss">
          <div class="cv-header-title-group">
            ${avatar}
            <div>
              <h1 class="cv-name">${nameHTML}</h1>
              <p class="cv-role">${roleHTML}</p>
            </div>
          </div>
          <div class="cv-contact-bar">${contactHTML}</div>
        </header>
        <div class="cv-swiss-body">
          ${summarySection}
          ${expSection}
          ${eduSection}
          ${skillsSection}
          ${langSection}
          ${projSection}
        </div>
      `;
    } else if (tpl.layout === "magazine-masthead") {
      innerHTML = `
        <header class="cv-header cv-header-masthead">
          <h1 class="cv-name">${nameHTML}</h1>
          <div class="cv-masthead-meta">
            <p class="cv-role">${roleHTML}</p>
            <div class="cv-contact-bar">${contactHTML}</div>
          </div>
        </header>
        <div class="cv-two-col-shell cv-balanced-cols">
          <div class="cv-main">
            ${summarySection}
            ${expSection}
          </div>
          <aside class="cv-sidebar">
            ${eduSection}
            ${skillsSection}
            ${langSection}
            ${projSection}
          </aside>
        </div>
      `;
    } else if (tpl.layout === "academic-lattes") {
      innerHTML = `
        <header class="cv-header cv-header-classic">
          <h1 class="cv-name">${nameHTML}</h1>
          <p class="cv-role">${roleHTML}</p>
          <div class="cv-contact-bar">${contactHTML}</div>
        </header>
        <div class="cv-single-body">
          ${summarySection}
          ${eduSection}
          ${projSection}
          ${expSection}
          <div class="cv-bottom-grid">
            ${skillsSection}
            ${langSection}
          </div>
        </div>
      `;
    } else {
      // Single-column layouts: classic-harvard, executive-banner, minimal-flow, framed-monogram, tech-compact, ribbon-header, compact-onepage, gradient-accent-top, clean-ats-pure
      innerHTML = `
        <header class="cv-header cv-header-single">
          <div class="cv-header-title-group">
            ${avatar}
            <div>
              <h1 class="cv-name">${nameHTML}</h1>
              <p class="cv-role">${roleHTML}</p>
            </div>
          </div>
          <div class="cv-contact-bar">${contactHTML}</div>
        </header>
        <div class="cv-single-body">
          ${summarySection}
          ${expSection}
          ${eduSection}
          <div class="cv-bottom-grid">
            ${skillsSection}
            ${langSection}
          </div>
          ${projSection}
        </div>
      `;
    }

    const classes = [
      "resume-sheet",
      `layout-${tpl.layout}`,
      tpl.fontClass,
      tpl.densityClass,
      tpl.ruleClass,
      `scale-${scale}`
    ].join(" ");

    const styleVars = `--cv-accent:${accent};--cv-accent-dark:${accentDark};--cv-accent-soft:${accentSoft};--cv-sidebar:${sidebarBg};--cv-ink-on-dark:${inkOnDark};`;
    return `<article class="${classes}" style="${styleVars}" data-template-id="${escapeHTML(tpl.id)}">${innerHTML}</article>`;
  }

  function renderCoverLetterHTML(resumeData, letterData, templateObj) {
    const tpl = templateObj || global.NexoData.TEMPLATES[0];
    const accent = resumeData.customAccent || tpl.accent;
    const classes = ["resume-sheet", "cover-sheet", tpl.fontClass, tpl.ruleClass].join(" ");
    const styleVars = `--cv-accent:${accent};--cv-accent-dark:${tpl.accentDark};--cv-accent-soft:${tpl.accentSoft};--cv-sidebar:${tpl.sidebarBg};`;
    const contact = [resumeData.email, resumeData.phone, resumeData.location, resumeData.link].filter(Boolean).map(escapeHTML).join(" · ");

    return `
      <article class="${classes}" style="${styleVars}">
        <header class="cv-header cv-header-single cover-header">
          <div>
            <h1 class="cv-name">${escapeHTML(resumeData.name || "Seu Nome")}</h1>
            <p class="cv-role">${escapeHTML(resumeData.role || "Cargo desejado")}</p>
          </div>
          <div class="cv-contact-bar"><span class="cv-contact-item">${contact}</span></div>
        </header>
        <div class="cover-body">
          <div class="cover-meta">
            <p>${escapeHTML(letterData.cityDate || "")}</p>
            <p><strong>Para:</strong> ${escapeHTML(letterData.recipient || "Equipe de Recrutamento")} · ${escapeHTML(letterData.company || "")}</p>
            <p><strong>Assunto:</strong> ${escapeHTML(letterData.subject || "")}</p>
          </div>
          <p class="cover-paragraph">${escapeHTML(letterData.greeting || "")}</p>
          <p class="cover-paragraph">${escapeHTML(letterData.opening || "")}</p>
          <p class="cover-paragraph">${escapeHTML(letterData.body || "")}</p>
          <p class="cover-paragraph">${escapeHTML(letterData.closing || "")}</p>
          <div class="cover-signoff">
            <p>Atenciosamente,</p>
            <strong>${escapeHTML(resumeData.name || "Seu Nome")}</strong>
          </div>
        </div>
      </article>
    `;
  }

  function normalizeTokens(text) {
    return (text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9+#.\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3);
  }

  const STOP_WORDS = new Set([
    "para", "com", "que", "dos", "das", "uma", "por", "como", "mais", "sua", "seu",
    "seus", "suas", "nos", "nas", "pela", "pelo", "sobre", "entre", "vaga", "empresa",
    "equipe", "trabalho", "atuar", "busca", "anos", "experiencia", "conhecimento",
    "habilidades", "requisitos", "diferencial", "atividades", "responsabilidades", "area"
  ]);

  function evaluateResumeATS(data, jobDescription) {
    const checks = [];
    let score = 0;

    if (data.name && data.email && data.phone) {
      score += 20;
      checks.push({ ok: true, label: "Dados de contato essenciais preenchidos (nome, e-mail e telefone)." });
    } else {
      checks.push({ ok: false, label: "Complete nome, e-mail e telefone para facilitar o contato do recrutador." });
    }

    const summaryLen = (data.summary || "").trim().length;
    if (summaryLen >= 100 && summaryLen <= 650) {
      score += 20;
      checks.push({ ok: true, label: "Resumo profissional com tamanho ideal para leitura rápida." });
    } else {
      checks.push({ ok: false, label: "Escreva um resumo entre 100 e 650 caracteres destacando área e foco." });
    }

    const exps = Array.isArray(data.experiences) ? data.experiences.filter((e) => e.role || e.company) : [];
    const hasMetrics = exps.some((e) => /\d+%|\d+\s*(mil|milh|clientes|anos|meses|dias|horas|projetos|reais|r\$)/i.test(e.description || ""));
    if (exps.length >= 1) {
      score += 20;
      checks.push({ ok: true, label: `${exps.length} experiência(s) registrada(s) em ordem cronológica.` });
    } else {
      checks.push({ ok: false, label: "Adicione ao menos uma experiência ou projeto relevante." });
    }

    if (hasMetrics) {
      score += 15;
      checks.push({ ok: true, label: "Contém resultados mensuráveis e números nas descrições." });
    } else {
      checks.push({ ok: false, label: "Inclua números ou percentuais de resultado nas experiências (ex.: reduziu 20%)." });
    }

    const skillsCount = (data.skills || []).length;
    if (skillsCount >= 4) {
      score += 15;
      checks.push({ ok: true, label: `${skillsCount} competências listadas para indexação ATS.` });
    } else {
      checks.push({ ok: false, label: "Liste pelo menos 4 competências técnicas ou comportamentais ligadas à vaga." });
    }

    if (Array.isArray(data.education) && data.education.length >= 1) {
      score += 10;
      checks.push({ ok: true, label: "Formação acadêmica informada corretamente." });
    } else {
      checks.push({ ok: false, label: "Informe sua formação acadêmica ou curso técnico principal." });
    }

    // Comparação opcional com descrição da vaga
    let match = null;
    if (jobDescription && jobDescription.trim().length > 15) {
      const resumeFull = [
        data.role,
        data.summary,
        ...(data.experiences || []).map((e) => `${e.role} ${e.company} ${e.description}`),
        ...(data.education || []).map((e) => `${e.degree} ${e.institution} ${e.details}`),
        ...(data.skills || []).map((s) => s.name),
        ...(data.projects || []).map((p) => `${p.name} ${p.description}`)
      ].join(" ");

      const resumeTokens = new Set(normalizeTokens(resumeFull));
      const jobFreq = Object.create(null);
      normalizeTokens(jobDescription).forEach((t) => {
        if (!STOP_WORDS.has(t)) jobFreq[t] = (jobFreq[t] || 0) + 1;
      });
      const keywords = Object.keys(jobFreq)
        .sort((a, b) => jobFreq[b] - jobFreq[a])
        .slice(0, 20);

      const found = keywords.filter((k) => resumeTokens.has(k));
      const missing = keywords.filter((k) => !resumeTokens.has(k));
      const pct = keywords.length ? Math.round((found.length / keywords.length) * 100) : 0;
      match = { pct, found, missing };
    }

    return { score: Math.min(100, score), checks, match };
  }

  global.NexoRenderer = {
    escapeHTML,
    createDefaultResume,
    loadResumeState,
    saveResumeState,
    loadResumeDocs,
    getActiveDocId,
    saveResumeDocs,
    exportPlainTextATS,
    createDefaultCover,
    loadCoverState,
    saveCoverState,
    renderResumeHTML,
    renderCoverLetterHTML,
    evaluateResumeATS
  };
})(window);
