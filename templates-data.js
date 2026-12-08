/* Catálogo Nexo: 25 arquiteturas x 8 variantes tipográficas x 10 paletas = 2000 modelos reais */
(function (global) {
  "use strict";

  const PALETTES = [
    { id: "cobalto", name: "Azul Cobalto", accent: "#2563eb", dark: "#1e3a8a", soft: "#eff6ff", sidebar: "#0f172a", inkOnDark: "#f8fafc" },
    { id: "grafite", name: "Grafite Executivo", accent: "#334155", dark: "#0f172a", soft: "#f1f5f9", sidebar: "#111827", inkOnDark: "#f9fafb" },
    { id: "esmeralda", name: "Verde Esmeralda", accent: "#059669", dark: "#064e3b", soft: "#ecfdf5", sidebar: "#063b2e", inkOnDark: "#f0fdf4" },
    { id: "borgonha", name: "Vinho Borgonha", accent: "#9f1239", dark: "#4c0519", soft: "#fff1f2", sidebar: "#3b0a18", inkOnDark: "#fff1f2" },
    { id: "petroleo", name: "Petróleo Nórdico", accent: "#0e7490", dark: "#164e63", soft: "#ecfeff", sidebar: "#0d3847", inkOnDark: "#ecfeff" },
    { id: "indigo", name: "Índigo Real", accent: "#4338ca", dark: "#312e81", soft: "#eef2ff", sidebar: "#1e1b4b", inkOnDark: "#eef2ff" },
    { id: "terracota", name: "Terracota Editorial", accent: "#c2410c", dark: "#7c2d12", soft: "#fff7ed", sidebar: "#431407", inkOnDark: "#fff7ed" },
    { id: "oceano", name: "Marinho Profundo", accent: "#1d4ed8", dark: "#0b1f52", soft: "#eff6ff", sidebar: "#0b1329", inkOnDark: "#f8fafc" },
    { id: "oliva", name: "Oliva Sofisticado", accent: "#4d7c0f", dark: "#365314", soft: "#f7fee7", sidebar: "#1a2e05", inkOnDark: "#f7fee7" },
    { id: "bronze", name: "Bronze Clássico", accent: "#b45309", dark: "#78350f", soft: "#fffbeb", sidebar: "#451a03", inkOnDark: "#fffbeb" }
  ];

  const STYLE_PRESETS = [
    { id: "sans-clean", label: "Sans Limpo", fontClass: "font-sans", densityClass: "density-balanced", ruleClass: "rule-thin" },
    { id: "display-modern", label: "Display Geométrico", fontClass: "font-display", densityClass: "density-airy", ruleClass: "rule-accent" },
    { id: "serif-editorial", label: "Editorial Serifa", fontClass: "font-editorial", densityClass: "density-balanced", ruleClass: "rule-bold" },
    { id: "compact-exec", label: "Compacto Executivo", fontClass: "font-sans", densityClass: "density-compact", ruleClass: "rule-tinted" },
    { id: "airy-minimal", label: "Aireado Minimalista", fontClass: "font-display", densityClass: "density-airy", ruleClass: "rule-thin" },
    { id: "double-classic", label: "Filete Duplo Clássico", fontClass: "font-editorial", densityClass: "density-compact", ruleClass: "rule-double" },
    { id: "dotted-modern", label: "Divisor Pontilhado", fontClass: "font-sans", densityClass: "density-balanced", ruleClass: "rule-dotted" },
    { id: "accent-marker", label: "Marcador Lateral", fontClass: "font-display", densityClass: "density-balanced", ruleClass: "rule-left-bar" }
  ];

  const LAYOUTS = [
    {
      id: "classic-harvard",
      label: "Clássico Harvard",
      cityNames: ["Harvard", "Boston"],
      category: "ATS & Corporativo",
      inspiration: "Padrão Harvard & Wall Street",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Finanças, Direito, Consultoria, Administração, Auditoria",
      description: "Coluna única tradicional com cabeçalho centralizado e divisores finos de alta legibilidade."
    },
    {
      id: "modern-sidebar-left",
      label: "Barra Lateral Escura",
      cityNames: ["Estocolmo", "Oslo"],
      category: "Moderno & Tech",
      inspiration: "Estilo Resume.io & Pikachu",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: true,
      roles: "Tecnologia, Produto, UX/UI, Marketing, Engenharia",
      description: "Barra lateral escura contrastante à esquerda com foto ou monograma e conteúdo principal amplo."
    },
    {
      id: "modern-sidebar-right",
      label: "Painel Lateral Tonal",
      cityNames: ["Zurique", "Genebra"],
      category: "Moderno & Tech",
      inspiration: "Estilo Novorésumé",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: true,
      roles: "Analista de Dados, Gestor de Projetos, Desenvolvedor, Comercial",
      description: "Conteúdo principal em destaque à esquerda e coluna tonal à direita para habilidades e idiomas."
    },
    {
      id: "executive-banner",
      label: "Faixa Executiva",
      cityNames: ["Londres", "Frankfurt"],
      category: "Executivo & Finanças",
      inspiration: "Estilo Enhancv Executivo",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: true,
      roles: "Diretoria, Gerência, Finanças, Operações, Vendas B2B",
      description: "Faixa superior sólida com alto contraste e hierarquia executiva em coluna única."
    },
    {
      id: "editorial-swiss",
      label: "Grade Suíça",
      cityNames: ["Basileia", "Berna"],
      category: "Criativo & Editorial",
      inspiration: "Estilo Kickresume Editorial",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: false,
      roles: "Design, Arquitetura, Comunicação, Moda, Jornalismo",
      description: "Títulos de seção alinhados à coluna esquerda com ritmo tipográfico suíço."
    },
    {
      id: "minimal-flow",
      label: "Minimalista Flow",
      cityNames: ["Amsterdã", "Copenhague"],
      category: "Moderno & Tech",
      inspiration: "Estilo FlowCV",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Engenharia de Software, Produto, Marketing Digital, RH",
      description: "Espaçamento generoso, tipografia leve e linha de acento discreta."
    },
    {
      id: "timeline-modern",
      label: "Linha do Tempo",
      cityNames: ["Viena", "Munique"],
      category: "Executivo & Finanças",
      inspiration: "Estilo Zety Cascade",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: true,
      roles: "Recursos Humanos, Consultoria, Gestão, Vendas, Educação",
      description: "Trajetória profissional conectada por marcadores verticais de linha do tempo."
    },
    {
      id: "split-header-two-col",
      label: "Cabeçalho Bicolor",
      cityNames: ["Milão", "Madri"],
      category: "Criativo & Editorial",
      inspiration: "Estilo Canva Premium",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: true,
      roles: "Publicidade, Social Media, Eventos, Design Gráfico",
      description: "Cabeçalho dividido com monograma em destaque e corpo equilibrado em duas colunas."
    },
    {
      id: "framed-monogram",
      label: "Moldura Monograma",
      cityNames: ["Paris", "Lyon"],
      category: "Saúde & Direito",
      inspiration: "Estilo Executivo Europeu",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Advocacia, Medicina, Psicologia, Relações Públicas",
      description: "Enquadramento sutil de página com brasão de iniciais e leitura clássica."
    },
    {
      id: "tech-compact",
      label: "Técnico Compacto",
      cityNames: ["Berlim", "Seattle"],
      category: "Moderno & Tech",
      inspiration: "Estilo Reactive Resume Onyx",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Backend, Frontend, DevOps, Ciência de Dados, QA",
      description: "Denso e objetivo para destacar stack tecnológica, projetos e entregas mensuráveis."
    },
    {
      id: "europass-structured",
      label: "Estruturado Europass",
      cityNames: ["Bruxelas", "Dublin"],
      category: "Acadêmico & Europass",
      inspiration: "Padrão Europass Internacional",
      columns: 2,
      atsLevel: "ATS 100%",
      supportsPhoto: true,
      roles: "Vagas Internacionais, Intercâmbio, Pesquisa, ONGs, Setor Público",
      description: "Linhas tabulares com rótulos à esquerda e detalhamento completo à direita."
    },
    {
      id: "bold-block-canva",
      label: "Bloco Geométrico",
      cityNames: ["Barcelona", "Lisboa"],
      category: "Criativo & Editorial",
      inspiration: "Estilo Canva Studio",
      columns: 2,
      atsLevel: "Visual",
      supportsPhoto: true,
      roles: "Branding, Direção de Arte, Arquitetura, Fotografia",
      description: "Faixa vertical geométrica combinada com cartões de leitura nítidos."
    },
    {
      id: "pastel-soft-card",
      label: "Superfícies Suaves",
      cityNames: ["Montreal", "Vancouver"],
      category: "Primeiro Emprego",
      inspiration: "Estilo Kickresume Clean",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: true,
      roles: "Estágio, Trainee, Atendimento, Educação, Saúde",
      description: "Blocos com fundo suave que organizam formação, cursos e primeiras experiências."
    },
    {
      id: "infographic-bars",
      label: "Infográfico de Níveis",
      cityNames: ["Tóquio", "Singapura"],
      category: "Engenharia & Indústria",
      inspiration: "Estilo Enhancv Visual",
      columns: 2,
      atsLevel: "Visual",
      supportsPhoto: true,
      roles: "Engenharia, Produção, Logística, BI, Automação",
      description: "Barras visuais de proficiência para competências técnicas e idiomas."
    },
    {
      id: "academic-lattes",
      label: "Acadêmico & Pesquisa",
      cityNames: ["Oxford", "Cambridge"],
      category: "Acadêmico & Europass",
      inspiration: "Estilo Overleaf Acadêmico",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Docência, Mestrado, Doutorado, Pesquisa Clínica, Laboratório",
      description: "Prioriza titulação acadêmica, certificações, projetos e produção técnica."
    },
    {
      id: "ribbon-header",
      label: "Fita Assimétrica",
      cityNames: ["Austin", "Toronto"],
      category: "Primeiro Emprego",
      inspiration: "Estilo Zety Primo",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: true,
      roles: "Jovem Aprendiz, Estágio, Administrativo, Comercial",
      description: "Faixa assimétrica de entrada que valoriza resumo e potencial mesmo com pouca experiência."
    },
    {
      id: "magazine-masthead",
      label: "Editorial Masthead",
      cityNames: ["Nova York", "Chicago"],
      category: "Criativo & Editorial",
      inspiration: "Estilo Editorial Contemporâneo",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: false,
      roles: "Conteúdo, Editorial, Estratégia, Consultoria Criativa",
      description: "Nome em escala monumental com filetes duplos e corpo em duas colunas."
    },
    {
      id: "compact-onepage",
      label: "Executivo 1 Página",
      cityNames: ["São Paulo", "Curitiba"],
      category: "Executivo & Finanças",
      inspiration: "Estilo Resume.io Santiago",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Diretoria, Controladoria, Compras, Supply Chain, Vendas",
      description: "Aproveitamento máximo de página A4 com grade inferior para habilidades e idiomas."
    },
    {
      id: "gradient-accent-top",
      label: "Borda Cromática",
      cityNames: ["Seul", "Sidney"],
      category: "Engenharia & Indústria",
      inspiration: "Estilo FlowCV Moderno",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: true,
      roles: "Engenharia Civil, Elétrica, Mecânica, Qualidade, Segurança",
      description: "Barra superior cromática e blocos de experiência com filete lateral."
    },
    {
      id: "clean-ats-pure",
      label: "ATS Puro Universal",
      cityNames: ["Ottawa", "Dublin Norte"],
      category: "ATS & Corporativo",
      inspiration: "Padrão Gupy, Workday & Lever",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Todas as áreas corporativas, processos seletivos com triagem automática",
      description: "Estrutura linear sem colunas ou gráficos para leitura perfeita por robôs de recrutamento."
    },
    {
      id: "duotone-split",
      label: "Duotone Assimétrico",
      cityNames: ["Helsinque", "Talim"],
      category: "Moderno & Tech",
      inspiration: "Estilo FlowCV Duotone",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: true,
      roles: "Produto, Dados, Engenharia de Software, Consultoria",
      description: "Coluna esquerda contrastante com cabeçalho integrado e destaque claro para experiência."
    },
    {
      id: "minimal-centered-serif",
      label: "Serifa Centralizada",
      cityNames: ["Edimburgo", "Florença"],
      category: "Acadêmico & Europass",
      inspiration: "Estilo Overleaf Minimal",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Pesquisa, Docência, Redação, Relações Internacionais",
      description: "Composição clássica centralizada com respiro editorial e leitura linear impecável."
    },
    {
      id: "corporate-grid",
      label: "Grade Corporativa",
      cityNames: ["Chicago", "Dallas"],
      category: "Executivo & Finanças",
      inspiration: "Estilo Resume.io Corporate",
      columns: 2,
      atsLevel: "ATS Alto",
      supportsPhoto: false,
      roles: "Finanças, Auditoria, Suprimentos, Gerência de Contas",
      description: "Blocos corporativos em grade estruturada com separação clara entre trajetória e competências."
    },
    {
      id: "creative-diagonal",
      label: "Faixa Diagonal Studio",
      cityNames: ["Rio", "Buenos Aires"],
      category: "Criativo & Editorial",
      inspiration: "Estilo Canva Criativo",
      columns: 2,
      atsLevel: "Visual",
      supportsPhoto: true,
      roles: "Design, Moda, Marketing, Audiovisual, Eventos",
      description: "Entrada diagonal com presença visual marcante e coluna lateral para portfólio e competências."
    },
    {
      id: "legal-formal",
      label: "Jurídico & Institucional",
      cityNames: ["Coimbra", "Brasília"],
      category: "Saúde & Direito",
      inspiration: "Estilo Institucional OAB/Conselhos",
      columns: 1,
      atsLevel: "ATS 100%",
      supportsPhoto: false,
      roles: "Advocacia, Compliance, Medicina, Psicologia, Setor Público",
      description: "Hierarquia sóbria e formal com filetes institucionais e foco em credenciais."
    }
  ];

  const CATEGORIES = [
    "Todos",
    "ATS & Corporativo",
    "Moderno & Tech",
    "Executivo & Finanças",
    "Criativo & Editorial",
    "Acadêmico & Europass",
    "Primeiro Emprego",
    "Saúde & Direito",
    "Engenharia & Indústria"
  ];

  // Gerar os 2000 modelos determinísticos (25 layouts * 8 estilos * 10 paletas)
  const TEMPLATES = [];
  const TEMPLATE_MAP = Object.create(null);

  LAYOUTS.forEach((layout, lIdx) => {
    STYLE_PRESETS.forEach((style, sIdx) => {
      PALETTES.forEach((palette, pIdx) => {
        const baseCity = layout.cityNames[(sIdx + pIdx) % layout.cityNames.length];
        const variantNum = sIdx * PALETTES.length + pIdx + 1;
        const id = `${layout.id}--${style.id}--${palette.id}`;
        const name = `${baseCity} ${palette.name.split(" ")[0]} ${variantNum}`;
        const item = {
          id,
          index: TEMPLATES.length + 1,
          name,
          layout: layout.id,
          layoutLabel: layout.label,
          stylePreset: style.id,
          styleLabel: style.label,
          fontClass: style.fontClass,
          densityClass: style.densityClass,
          ruleClass: style.ruleClass,
          paletteId: palette.id,
          paletteName: palette.name,
          accent: palette.accent,
          accentDark: palette.dark,
          accentSoft: palette.soft,
          sidebarBg: palette.sidebar,
          inkOnDark: palette.inkOnDark,
          category: layout.category,
          inspiration: layout.inspiration,
          columns: layout.columns,
          atsLevel: layout.atsLevel,
          supportsPhoto: layout.supportsPhoto,
          roles: layout.roles,
          description: `${layout.description} Acabamento ${style.label.toLowerCase()} na paleta ${palette.name}.`
        };
        TEMPLATES.push(item);
        TEMPLATE_MAP[id] = item;
      });
    });
  });

  // Aliases para compatibilidade com links antigos
  const ALIASES = {
    classico: TEMPLATES.find((t) => t.layout === "classic-harvard" && t.paletteId === "grafite").id,
    moderno: TEMPLATES.find((t) => t.layout === "modern-sidebar-left" && t.paletteId === "cobalto").id,
    essencial: TEMPLATES.find((t) => t.layout === "minimal-flow" && t.paletteId === "petroleo").id
  };

  function getTemplateById(id) {
    if (!id) return TEMPLATES[0];
    if (ALIASES[id]) return TEMPLATE_MAP[ALIASES[id]];
    return TEMPLATE_MAP[id] || TEMPLATES[0];
  }

  const SAMPLE_PROFILES = {
    produto: {
      name: "Marina Costa",
      role: "Product Designer Sênior",
      email: "marina.costa@email.com",
      phone: "(11) 98765-4321",
      location: "São Paulo, SP",
      link: "linkedin.com/in/marinacosta",
      photo: "",
      summary: "Designer de Produto com 7 anos de experiência em produtos financeiros e plataformas B2B SaaS. Especialista em arquitetura de informação, Design Systems e testes de usabilidade com foco em conversão, acessibilidade e retenção.",
      experiences: [
        {
          role: "Product Designer Sênior",
          company: "Banco Horizonte Digital",
          period: "Mar 2023 - Atual",
          location: "São Paulo, SP",
          description: "- Liderança de design na jornada de onboarding PJ, reduzindo o abandono em 34%.\n- Evolução de Design System multi-marca utilizado por 14 squads de engenharia.\n- Condução de 40+ entrevistas e testes moderados com clientes empresariais."
        },
        {
          role: "UX/UI Designer Pleno",
          company: "Plataforma Veloce",
          period: "Fev 2020 - Fev 2023",
          location: "Remoto",
          description: "- Redesenvolvimento completo do painel de faturamento e fluxos de checkout, elevando o NPS de 42 para 68.\n- Implementação de métricas de funil com redução de 28% em chamados de suporte."
        },
        {
          role: "Designer de Interface Júnior",
          company: "Estúdio Pulso Digital",
          period: "Jan 2018 - Jan 2020",
          location: "São Paulo, SP",
          description: "- Prototipagem responsiva de portais corporativos e aplicativos móveis em Figma e Sketch.\n- Padronização de componentes acessíveis seguindo critérios WCAG AA."
        }
      ],
      education: [
        {
          degree: "Pós-graduação em Experiência do Usuário (UX)",
          institution: "ESPM São Paulo",
          period: "2020 - 2021",
          details: "Pesquisa aplicada em produtos financeiros digitais."
        },
        {
          degree: "Bacharelado em Design Digital",
          institution: "Universidade Presbiteriana Mackenzie",
          period: "2014 - 2018",
          details: "Projeto de conclusão premiado em usabilidade acessível."
        }
      ],
      skills: [
        { name: "Figma & Design Systems", level: 5 },
        { name: "Pesquisa com Usuários", level: 5 },
        { name: "Prototipagem Interativa", level: 4 },
        { name: "Arquitetura de Informação", level: 5 },
        { name: "HTML / CSS & Tokens", level: 4 },
        { name: "Métricas de Produto (NPS/Funil)", level: 4 }
      ],
      languages: [
        { name: "Português", level: "Nativo" },
        { name: "Inglês", level: "Fluente" },
        { name: "Espanhol", level: "Intermediário" }
      ],
      projects: [
        {
          name: "Sistema de Acessibilidade WCAG AA",
          period: "2024",
          description: "Guia aberto de contraste e navegação por teclado adotado por toda a equipe de engenharia."
        },
        {
          name: "Mentoria em Transição para UX",
          period: "2023",
          description: "Acompanhamento de portfólio e entrevistas para 18 designers em início de carreira."
        }
      ]
    },
    tech: {
      name: "Rafael Souza",
      role: "Engenheiro de Software Full Stack",
      email: "rafael.souza@devmail.com",
      phone: "(21) 99412-8830",
      location: "Rio de Janeiro, RJ",
      link: "github.com/rafaelsouza",
      photo: "",
      summary: "Engenheiro de Software com 6 anos construindo APIs distribuídas e interfaces web de alta performance com TypeScript, Node.js, React e PostgreSQL, com forte cultura de testes e observabilidade.",
      experiences: [
        {
          role: "Engenheiro de Software Sênior",
          company: "NuvemPay Pagamentos",
          period: "Jan 2022 - Atual",
          location: "Remoto",
          description: "- Arquitetura de microsserviços de conciliação processando 1,8 milhão de transações diárias com latência p99 abaixo de 120 ms.\n- Redução de 38% no custo de nuvem AWS por meio de otimização de filas e cache Redis."
        },
        {
          role: "Desenvolvedor Full Stack Pleno",
          company: "LogisTech Brasil",
          period: "Jun 2019 - Dez 2021",
          location: "Rio de Janeiro, RJ",
          description: "- Migração do painel logístico legado para React e APIs REST, reduzindo falhas de deploy em 55% com CI/CD.\n- Criação de cobertura de testes automatizados (Jest e Playwright) acima de 85%."
        },
        {
          role: "Desenvolvedor Web Júnior",
          company: "Agência Conecta Tech",
          period: "Fev 2018 - Mai 2019",
          location: "Rio de Janeiro, RJ",
          description: "- Desenvolvimento de aplicações web responsivas com JavaScript moderno, Node.js e bancos relacionais."
        }
      ],
      education: [
        {
          degree: "Bacharelado em Ciência da Computação",
          institution: "Universidade Federal do Rio de Janeiro (UFRJ)",
          period: "2015 - 2019",
          details: "Iniciação científica em sistemas distribuídos."
        },
        {
          degree: "AWS Certified Solutions Architect",
          institution: "Amazon Web Services",
          period: "2023",
          details: "Certificação ativa em arquitetura escalável em nuvem."
        }
      ],
      skills: [
        { name: "TypeScript / JavaScript", level: 5 },
        { name: "React & Next.js", level: 5 },
        { name: "Node.js & PostgreSQL", level: 5 },
        { name: "Docker, Kubernetes & AWS", level: 4 },
        { name: "Redis & Mensageria", level: 4 },
        { name: "Testes Automatizados & CI/CD", level: 4 }
      ],
      languages: [
        { name: "Português", level: "Nativo" },
        { name: "Inglês", level: "Avançado" }
      ],
      projects: [
        {
          name: "Monitor de Filas Open Source",
          period: "2024",
          description: "Biblioteca TypeScript para observabilidade de filas Redis com mais de 400 estrelas no GitHub."
        },
        {
          name: "API Starter Kit Multi-Tenant",
          period: "2023",
          description: "Template com autenticação JWT, rate limiting e migrations automatizadas."
        }
      ]
    },
    executivo: {
      name: "Carolina Mendes",
      role: "Gerente Financeira e Controladoria",
      email: "carolina.mendes@corporativo.com",
      phone: "(11) 97220-1145",
      location: "São Paulo, SP",
      link: "linkedin.com/in/carolinamendes-fin",
      photo: "",
      summary: "Executiva de Finanças com 11 anos em planejamento financeiro (FP&A), governança, redução de custos e estruturação de indicadores estratégicos para conselhos e auditorias.",
      experiences: [
        {
          role: "Gerente de Controladoria e FP&A",
          company: "Grupo Industrial Atlântico",
          period: "Abr 2021 - Atual",
          location: "São Paulo, SP",
          description: "- Gestão de orçamento anual de R$ 280 milhões e renegociação de contratos com economia de 12% ao ano.\n- Liderança direta de 11 especialistas entre contabilidade, tesouraria e planejamento."
        },
        {
          role: "Coordenadora Financeira",
          company: "Varejo Sul S.A.",
          period: "Mar 2017 - Mar 2021",
          location: "Curitiba, PR",
          description: "- Implantação de fechamento contábil em D+4 e automatização de relatórios gerenciais em Power BI.\n- Estruturação de fluxo de caixa diário para 42 lojas."
        },
        {
          role: "Analista Financeira Sênior",
          company: "Consultoria Vértice",
          period: "Jan 2014 - Fev 2017",
          location: "São Paulo, SP",
          description: "- Modelagem financeira e avaliação de viabilidade (valuation) em projetos de expansão industrial."
        }
      ],
      education: [
        {
          degree: "MBA em Finanças Corporativas",
          institution: "Fundação Getulio Vargas (FGV)",
          period: "2018 - 2020",
          details: "Ênfase em valuation e gestão de risco."
        },
        {
          degree: "Ciências Contábeis",
          institution: "USP",
          period: "2010 - 2014",
          details: "CRC ativo."
        }
      ],
      skills: [
        { name: "Planejamento Financeiro (FP&A)", level: 5 },
        { name: "Modelagem & Valuation", level: 5 },
        { name: "Power BI & Excel Avançado", level: 5 },
        { name: "SAP S/4HANA", level: 4 },
        { name: "Governança & Auditoria", level: 5 },
        { name: "Liderança de Equipes", level: 5 }
      ],
      languages: [
        { name: "Português", level: "Nativo" },
        { name: "Inglês", level: "Fluente" }
      ],
      projects: [
        {
          name: "Comitê de Eficiência Orçamentária",
          period: "2023",
          description: "Programa interno de orçamento base zero aplicado a 6 unidades fabris com economia de R$ 9,4 milhões."
        }
      ]
    },
    estagio: {
      name: "Lucas Ferreira",
      role: "Estudante de Administração (Estágio)",
      email: "lucas.ferreira@universidade.br",
      phone: "(31) 99104-5520",
      location: "Belo Horizonte, MG",
      link: "linkedin.com/in/lucasferreira-adm",
      photo: "",
      summary: "Graduando do 5º período em Administração com vivência prática em empresa júnior, domínio de planilhas financeiras, organização de rotinas e facilidade para trabalho colaborativo.",
      experiences: [
        {
          role: "Consultor de Projetos (Empresa Júnior)",
          company: "Consultoria Júnior UFMG",
          period: "Ago 2024 - Atual",
          location: "Belo Horizonte, MG",
          description: "- Mapeamento de processos e controle de fluxo de caixa para 4 microempresas locais.\n- Elaboração de apresentações executivas e acompanhamento semanal de metas."
        },
        {
          role: "Monitor Acadêmico de Estatística",
          company: "FACE UFMG",
          period: "Mar 2024 - Jul 2024",
          location: "Belo Horizonte, MG",
          description: "- Apoio a 45 calouros em resolução de listas, análise de dados e uso de planilhas."
        }
      ],
      education: [
        {
          degree: "Bacharelado em Administração",
          institution: "Universidade Federal de Minas Gerais (UFMG)",
          period: "2023 - 2026 (cursando)",
          details: "Previsão de formatura: dezembro de 2026. CR global: 8,7."
        },
        {
          degree: "Curso de Excel Aplicado a Negócios",
          institution: "Fundação Bradesco",
          period: "2024",
          details: "Carga horária: 40 horas (PROCV, Tabelas Dinâmicas e Dashboards)."
        }
      ],
      skills: [
        { name: "Excel e Google Planilhas", level: 4 },
        { name: "Atendimento e Comunicação", level: 5 },
        { name: "Mapeamento de Processos", level: 4 },
        { name: "Apresentações Executivas", level: 4 },
        { name: "Power BI Básico", level: 3 }
      ],
      languages: [
        { name: "Português", level: "Nativo" },
        { name: "Inglês", level: "Intermediário" }
      ],
      projects: [
        {
          name: "Semana Acadêmica de Gestão",
          period: "2024",
          description: "Apoio na organização de 8 palestras e credenciamento para mais de 300 estudantes."
        }
      ]
    }
  };

  const COVER_LETTER_TEMPLATES = [
    {
      id: "corporativo",
      title: "Corporativo & Pleno",
      subject: "Candidatura para a vaga de {{role}}",
      greeting: "Prezada equipe de recrutamento,",
      opening: "Escrevo para manifestar meu interesse na posição de {{role}} na {{company}}. Com trajetória consolidada na área, acompanho o trabalho da empresa e identifico forte alinhamento com minha experiência em resultados mensuráveis e colaboração entre equipes.",
      body: "Na minha atuação mais recente, liderei iniciativas estratégicas voltadas para eficiência operacional, melhoria contínua de processos e entrega consistente de metas. Destaco minha capacidade de transformar diagnósticos em planos práticos de execução.",
      closing: "Fico à disposição para uma conversa onde possa detalhar como minha experiência pode contribuir para os próximos objetivos da {{company}}."
    },
    {
      id: "tech",
      title: "Tecnologia & Produto",
      subject: "Candidatura: {{role}} na {{company}}",
      greeting: "Olá, equipe da {{company}},",
      opening: "Tenho grande interesse na oportunidade para {{role}}. Acompanho a evolução técnica dos produtos da {{company}} e acredito que minha experiência em arquitetura, qualidade de entrega e trabalho próximo a produto pode agregar valor desde as primeiras semanas.",
      body: "Ao longo dos últimos projetos, atuei do levantamento de requisitos até a produção, priorizando código sustentável, métricas claras e boa experiência para quem usa o produto no dia a dia.",
      closing: "Será um prazer conversar com vocês sobre os desafios técnicos atuais do time e compartilhar exemplos do meu trabalho."
    },
    {
      id: "estagio",
      title: "Primeiro Emprego & Estágio",
      subject: "Candidatura para Estágio em {{role}}",
      greeting: "Prezados recrutadores da {{company}},",
      opening: "Sou estudante em busca de uma oportunidade de estágio como {{role}} na {{company}}. Admiro a cultura de desenvolvimento de talentos da organização e quero aplicar meus conhecimentos acadêmicos em desafios reais.",
      body: "Durante minha formação e atividades extracurriculares, desenvolvi organização, facilidade para aprender ferramentas novas e compromisso com prazos e trabalho em equipe.",
      closing: "Agradeço pela atenção ao meu currículo e coloco-me à disposição para participar das próximas etapas do processo seletivo."
    },
    {
      id: "transicao",
      title: "Transição de Carreira",
      subject: "Interesse na vaga de {{role}}",
      greeting: "Prezada equipe de seleção,",
      opening: "Estou direcionando minha carreira para atuar como {{role}} e vejo na {{company}} o ambiente ideal para unir minha bagagem prévia com minha formação recente na nova área.",
      body: "Minha experiência anterior fortaleceu competências transferíveis essenciais como comunicação clara, resolução de problemas e foco no cliente, que hoje aplico diretamente aos projetos práticos que venho desenvolvendo.",
      closing: "Agradeço a oportunidade de apresentar minha trajetória e fico disponível para uma entrevista."
    }
  ];

  const PHRASE_BANK = {
    "Tecnologia": [
      "Reduzi o tempo de carregamento das páginas principais em 42% após otimização de consultas e cache.",
      "Arquitetei APIs REST escaláveis atendendo mais de 500 mil requisições diárias com 99,9% de disponibilidade.",
      "Implementei esteira de testes automatizados e CI/CD, reduzindo falhas em produção em 60%.",
      "Colaborei com Produto e Design para lançar fluxo de cadastro que elevou a conversão em 23%."
    ],
    "Administrativo & Finanças": [
      "Gerenciei orçamento anual de R$ 15 milhões com variação inferior a 2% sobre o planejado.",
      "Automatizei planilhas de conciliação e fechamento mensal, economizando 18 horas semanais da equipe.",
      "Renegociei contratos com fornecedores estratégicos gerando redução de custos de 11% ao ano.",
      "Estruturei indicadores financeiros em Power BI para acompanhamento semanal da diretoria."
    ],
    "Marketing & Vendas": [
      "Ampliei a geração de leads qualificados em 48% por meio de campanhas segmentadas e SEO.",
      "Superei a meta trimestral de vendas em 124% mantendo taxa de retenção acima de 90%.",
      "Criei régua de relacionamento por e-mail que elevou a reativação de clientes inativos em 19%.",
      "Conduzi apresentações comerciais para contas corporativas com ciclo médio reduzido em 15 dias."
    ],
    "Saúde & Educação": [
      "Realizei atendimento humanizado a mais de 35 pacientes por semana seguindo protocolos clínicos.",
      "Organizei treinamentos de atualização técnica para equipe multidisciplinar de 20 profissionais.",
      "Elaborei planos individuais de acompanhamento com melhora mensurável na adesão ao tratamento.",
      "Coordenei projetos pedagógicos interdisciplinares com foco em inclusão e desempenho."
    ],
    "Primeiro Emprego & Estágio": [
      "Apoiei a organização de documentos, planilhas e atendimento inicial com agilidade e precisão.",
      "Participei de projeto acadêmico aplicando pesquisa de campo e apresentação de resultados.",
      "Desenvolvi controle semanal de tarefas que reduziu atrasos nas entregas da equipe júnior.",
      "Aprendi novas ferramentas digitais em poucas semanas para apoiar demandas operacionais."
    ]
  };

  global.NexoData = {
    PALETTES,
    STYLE_PRESETS,
    LAYOUTS,
    CATEGORIES,
    TEMPLATES,
    TEMPLATE_MAP,
    SAMPLE_PROFILES,
    COVER_LETTER_TEMPLATES,
    PHRASE_BANK,
    getTemplateById
  };
})(window);
