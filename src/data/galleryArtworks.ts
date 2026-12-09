import type { Language, Section } from '../types';
import neuralIntelligenceUrl from '../assets/images/codex_neural_intelligence.webp';
import vitruvianSpatialUrl from '../assets/images/codex_vitruvian_spatial.webp';
import distributedCartographyUrl from '../assets/images/codex_distributed_cartography.webp';
import geospatialVisionUrl from '../assets/images/codex_geospatial_vision.webp';
import cuadroThroneSageUrl from '../assets/images/cuadro_throne_sage_1796787881968.webp';
import cuadroLeonardoUrl from '../assets/images/cuadro_leonardo_portrait_1796787884352.webp';
import cuadroCreationHandsUrl from '../assets/images/cuadro_creation_hands_1796787885077.webp';
import cuadroMeltingClocksUrl from '../assets/images/cuadro_melting_clocks_1796787884484.webp';
import cuadroCubistPortraitUrl from '../assets/images/cuadro_cubist_portrait_1796787887410.webp';
import cuadroMozartPortraitUrl from '../assets/images/cuadro_mozart_portrait_1796787887470.webp';
import classicMonaLisaUrl from '../assets/images/classic_mona_lisa.webp';
import classicMozartPianoUrl from '../assets/images/classic_mozart_piano.webp';
import classicCristoUrl from '../assets/images/classic_cristo_velazquez.webp';
import classicCreationAdamUrl from '../assets/images/classic_creation_adam.webp';
import classicLastSupperUrl from '../assets/images/classic_last_supper.webp';
import classicStarryNightUrl from '../assets/images/classic_starry_night.webp';
import classicVitruvianManUrl from '../assets/images/classic_vitruvian_man.webp';

export interface GalleryWallSlot {
  id: string;
  position: [number, number, number];
  rotationY: number;
  maxWidth: number;
  maxHeight: number;
  zone: Record<Language, string>;
  label: Record<Language, string>;
}

export interface GalleryArtwork {
  id: string;
  plateNumber: string;
  imageUrl: string;
  /** Natural artwork aspect ratio (width / height) so moving between slots never distorts art */
  aspectRatio: number;
  accentColor: string;
  linkedSection: Section;
  title: Record<Language, string>;
  discipline: Record<Language, string>;
  medium: Record<Language, string>;
  description: Record<Language, string>;
}

/**
 * 17 raycast-verified unobstructed wall positions distributed across the entire
 * 3D library—completely clear of the central Hologram, staircases, and shelves.
 */
