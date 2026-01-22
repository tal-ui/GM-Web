export type Language = 'en' | 'he';

export interface Translations {
  nav: {
    home: string;
    inventory: string;
    services: string;
    process: string;
    consultation: string;
  };
  hero: {
    title: string;
    subtitle: string;
    startBtn: string;
    matchBtn: string;
  };
  inventory: {
    title: string;
    subtitle: string;
    details: string;
    price: string;
    engine: string;
    acceleration: string;
    inquire: string;
  };
  services: {
    title: string;
    sourcing: string;
    sourcingDesc: string;
    logistics: string;
    logisticsDesc: string;
    tax: string;
    taxDesc: string;
    vip: string;
    vipDesc: string;
  };
  process: {
    title: string;
    step1: string;
    step1Desc: string;
    step2: string;
    step2Desc: string;
    step3: string;
    step3Desc: string;
    step4: string;
    step4Desc: string;
  };
  contact: {
    title: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    aiPolishBtn: string;
    sendBtn: string;
    or: string;
  };
  matchmaker: {
    modalTitle: string;
    modalSubtitle: string;
    inputPlaceholder: string;
    analyzeBtn: string;
    closeBtn: string;
    analyzing: string;
  };
  chat: {
    placeholder: string;
    welcome: string;
  };
}

export interface VehicleDocument {
  label: string;
  url: string;
  type: 'pdf' | 'doc' | 'image';
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  currency: string;
  image_url: string;
  gallery?: string[]; // Multiple images for gallery view
  video_url?: string; // URL for vehicle cinematic video
  documents?: VehicleDocument[]; // Files/Certificates
  specs: {
    engine: string;
    horsepower: string;
    acceleration: string; // 0-100 or 0-60
    transmission: string;
    exteriorColor?: string;
    interiorMaterial?: string;
    optionalPackages?: string[];
  };
  available: boolean;
}

export interface CarRecommendation {
  make: string;
  model: string;
  year: number;
  estimatedPrice: string;
  reason: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: string[];
}