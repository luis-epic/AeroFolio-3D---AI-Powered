import type { Language } from '../types';
export type { Language };

export const TRANSLATIONS = {
  en: {
    home: {
      role: "AI Systems Engineer & Creative Architect",
      description: "I architect production LLM agents, RAG knowledge pipelines, and 60 FPS WebGL interfaces. Turning generative AI into fast, interactive products.",
      pillars: ["Production LLM Agents", "RAG & NotebookLM Pipelines", "60 FPS WebGL"],
      cta: {
        sound: "Listen",
        mute: "Mute",
        replay: "Replay",
        volume: "Volume",

        next: "Next",
        quickView: "Quick view",
        fullView: "3D view"
      }
    },
    projects: {
      title: "Projects",
      items: [
        {
          id: 0,
          title: "AeroFolio 3D (This Site)",
          tech: "R3F, Gemini AI, TypeScript, Next.js",
          description: "An immersive spatial web experience merging 3D interactivity with Generative AI. Features a physics-based environment, LLM-powered voice assistant, and hybrid DOM/WebGL navigation. Optimized for performance.",
          link: "https://aerofolio-3d.vercel.app"
        },
        {
          id: 1,
          title: "Neural Vision Edge",
          tech: "Python, TensorFlow Lite, FastAPI",
          description: "Serverless computer vision architecture capable of 60 FPS object detection on IoT devices. Implements custom quantization pipelines to reduce model size by 75% without accuracy loss.",
          link: "https://neural-vision-edge.vercel.app"
        },
        {
          id: 2,
          title: "EcoData Geospatial",
          tech: "React, WebGL, D3.js, Node.js",
          description: "High-performance dashboard visualizing terabytes of real-time climate data. Uses instanced rendering for millions of data points and WebSockets for live telemetry updates.",
          link: "https://ecodata-geospatial.vercel.app"
        },
        {
          id: 3,
          title: "CryptoSentinel DeFi",
          tech: "Solidity, Graph Protocol, Next.js",
          description: "Automated smart contract auditor utilizing historical on-chain data to predict liquidity exploits. Features a decentralized dashboard for real-time transaction monitoring.",
          link: "https://crypto-sentinel-defi.vercel.app"
        },
        {
          id: 4,
          title: "Royal Vision Suite",
          tech: "React, Supabase, TypeScript, TailwindCSS, PostgreSQL",
          description: "Comprehensive ERP system designed for opticians and visual health centers. Manages clinical patient records, vision exams, automated scheduling, inventory control, and real-time sales reporting with secure Row Level Security (RLS) policies.",
          link: "https://royal-vision-suite.vercel.app"
        }
      ]
    },
    about: {
      title: "AI Voice Assistant",
      subtitle: "Gemini Neural Male Voice · Guided Overview",
      placeholder: "Ask anything about Luis or his work...",
      send: "Send",
      initialMessage: "Welcome. I am Luis Martinez's voice guide. I would be glad to explain, in clear and approachable language, what Luis builds, how this interactive 3D space works, and how he applies artificial intelligence to solve everyday problems. What would you like to explore first?",
      quickQuestions: [
        "What does Luis build and how can his work help?",
        "How does this interactive 3D space work?",
        "How does he apply AI to real-world projects?",
        "What ideas are stored in his digital library?"
      ],
      knowledgeMode: {
        active: "NotebookLM Archive",
        inactive: "Open Conversation",
        tooltip: "Use Luis's curated NotebookLM knowledge archive for grounded explanations",
        statusActive: "NotebookLM Archive active",
        statusInactive: "Open conversation mode",
        badge: "NotebookLM Synced",
        switchedToActive: "I have connected to Luis's curated NotebookLM archive. My answers will now draw directly from his documented projects and notes.",
        switchedToInactive: "Open conversation mode is now active. You may ask broader questions about technology, artificial intelligence, or Luis's work.",
        initializing: "Connecting...",
        initialized: "Archive ready",
        podsSynced: "5 Notebooks Synced",
        floatingTitle: "NotebookLM Archive",
        floatingSubtitle: "Curated Knowledge",
        openAssistant: "Open AI Voice Assistant",
        notebooksListTitle: "Connected Knowledge Notes"
      }
    },
    contact: {
      title: "Let's Connect",
      description: "Currently open for freelance projects and full-time opportunities in Frontend Architecture and AI Integration.",
      email: "luismartinez.developer@gmail.com",
      linkedin: "LinkedIn Profile",
      github: "GitHub Profile"
    },
    library: {
      title: "Cyber Archive // Knowledge Base",
      subtitle: "Curated engineering readings, system architecture papers, and 3D graphics research.",
      filterAll: "All Files",
      filterArch: "Systems & Architecture",
      filter3D: "3D & Creative Web",
      filterAI: "Generative AI & LLMs",
      filterUI: "UI & Product Engineering",
      readLink: "Explore Resource",
      statusReading: "Archived & Verified",
      items: [
        {
          id: 0,
          title: "Designing Data-Intensive Applications",
          author: "Martin Kleppmann",
          category: "Systems & Architecture",
          tag: "Distributed Systems, Consistency, Storage Engines",
          year: "Foundational",
          description: "The gold standard for understanding reliability, scalability, and maintainability in high-load data architectures.",
          takeaway: "Mastering storage formats, replication logs, and consensus guarantees when designing distributed services.",
          link: "https://dataintensive.net/"
        },
        {
          id: 1,
          title: "Real-Time Rendering (Fourth Edition)",
          author: "Tomas Akenine-Möller et al.",
          category: "3D & Creative Web",
          tag: "WebGL, Shaders, PBR, Spatial Math",
          year: "Industry Bible",
          description: "Comprehensive mathematical and algorithmic reference for modern real-time computer graphics pipelines.",
          takeaway: "Physically based lighting models, GPU rasterization math, and low-latency post-processing techniques.",
          link: "https://www.realtimerendering.com/"
        },
        {
          id: 2,
          title: "Generative AI Architecture & LLM Agents",
          author: "Vaswani et al. / Research Papers",
          category: "Generative AI & LLMs",
          tag: "Transformers, Attention, Multimodal, Latency",
          year: "Contemporary",
          description: "Curated collection of core papers behind modern transformer architectures, streaming tokenizers, and multimodal context windows.",
          takeaway: "Engineering robust client-server pipelines with low-latency streaming and tool-calling agent loops.",
          link: "https://arxiv.org/abs/1706.03762"
        },
        {
          id: 3,
          title: "Clean Architecture & Frontend Modularity",
          author: "Robert C. Martin / Modern Web Patterns",
          category: "UI & Product Engineering",
          tag: "TypeScript, State Decoupling, Microfrontends",
          year: "Core Craft",
          description: "Separation of concerns between application business logic, persistent data stores, and ephemeral view presentations.",
          takeaway: "Building maintainable, testable UI architectures that scale without coupling framework dependencies.",
          link: "https://blog.cleancoder.com/"
        },
        {
          id: 4,
          title: "Three.js & WebGL Shaders Masterclass",
          author: "Creative Coding Archive",
          category: "3D & Creative Web",
          tag: "GLSL, Vertex Shaders, Post-processing, Math",
          year: "Creative Tech",
          description: "In-depth guide to writing custom GLSL fragment shaders, procedural noise generation, and GPU buffer optimizations.",
          takeaway: "Crafting bespoke visual effects, holographic dispersion, and high-DPR 60 FPS spatial interactive web experiences.",
          link: "https://threejs.org/docs/"
        }
      ]
    },
    labels: {
      home: "HOME",
      projects: "PROJECTS",
      about: "ABOUT / AI",
      library: "LIBRARY // ARCHIVE",
      contact: "CONTACT"
    },
    instructions: {
      section: "Press X or Click Close to return"
    },
    stats: {
      online: "ONLINE",
      coreDirectives: "Core Directives",
      react: "React / Next.js",
      threejs: "Three.js / WebGL",
      ai: "Generative AI",
      systemLoad: "System Load",
      cpuOptimal: "CPU: 85% - OPTIMAL",
      signalOpen: "SIGNAL.STATUS: OPEN",
      repos: "Repositories",
      followers: "Followers",
      stars: "Stars",
      fetching: "FETCHING DATA...",
      rateLimited: "GitHub's hourly request limit was reached. Live stats will be back shortly.",
      unavailable: "Live GitHub stats are unavailable right now.",
      viewOnGitHub: "View profile on GitHub"
    },
    ambient: {
      label: "Ambient Audio",
      active: "AMBIENT ON",
      muted: "AMBIENT OFF",
      toggleTitle: "Toggle ambient background audio"
    }
  },
  es: {
    home: {
      role: "Ingeniero Especialista en IA y Arquitectura Web",
      description: "Diseño agentes LLM, pipelines RAG y experiencias WebGL de alto rendimiento en producción. Transformo la IA generativa en productos rápidos e interactivos.",
      pillars: ["Agentes LLM en Producción", "Pipelines RAG y NotebookLM", "WebGL a 60 FPS"],
      cta: {
        sound: "Escuchar",
        mute: "Silenciar",
        replay: "Ver de nuevo",
        volume: "Volumen",

        next: "Siguiente",
        quickView: "Versión rápida",
        fullView: "Vista 3D"
      }
    },
    projects: {
      title: "Proyectos Destacados",
      items: [
        {
          id: 0,
          title: "AeroFolio 3D (Esta Web)",
          tech: "R3F, Gemini AI, TypeScript, Next.js",
          description: "Experiencia web inmersiva que fusiona interactividad 3D con IA Generativa. Incluye entorno basado en físicas, asistente de voz potenciado por LLM y navegación híbrida DOM/WebGL. Altamente optimizado.",
          link: "https://aerofolio-3d.vercel.app"
        },
        {
          id: 1,
          title: "Neural Vision Edge",
          tech: "Python, TensorFlow Lite, FastAPI",
          description: "Arquitectura de visión por computadora serverless capaz de procesar 60 FPS en dispositivos IoT. Implementa pipelines de cuantización para reducir el modelo un 75% sin perder precisión.",
          link: "https://neural-vision-edge.vercel.app"
        },
        {
          id: 2,
          title: "EcoData Geospatial",
          tech: "React, WebGL, D3.js, Node.js",
          description: "Dashboard de alto rendimiento que visualiza terabytes de datos climáticos en tiempo real. Usa renderizado instanciado para millones de puntos y WebSockets para telemetría en vivo.",
          link: "https://ecodata-geospatial.vercel.app"
        },
        {
          id: 3,
          title: "CryptoSentinel DeFi",
          tech: "Solidity, Graph Protocol, Next.js",
          description: "Auditor de contratos inteligentes automatizado que utiliza datos on-chain históricos para predecir exploits de liquidez. Incluye dashboard descentralizado de monitoreo.",
          link: "https://crypto-sentinel-defi.vercel.app"
        },
        {
          id: 4,
          title: "Royal Vision Suite",
          tech: "React, Supabase, TypeScript, TailwindCSS, PostgreSQL",
          description: "Sistema de gestión integral para centros ópticos y optometrías. Administra pacientes, exámenes visuales, citas automáticas, control de inventario y facturación en tiempo real bajo estrictas políticas de seguridad (RLS).",
          link: "https://royal-vision-suite.vercel.app"
        }
      ]
    },
    about: {
      title: "Asistente de Voz IA",
      subtitle: "Voz Neuronal Masculina · Gemini",
      placeholder: "Escriba su pregunta con total confianza...",
      send: "Enviar",
      initialMessage: "Bienvenido. Soy el asistente de voz de Luis Martínez. Con gusto le explico, de manera clara y sin tecnicismos innecesarios, a qué se dedica Luis, cómo funciona este espacio interactivo en 3D y cómo aplica la inteligencia artificial en soluciones prácticas. ¿Qué le gustaría conocer primero?",
      quickQuestions: [
        "¿A qué se dedica Luis y qué proyectos crea?",
        "¿Cómo funciona esta experiencia 3D interactiva?",
        "¿Cómo aplica la inteligencia artificial en casos reales?",
        "¿Qué temas reúne en su biblioteca digital?"
      ],
      knowledgeMode: {
        active: "Archivo NotebookLM",
        inactive: "Conversación Abierta",
        tooltip: "Consultar las notas y proyectos documentados de Luis en NotebookLM",
        statusActive: "Archivo NotebookLM activo",
        statusInactive: "Modo conversación abierta",
        badge: "NotebookLM Conectado",
        switchedToActive: "He conectado la consulta con los cuadernos de NotebookLM de Luis. A partir de ahora responderé apoyándome directamente en sus proyectos y notas documentadas.",
        switchedToInactive: "He activado el modo de conversación abierta. Puede hacerme preguntas más amplias sobre inteligencia artificial, innovación digital o el trabajo de Luis.",
        initializing: "Conectando...",
        initialized: "Archivo listo",
        podsSynced: "5 Cuadernos Sincronizados",
        floatingTitle: "Archivo NotebookLM",
        floatingSubtitle: "Conocimiento Documentado",
        openAssistant: "Abrir Asistente de Voz",
        notebooksListTitle: "Cuadernos Conectados"
      }
    },
    contact: {
      title: "Conectemos",
      description: "Actualmente disponible para proyectos freelance y oportunidades full-time en Arquitectura Frontend e Integración de IA.",
      email: "luismartinez.developer@gmail.com",
      linkedin: "Perfil LinkedIn",
      github: "Perfil GitHub"
    },
    library: {
      title: "Archivo Digital // Base de Conocimiento",
      subtitle: "Lecturas seleccionadas de ingeniería, arquitectura de sistemas e investigación en gráficos 3D.",
      filterAll: "Todos",
      filterArch: "Sistemas y Arquitectura",
      filter3D: "3D y Web Creativa",
      filterAI: "IA Generativa y LLMs",
      filterUI: "UI e Ingeniería de Producto",
      readLink: "Explorar Recurso",
      statusReading: "Archivado y Verificado",
      items: [
        {
          id: 0,
          title: "Designing Data-Intensive Applications",
          author: "Martin Kleppmann",
          category: "Sistemas y Arquitectura",
          tag: "Sistemas Distribuidos, Consistencia, Storage Engines",
          year: "Fundamental",
          description: "La referencia de oro para comprender confiabilidad, escalabilidad y mantenimiento en arquitecturas de datos de alta carga.",
          takeaway: "Dominio de formatos de almacenamiento, replicación y consenso al diseñar servicios distribuidos robustos.",
          link: "https://dataintensive.net/"
        },
        {
          id: 1,
          title: "Real-Time Rendering (Cuarta Edición)",
          author: "Tomas Akenine-Möller et al.",
          category: "3D y Web Creativa",
          tag: "WebGL, Shaders, PBR, Matemáticas Espaciales",
          year: "Biblia de la Industria",
          description: "Manual exhaustivo sobre los algoritmos matemáticos y pipelines modernos de gráficos por computadora en tiempo real.",
          takeaway: "Modelos de iluminación física, rasterización en GPU y técnicas de post-procesamiento de baja latencia.",
          link: "https://www.realtimerendering.com/"
        },
        {
          id: 2,
          title: "Arquitectura de IA Generativa y Agentes LLM",
          author: "Vaswani et al. / Artículos de Investigación",
          category: "IA Generativa y LLMs",
          tag: "Transformers, Atención, Multimodal, Latencia",
          year: "Contemporáneo",
          description: "Compendio de investigaciones clave sobre arquitecturas transformer, tokenización en streaming y ventanas de contexto multimodal.",
          takeaway: "Ingeniería de flujos cliente-servidor resilientes con streaming de baja latencia y bucles de agentes con tool-calling.",
          link: "https://arxiv.org/abs/1706.03762"
        },
        {
          id: 3,
          title: "Clean Architecture y Modularidad en Frontend",
          author: "Robert C. Martin / Patrones Web Modernos",
          category: "UI e Ingeniería de Producto",
          tag: "TypeScript, Desacoplamiento de Estado, Microfrontends",
          year: "Buenas Prácticas",
          description: "Separación estricta entre la lógica de negocio, almacenes de datos y la capa de presentación efímera de la interfaz.",
          takeaway: "Construcción de arquitecturas de interfaz escalables y testables sin acoplar dependencias de frameworks.",
          link: "https://blog.cleancoder.com/"
        },
        {
          id: 4,
          title: "Masterclass de Shaders Three.js y WebGL",
          author: "Archivo de Creative Coding",
          category: "3D y Web Creativa",
          tag: "GLSL, Vertex Shaders, Post-procesamiento, Math",
          year: "Tecnología Creativa",
          description: "Guía práctica para escribir fragment shaders GLSL personalizados, generación de ruido procedural y optimización de buffers.",
          takeaway: "Creación de efectos visuales a medida, dispersión holográfica y experiencias 3D interactivas a 60 FPS con alto DPR.",
          link: "https://threejs.org/docs/"
        }
      ]
    },
    labels: {
      home: "INICIO",
      projects: "PROYECTOS",
      about: "SOBRE MI / IA",
      library: "BIBLIOTECA // ARCHIVO",
      contact: "CONTACTO"
    },
    instructions: {
      section: "Presiona X o Cierra para volver"
    },
    stats: {
      online: "EN LÍNEA",
      coreDirectives: "Directivas Principales",
      react: "React / Next.js",
      threejs: "Three.js / WebGL",
      ai: "IA Generativa",
      systemLoad: "Carga del Sistema",
      cpuOptimal: "CPU: 85% - ÓPTIMO",
      signalOpen: "ESTADO.SEÑAL: ABIERTO",
      repos: "Repositorios",
      followers: "Seguidores",
      stars: "Estrellas",
      fetching: "OBTENIENDO DATOS...",
      rateLimited: "Se alcanzó el límite de peticiones por hora de GitHub. Las estadísticas volverán en breve.",
      unavailable: "Las estadísticas de GitHub no están disponibles ahora mismo.",
      viewOnGitHub: "Ver perfil en GitHub"
    },
    ambient: {
      label: "Audio Ambiental",
      active: "AMBIENTE ON",
      muted: "AMBIENTE OFF",
      toggleTitle: "Alternar audio ambiental de fondo"
    }
  },
  zh: {
    home: {
      role: "AI 系统工程师与全栈架构师",
      description: "专注于打造生产级 LLM 智能体、RAG 知识检索系统与 60 FPS WebGL 交互体验，将生成式 AI 转化为极速落地的数字产品。",
      pillars: ["生产级 LLM 智能体", "RAG 与 NotebookLM 管道", "60 FPS WebGL"],
      cta: {
        sound: "播放声音",
        mute: "静音",
        replay: "重新播放",
        volume: "音量",

        next: "下一步",
        quickView: "快速版",
        fullView: "3D 视图"
      }
    },
    projects: {
      title: "精选项目",
      items: [
        {
          id: 0,
          title: "AeroFolio 3D (本网站)",
          tech: "R3F, Gemini AI, TypeScript, Next.js",
          description: "融合 3D 交互与生成式 AI 的沉浸式空间网络体验。具有基于物理的环境、LLM 驱动的语音助手和混合 DOM/WebGL 导航。针对性能进行了深度优化。",
          link: "https://aerofolio-3d.vercel.app"
        },
        {
          id: 1,
          title: "神经视觉 Edge",
          tech: "Python, TensorFlow Lite, FastAPI",
          description: "无服务器计算机视觉架构，能够在物联网设备上以 60 FPS 处理。实施自定义量化管道，在不损失精度的情况下将模型大小减少 75%。",
          link: "https://neural-vision-edge.vercel.app"
        },
        {
          id: 2,
          title: "生态数据可视化",
          tech: "React, WebGL, D3.js, Node.js",
          description: "可视化 TB 级实时气候数据的高性能仪表板。使用实例化渲染处理数百万个数据点，并使用 WebSockets 进行实时遥测更新。",
          link: "https://ecodata-geospatial.vercel.app"
        },
        {
          id: 3,
          title: "加密哨兵 DeFi",
          tech: "Solidity, Graph Protocol, Next.js",
          description: "自动化智能合约审计器，利用历史链上数据预测流动性漏洞。具有用于实时交易监控的去中心化仪表板。",
          link: "https://crypto-sentinel-defi.vercel.app"
        },
        {
          id: 4,
          title: "Royal Vision Suite",
          tech: "React, Supabase, TypeScript, TailwindCSS, PostgreSQL",
          description: "专为配镜中心和眼科视光中心设计的全面管理系统。管理患者临床记录、视力检查、自动预约、库存控制、以及具有行级安全（RLS）策略的实时销售报表。",
          link: "https://royal-vision-suite.vercel.app"
        }
      ]
    },
    about: {
      title: "AI 语音助手",
      subtitle: "Gemini 神经网络男声 · 清晰导览",
      placeholder: "请随时提出您想了解的问题...",
      send: "发送",
      initialMessage: "您好，欢迎来访。我是 Luis Martinez 的语音导览助手。我很乐意用通俗、清晰且易于理解的方式，为您介绍 Luis 的工作方向、这个 3D 互动空间的设计思路，以及他如何将人工智能应用于实际项目中。您想先了解哪一方面呢？",
      quickQuestions: [
        "Luis 主要从事哪些创作与项目？",
        "这个 3D 互动空间是如何运作的？",
        "他如何将人工智能应用到实际场景中？",
        "他的数字图书馆收藏了哪些核心思路？"
      ],
      knowledgeMode: {
        active: "NotebookLM 知识档案",
        inactive: "自由对话模式",
        tooltip: "基于 Luis 的 NotebookLM 笔记档案提供清晰解答",
        statusActive: "NotebookLM 知识档案已启用",
        statusInactive: "自由对话模式",
        badge: "NotebookLM 已同步",
        switchedToActive: "已连接至 Luis 的 NotebookLM 知识档案，接下来我将直接结合他的项目与笔记为您清晰解答。",
        switchedToInactive: "已切换至自由对话模式，您可以更广泛地咨询人工智能、数字产品或 Luis 的创作经验。",
        initializing: "正在连接...",
        initialized: "知识档案已就绪",
        podsSynced: "已同步 5 本笔记本",
        floatingTitle: "知识档案模式",
        floatingSubtitle: "NotebookLM 精选笔记",
        openAssistant: "打开 AI 语音助手",
        notebooksListTitle: "已连接的知识笔记本"
      }
    },
    contact: {
      title: "保持联系",
      description: "目前接受前端架构和 AI 集成方面的兼职项目和全职机会。",
      email: "luismartinez.developer@gmail.com",
      linkedin: "领英主页",
      github: "GitHub 主页"
    },
    library: {
      title: "数字档案 // 知识库",
      subtitle: "精选系统架构论文、3D 图形学研究及前端工程读物。",
      filterAll: "全部文件",
      filterArch: "系统与架构",
      filter3D: "3D 与创意网络",
      filterAI: "生成式 AI 与 LLM",
      filterUI: "UI 与产品工程",
      readLink: "探索资源",
      statusReading: "已归档并验证",
      items: [
        {
          id: 0,
          title: "数据密集型应用系统设计 (DDIA)",
          author: "Martin Kleppmann",
          category: "系统与架构",
          tag: "分布式系统, 一致性, 存储引擎",
          year: "奠基之作",
          description: "理解高负载数据架构中可靠性、可扩展性和可维护性的黄金标准。",
          takeaway: "深入掌握存储格式、复制日志和共识算法以构建稳健的分布式服务。",
          link: "https://dataintensive.net/"
        },
        {
          id: 1,
          title: "实时渲染 (Real-Time Rendering 第四版)",
          author: "Tomas Akenine-Möller 等",
          category: "3D 与创意网络",
          tag: "WebGL, 着色器, PBR, 空间数学",
          year: "行业经典",
          description: "现代实时计算机图形管线数学与算法的权威指南。",
          takeaway: "物理光照模型、GPU 光栅化数学与低延迟后处理技术。",
          link: "https://www.realtimerendering.com/"
        },
        {
          id: 2,
          title: "生成式 AI 架构与大模型智能体",
          author: "Vaswani 等 / 核心研究论文",
          category: "生成式 AI 与 LLM",
          tag: "Transformers, 注意力机制, 多模态, 流式传输",
          year: "当代前沿",
          description: "现代 Transformer 架构、流式分词及多模态长上下文的核心论文集。",
          takeaway: "构建具有低延迟流式响应和工具调用 Agent 循环的高可用客户端-服务器管线。",
          link: "https://arxiv.org/abs/1706.03762"
        },
        {
          id: 3,
          title: "整洁架构与前端模块化 (Clean Architecture)",
          author: "Robert C. Martin / 现代 Web 模式",
          category: "UI 与产品工程",
          tag: "TypeScript, 状态解耦, 微前端",
          year: "工程规范",
          description: "核心业务逻辑、持久化存储与视图层展示之间的清晰解耦。",
          takeaway: "构建无需强绑定特定前端框架的高内聚、可测试的扩展架构。",
          link: "https://blog.cleancoder.com/"
        },
        {
          id: 4,
          title: "Three.js 与 WebGL 着色器精粹",
          author: "创意编程文献库",
          category: "3D 与创意网络",
          tag: "GLSL, 顶点着色器, 后处理, 过程噪声",
          year: "创意科技",
          description: "编写定制 GLSL 片段着色器、过程化噪声生成与 GPU 缓冲优化的实践指南。",
          takeaway: "实现全息色散、空间光效及高 DPI 60 FPS 的流畅沉浸式 3D Web 体验。",
          link: "https://threejs.org/docs/"
        }
      ]
    },
    labels: {
      home: "首页",
      projects: "项目",
      about: "关于 / AI",
      library: "数字档案",
      contact: "联系方式"
    },
    instructions: {
      section: "按 X 或点击关闭以返回"
    },
    stats: {
      online: "在线",
      coreDirectives: "核心指令",
      react: "React / Next.js",
      threejs: "Three.js / WebGL",
      ai: "生成式 AI",
      systemLoad: "系统负载",
      cpuOptimal: "CPU: 85% - 最佳",
      signalOpen: "信号状态: 开启",
      repos: "代码仓库",
      followers: "关注者",
      stars: "星标",
      fetching: "获取数据中...",
      rateLimited: "已达到 GitHub 每小时请求上限，实时数据稍后恢复。",
      unavailable: "实时 GitHub 数据暂时无法获取。",
      viewOnGitHub: "在 GitHub 上查看主页"
    },
    ambient: {
      label: "环境音效",
      active: "环境音 开",
      muted: "环境音 关",
      toggleTitle: "切换背景环境音效"
    }
  }
};