export const GALLERY_WALL_SLOTS: GalleryWallSlot[] = [
  // Upper Mezzanine Back Wall (4 slots: 2 Left + 2 Right, well outside the Hologram)
  {
    id: 'slot-mezz-left-outer',
    position: [-5.62, 7.05, -12.57],
    rotationY: 0,
    maxWidth: 0.78,
    maxHeight: 1.04,
    zone: { en: 'Upper Mezzanine', es: 'Entrepiso Alto', zh: '二层夹层' },
    label: {
      en: 'Upper Mezzanine · Far Left',
      es: 'Entrepiso Alto · Izq. Exterior',
      zh: '二层夹层 · 左外侧',
    },
  },
  {
    id: 'slot-mezz-left-inner',
    position: [-4.32, 7.05, -12.57],
    rotationY: 0,
    maxWidth: 0.78,
    maxHeight: 1.04,
    zone: { en: 'Upper Mezzanine', es: 'Entrepiso Alto', zh: '二层夹层' },
    label: {
      en: 'Upper Mezzanine · Inner Left',
      es: 'Entrepiso Alto · Izq. Interior',
      zh: '二层夹层 · 左内侧',
    },
  },
  {
    id: 'slot-mezz-right-inner',
    position: [4.12, 7.05, -12.57],
    rotationY: 0,
    maxWidth: 0.78,
    maxHeight: 1.04,
    zone: { en: 'Upper Mezzanine', es: 'Entrepiso Alto', zh: '二层夹层' },
    label: {
      en: 'Upper Mezzanine · Inner Right',
      es: 'Entrepiso Alto · Der. Interior',
      zh: '二层夹层 · 右内侧',
    },
  },
  {
    id: 'slot-mezz-right-outer',
    position: [5.28, 7.05, -12.57],
    rotationY: 0,
    maxWidth: 0.78,
    maxHeight: 1.04,
    zone: { en: 'Upper Mezzanine', es: 'Entrepiso Alto', zh: '二层夹层' },
    label: {
      en: 'Upper Mezzanine · Far Right',
      es: 'Entrepiso Alto · Der. Exterior',
      zh: '二层夹层 · 右外侧',
    },
  },

  // West Ground Gallery Wall (6 evenly spaced panoramic corridor bays)
  {
    id: 'slot-west-1',
    position: [-5.6, 2.5, -5.0],
    rotationY: Math.PI / 2,
    maxWidth: 1.32,
    maxHeight: 0.88,
    zone: { en: 'West Gallery', es: 'Galería Oeste', zh: '西侧画廊' },
    label: { en: 'West Gallery · Bay 1 (North)', es: 'Galería Oeste · Tramo 1 (Norte)', zh: '西侧画廊 · 1号位' },
  },
  {
    id: 'slot-west-2',
    position: [-5.6, 2.5, -2.9],
    rotationY: Math.PI / 2,
    maxWidth: 1.32,
    maxHeight: 0.88,
    zone: { en: 'West Gallery', es: 'Galería Oeste', zh: '西侧画廊' },
    label: { en: 'West Gallery · Bay 2', es: 'Galería Oeste · Tramo 2', zh: '西侧画廊 · 2号位' },
  },
  {
    id: 'slot-west-3',
    position: [-5.6, 2.5, -0.8],
    rotationY: Math.PI / 2,
    maxWidth: 1.32,
    maxHeight: 0.88,
    zone: { en: 'West Gallery', es: 'Galería Oeste', zh: '西侧画廊' },
    label: { en: 'West Gallery · Bay 3', es: 'Galería Oeste · Tramo 3', zh: '西侧画廊 · 3号位' },
  },
  {
    id: 'slot-west-4',
    position: [-5.6, 2.5, 1.3],
    rotationY: Math.PI / 2,
    maxWidth: 1.32,
    maxHeight: 0.88,
    zone: { en: 'West Gallery', es: 'Galería Oeste', zh: '西侧画廊' },
    label: { en: 'West Gallery · Bay 4', es: 'Galería Oeste · Tramo 4', zh: '西侧画廊 · 4号位' },
  },
  {
    id: 'slot-west-5',
    position: [-5.6, 2.5, 3.4],
    rotationY: Math.PI / 2,
    maxWidth: 1.32,
    maxHeight: 0.88,
    zone: { en: 'West Gallery', es: 'Galería Oeste', zh: '西侧画廊' },
    label: { en: 'West Gallery · Bay 5', es: 'Galería Oeste · Tramo 5', zh: '西侧画廊 · 5号位' },
  },
  {
    id: 'slot-west-6',
    position: [-5.6, 2.5, 5.5],
    rotationY: Math.PI / 2,
    maxWidth: 1.32,
    maxHeight: 0.88,
    zone: { en: 'West Gallery', es: 'Galería Oeste', zh: '西侧画廊' },
    label: { en: 'West Gallery · Bay 6 (South)', es: 'Galería Oeste · Tramo 6 (Sur)', zh: '西侧画廊 · 6号位' },
  },

  // Ground Back Wall flanking the central stairs (6 slots: 3 Left + 3 Right)
  {
    id: 'slot-lower-left-1',
    position: [-4.68, 2.48, -7.19],
    rotationY: 0,
    maxWidth: 0.64,
    maxHeight: 0.86,
    zone: { en: 'Ground Back Wall', es: 'Fondo Planta Baja', zh: '一层北墙' },
    label: { en: 'Lower Wall · Left 1', es: 'Planta Baja · Izq. 1', zh: '一层北墙 · 左1' },
  },
  {
    id: 'slot-lower-left-2',
    position: [-3.72, 2.48, -7.19],
    rotationY: 0,
    maxWidth: 0.64,
    maxHeight: 0.86,
    zone: { en: 'Ground Back Wall', es: 'Fondo Planta Baja', zh: '一层北墙' },
    label: { en: 'Lower Wall · Left 2', es: 'Planta Baja · Izq. 2', zh: '一层北墙 · 左2' },
  },
  {
    id: 'slot-lower-left-3',
    position: [-2.76, 2.48, -7.19],
    rotationY: 0,
    maxWidth: 0.64,
    maxHeight: 0.86,
    zone: { en: 'Ground Back Wall', es: 'Fondo Planta Baja', zh: '一层北墙' },
    label: { en: 'Lower Wall · Left 3', es: 'Planta Baja · Izq. 3', zh: '一层北墙 · 左3' },
  },
  {
    id: 'slot-lower-right-1',
    position: [2.76, 2.48, -7.19],
    rotationY: 0,
    maxWidth: 0.64,
    maxHeight: 0.86,
    zone: { en: 'Ground Back Wall', es: 'Fondo Planta Baja', zh: '一层北墙' },
    label: { en: 'Lower Wall · Right 1', es: 'Planta Baja · Der. 1', zh: '一层北墙 · 右1' },
  },
  {
    id: 'slot-lower-right-2',
    position: [3.72, 2.48, -7.19],
    rotationY: 0,
    maxWidth: 0.64,
    maxHeight: 0.86,
    zone: { en: 'Ground Back Wall', es: 'Fondo Planta Baja', zh: '一层北墙' },
    label: { en: 'Lower Wall · Right 2', es: 'Planta Baja · Der. 2', zh: '一层北墙 · 右2' },
  },
  {
    id: 'slot-lower-right-3',
    position: [4.68, 2.48, -7.19],
    rotationY: 0,
    maxWidth: 0.64,
    maxHeight: 0.86,
    zone: { en: 'Ground Back Wall', es: 'Fondo Planta Baja', zh: '一层北墙' },
    label: { en: 'Lower Wall · Right 3', es: 'Planta Baja · Der. 3', zh: '一层北墙 · 右3' },
  },

  // East Upper Gallery Niche (between upper bookshelves)
  {
    id: 'slot-east-niche',
    position: [7.9, 7.02, 2.79],
    rotationY: -Math.PI / 2,
    maxWidth: 0.9,
    maxHeight: 1.16,
    zone: { en: 'East Upper Niche', es: 'Nicho Este Alto', zh: '东侧高台壁龛' },
    label: { en: 'East Gallery · Upper Niche', es: 'Galería Este · Nicho Alto', zh: '东侧画廊 · 上层壁龛' },
  },
];

