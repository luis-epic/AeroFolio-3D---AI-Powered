import { useEffect } from 'react';
import { getCanonicalOrigin } from '../config/siteConfig';
import type { Language, Section } from '../types';

interface SeoMetaEntry {
  title: string;
  description: string;
}

const OG_LOCALE_BY_LANG: Record<Language, string> = {
  en: 'en_US',
  es: 'es_ES',
  zh: 'zh_CN',
};

const SEO_BY_LANGUAGE: Record<Language, Record<Section, SeoMetaEntry>> = {
  en: {
    home: {
      title: 'Luis Martinez · Codex Studio | AI Systems Engineer',
      description:
        'Explore Luis Martinez’s 3D AI portfolio: production LLM agents, RAG pipelines, edge computer vision, and spatial WebGL apps built with Gemini and Three.js.',
    },
    projects: {
      title: 'AI & Full-Stack Projects | Luis Martinez · Codex Studio',
      description:
        'Production case studies by Luis Martinez: Codex Studio 3D AI, Neural Vision Edge (60 FPS IoT), EcoData Geospatial, CryptoSentinel DeFi, and Royal Vision ERP.',
    },
    about: {
      title: 'About Luis Martinez | AI Systems & Creative Architect',
      description:
        'Meet Luis Martinez, AI Systems Engineer specializing in Gemini LLM orchestration, grounded RAG architectures, quantized edge vision, and 60 FPS WebGL design.',
    },
    library: {
      title: 'RAG Knowledge Vault & Credentials | Codex Studio',
      description:
        'Browse Luis Martinez’s interactive 3D library: NotebookLM engineering volumes, verified AI and cloud certifications, and a 17-piece Cyber-Renaissance gallery.',
    },
    contact: {
      title: 'Contact & Hire Luis Martinez | AI Systems Engineer',
      description:
        'Connect with Luis Martinez for senior AI Systems Engineering, LLM/RAG product architecture, and 3D WebGL consulting via email, GitHub, or LinkedIn.',
    },
  },
  es: {
    home: {
      title: 'Luis Martínez · Codex Studio | Ingeniero de Sistemas IA',
      description:
        'Portafolio 3D de Luis Martínez: agentes LLM en producción, pipelines RAG, visión artificial en edge y experiencias WebGL con Gemini, React y Three.js.',
    },
    projects: {
      title: 'Proyectos de IA y Full Stack | Luis Martínez',
      description:
        'Casos de estudio de Luis Martínez: Codex Studio 3D, Neural Vision Edge a 60 FPS, EcoData Geospatial, CryptoSentinel DeFi y Royal Vision Suite ERP.',
    },
    about: {
      title: 'Sobre Luis Martínez | Arquitecto de IA y Web 3D',
      description:
        'Conoce a Luis Martínez, Ingeniero de Sistemas IA especializado en orquestación de modelos Gemini, arquitecturas RAG, visión en edge y WebGL de alto rendimiento.',
    },
    library: {
      title: 'Biblioteca RAG y Certificaciones | Codex Studio',
      description:
        'Explora la biblioteca 3D de Luis Martínez: volúmenes técnicos de NotebookLM, certificaciones verificables en IA y cloud, y galería curatorial de 17 obras.',
    },
    contact: {
      title: 'Contacto y Colaboración | Luis Martínez · IA',
      description:
        'Contacta a Luis Martínez para proyectos de ingeniería en IA generativa, arquitectura RAG, desarrollo Full Stack y experiencias 3D en web.',
    },
  },
  zh: {
    home: {
      title: 'Luis Martinez · Codex Studio | AI 系统架构师作品集',
      description:
        '探索 Luis Martinez 的 3D 人工智能工程作品集：生产级 LLM 智能体、RAG 检索增强流水线、边缘计算机视觉与 Three.js WebGL 空间应用。',
    },
    projects: {
      title: 'AI 与全栈工程案例 | Luis Martinez · Codex Studio',
      description:
        '查看 Luis Martinez 的代表项目：Codex Studio 3D AI 展厅、Neural Vision Edge 边缘视觉、EcoData 地理遥测、CryptoSentinel 与 Royal Vision ERP。',
    },
    about: {
      title: '关于 Luis Martinez | 生成式 AI 与 3D 架构师',
      description:
        '了解 AI 系统工程师 Luis Martinez：专注于 Gemini 大模型编排、RAG 知识库架构、量化边缘视觉以及 60 FPS WebGL 空间网页开发。',
    },
    library: {
      title: 'RAG 知识档案与专业认证 | Codex Studio 图书馆',
      description:
        '浏览 Luis Martinez 的互动 3D 图书馆：NotebookLM 工程笔记典藏、可核验的 AI 与云架构认证，以及 17 幅赛博文艺复兴画廊藏品。',
    },
    contact: {
      title: '联系与合作 | Luis Martinez · AI 系统工程师',
      description:
        '通过邮件、GitHub 或 LinkedIn 联系 Luis Martinez，洽谈 AI 系统工程、LLM/RAG 产品架构或 3D WebGL 创意前端合作。',
    },
  },
};

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  if (tag.content !== content) {
    tag.content = content;
  }
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  if (link.href !== href) {
    link.href = href;
  }
}

export function useDocumentSeo(language: Language, activeSection: Section): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const meta = SEO_BY_LANGUAGE[language]?.[activeSection] ?? SEO_BY_LANGUAGE.en.home;
    const origin = getCanonicalOrigin();
    const canonicalUrl = language === 'en' ? `${origin}/` : `${origin}/?lang=${language}`;

    if (document.title !== meta.title) {
      document.title = meta.title;
    }

    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:locale', OG_LOCALE_BY_LANG[language]);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertCanonical(canonicalUrl);
  }, [language, activeSection]);
}
