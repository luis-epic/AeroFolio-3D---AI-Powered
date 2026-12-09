import type { Language } from '../types/index.ts';

export const CERTIFICATES_BOOK_ID = 'codex-certifications';

export type CertificateCategory = 'ai' | 'cloud' | 'fullstack' | 'architecture';

export interface CertificateEntry {
  id: string;
  title: string;
  issuer: string;
  issuerCode: string;
  category: CertificateCategory;
  year: string;
  credentialId: string;
  verifyUrl: string;
  accentColor: string;
  summary: Record<Language, string>;
  skills: string[];
}

export interface CertificationsVolumeMeta {
  id: string;
  volumeNumber: string;
  shortTitle: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  category: Record<Language, string>;
  coverColor: string;
  accentColor: string;
  lastUpdated: string;
}

export const CERTIFICATIONS_VOLUME_META: CertificationsVolumeMeta = {
  id: CERTIFICATES_BOOK_ID,
  volumeNumber: 'VI',
  shortTitle: 'Certifications',
  title: {
    en: 'Codex of Certifications & Verified Credentials',
    es: 'Códice de Certificaciones y Credenciales',
    zh: '专业认证与官方资质典藏',
  },
  subtitle: {
    en: 'Curated registry of engineering credentials with direct issuer verification links.',
    es: 'Registro verificado de formación técnica con enlaces directos a cada entidad emisora.',
    zh: '精选工程与人工智能认证目录，提供官方颁发机构直链核验。',
  },
  category: {
    en: 'Verified Credentials',
    es: 'Credenciales Verificadas',
    zh: '官方认证',
  },
  coverColor: '#2a200c',
  accentColor: '#e5b96f',
  lastUpdated: '2026.Q1',
};

export const CERTIFICATE_CATEGORY_LABELS: Record<
  'all' | CertificateCategory,
  Record<Language, string>
> = {
  all: { en: 'All', es: 'Todas', zh: '全部' },
  ai: { en: 'AI & LLMs', es: 'IA y Modelos', zh: '人工智能' },
  cloud: { en: 'Cloud & DevOps', es: 'Cloud y DevOps', zh: '云计算' },
  fullstack: { en: 'Full Stack & 3D', es: 'Full Stack y 3D', zh: '全栈与 3D' },
  architecture: { en: 'Architecture', es: 'Arquitectura', zh: '系统架构' },
};

/**
 * Editable registry of Luis Martínez's professional certifications.
 * Replace each placeholder `credentialId`, `year`, and `verifyUrl` with your official badge link
 * (Credly, Coursera, Google Cloud, AWS, Platzi, LinkedIn Learning, etc.).
 */