/**
 * Complete unified 17-painting gallery: all 13 original library paintings
 * (including Cristo Crucificado, Mona Lisa, The Last Supper, Starry Night,
 * The Creation of Adam, Vitruvian Man, Mozart at the Piano, etc.) plus the
 * 4 new Cyber-Renaissance Codex artworks, all in matching museum frames.
 */
export const CUSTOM_GALLERY_ARTWORKS: GalleryArtwork[] = [
  {
    id: 'art-neural-codex',
    plateNumber: 'I',
    imageUrl: neuralIntelligenceUrl,
    aspectRatio: 768 / 1044,
    accentColor: '#38bdf8',
    linkedSection: 'about',
    title: {
      en: 'Codex of Neural Intelligence',
      es: 'Códice de Inteligencia Neuronal',
      zh: '神经智能典藏图谱',
    },
    discipline: {
      en: 'Generative AI & Voice Systems',
      es: 'IA Generativa y Sistemas de Voz',
      zh: '生成式 AI 与语音交互',
    },
    medium: {
      en: 'Oil, antique gold leaf & synaptic cyan on obsidian',
      es: 'Óleo, pan de oro antiguo y filamentos cian sobre obsidiana',
      zh: '黑曜石画布油画、古金箔与冰青色神经脉络',
    },
    description: {
      en: 'Inspired by Renaissance anatomical manuscripts, this work bridges human reasoning with modern language models and voice-native assistants built inside Codex Studio.',
      es: 'Inspirado en los manuscritos anatómicos del Renacimiento, esta obra enlaza el razonamiento humano con los modelos de lenguaje y asistentes con voz desarrollados en Codex Studio.',
      zh: '受文艺复兴解剖手稿启发，这幅作品将人类思辨与现代大语言模型及自然语音助手融为一体。',
    },
  },
  {
    id: 'art-vitruvian-spatial',
    plateNumber: 'II',
    imageUrl: vitruvianSpatialUrl,
    aspectRatio: 768 / 1028,
    accentColor: '#c084fc',
    linkedSection: 'projects',
    title: {
      en: 'Vitruvian Spatial Engine',
      es: 'Motor Espacial Vitruviano',
      zh: '维特鲁威空间渲染引擎',
    },
    discipline: {
      en: 'Three.js, WebGL & PBR Architecture',
      es: 'Three.js, WebGL y Arquitectura PBR',
      zh: 'Three.js、WebGL 与 PBR 渲染',
    },
    medium: {
      en: 'Sacred polyhedra study in gold ink & amethyst light',
      es: 'Estudio de poliedros en tinta dorada y refracción amatista',
      zh: '古金线稿几何多面体与紫水晶光影折射研究',
    },
    description: {
      en: 'A tribute to sacred geometry and real-time 3D rendering—celebrating how mathematics, lighting, and shader craftsmanship transform the browser into a tactile architectural space.',
      es: 'Un homenaje a la geometría sagrada y al renderizado 3D en tiempo real, celebrando cómo las matemáticas, la luz y los shaders convierten el navegador en un espacio arquitectónico.',
      zh: '致敬神圣几何与实时三维渲染艺术——展现数学、光影与着色器如何把浏览器化作可触摸的空间建筑。',
    },
  },
  {
    id: 'art-distributed-cartography',
    plateNumber: 'III',
    imageUrl: distributedCartographyUrl,
    aspectRatio: 960 / 564,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Astrolabe of Distributed Systems',
      es: 'Astrolabio de Sistemas Distribuidos',
      zh: '分布式系统星盘图',
    },
    discipline: {
      en: 'Cloud Architecture & SOLID Engineering',
      es: 'Arquitectura Cloud e Ingeniería SOLID',
      zh: '云架构与 SOLID 软件工程',
    },
    medium: {
      en: 'Celestial oil astrolabe & cyan circuitry on canvas',
      es: 'Astrolabio celeste al óleo y circuitos cian sobre lienzo',
      zh: '古典天文星盘油画与冰青色云端数据轨道',
    },
    description: {
      en: 'Reimagines Renaissance astronomical charts as resilient event-driven cloud systems—where independent nodes stay synchronized across orbital rings of clean architecture.',
      es: 'Reinterpreta las cartas astronómicas renacentistas como sistemas cloud resilientes orientados a eventos, donde cada nodo se sincroniza sobre anillos de arquitectura limpia.',
      zh: '将文艺复兴天文星图重塑为高弹性事件驱动云架构，让分布式节点在清晰边界中保持精密协同。',
    },
  },
  {
    id: 'art-geospatial-vision',
    plateNumber: 'IV',
    imageUrl: geospatialVisionUrl,
    aspectRatio: 960 / 536,
    accentColor: '#38bdf8',
    linkedSection: 'projects',
    title: {
      en: 'Geospatial Horizon & Edge Vision',
      es: 'Horizonte Geoespacial y Visión Edge',
      zh: '地理空间视界与边缘视觉',
    },
    discipline: {
      en: 'EcoData Geospatial & Neural Vision Edge',
      es: 'EcoData Geospatial y Neural Vision Edge',
      zh: '地理空间数据与边缘计算机视觉',
    },
    medium: {
      en: 'Nocturnal topographic oil & gold meridian arcs',
      es: 'Óleo topográfico nocturno con meridianos en oro antiguo',
      zh: '夜间地形油画、古金经纬弧线与青色视觉网格',
    },
    description: {
      en: 'Inspired by Luis Martínez’s EcoData Geospatial and Neural Vision Edge projects, blending satellite-scale terrain analytics with real-time computer vision intelligence.',
      es: 'Inspirado en los proyectos EcoData Geospatial y Neural Vision Edge de Luis Martínez, fusionando analítica topográfica a gran escala con visión por computador en tiempo real.',
      zh: '灵感源自 EcoData Geospatial 与 Neural Vision Edge 项目，融合宏大地形数据分析与实时计算机视觉智能。',
    },
  },
  {
    id: 'art-cristo-velazquez',
    plateNumber: 'V',
    imageUrl: classicCristoUrl,
    aspectRatio: 0.58,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Christ Crucified · Velázquez',
      es: 'Cristo Crucificado · Velázquez',
      zh: '受难的基督 · 委拉斯开兹',
    },
    discipline: {
      en: 'Spanish Golden Age Masterpiece',
      es: 'Obra Maestra del Siglo de Oro',
      zh: '西班牙黄金时代名画',
    },
    medium: {
      en: 'Baroque tenebrist oil on canvas (c. 1632)',
      es: 'Óleo tenebrista barroco sobre lienzo (c. 1632)',
      zh: '巴洛克明暗对照布面油画（约1632年）',
    },
    description: {
      en: 'Diego Velázquez’s serene chiaroscuro masterwork—part of the original library collection, celebrated for its dramatic stillness, light discipline, and timeless dignity.',
      es: 'Obra cumbre del claroscuro de Diego Velázquez que forma parte de la colección original de la biblioteca, admirada por su serenidad, manejo de la luz y sobriedad atemporal.',
      zh: '迭戈·委拉斯开兹的经典明暗对照杰作，也是图书馆原始馆藏之一，以静谧光影与庄严气度著称。',
    },
  },
  {
    id: 'art-mona-lisa',
    plateNumber: 'VI',
    imageUrl: classicMonaLisaUrl,
    aspectRatio: 0.72,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Mona Lisa · Leonardo da Vinci',
      es: 'La Gioconda · Leonardo da Vinci',
      zh: '蒙娜丽莎 · 达芬奇',
    },
    discipline: {
      en: 'High Renaissance Portrait',
      es: 'Retrato del Alto Renacimiento',
      zh: '盛期文艺复兴肖像',
    },
    medium: {
      en: 'Oil sfumato on poplar panel (c. 1503)',
      es: 'Óleo con técnica sfumato sobre tabla de álamo (c. 1503)',
      zh: '白杨木板渐隐法油画（约1503年）',
    },
    description: {
      en: 'Preserved from the original East upper gallery niche, Leonardo’s iconic portrait embodies subtle atmospheric perspective and optical perfection.',
      es: 'Conservada en el icónico nicho superior este de la biblioteca, la obra más célebre de Leonardo encarna el dominio absoluto de la perspectiva atmosférica y el detalle.',
      zh: '典藏于东侧高台经典壁龛之中，达芬奇的传世肖像代表了空气透视与光学细腻度的巅峰。',
    },
  },
  {
    id: 'art-last-supper',
    plateNumber: 'VII',
    imageUrl: classicLastSupperUrl,
    aspectRatio: 1.88,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'The Last Supper · Leonardo da Vinci',
      es: 'La Última Cena · Leonardo da Vinci',
      zh: '最后的晚餐 · 达芬奇',
    },
    discipline: {
      en: 'Architectural Perspective & Composition',
      es: 'Perspectiva Arquitectónica y Composición',
      zh: '建筑透视与构图艺术',
    },
    medium: {
      en: 'Tempera and oil mural study (c. 1495–1498)',
      es: 'Estudio mural al temple y óleo (c. 1495–1498)',
      zh: '蛋彩与油画壁画研究（约1495–1498年）',
    },
    description: {
      en: 'A masterclass in one-point linear perspective and spatial storytelling—every architectural line converges with mathematical precision toward the center.',
      es: 'Una lección magistral de perspectiva lineal y narrativa espacial donde cada línea arquitectónica converge con precisión matemática hacia el punto focal.',
      zh: '单点线性透视与空间叙事的典范，所有建筑线条都以数学般的精确度汇聚于视觉中心。',
    },
  },
  {
    id: 'art-creation-adam',
    plateNumber: 'VIII',
    imageUrl: classicCreationAdamUrl,
    aspectRatio: 1.85,
    accentColor: '#38bdf8',
    linkedSection: 'about',
    title: {
      en: 'The Creation of Adam · Michelangelo',
      es: 'La Creación de Adán · Miguel Ángel',
      zh: '创造亚当 · 米开朗基罗',
    },
    discipline: {
      en: 'Sistine Fresco · Origin of Spark',
      es: 'Fresco Sixtino · Origen de la Chispa',
      zh: '西斯廷天顶湿壁画',
    },
    medium: {
      en: 'Renaissance fresco study (c. 1512)',
      es: 'Estudio de fresco renacentista (c. 1512)',
      zh: '文艺复兴湿壁画研究（约1512年）',
    },
    description: {
      en: 'The timeless emblem of creative ignition—preserved from the original library gallery and now displayed in full panoramic proportion without distortion.',
      es: 'Emblema universal del impulso creador, conservado de la galería original y ahora exhibido en proporción panorámica completa y libre de obstáculos.',
      zh: '创造火花的永恒象征，源自图书馆原始馆藏，现以完整宽幅比例无遮挡呈现。',
    },
  },
  {
    id: 'art-starry-night',
    plateNumber: 'IX',
    imageUrl: classicStarryNightUrl,
    aspectRatio: 1.44,
    accentColor: '#38bdf8',
    linkedSection: 'projects',
    title: {
      en: 'The Starry Night · Van Gogh',
      es: 'La Noche Estrellada · Van Gogh',
      zh: '星月夜 · 梵高',
    },
    discipline: {
      en: 'Fluid Dynamics & Luminous Color',
      es: 'Dinámica Visual y Color Luminoso',
      zh: '流体韵律与夜空色彩',
    },
    medium: {
      en: 'Post-Impressionist oil on canvas (1889)',
      es: 'Óleo postimpresionista sobre lienzo (1889)',
      zh: '后印象派布面油画（1889年）',
    },
    description: {
      en: 'Swirling celestial turbulence rendered in cobalt and gold—an original library favorite whose nocturnal palette harmonizes naturally with Codex Studio.',
      es: 'Turbulencias celestes en cobalto y oro: una de las obras originales favoritas de la biblioteca cuya paleta nocturna dialoga con la estética de Codex Studio.',
      zh: '钴蓝与流金交织的旋转夜空——图书馆经典原藏之一，其深邃色调与 Codex Studio 天然契合。',
    },
  },
  {
    id: 'art-vitruvian-man',
    plateNumber: 'X',
    imageUrl: classicVitruvianManUrl,
    aspectRatio: 0.82,
    accentColor: '#e5b96f',
    linkedSection: 'about',
    title: {
      en: 'Vitruvian Man · Leonardo da Vinci',
      es: 'El Hombre de Vitruvio · Da Vinci',
      zh: '维特鲁威人 · 达芬奇',
    },
    discipline: {
      en: 'Proportion, Geometry & Human Scale',
      es: 'Proporción, Geometría y Escala Humana',
      zh: '比例几何与人体尺度',
    },
    medium: {
      en: 'Pen, ink & metalpoint on paper (c. 1490)',
      es: 'Pluma, tinta y punta metálica sobre papel (c. 1490)',
      zh: '纸本钢笔墨水与金属尖笔（约1490年）',
    },
    description: {
      en: 'Leonardo’s canonical study of mathematical proportion—paired in the upper gallery alongside Codex Studio’s Vitruvian Spatial Engine.',
      es: 'El célebre estudio de proporciones matemáticas de Leonardo, ahora dialogando en el entrepiso superior junto al Motor Espacial Vitruviano.',
      zh: '达芬奇关于数学比例的经典手稿，如今在二层夹层与《维特鲁威空间渲染引擎》遥相呼应。',
    },
  },
  {
    id: 'art-mozart-piano',
    plateNumber: 'XI',
    imageUrl: classicMozartPianoUrl,
    aspectRatio: 0.78,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Young Mozart at the Piano',
      es: 'El Joven Mozart al Piano',
      zh: '少年莫扎特弹琴像',
    },
    discipline: {
      en: 'Early Mastery & Musical Discipline',
      es: 'Maestría Temprana y Disciplina Musical',
      zh: '古典音乐造诣',
    },
    medium: {
      en: 'Classical chamber oil portrait',
      es: 'Retrato clásico de cámara al óleo',
      zh: '古典室内油画肖像',
    },
    description: {
      en: 'Restored from the original ground-floor collection, celebrating focused craftsmanship, practice, and creative virtuosity.',
      es: 'Restaurado de la colección original de la planta baja, celebrando el enfoque, la práctica constante y el virtuosismo creativo.',
      zh: '源自图书馆一层原始馆藏，礼赞专注打磨、持续精进与艺术造诣。',
    },
  },
  {
    id: 'art-leonardo-portrait',
    plateNumber: 'XII',
    imageUrl: cuadroLeonardoUrl,
    aspectRatio: 640 / 857,
    accentColor: '#e5b96f',
    linkedSection: 'about',
    title: {
      en: 'Polymath Spirit · Leonardo',
      es: 'Espíritu Polímata · Leonardo',
      zh: '博学精神 · 达芬奇肖像',
    },
    discipline: {
      en: 'Renaissance Engineering & Craft',
      es: 'Ingeniería y Oficio Renacentista',
      zh: '文艺复兴工程美学',
    },
    medium: {
      en: 'Classical red-chalk & oil archival study',
      es: 'Estudio clásico al óleo y sanguina de archivo',
      zh: '古典红粉笔与油画典藏研究',
    },
    description: {
      en: 'A tribute to the union of art, anatomy, and mechanics—the guiding ethos behind Codex Studio’s blend of software architecture and tactile visual design.',
      es: 'Un tributo a la unión entre arte, ciencia y mecánica: el principio rector de Codex Studio al unir arquitectura de software y diseño visual.',
      zh: '致敬艺术、科学与机械工程的融合精神——这也是 Codex Studio 将软件架构与空间设计结合的初心。',
    },
  },
  {
    id: 'art-creation-hands',
    plateNumber: 'XIII',
    imageUrl: cuadroCreationHandsUrl,
    aspectRatio: 640 / 857,
    accentColor: '#38bdf8',
    linkedSection: 'about',
    title: {
      en: 'The Spark of Creation',
      es: 'La Chispa de la Creación',
      zh: '创造之光',
    },
    discipline: {
      en: 'Human–AI Symbiosis',
      es: 'Simbiosis Humano–IA',
      zh: '人机共生智能',
    },
    medium: {
      en: 'Fresco study illuminated in azure & warm ochre',
      es: 'Estudio al fresco iluminado en azul y ocre cálido',
      zh: '蔚蓝与暖赭色壁画光影研究',
    },
    description: {
      en: 'Captures the decisive instant where human intention meets computational intelligence—turning abstract ideas into living digital experiences.',
      es: 'Captura el instante decisivo en el que la intención humana se encuentra con la inteligencia computacional para dar vida a experiencias digitales.',
      zh: '定格人类创意与计算智能交汇的瞬间，将抽象构想化作可交互的数字生命。',
    },
  },
  {
    id: 'art-melting-clocks',
    plateNumber: 'XIV',
    imageUrl: cuadroMeltingClocksUrl,
    aspectRatio: 640 / 857,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Persistence of Time',
      es: 'La Persistencia del Tiempo',
      zh: '记忆的永恒',
    },
    discipline: {
      en: 'Async Systems & Real-Time Flow',
      es: 'Sistemas Asíncronos y Tiempo Real',
      zh: '异步架构与实时流',
    },
    medium: {
      en: 'Surrealist oil composition on fine linen',
      es: 'Composición surrealista al óleo sobre lino fino',
      zh: '细亚麻布超现实主义油画',
    },
    description: {
      en: 'A meditation on time, memory, and persistence—mirroring how resilient event loops, frame synchronization, and state architectures shape fluid interactive worlds.',
      es: 'Una meditación sobre el tiempo, la memoria y la persistencia, reflejando cómo la sincronización de cuadros y el estado dan fluidez a las experiencias interactivas.',
      zh: '关于时间、记忆与持久性的艺术冥想，呼应实时帧同步与高弹性状态架构的工程哲学。',
    },
  },
  {
    id: 'art-cubist-portrait',
    plateNumber: 'XV',
    imageUrl: cuadroCubistPortraitUrl,
    aspectRatio: 640 / 857,
    accentColor: '#c084fc',
    linkedSection: 'projects',
    title: {
      en: 'Faceted Geometry Study',
      es: 'Estudio de Geometría Cubista',
      zh: '立体派几何构成',
    },
    discipline: {
      en: 'Modular Components & Polygons',
      es: 'Componentes Modulares y Polígonos',
      zh: '模块化组件与多边形',
    },
    medium: {
      en: 'Analytical cubist oil with angular facets',
      es: 'Óleo cubista analítico de facetas geométricas',
      zh: '分析立体主义折面油画',
    },
    description: {
      en: 'Deconstructs form into interlocking geometric planes—echoing modular React architecture and low-poly 3D mesh optimization.',
      es: 'Deconstruye la forma en planos geométricos entrelazados, en sintonía con la arquitectura modular y la optimización de mallas 3D.',
      zh: '将形态解构为相互咬合的几何平面，呼应模块化前端架构与三维网格优化美学。',
    },
  },
  {
    id: 'art-mozart-portrait',
    plateNumber: 'XVI',
    imageUrl: cuadroMozartPortraitUrl,
    aspectRatio: 640 / 857,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Classical Harmony · Mozart',
      es: 'Armonía Clásica · Mozart',
      zh: '古典和声 · 莫扎特',
    },
    discipline: {
      en: 'Sound Design & Interaction Rhythm',
      es: 'Diseño Sonoro y Ritmo Interactivo',
      zh: '声学交互与体验韵律',
    },
    medium: {
      en: '18th-century chamber portrait in crimson & gold',
      es: 'Retrato clásico de cámara en carmesí y oro',
      zh: '十八世纪绛红与金饰古典肖像油画',
    },
    description: {
      en: 'Honors precision, cadence, and acoustic feedback—principles woven into Codex Studio’s procedural sound engine and cinematic camera choreography.',
      es: 'Honra la precisión, la cadencia y la respuesta acústica, principios presentes en el motor de sonido procedural y la coreografía de cámara del estudio.',
      zh: '致敬精准、韵律与声学反馈——这些原则融入了 Codex Studio 的程序化音效与镜头编排。',
    },
  },
  {
    id: 'art-throne-sage',
    plateNumber: 'XVII',
    imageUrl: cuadroThroneSageUrl,
    aspectRatio: 577 / 860,
    accentColor: '#e5b96f',
    linkedSection: 'library',
    title: {
      en: 'Keeper of the Codex',
      es: 'Guardián del Códice',
      zh: '典籍守护者',
    },
    discipline: {
      en: 'Knowledge Vault & Certifications',
      es: 'Bóveda de Conocimiento y Certificados',
      zh: '知识典藏与认证档案',
    },
    medium: {
      en: 'Archival chiaroscuro portrait in amber & slate',
      es: 'Retrato claroscuro de archivo en ámbar y pizarra',
      zh: '琥珀与青灰明暗对照典藏肖像',
    },
    description: {
      en: 'Overlooks the Knowledge Vault, symbolizing lifelong learning, architectural mastery, and verified academic credentials.',
      es: 'Custodia la Bóveda de Conocimiento, simbolizando el aprendizaje continuo, la maestría técnica y las credenciales verificadas.',
      zh: '守护知识宝库，象征持续精进、工程造诣与权威认证典藏。',
    },
  },
];

