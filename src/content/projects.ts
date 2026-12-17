import type { z } from 'zod';
import cub3d from './images/projects/cub3d.png';
import digitalTransformatioun from './images/projects/digital-transformatioun.png';
import ftTranscendence from './images/projects/ft-transcendence.png';
import gomoku from './images/projects/gomoku.png';
import portfolio from './images/projects/portfolio.png';
import redTetris from './images/projects/red-tetris.png';
import type { projectsSchema } from './schemas/project';

export const projects = [
  {
    slug: 'digital-transformatioun',
    number: 1,
    category: 'web-app',
    context: 'production',
    year: 2026,
    teamSize: 1,
    title: { en: 'Digital Transformatioun', fr: 'Digital Transformatioun' },
    description: {
      en: "The Direction de la santé's internal portal: one entry point for all staff, built solo.",
      fr: "Portail interne de la Direction de la santé : un point d'entrée unique, conçu seul.",
    },
    stack: ['Angular', '.NET', 'Entity Framework Core', 'PostgreSQL', 'Docker'],
    image: digitalTransformatioun,
  },
  {
    slug: 'portfolio',
    number: 2,
    category: 'web-app',
    context: 'production',
    year: 2027,
    teamSize: 1,
    title: { en: 'Portfolio', fr: 'Portfolio' },
    description: {
      en: 'This site, built end to end: bilingual, static Next.js, tested on every change.',
      fr: 'Ce site, de bout en bout : Next.js bilingue et statique, testé à chaque modification.',
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Zod', 'Playwright'],
    image: portfolio,
  },
  {
    slug: 'red-tetris',
    number: 3,
    category: 'web-app',
    context: 'scratch',
    year: 2026,
    teamSize: 2,
    title: { en: 'Red Tetris', fr: 'Red Tetris' },
    description: {
      en: 'Real-time multiplayer Tetris game built as a SPA.',
      fr: 'Jeu de Tetris multijoueur en temps réel, conçu comme une SPA.',
    },
    stack: ['JavaScript', 'React', 'Node.js', 'Socket.IO', 'Prisma', 'Real-time', 'Multiplayer'],
    image: redTetris,
  },
  {
    slug: 'gomoku',
    number: 4,
    category: 'ai',
    context: 'scratch',
    year: 2025,
    teamSize: 2,
    title: { en: 'Gomoku', fr: 'Gomoku' },
    description: {
      en: 'Advanced Gomoku engine with a reusable Minimax AI, graphical interface, and algorithm arena.',
      fr: "Moteur de Gomoku avancé : une IA Minimax réutilisable, une interface graphique et une arène d'algorithmes.",
    },
    stack: ['CPP17', 'Qt5', 'Minimax', 'AI', 'Algorithms', 'Game Engine'],
    image: gomoku,
  },
  {
    slug: 'multilayer-perceptron',
    number: 5,
    category: 'ai',
    context: 'scratch',
    year: 2025,
    teamSize: 1,
    title: { en: 'Multilayer Perceptron', fr: 'Multilayer Perceptron' },
    description: {
      en: 'Neural network implementation from scratch for classification tasks.',
      fr: 'Réseau de neurones développé de zéro pour des tâches de classification.',
    },
    stack: ['Machine Learning', 'Neural Network', 'Adam Optimizer', 'Math'],
  },
  {
    slug: 'expert-system',
    number: 6,
    category: 'ai',
    context: 'scratch',
    year: 2025,
    teamSize: 2,
    title: { en: 'Expert System', fr: 'Expert System' },
    description: {
      en: 'Rule-based inference engine capable of logical reasoning.',
      fr: "Moteur d'inférence à base de règles, capable de raisonnement logique.",
    },
    stack: ['AI', 'Logic', 'Inference'],
  },
  {
    slug: 'malloc',
    number: 7,
    category: 'system',
    context: 'scratch',
    year: 2025,
    teamSize: 1,
    title: { en: 'Malloc', fr: 'Malloc' },
    description: {
      en: 'Custom implementation of malloc, free and realloc in C, focusing on memory management and performance.',
      fr: 'Implémentation maison de malloc, free et realloc en C, axée sur la gestion de la mémoire et les performances.',
    },
    stack: ['C', 'Unix', 'Memory', 'System'],
  },
  {
    slug: 'ft-transcendence',
    number: 8,
    category: 'web-app',
    context: 'scratch',
    year: 2025,
    teamSize: 3,
    title: { en: 'Transcendence', fr: 'Transcendence' },
    description: {
      en: 'Full-stack multiplayer Pong game with real-time features and user management.',
      fr: 'Jeu de Pong multijoueur fullstack, avec fonctionnalités en temps réel et gestion des utilisateurs.',
    },
    stack: ['JavaScript', 'Python', 'PostgreSQL', 'ELK', 'Django', 'Docker Compose'],
    image: ftTranscendence,
  },
  {
    slug: 'webserv',
    number: 9,
    category: 'system',
    context: 'scratch',
    year: 2024,
    teamSize: 2,
    title: { en: 'Webserv', fr: 'Webserv' },
    description: {
      en: 'Custom HTTP web server written in CPP following HTTP/1.1 specifications.',
      fr: 'Serveur web HTTP écrit en CPP, conforme aux spécifications HTTP/1.1.',
    },
    stack: ['CPP98', 'Network', 'HTTP'],
  },
  {
    slug: 'cub3d',
    number: 10,
    category: 'system',
    context: 'scratch',
    year: 2024,
    teamSize: 2,
    title: { en: 'Cub3D', fr: 'Cub3D' },
    description: {
      en: '3D game engine based on raycasting, inspired by Wolfenstein 3D.',
      fr: 'Moteur de jeu 3D basé sur le raycasting, inspiré de Wolfenstein 3D.',
    },
    stack: ['C', 'Graphics', 'Raycasting'],
    image: cub3d,
  },
] satisfies z.input<typeof projectsSchema>;