export const CERTIFICATES_CATALOG: CertificateEntry[] = [
  {
    id: 'cert-genai-systems',
    title: 'Generative AI Engineering & LLM Applications',
    issuer: 'Google Cloud Skills Boost',
    issuerCode: 'GC',
    category: 'ai',
    year: '2026',
    credentialId: 'GC-GENAI-2026-01',
    verifyUrl: 'https://www.cloudskillsboost.google/',
    accentColor: '#38bdf8',
    summary: {
      en: 'Design and deployment of production generative AI assistants, structured prompting, RAG pipelines, and multimodal voice interfaces.',
      es: 'Diseño y despliegue de asistentes de IA generativa en producción, prompting estructurado, pipelines RAG e interfaces multimodales con voz.',
      zh: '生产级生成式 AI 助手、结构化提示工程、RAG 检索增强流水线与多模态语音交互的设计与部署。',
    },
    skills: ['Gemini API', 'RAG Grounding', 'Prompt Engineering', 'Voice AI'],
  },
  {
    id: 'cert-cloud-architect',
    title: 'Cloud Architecture & Scalable Serverless Systems',
    issuer: 'AWS / Cloud Native Program',
    issuerCode: 'CN',
    category: 'cloud',
    year: '2025',
    credentialId: 'CN-ARCH-2025-04',
    verifyUrl: 'https://www.credly.com/',
    accentColor: '#e5b96f',
    summary: {
      en: 'High-availability cloud infrastructure, zero-downtime CI/CD delivery, API security hardening, and cost-efficient serverless compute.',
      es: 'Infraestructura cloud de alta disponibilidad, entregas CI/CD sin tiempo de inactividad, endurecimiento de APIs y cómputo serverless eficiente.',
      zh: '高可用云基础设施、零停机 CI/CD 持续交付、API 安全加固与高性价比无服务器架构实践。',
    },
    skills: ['Serverless', 'CI/CD', 'Edge Caching', 'API Security'],
  },
  {
    id: 'cert-fullstack-ts',
    title: 'Full-Stack TypeScript & Modern React Engineering',
    issuer: 'Meta / Coursera Professional Certificate',
    issuerCode: 'FS',
    category: 'fullstack',
    year: '2025',
    credentialId: 'FS-REACT-2025-09',
    verifyUrl: 'https://www.coursera.org/',
    accentColor: '#c084fc',
    summary: {
      en: 'End-to-end typed web applications combining React architecture, Node.js APIs, accessibility standards, and Core Web Vitals optimization.',
      es: 'Aplicaciones web tipadas de extremo a extremo combinando arquitectura en React, APIs en Node.js, accesibilidad y optimización de Core Web Vitals.',
      zh: '端到端强类型 Web 应用开发，涵盖 React 架构、Node.js 接口、无障碍标准与核心性能指标优化。',
    },
    skills: ['TypeScript', 'React 18', 'Node.js', 'Web Performance'],
  },
  {
    id: 'cert-threejs-webgl',
    title: 'Interactive 3D Web Graphics & GLSL Shaders',
    issuer: 'Three.js Journey / Creative Web Academy',
    issuerCode: '3D',
    category: 'fullstack',
    year: '2025',
    credentialId: '3D-WEBGL-2025-12',
    verifyUrl: 'https://threejs-journey.com/',
    accentColor: '#34d399',
    summary: {
      en: 'Real-time WebGL rendering, React Three Fiber spatial scenes, PBR material pipelines, Draco compression, and custom GLSL shaders.',
      es: 'Renderizado WebGL en tiempo real, escenas espaciales con React Three Fiber, materiales PBR, compresión Draco y shaders GLSL a medida.',
      zh: '实时 WebGL 渲染、React Three Fiber 空间场景、PBR 物理材质管线、Draco 模型压缩与自定义 GLSL 着色器。',
    },
    skills: ['Three.js', 'React Three Fiber', 'GLSL', 'PBR Lighting'],
  },
  {
    id: 'cert-distributed-arch',
    title: 'Software Architecture, SOLID & Distributed Design',
    issuer: 'Enterprise Systems Institute',
    issuerCode: 'SA',
    category: 'architecture',
    year: '2024',
    credentialId: 'SA-SOLID-2024-07',
    verifyUrl: 'https://www.credential.net/',
    accentColor: '#fbbf24',
    summary: {
      en: 'Clean domain boundaries, SOLID modularity, event-driven workflows, resilient error handling, and maintainable enterprise codebases.',
      es: 'Fronteras limpias de dominio, modularidad SOLID, flujos orientados a eventos, resiliencia ante fallos y bases de código mantenibles.',
      zh: '清晰领域边界、SOLID 模块化设计、事件驱动工作流、弹性容错处理及可长期演进的企业级代码架构。',
    },
    skills: ['SOLID', 'Clean Architecture', 'Event-Driven', 'PostgreSQL'],
  },
  {
    id: 'cert-applied-ml',
    title: 'Applied Deep Learning & Computer Vision Foundations',
    issuer: 'DeepLearning.AI',
    issuerCode: 'DL',
    category: 'ai',
    year: '2024',
    credentialId: 'DL-CV-2024-11',
    verifyUrl: 'https://www.coursera.org/',
    accentColor: '#f472b6',
    summary: {
      en: 'Neural network optimization, lightweight edge computer vision inference, model evaluation, and practical AI integration in products.',
      es: 'Optimización de redes neuronales, inferencia ligera de visión por computador en edge, evaluación de modelos e integración práctica en producto.',
      zh: '神经网络优化、轻量级边缘端计算机视觉推理、模型评估以及人工智能在实际产品中的工程化落地。',
    },
    skills: ['Deep Learning', 'Computer Vision', 'Edge AI', 'Python'],
  },
];

/**
 * Generates a spoken-friendly summary of Luis's certifications for local AI fallback.
 */
export function buildCertificatesFallbackAnswer(language: Language): string {
  const highlights = CERTIFICATES_CATALOG.slice(0, 4)
    .map((c) => `${c.title} (${c.issuer}, ${c.year})`)
    .join(', ');

  if (language === 'es') {
    return `Con mucho gusto le comparto la formación certificada de Luis. Actualmente reúne ${CERTIFICATES_CATALOG.length} certificaciones verificables en áreas clave como inteligencia artificial generativa, arquitectura cloud, desarrollo full stack en TypeScript y gráficos 3D en la web.

Entre las credenciales más destacadas se encuentran ${highlights}.

Puede revisar el listado completo, filtrar por especialidad y abrir el enlace oficial de verificación de cada diploma directamente en el Volumen VI de la Biblioteca, titulado Códice de Certificaciones.`;
  }

  if (language === 'zh') {
    return `很高兴为您介绍 Luis 的专业认证背景。目前档案中收录了 ${CERTIFICATES_CATALOG.length} 项可核验的技术认证，涵盖生成式人工智能、云架构、全栈 TypeScript 工程与实时 3D 网页图形等核心领域。

代表性认证包括 ${highlights}。

您随时可以打开数字图书馆中的第六卷《专业认证与官方资质典藏》，按领域筛选并点击直链前往颁发机构核验。`;
  }

  return `I would be glad to share Luis's verified technical credentials. His registry currently brings together ${CERTIFICATES_CATALOG.length} certifications spanning generative AI engineering, scalable cloud architecture, full-stack TypeScript development, and interactive 3D web graphics.

Highlighted credentials include ${highlights}.

You can explore the complete collection, filter by discipline, and open each official issuer verification link directly inside Volume VI of the Library, the Codex of Certifications.`;
}
