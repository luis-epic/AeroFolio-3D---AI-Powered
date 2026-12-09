import type { Language } from '../types/index.ts';
import { buildCertificatesFallbackAnswer } from './certificates.ts';
export type { Language };

export interface BookChapter {
  heading: Record<Language, string>;
  body: Record<Language, string>;
  callout?: Record<Language, string>;
}

export interface NotebookEntry {
  id: string;
  volumeNumber: string;
  shortTitle: string;
  coverColor: string;
  accentColor: string;
  title: string;
  category: string;
  tag: string;
  notebookUrl: string;
  sourceBadge: string;
  lastUpdated: string;
  topics: string[];
  summary: Record<Language, string>;
  keyTakeaways: Record<Language, string[]>;
  sampleNotes: Record<Language, string>;
  chapters: BookChapter[];
}

/**
 * NOTEBOOK_VAULT: Curated knowledge corpus exported from Luis's Google NotebookLM notebooks.
 * Used for grounding the Neural Assistant (RAG) and rendering interactive 3D books in the library.
 */
export const NOTEBOOK_VAULT: NotebookEntry[] = [
  {
    id: 'nb-systems-arch',
    volumeNumber: 'I',
    shortTitle: 'Distributed Systems',
    coverColor: '#0e2238',
    accentColor: '#38bdf8',
    title: 'Software Architecture & Distributed Systems',
    category: 'Systems & Architecture',
    tag: 'Distributed Systems, CQRS, Consistency, Event Sourcing',
    notebookUrl: 'https://notebooklm.google.com/',
    sourceBadge: 'NotebookLM Grounded',
    lastUpdated: '2026.Q1',
    topics: ['Event Sourcing', 'CAP Theorem', 'CQRS', 'Idempotency', 'Consensus Algorithms'],
    summary: {
      en: 'Synthesis on modern distributed systems engineering: trade-offs between strong vs eventual consistency, storage engines (LSM-trees vs B-trees), and fault-tolerant event-driven microservices.',
      es: 'Síntesis sobre ingeniería de sistemas distribuidos modernos: trade-offs entre consistencia fuerte y eventual, motores de almacenamiento (LSM-trees vs B-trees) y microservicios resilientes orientados a eventos.',
      zh: '现代分布式系统工程的深度综述：强一致性与最终一致性的权衡、存储引擎（LSM-tree 与 B-tree）以及基于事件驱动的高容错微服务。',
    },
    keyTakeaways: {
      en: [
        'Idempotency keys and outbox patterns prevent dual-write anomalies across message brokers.',
        'LSM-Trees optimize for high write throughput; B-Trees favor fast deterministic point reads.',
        'Circuit breakers with exponential jittered backoffs protect downstream services under degraded loads.',
      ],
      es: [
        'Las claves de idempotencia y el patrón outbox previenen anomalías de doble escritura en brokers de mensajería.',
        'Los LSM-Trees optimizan el rendimiento de escritura intensiva; los B-Trees favorecen lecturas deterministas rápidas.',
        'Los circuit breakers con backoff exponencial aleatorizado protegen servicios dependientes ante sobrecargas.',
      ],
      zh: [
        '幂等性密钥和发件箱（Outbox）模式可防止消息中继时的双写异常。',
        'LSM 树针对高吞吐写入进行了优化，而 B 树更利于快速的确定性点查询。',
        '带有随机抖动的指数退避熔断器能在服务降级时保护下游依赖。',
      ],
    },
    sampleNotes: {
      en: 'Core design rule: Never rely on distributed two-phase commits across autonomous microservice boundaries. Prefer saga patterns with compensating transactions and asynchronous event journals.',
      es: 'Regla de diseño central: Nunca depender de 2PC (two-phase commit) distribuido entre microservicios autónomos. Es preferible emplear sagas con transacciones compensatorias y diarios de eventos asíncronos.',
      zh: '核心设计准则：避免在跨自主微服务边界时依赖分布式两阶段提交。优先采用 Saga 模式，配合补偿性事务与异步事件日志。',
    },
    chapters: [
      {
        heading: {
          en: 'Designing for Failure Before Scale',
          es: 'Diseñar para resistir fallos antes de escalar',
          zh: '在扩展之前先为容错而设计',
        },
        body: {
          en: 'When an application grows across multiple servers, networks inevitably drop packets and services slow down unpredictably. Reliable architectures treat partial failure as an ordinary condition rather than an edge case, isolating components so one slow dependency never cascades into a full outage.',
          es: 'Cuando una plataforma crece en varios servidores, la red inevitablemente sufre retrasos o cortes parciales. Una arquitectura confiable asume que los fallos parciales ocurrirán y aísla cada módulo para que un retraso puntual nunca detenga toda la operación.',
          zh: '当系统横跨多台服务器运行时，网络延迟与局部故障不可避免。可靠的架构将局部失败视为常态，通过服务隔离确保单点波动不会引发全局雪崩。',
        },
        callout: {
          en: 'Resilience begins with clear service boundaries and explicit timeouts.',
          es: 'La resiliencia comienza con límites claros entre servicios y tiempos de espera explícitos.',
          zh: '系统韧性始于清晰的服务边界与明确的超时控制。',
        },
      },
      {
        heading: {
          en: 'Events, Sagas & Data Integrity',
          es: 'Eventos, sagas e integridad de datos',
          zh: '事件流、Saga 与数据一致性',
        },
        body: {
          en: 'Instead of locking multiple databases simultaneously, modern services record immutable business events and coordinate multi-step workflows via sagas. If a later step fails, a compensating action cleanly restores consistency without freezing customer traffic.',
          es: 'En lugar de bloquear varias bases de datos al mismo tiempo, los servicios modernos registran eventos inmutables y coordinan flujos de varios pasos mediante sagas. Si un paso posterior falla, una acción compensatoria restaura la consistencia sin congelar la experiencia del usuario.',
          zh: '现代服务不再同时锁定多个数据库，而是通过不可变事件日志和 Saga 编排多步骤流程；一旦后续环节失败，补偿事务即可平稳恢复一致性。',
        },
      },
    ],
  },
  {
    id: 'nb-webgl-graphics',
    volumeNumber: 'II',
    shortTitle: '3D & GLSL Shaders',
    coverColor: '#17173b',
    accentColor: '#818cf8',
    title: 'Computer Graphics, Three.js & GLSL Shaders',
    category: '3D & Creative Web',
    tag: 'WebGL, Three.js, GLSL, PBR, Framebuffer Optimization',
    notebookUrl: 'https://notebooklm.google.com/',
    sourceBadge: 'NotebookLM Grounded',
    lastUpdated: '2026.Q1',
    topics: ['GLSL Shaders', 'Draw Call Batching', 'PBR Pipeline', 'Hermite Falloffs', 'Spatial Math'],
    summary: {
      en: 'Technical notes on WebGL rendering pipelines: vertex and fragment shader math, procedural noise, instanced mesh rendering to eliminate draw calls, and GPU memory bandwidth management.',
      es: 'Notas técnicas sobre el pipeline de renderizado en WebGL: matemáticas para vertex y fragment shaders, ruido procedural, renderizado instanciado para eliminar draw calls y gestión de ancho de banda en GPU.',
      zh: 'WebGL 渲染管线技术笔记：顶点和片段着色器数学、过程噪声、通过实例化网格消除绘制调用（Draw Calls）以及 GPU 显存带宽管理。',
    },
    keyTakeaways: {
      en: [
        'Draw call minimization: Combine static geometry into unified buffers or InstancedMesh for 60 FPS mobile performance.',
        'Procedural alpha feathering using Hermite smoothstep functions prevents harsh cut seams against dark viewports.',
        'Always dispose GPU geometries, textures, and render targets inside unmount hooks to prevent WebGL context loss.',
      ],
      es: [
        'Minimización de draw calls: Agrupar geometrías estáticas o usar InstancedMesh para sostener 60 FPS en móviles.',
        'El difuminado alfa procedural con funciones Hermite smoothstep elimina costuras de corte duras en fondos oscuros.',
        'Liberar siempre geometrías, texturas y render targets de GPU en hooks de desmontaje para evitar pérdidas de contexto WebGL.',
      ],
      zh: [
        '最小化绘制调用：合并静态几何体或使用 InstancedMesh 以在移动端稳定维持 60 FPS。',
        '使用 Hermite 平滑阶跃函数（smoothstep）进行过程化 Alpha 羽化，消除深色视口上的生硬裁切接缝。',
        '必须在组件卸载时主动释放 GPU 几何体、纹理和渲染目标，以防止 WebGL 上下文丢失。',
      ],
    },
    sampleNotes: {
      en: 'Spatial performance lesson: Texture uploads and shader re-compilations are the primary culprits of frame stutter. Pre-compile shaders during loader phase and use powerPreference: "high-performance".',
      es: 'Lección de rendimiento espacial: La subida de texturas y la recompilación de shaders causan caídas de frames. Pre-compilar shaders en la fase de carga y usar powerPreference: "high-performance".',
      zh: '空间渲染性能经验：纹理上传和着色器重编译是掉帧卡顿的主要元凶。需在加载阶段预编译着色器，并配置 powerPreference: "high-performance"。',
    },
    chapters: [
      {
        heading: {
          en: 'Light, Materials & Tactile Realism',
          es: 'Luz, materiales y realismo táctil en la web',
          zh: '光影、材质与网页中的真实质感',
        },
        body: {
          en: 'Physically Based Rendering lets digital surfaces respond to light the way wood, brushed metal, and matte paper behave in real rooms. Balancing roughness, metalness, and anisotropic texture filtering turns a lightweight browser scene into an inviting spatial studio.',
          es: 'El renderizado basado en física permite que las superficies digitales reaccionen a la luz tal como lo hacen la madera, el metal cepillado o el papel en una habitación real. Equilibrar rugosidad, reflejos y filtrado anisotrópico transforma una escena web ligera en un estudio inmersivo.',
          zh: '基于物理的渲染（PBR）让网页中的木材、拉丝金属与纸张以接近真实世界的方式反射光线。合理平衡粗糙度、金属度与各向异性过滤，能让轻量化浏览器场景拥有展厅质感。',
        },
        callout: {
          en: 'Every extra millisecond saved in the GPU loop translates directly into smoother camera motion.',
          es: 'Cada milisegundo ahorrado en la GPU se traduce directamente en movimientos de cámara más fluidos.',
          zh: 'GPU 渲染循环中节省的每一毫秒，都会直接转化为更顺滑的镜头交互。',
        },
      },
      {
        heading: {
          en: 'Keeping 60 FPS Across Desktop & Mobile',
          es: 'Mantener fluidez en escritorio y móvil',
          zh: '在桌面与移动端保持流畅帧率',
        },
        body: {
          en: 'Great 3D web experiences respect the visitor’s device. By compressing 3D models with Draco, adapting pixel density dynamically, and avoiding memory allocations inside animation frames, the studio stays responsive even on everyday laptops and phones.',
          es: 'Una buena experiencia 3D respeta el dispositivo del visitante. Al comprimir modelos con Draco, adaptar la densidad de píxeles dinámicamente y evitar crear objetos en memoria durante cada fotograma, el entorno responde con suavidad incluso en portátiles y teléfonos comunes.',
          zh: '优秀的 3D 网页体验始终尊重用户设备。结合 Draco 几何压缩、动态像素比调节以及渲染循环零内存分配，即使在普通笔记本与手机上也能保持顺滑。',
        },
      },
    ],
  },
  {
    id: 'nb-genai-agents',
    volumeNumber: 'III',
    shortTitle: 'AI & LLM Agents',
    coverColor: '#0c2924',
    accentColor: '#34d399',
    title: 'Generative AI Architecture & LLM Agents',
    category: 'Generative AI & LLMs',
    tag: 'Transformers, Function Calling, RAG, Streaming, Multi-Agent',
    notebookUrl: 'https://notebooklm.google.com/',
    sourceBadge: 'NotebookLM Grounded',
    lastUpdated: '2026.Q1',
    topics: ['Tool Calling', 'System Instructions', 'Vector Embeddings', 'Streaming Latency', 'Multi-Turn Chat'],
    summary: {
      en: 'Research synthesis on building production LLM applications: structured JSON schema enforcement, zero-shot tool execution, streaming chunk assembly, and multi-tier context grounding.',
      es: 'Síntesis de investigación sobre aplicaciones LLM en producción: validación de esquemas JSON estructurados, ejecución de tools zero-shot, ensamblaje de chunks en streaming y grounding multicapa.',
      zh: '生产级大语言模型应用构建综述：结构化 JSON Schema 约束、零样本工具调用、流式数据块重组与多层次知识上下文挂载（Grounding）。',
    },
    keyTakeaways: {
      en: [
        'Strict schema injection ensures deterministic agent outputs without hallucinated keys.',
        'Stream processing: Render text tokens immediately to reduce Time-To-First-Token (TTFT) perceived latency below 350ms.',
        'Server-authoritative proxying: Never expose Gemini API keys to the browser bundle; proxy requests through secure endpoints.',
      ],
      es: [
        'La inyección estricta de esquemas asegura salidas deterministas sin alucinaciones en claves de datos.',
        'Procesamiento en streaming: Pintar tokens inmediatamente reduce la latencia percibida (TTFT) por debajo de 350ms.',
        'Proxy autorizado en servidor: Jamás exponer API keys en el bundle de cliente; canalizar siempre por endpoints seguros.',
      ],
      zh: [
        '严格的 Schema 模式注入确保智能体输出确定性结构，杜绝字段幻觉。',
        '流式处理：即时渲染文本标记（Token），使感知到的首字生成延迟（TTFT）保持在 350ms 以下。',
        '服务端权威代理：切勿将 Gemini API 密钥泄露到前端资源包中，始终通过安全后端代理通信。',
      ],
    },
    sampleNotes: {
      en: 'Prompting discipline: Structure system prompts with unambiguous roles, concrete few-shot delimiters, and explicit format prohibitions (e.g. avoiding markdown formatting when rendering terminal logs).',
      es: 'Disciplina de prompting: Estructurar instrucciones con roles claros, delimitadores de contexto concretos y prohibiciones explícitas de formato (por ejemplo, evitar markdown si se renderiza texto plano en terminal).',
      zh: '提示工程规范：系统提示词需具备明确角色定义、具体上下文边界与明确格式约束（如在渲染终端纯文本时显式禁止 markdown）。',
    },
    chapters: [
      {
        heading: {
          en: 'Grounded Intelligence Over Guesswork',
          es: 'Inteligencia fundamentada frente a la improvisación',
          zh: '以知识依据替代模型臆测',
        },
        body: {
          en: 'An AI assistant becomes genuinely useful when its answers are anchored to verified personal documents, curated notes, and real project facts. Grounding transforms open-ended generation into a trustworthy guide that speaks accurately about real work.',
          es: 'Un asistente de inteligencia artificial resulta verdaderamente útil cuando sus respuestas se apoyan en documentos verificados, apuntes curados y datos reales de proyectos. Ese anclaje convierte la generación abierta en una guía confiable.',
          zh: '当 AI 助手的回答建立在经过验证的个人笔记与真实项目资料之上时，它才真正具备实用价值。上下文挂载让开放生成转化为值得信赖的专业向导。',
        },
        callout: {
          en: 'Clear human voice and accurate source grounding create immediate trust.',
          es: 'Una voz clara y respuestas respaldadas por fuentes reales generan confianza inmediata.',
          zh: '清晰的表达与可靠的知识来源能迅速建立信任。',
        },
      },
      {
        heading: {
          en: 'From Chatbots to Voice-Native Guides',
          es: 'De simples chats a guías con voz natural',
          zh: '从文本对话走向自然语音向导',
        },
        body: {
          en: 'Combining conversational reasoning with studio-quality neural speech lets curious, non-technical visitors explore complex ideas simply by listening and asking follow-up questions in everyday language.',
          es: 'Combinar razonamiento conversacional con síntesis de voz de estudio permite que cualquier visitante curioso comprenda ideas complejas simplemente escuchando y haciendo preguntas en lenguaje cotidiano.',
          zh: '将对话推理与录音室级语音合成结合，让非技术背景的好奇访客只需倾听与自然提问，就能轻松理解复杂概念。',
        },
      },
    ],
  },
  {
    id: 'nb-frontend-architecture',
    volumeNumber: 'IV',
    shortTitle: 'Frontend Systems',
    coverColor: '#2c1e0f',
    accentColor: '#fbbf24',
    title: 'Frontend Architecture & High-Performance UI',
    category: 'UI & Product Engineering',
    tag: 'React, TypeScript, State Decoupling, Core Web Vitals',
    notebookUrl: 'https://notebooklm.google.com/',
    sourceBadge: 'NotebookLM Grounded',
    lastUpdated: '2026.Q1',
    topics: ['Core Web Vitals', 'Layered Rendering', 'State Decoupling', 'TypeScript Strictness', 'Microfrontends'],
    summary: {
      en: 'Architectural compendium on scalable web products: separating business logic from view presenters, zero-pill design systems, smooth layout transitions, and high-frequency event throttling.',
      es: 'Compendio arquitectónico para productos web escalables: separación de lógica de negocio y presentación visual, sistemas de diseño con jerarquía tipográfica, transiciones suaves y throttling de eventos.',
      zh: '高可扩展 Web 产品架构全书：业务逻辑与视图表现层的彻底解耦、无药丸式排版体系、丝滑页面过渡及高频交互事件节流优化。',
    },
    keyTakeaways: {
      en: [
        'Decouple state: Business workflows reside in custom hooks and pure services, leaving components as pure presenters.',
        'Hybrid viewports: Co-executing full-screen WebGL canvases with accessible DOM overlay layers ensures both immersion and screen-reader compliance.',
        'INP & LCP: Defer non-critical Three.js asset bundles so primary DOM copy paints within the first 1.2s.',
      ],
      es: [
        'Desacoplar estado: Los flujos de negocio residen en hooks y servicios puros, dejando los componentes como presentadores limpios.',
        'Viewports híbridos: Co-ejecutar WebGL a pantalla completa con overlays DOM accesibles garantiza inmersión y accesibilidad.',
        'INP y LCP: Diferir paquetes Three.js pesados para que el contenido principal del DOM se pinte en menos de 1.2s.',
      ],
      zh: [
        '解耦状态：业务工作流固化于自定义 Hook 与纯函数服务中，使 UI 组件保持纯粹的呈现职责。',
        '混合视口：全屏 WebGL Canvas 与无障碍 DOM 覆盖层协同运行，兼顾空间沉浸感与屏幕阅读器兼容性。',
        'INP 与 LCP 优化：懒加载非关键 3D 资源包，使首屏核心 DOM 内容在 1.2 秒内完成绘制。',
      ],
    },
    sampleNotes: {
      en: 'Design philosophy: Anti-AI-slop. Avoid generic rounded card grids. Craft intentional typography, micro-interactions, audio haptics, and responsive camera transitions that feel authored by a senior engineer.',
      es: 'Filosofía de diseño: Rechazar la monotonía genérica. Diseñar con tipografía contundente, micro-interacciones, háptica sonora y cinemáticas de cámara con acabado de alta ingeniería.',
      zh: '设计哲学：拒绝千篇一律的通用模板感。打造克制精炼的字体层级、细腻的微交互、环境音效反馈及极具工程质感的相机转场。',
    },
    chapters: [
      {
        heading: {
          en: 'Clarity, Rhythm & Intentional Restraint',
          es: 'Claridad, ritmo visual y minimalismo con propósito',
          zh: '清晰层级、视觉节奏与克制美学',
        },
        body: {
          en: 'Great interfaces guide attention without shouting. By pairing generous breathing room, crisp typographic hierarchy, and single-line controls that respond under 200 milliseconds, every screen feels effortless to navigate.',
          es: 'Las mejores interfaces guían la atención sin sobrecargar la vista. Al combinar espacio limpio, jerarquía tipográfica clara y controles que responden al instante, cada pantalla resulta intuitiva desde el primer segundo.',
          zh: '优秀的界面无需喧哗即可引导视线。通过充裕的留白、清晰的排版层级与 200 毫秒内的灵敏反馈，让每次浏览都从容自然。',
        },
        callout: {
          en: 'Minimalism is not removing capability—it is removing friction.',
          es: 'El minimalismo no consiste en quitar funciones, sino en eliminar la fricción.',
          zh: '极简主义不是删减能力，而是消除交互摩擦。',
        },
      },
      {
        heading: {
          en: 'Speed as a Design Material',
          es: 'La velocidad como parte del diseño',
          zh: '将响应速度作为核心设计材料',
        },
        body: {
          en: 'Lazy-loading heavy visual modules, preloading primary media intelligently, and offering a streamlined Quick View ensure that every visitor enjoys a fast, polished first impression regardless of connection speed.',
          es: 'Cargar módulos pesados bajo demanda, precargar el contenido principal con inteligencia y ofrecer una Vista Rápida garantizan una primera impresión veloz y cuidada sin importar la conexión.',
          zh: '按需拆分重型视觉模块、智能预加载核心媒体并提供极速视图，让不同网络环境下的访客都能获得精致迅捷的初印象。',
        },
      },
    ],
  },
  {
    id: 'nb-code-craft-devops',
    volumeNumber: 'V',
    shortTitle: 'Clean Code & DevOps',
    coverColor: '#291326',
    accentColor: '#f472b6',
    title: 'Clean Code, DevOps & Engineering Philosophy',
    category: 'Engineering & DevOps',
    tag: 'SOLID, CI/CD, Observability, Telemetry, Testing',
    notebookUrl: 'https://notebooklm.google.com/',
    sourceBadge: 'NotebookLM Grounded',
    lastUpdated: '2026.Q1',
    topics: ['SOLID Principles', 'CI/CD Pipelines', 'Structured Logging', 'Graceful Degradation', 'Test Automation'],
    summary: {
      en: 'Field notes on pragmatic engineering leadership: writing code for readers rather than compilers, automated lint/type check pipelines, continuous integration, and graceful runtime fallbacks.',
      es: 'Notas de campo sobre liderazgo de ingeniería pragmático: escribir código pensando en quien lo lee, pipelines automatizados de lint y tipado, integración continua y fallbacks elegantes en tiempo de ejecución.',
      zh: '务实工程领导力实战笔记：以代码可读性为先、自动化类型检查与代码规范流水线、持续集成及运行时的优雅降级保障。',
    },
    keyTakeaways: {
      en: [
        'Make illegal states unrepresentable: Leverage TypeScript algebraic types and discriminated unions to eliminate runtime null checks.',
        'Graceful degradation: When WebGL or external APIs are unavailable, seamlessly fallback to crisp CSS overlays or cached knowledge.',
        'Automation over vigilance: Enforce architectural constraints through automated lint rules rather than human code review policing.',
      ],
      es: [
        'Hacer que los estados inválidos sean imposibles: Usar tipos algebraicos de TypeScript y uniones discriminadas para eliminar checks nulos.',
        'Degradación elegante: Si WebGL o las APIs externas no están disponibles, cambiar sin fricción a overlays CSS o conocimiento en caché.',
        'Automatización sobre vigilancia: Garantizar restricciones de arquitectura mediante reglas de linter automatizadas en vez de revisión manual.',
      ],
      zh: [
        '消除非法状态表示：充分利用 TypeScript 代数数据类型和可辨识联合（Discriminated Unions）消除运行时空指针隐患。',
        '优雅降级：在 WebGL 或外部 API 不可用时，丝滑回退至高质量 CSS 静态视图或本地知识快照。',
        '自动化重于人工盯防：通过自动化的 Linter 规则强制实施架构契约，而非依赖人工审查纠错。',
      ],
    },
    sampleNotes: {
      en: 'Core engineering motto: Complexity is the enemy of reliability. The best code is the code you did not have to write because the architecture naturally prevented the problem.',
      es: 'Lema de ingeniería: La complejidad es el enemigo de la confiabilidad. El mejor código es aquel que no tuviste que escribir porque la arquitectura resolvió el problema de forma natural.',
      zh: '核心工程信条：复杂度是可靠性的最大敌人。最优雅的代码是无需编写的代码——因为良好的架构天然规避了问题的产生。',
    },
    chapters: [
      {
        heading: {
          en: 'Writing Software for Future Humans',
          es: 'Escribir software pensando en las personas',
          zh: '为未来的读者而非仅仅为编译器写代码',
        },
        body: {
          en: 'Code is read ten times more often than it is written. Clear naming, small focused modules, and strict type contracts turn a codebase into a living document that teams can evolve safely for years.',
          es: 'El código se lee diez veces más de lo que se escribe. Nombres claros, módulos pequeños bien enfocados y tipos estrictos convierten un proyecto en un documento vivo que cualquier equipo puede evolucionar con seguridad.',
          zh: '代码被阅读的次数远多于被编写的次数。清晰的命名、短小聚焦的模块与严格的类型契约，能让代码库成为团队可长期安全演进的活文档。',
        },
        callout: {
          en: 'Simplicity scales better than cleverness.',
          es: 'La simplicidad siempre escala mejor que la complejidad innecesaria.',
          zh: '简洁架构永远比过度炫技更具生命力。',
        },
      },
      {
        heading: {
          en: 'Graceful Fallbacks in the Real World',
          es: 'Respaldos elegantes en el mundo real',
          zh: '面向真实世界的优雅降级',
        },
        body: {
          en: 'Networks drop, APIs throttle, and hardware varies widely. Engineering with empathy means planning clean fallback paths up front so the visitor always experiences a complete, calm, and dependable product.',
          es: 'Las redes fluctúan, los servicios externos pueden saturarse y cada equipo es distinto. Hacer ingeniería con empatía significa diseñar respaldos limpios desde el inicio para que el visitante siempre encuentre una experiencia estable y cuidada.',
          zh: '网络会波动，接口可能限流，终端硬件千差万别。以同理心做工程意味着提前规划顺滑降级路径，让访客始终获得完整稳定的体验。',
        },
      },
    ],
  },
];