/** Default mapping: slotId -> artworkId (all 17 artworks balanced & unobstructed) */
export const DEFAULT_GALLERY_ASSIGNMENTS: Record<string, string> = {
  'slot-mezz-left-outer': 'art-neural-codex',
  'slot-mezz-left-inner': 'art-cristo-velazquez',
  'slot-mezz-right-inner': 'art-vitruvian-man',
  'slot-mezz-right-outer': 'art-vitruvian-spatial',
  'slot-west-1': 'art-starry-night',
  'slot-west-2': 'art-distributed-cartography',
  'slot-west-3': 'art-last-supper',
  'slot-west-4': 'art-creation-adam',
  'slot-west-5': 'art-geospatial-vision',
  'slot-west-6': 'art-leonardo-portrait',
  'slot-lower-left-1': 'art-melting-clocks',
  'slot-lower-left-2': 'art-cubist-portrait',
  'slot-lower-left-3': 'art-mozart-piano',
  'slot-lower-right-1': 'art-creation-hands',
  'slot-lower-right-2': 'art-mozart-portrait',
  'slot-lower-right-3': 'art-throne-sage',
  'slot-east-niche': 'art-mona-lisa',
};

const STORAGE_KEY = 'codex-studio-gallery-layout-v2';

export function loadGalleryAssignments(): Record<string, string> {
  if (typeof window === 'undefined') return { ...DEFAULT_GALLERY_ASSIGNMENTS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GALLERY_ASSIGNMENTS };
    const parsed = JSON.parse(raw) as Record<string, string>;
    const validArtworkIds = new Set(CUSTOM_GALLERY_ARTWORKS.map((a) => a.id));
    const used = new Set<string>();
    const result: Record<string, string> = {};

    for (const slot of GALLERY_WALL_SLOTS) {
      const candidate = parsed?.[slot.id];
      if (candidate && validArtworkIds.has(candidate) && !used.has(candidate)) {
        result[slot.id] = candidate;
        used.add(candidate);
      }
    }

    const remaining = CUSTOM_GALLERY_ARTWORKS.map((a) => a.id).filter((id) => !used.has(id));
    for (const slot of GALLERY_WALL_SLOTS) {
      if (!result[slot.id] && remaining.length > 0) {
        result[slot.id] = remaining.shift()!;
      }
    }

    return result;
  } catch {
    return { ...DEFAULT_GALLERY_ASSIGNMENTS };
  }
}

