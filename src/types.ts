/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Professional {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  location: string;
  city: string;
  phone: string;
  email: string;
  certified: boolean;
  notes?: string;
  approved?: boolean;
  isPremium?: boolean;
  premiumStatus?: 'nenhum' | 'pendente' | 'ativo' | 'recusado';
  premiumPaymentMethod?: 'express' | 'transferencia' | 'referencia';
  premiumReferenceCode?: string;
  premiumReceiptImage?: string;
  premiumNotes?: string;
  licenseNumber?: string;
  licenseIssuer?: string;
  licenseStatus?: 'pendente' | 'aprovado' | 'rejeitado' | 'nao_enviado';
  licenseNotes?: string;
  licenseAttachment?: string;
}

export interface Question {
  id: number;
  text: string;
  category: 'comunicacao' | 'interacao' | 'repetitivo' | 'sensorial';
  categoryLabel: string;
  helpText: string;
  ageGroup?: 'bebes' | 'primeira_infancia' | 'pre_escolar';
}

export interface Article {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string[]; // split into paragraphs for cleaner reading
  readTime: string;
  author: string;
  angolanContext: string;
  badge?: string;
  imageUrl?: string;
}

export interface PlayActivity {
  id: string;
  title: string;
  ageGroup: 'bebes' | 'primeira_infancia' | 'pre_escolar';
  developmentArea: 'linguagem' | 'socializacao' | 'sensorial' | 'motor';
  areaLabel: string;
  resources: string[];
  difficulty: 'Fácil' | 'Médio' | 'Avançado';
  duration: string;
  goal: string;
  steps: string[];
  inclusiveTips: string;
  localHeritage: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  quote: string;
  date: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  dateTime: string;
  replied?: boolean;
  repliedAt?: string;
  replyText?: string;
  repliedBy?: string;
}

export interface ProfessionalSubmission {
  name: string;
  specialty: string;
  city: string;
  location: string;
  phone: string;
  email: string;
  notes: string;
}

export interface SubscriberItem {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface HeroSlide {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  categoryColor: string;
  tabName: string;
  targetTab: 'home' | 'assessment' | 'directory' | 'blog' | 'about' | 'admin' | 'play' | 'rights' | 'documentation';
}

export interface SpecialistEvaluation {
  id: string;
  name: string;
  specialty: string;
  licenseNumber: string;
  city: string;
  rating: number; // 1 to 5
  endorsementType: 'Aval Pleno' | 'Aval de Conteúdo' | 'Aval Comunitário';
  comment: string;
  createdAt: string;
  approved: boolean;
}