/**
 * Searches the NotebookLM Knowledge Vault and synthesizes an authoritative grounded response.
 * Used as an instant local intelligence engine and fallback when external API connections are unavailable.
 */
export function queryKnowledgeVault(query: string, language: Language = 'es'): string | null {
  const q = query.toLowerCase().trim();
  if (
    q.includes('certific') ||
    q.includes('credencial') ||
    q.includes('credential') ||
    q.includes('diploma') ||
    q.includes('badge') ||
    q.includes('curso') ||
    q.includes('formacion') ||
    q.includes('formación') ||
    q.includes('认证') ||
    q.includes('证书')
  ) {
    return buildCertificatesFallbackAnswer(language);
  }
  const tokens = q.split(/[\s,?.!¿¡;:]+/).filter((w) => w.length > 2);

  let bestMatch: NotebookEntry | null = null;
  let highestScore = 0;

  for (const nb of NOTEBOOK_VAULT) {
    let score = 0;
    const searchable = `${nb.title} ${nb.category} ${nb.tag} ${nb.topics.join(' ')}`.toLowerCase();

    for (const t of tokens) {
      if (searchable.includes(t)) score += 3;
    }

    if (q.includes('three') || q.includes('shader') || q.includes('webgl') || q.includes('3d') || q.includes('grafic')) {
      if (nb.id === 'nb-webgl-graphics') score += 10;
    }
    if (q.includes('arquitectura') || q.includes('sistema') || q.includes('distribu') || q.includes('microservicio') || q.includes('cqrs')) {
      if (nb.id === 'nb-systems-arch') score += 10;
    }
    if (q.includes('ai') || q.includes('ia') || q.includes('llm') || q.includes('agente') || q.includes('agent') || q.includes('prompt')) {
      if (nb.id === 'nb-genai-agents') score += 10;
    }
    if (q.includes('frontend') || q.includes('react') || q.includes('ui') || q.includes('vitals') || q.includes('rendimiento')) {
      if (nb.id === 'nb-frontend-architecture') score += 10;
    }
    if (q.includes('clean') || q.includes('solid') || q.includes('devops') || q.includes('codigo') || q.includes('filosof')) {
      if (nb.id === 'nb-code-craft-devops') score += 10;
    }

    if (score > highestScore) {
      highestScore = score;
      bestMatch = nb;
    }
  }

  const matched =
    (highestScore > 0 ? bestMatch : null) ||
    (q.includes('notebook') || q.includes('cuaderno') || q.includes('apunte') || q.includes('nota')
      ? NOTEBOOK_VAULT[0]
      : null);

  if (!matched) return null;

  const summary = matched.summary[language] || matched.summary.en;
  const takeaways = matched.keyTakeaways[language] || matched.keyTakeaways.en;
  const sampleNote = matched.sampleNotes[language] || matched.sampleNotes.en;

  if (language === 'es') {
    return `Con mucho gusto le explico lo que Luis documenta en su cuaderno sobre ${matched.title}.

${summary}

En términos prácticos, este trabajo se apoya en tres ideas principales: ${takeaways[0]} Además, ${takeaways[1]} Por último, ${takeaways[2]}

Como principio personal, Luis destaca que ${sampleNote} Si desea profundizar, puede explorar este material con calma en la sección de Biblioteca.`;
  }

  if (language === 'zh') {
    return `很高兴为您介绍 Luis 在《${matched.title}》笔记中的核心思路。

${summary}

从实际价值来看，这份笔记主要围绕三个要点展开：${takeaways[0]} 同时，${takeaways[1]} 此外，${takeaways[2]}

如果您感兴趣，也可以前往数字档案板块浏览更多相关内容。`;
  }

  return `I would be glad to share the key ideas from Luis's notebook on ${matched.title}.

${summary}

In practical terms, this work focuses on three core ideas. First, ${takeaways[0]} Second, ${takeaways[1]} Finally, ${takeaways[2]}

If you would like to explore further, you are welcome to browse these curated notes anytime in the Library section.`;
}