export function saveGalleryAssignments(assignments: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
  } catch {
    // Ignore private-mode storage errors
  }
}

export function clearGalleryAssignments(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function findSlotIdForArtwork(
  assignments: Record<string, string>,
  artworkId: string
): string | null {
  for (const [slotId, artId] of Object.entries(assignments)) {
    if (artId === artworkId) return slotId;
  }
  return null;
}

export function swapArtworkToSlot(
  assignments: Record<string, string>,
  artworkId: string,
  targetSlotId: string
): Record<string, string> {
  const currentSlotId = findSlotIdForArtwork(assignments, artworkId);
  if (!currentSlotId || currentSlotId === targetSlotId) return assignments;
  const displacedArtworkId = assignments[targetSlotId];
  const next = { ...assignments, [targetSlotId]: artworkId };
  if (displacedArtworkId) {
    next[currentSlotId] = displacedArtworkId;
  }
  return next;
}

export function isDefaultGalleryLayout(assignments: Record<string, string>): boolean {
  return GALLERY_WALL_SLOTS.every(
    (slot) => assignments[slot.id] === DEFAULT_GALLERY_ASSIGNMENTS[slot.id]
  );
}

/** Fits an artwork's natural aspect ratio cleanly inside a wall slot's harmonious bounding box. */
export function computeArtworkFrameSize(
  artwork: GalleryArtwork,
  slot: GalleryWallSlot
): { width: number; height: number } {
  const slotRatio = slot.maxWidth / slot.maxHeight;
  if (artwork.aspectRatio >= slotRatio) {
    const width = slot.maxWidth;
    return { width, height: width / artwork.aspectRatio };
  }
  const height = slot.maxHeight;
  return { width: height * artwork.aspectRatio, height };
}
