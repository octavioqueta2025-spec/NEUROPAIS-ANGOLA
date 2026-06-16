/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  HeartHandshake,
  BookOpen,
  Search,
  Filter,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Users,
  ShieldCheck,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  FileText,
  RefreshCw,
  Award,
  Download,
  Sparkles,
  Plus,
  Menu,
  X,
  MessagesSquare,
  Bookmark,
  Info,
  ChevronRight,
  ChevronLeft,
  Heart,
  Baby,
  Smile,
  Crown,
  Zap,
  Check,
  CheckCircle,
  Upload,
  Compass
} from 'lucide-react';
import { INITIAL_PROFESSIONALS, ASSESSMENT_QUESTIONS, ARTICLES_DATA, TESTIMONIALS_DATA, ANGOLA_PROVINCES, CLINICAL_SPECIALTIES, AGE_GROUPS, AgeGroupDetail } from './data';
import { Professional, Question, Article, Testimonial, ContactMessage, ProfessionalSubmission, HeroSlide } from './types';
import AdminDashboard from './components/AdminDashboard.tsx';
import PlayGuide from './components/PlayGuide.tsx';
import RightsGuide from './components/RightsGuide.tsx';
import Documentation from './components/Documentation.tsx';
import SpecialistEvaluations from './components/SpecialistEvaluations.tsx';
import {
  fetchProfessionalsAndSeed,
  fetchArticlesAndSeed,
  saveProfessionalRaw,
  addContactMessageRaw,
  addWhatsappWaitlistEntryRaw,
  addSubscriberRaw,
  fetchHeroSlidesAndSeed,
  saveHeroSlideRaw,
  deleteHeroSlideRaw,
  DEFAULT_HERO_SLIDES
} from './lib/firebase';

const HOME_SLIDES = [
  {
    id: 1,
    imageUrl: '/images/hero_slider_speech_1781352875808.jpg',
    title: 'Estimulação de Fala no Lar',
    description: 'A comunicação e a fala florescem no afeto e nas brincadeiras integradas no quotidiano das famílias angolanas.',
    categoryColor: '#7bb896',
    tabName: 'Artigos & Dicas',
    targetTab: 'blog' as const
  },
  {
    id: 2,
    imageUrl: '/images/hero_slider_sensory_1781352889329.jpg',
    title: 'Acolhimento & Reações Sensoriais',
    description: 'Compreender o silêncio, respeitar as reações individuais e aprender a lidar com as sobrecargas auditivas ou táteis.',
    categoryColor: '#4fa0d8',
    tabName: 'Avaliação Amigável',
    targetTab: 'assessment' as const
  },
  {
    id: 3,
    imageUrl: '/images/hero_slider_community_1781352902067.jpg',
    title: 'Guias de Apoio Clínico',
    description: 'Encontre orientação simplificada e conecte-se com profissionais e terapeutas em Angola sem tabus ou medos.',
    categoryColor: '#d5c0a3',
    tabName: 'Encontrar Especialistas',
    targetTab: 'directory' as const
  }
];

export default function App() {
  // Navigation states
  const [activeTab, setActiveTab] = useState<'home' | 'assessment' | 'directory' | 'blog' | 'about' | 'admin' | 'play' | 'rights' | 'documentation'>('home');
  const [directorySubTab, setDirectorySubTab] = useState<'list' | 'avals'>('list');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Assessment flow states
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<'bebes' | 'primeira_infancia' | 'pre_escolar' | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, 'Sim' | 'Não' | 'Às vezes' | 'Não sei'>>({});
  const [isAssessmentFinished, setIsAssessmentFinished] = useState(false);
  const [assessmentDate, setAssessmentDate] = useState<string>('');
  const [downloadingReport, setDownloadingReport] = useState(false);
  const [reportSuccessMessage, setReportSuccessMessage] = useState(false);

  const activeQuestions = selectedAgeGroup
    ? ASSESSMENT_QUESTIONS.filter(q => q.ageGroup === selectedAgeGroup)
    : ASSESSMENT_QUESTIONS;

  // [CORREÇÃO 1 & 2 - Nomes / Inconsistências]: O nome do site ("NeuroPais" e "ANGOLA") já se encontra consistente e verificado.
  const [selectedCity, setSelectedCity] = useState<string>('Todas');
  const [directorySearch, setDirectorySearch] = useState('');

  // States for Directory Location Radius Search
  const [searchRadius, setSearchRadius] = useState<number | null>(null); // null means unlimited, otherwise 5, 10, or 20 (km)
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [selectedSimulatedLocationName, setSelectedSimulatedLocationName] = useState<string>('');

  // Haversine distance calculator helper
  const getHaversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Helper to obtain coordinates of a professional based on initial data and heuristic mapping of custom ones
  const getProfessionalCoordinates = (prof: Professional): { lat: number; lng: number } => {
    const locLower = (prof.location || '').toLowerCase();
    
    // Initial / preset professionals coordinates mapping
    if (prof.id === 'prof-1' || locLower.includes('talatona')) {
      return { lat: -8.9224, lng: 13.1842 }; // Talatona, Luanda
    }
    if (prof.id === 'prof-3' || locLower.includes('maianga')) {
      return { lat: -8.8383, lng: 13.2281 }; // Maianga, Luanda
    }
    if (prof.id === 'prof-2' || (locLower.includes('huambo') && locLower.includes('cidade alta'))) {
      return { lat: -12.7761, lng: 15.7337 }; // Cidade Alta, Huambo
    }
    if (prof.id === 'prof-4' || locLower.includes('lubango') || locLower.includes('huíla')) {
      return { lat: -14.9172, lng: 13.4925 }; // Lubango, Huíla
    }
    if (prof.id === 'prof-5' || locLower.includes('benguela')) {
      return { lat: -12.5783, lng: 13.4062 }; // Centro, Benguela
    }

    // Dynamic fallback coordinates based on city selection
    const cityLower = (prof.city || '').toLowerCase();
    const hash = (prof.name || '').length % 10;
    const offsetLat = (hash * 0.005) - 0.025; // distribute nodes randomly around city center up to 15km
    const offsetLng = (((hash * 7) % 10) * 0.005) - 0.025;

    if (cityLower.includes('luanda')) {
      return { lat: -8.8383 + offsetLat, lng: 13.2281 + offsetLng };
    }
    if (cityLower.includes('huambo')) {
      return { lat: -12.7761 + offsetLat, lng: 15.7337 + offsetLng };
    }
    if (cityLower.includes('benguela')) {
      return { lat: -12.5783 + offsetLat, lng: 13.4062 + offsetLng };
    }
    if (cityLower.includes('huíla') || cityLower.includes('lubango')) {
      return { lat: -14.9172 + offsetLat, lng: 13.4925 + offsetLng };
    }

    // Default to a location in central Luanda
    return { lat: -8.8383 + offsetLat, lng: 13.2281 + offsetLng };
  };

  const handleRequestGeolocation = () => {
    if (!navigator.geolocation) {
      flashToast("O seu navegador não suporta geolocalização. Por favor, utilize uma das localizações simuladas.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setSelectedSimulatedLocationName("GPS do Navegador");
        flashToast("📍 Localização real obtida com sucesso através do GPS!");
      },
      (error) => {
        console.error("Erro de geolocalização:", error);
        let msg = "Não foi possível obter a sua localização por GPS.";
        if (error.code === 1) {
          msg = "Permissão de geolocalização negada pelo utilizador ou bloqueada pelo iframe.";
        }
        flashToast(`📍 ${msg} Selecione uma das localizações simuladas para testar.`);
      }
    );
  };
  
  // [CORREÇÃO 5 - Inicialização / Carregamento local das Candidaturas e Sugestões]
  const [professionals, setProfessionals] = useState<Professional[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const storedDeleted = localStorage.getItem('neuropais_deleted_professional_ids');
        const deletedIds: string[] = storedDeleted ? JSON.parse(storedDeleted) : [];

        const stored = localStorage.getItem('neuropais_submitted_professionals');
        if (stored) {
          const customProfs = JSON.parse(stored);
          const combined = [...customProfs, ...INITIAL_PROFESSIONALS];
          return combined.filter(pro => !deletedIds.includes(pro.id));
        }
        return INITIAL_PROFESSIONALS.filter(pro => !deletedIds.includes(pro.id));
      }
    } catch (e) {
      console.error('Erro ao resgatar especialistas locais:', e);
    }
    return INITIAL_PROFESSIONALS;
  });

  // Carregamento local de artigos dinâmicos da Biblioteca
  const [articles, setArticles] = useState<Article[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('neuropais_custom_articles');
        if (stored) {
          const customArticles = JSON.parse(stored);
          return [...customArticles, ...ARTICLES_DATA];
        }
      }
    } catch (e) {
      console.error('Erro ao resgatar artigos locais:', e);
    }
    return ARTICLES_DATA;
  });

  // [CORREÇÃO 5 - Campos adicionais de recomendação: Nome de quem indica]
  const [recommendingOpen, setRecommendingOpen] = useState(false);
  const [recName, setRecName] = useState('');
  const [recSpecialty, setRecSpecialty] = useState('');
  const [recCity, setRecCity] = useState<string>('Luanda');
  const [recLocation, setRecLocation] = useState('');
  const [recPhone, setRecPhone] = useState('');
  const [recEmail, setRecEmail] = useState('');
  const [recNotes, setRecNotes] = useState('');
  const [recByWho, setRecByWho] = useState(''); // Nome de quem recomenda
  const [recSubmitSuccess, setRecSubmitSuccess] = useState(false);

  // [CORREÇÃO 6 & 8]: Estados para Política de Privacidade e Grupo Whatsapp (Lista de espera regional)
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappName, setWhatsappName] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [whatsappSuccess, setWhatsappSuccess] = useState(false);

  // Professional sign up submission
  const [signUpOpen, setSignUpOpen] = useState(false);
  
  // Premium Subscription interactive state
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [selectedPremiumPlan, setSelectedPremiumPlan] = useState<'mensal' | 'anual'>('mensal');
  const [subscriptionEmail, setSubscriptionEmail] = useState('');
  const [subscriptionPhone, setSubscriptionPhone] = useState('');
  const [subscriptionName, setSubscriptionName] = useState('');
  const [subscriptionSpecialty, setSubscriptionSpecialty] = useState('Terapeuta da Fala');
  const [subscriptionCity, setSubscriptionCity] = useState('Luanda');
  const [subscriptionCustomSpecialty, setSubscriptionCustomSpecialty] = useState('');
  const [submittingSubscription, setSubmittingSubscription] = useState(false);
  const [subscriptionSuccess, setSubscriptionSuccess] = useState(false);
  const [selectedPremiumProToUpgrade, setSelectedPremiumProToUpgrade] = useState<string>('');
  
  // Payment Verification Simulation Fields for Angola
  const [subscriptionPaymentMethod, setSubscriptionPaymentMethod] = useState<'express' | 'transferencia' | 'referencia'>('express');
  const [subscriptionPaymentPhone, setSubscriptionPaymentPhone] = useState('');
  const [subscriptionPaymentProof, setSubscriptionPaymentProof] = useState('');
  const [subscriptionReceiptImage, setSubscriptionReceiptImage] = useState('');
  const [loadingReceiptUpload, setLoadingReceiptUpload] = useState(false);

  const [signupForm, setSignupForm] = useState({
    name: '',
    specialty: 'Terapeuta da Fala',
    city: 'Luanda' as string,
    location: '',
    phone: '',
    email: '',
    notes: '',
    licenseNumber: '',
    licenseIssuer: '',
    licenseAttachment: '',
    licenseStatus: 'nao_enviado' as 'pendente' | 'aprovado' | 'rejeitado' | 'nao_enviado',
    licenseNotes: ''
  });
  const [wantVerifyLicense, setWantVerifyLicense] = useState(false);
  const [licenseFileUploading, setLicenseFileUploading] = useState(false);
  const [licenseFileDragActive, setLicenseFileDragActive] = useState(false);
  const [licenseFileError, setLicenseFileError] = useState<string | null>(null);
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [signupSuccess, setSignupSuccess] = useState(false);

  // Blog and Article states
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [blogSearch, setBlogSearch] = useState('');
  const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>([]);

  // Contact form submission
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);
  const [showDataFlowInfo, setShowDataFlowInfo] = useState(false);
  
  // Newsletter submission
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  // Contact simulation or copying toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // States for contacting a professional
  const [contactingProfessional, setContactingProfessional] = useState<Professional | null>(null);
  const [professionalContactOpen, setProfessionalContactOpen] = useState(false);
  const [contactMessageText, setContactMessageText] = useState('');

  // Sync with Firestore dynamically on mount
  useEffect(() => {
    async function syncData() {
      try {
        const dbProfs = await fetchProfessionalsAndSeed();
        const storedDeleted = localStorage.getItem('neuropais_deleted_professional_ids');
        const deletedIds: string[] = storedDeleted ? JSON.parse(storedDeleted) : [];
        setProfessionals(dbProfs.filter(pro => !deletedIds.includes(pro.id)));
      } catch (e) {
        console.error("Erro ao sincronizar profissionais:", e);
      }
      try {
        const dbArticles = await fetchArticlesAndSeed();
        setArticles(dbArticles);
      } catch (e) {
        console.error("Erro ao sincronizar artigos:", e);
      }
    }
    syncData();
  }, []);

  // Flash a temporary toast
  const flashToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Hero Slideshow state & timer
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

  // Load hero slides from Firestore (or fallback to defaults immediately of empty/loading)
  useEffect(() => {
    async function loadSlides() {
      try {
        const data = await fetchHeroSlidesAndSeed();
        setHeroSlides(data);
      } catch (err) {
        console.error('Erro ao buscar slides do Firestore:', err);
        setHeroSlides(DEFAULT_HERO_SLIDES);
      }
    }
    loadSlides();
  }, []);

  const activeSlides = heroSlides.length > 0 ? heroSlides : DEFAULT_HERO_SLIDES;

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % activeSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  // Close menus and scroll to top on nav changes
  const navigateTo = (tab: 'home' | 'assessment' | 'directory' | 'blog' | 'about' | 'admin' | 'play' | 'rights' | 'documentation') => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedArticle(null); // Reset reading article
  };

  // Switch to assessment and reset question indices
  const startNewAssessment = () => {
    setSelectedAgeGroup(null);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setIsAssessmentFinished(false);
    setReportSuccessMessage(false);
    navigateTo('assessment');
  };

  const handleAnswerSelect = (questionId: number, value: 'Sim' | 'Não' | 'Às vezes' | 'Não sei') => {
    setAnswers({ ...answers, [questionId]: value });
    // Auto-advance with a slight delay for better UX, if desired.
    if (currentQuestionIndex < activeQuestions.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex(prev => prev + 1);
      }, 300);
    }
  };

  const finishAssessment = () => {
    // Check if everything is answered
    const unansweredCount = activeQuestions.length - Object.keys(answers).length;
    if (unansweredCount > 0) {
      flashToast(`Por favor, responda a mais ${unansweredCount} perguntas antes de ver o resultado.`);
      return;
    }
    const today = new Date();
    setAssessmentDate(today.toLocaleDateString('pt-AO') + ' às ' + today.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }));
    setIsAssessmentFinished(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // [CORREÇÃO 5 - Processamento e Persistência do Formulário "Recomende um Especialista"]
  const handleRecommendProfessionalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recName || !recSpecialty || !recPhone || !recByWho) {
      flashToast('Por favor, preencha o Nome do profissional, Especialidade, Telefone e o Nome de quem indica.');
      return;
    }

    const newProf: Professional = {
      id: `custom-prof-${Date.now()}`,
      name: recName,
      initials: recName.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'P',
      specialty: recSpecialty,
      location: recLocation || 'Bairro Não Especificado',
      city: recCity,
      phone: recPhone,
      email: recEmail || 'contacto@neuropais.ao',
      certified: false,
      notes: `${recNotes ? recNotes + ' ' : ''}(Recomendado por: ${recByWho})`,
      approved: false
    };

    const updated = [newProf, ...professionals];
    setProfessionals(updated);

    try {
      await saveProfessionalRaw(newProf);
    } catch (err) {
      console.error('Erro ao guardar indicação no Firestore:', err);
    }

    setRecSubmitSuccess(true);
    flashToast('Obrigado! O especialista foi sugerido e adicionado com distinção.');
    
    // Clear form
    setTimeout(() => {
      setRecName('');
      setRecSpecialty('');
      setRecLocation('');
      setRecPhone('');
      setRecEmail('');
      setRecNotes('');
      setRecByWho('');
      setRecSubmitSuccess(false);
      setRecommendingOpen(false);
    }, 4000);
  };

  // [CORREÇÃO 5 - Processamento e Persistência do Formulário "Candidatura ao Diretório"]
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupForm.name || !signupForm.location || !signupForm.phone || !signupForm.email) {
      flashToast('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const finalSpecialty = signupForm.specialty === 'Outra' ? (customSpecialty.trim() || 'Especialista') : signupForm.specialty;

    const newProf: Professional = {
      id: `signup-prof-${Date.now()}`,
      name: signupForm.name,
      initials: signupForm.name.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'PR',
      specialty: finalSpecialty,
      location: signupForm.location,
      city: signupForm.city,
      phone: signupForm.phone,
      email: signupForm.email,
      certified: false,
      notes: signupForm.notes || 'Inscrição direta via candidatura na plataforma.',
      approved: false,
      licenseNumber: wantVerifyLicense ? signupForm.licenseNumber : '',
      licenseIssuer: wantVerifyLicense ? signupForm.licenseIssuer : '',
      licenseAttachment: wantVerifyLicense ? signupForm.licenseAttachment : '',
      licenseStatus: wantVerifyLicense ? 'pendente' : 'nao_enviado',
      licenseNotes: ''
    };

    const updated = [newProf, ...professionals];
    setProfessionals(updated);

    try {
      await saveProfessionalRaw(newProf);
    } catch (err) {
      console.error('Erro ao guardar candidatura no Firestore:', err);
    }

    setSignupSuccess(true);
    flashToast('Sucesso! O perfil profissional foi registado e inserido no diretório de apoio.');

    setTimeout(() => {
      setSignupForm({
        name: '',
        specialty: 'Terapeuta da Fala',
        city: 'Luanda',
        location: '',
        phone: '',
        email: '',
        notes: '',
        licenseNumber: '',
        licenseIssuer: '',
        licenseAttachment: '',
        licenseStatus: 'nao_enviado',
        licenseNotes: ''
      });
      setWantVerifyLicense(false);
      setCustomSpecialty('');
      setSignupSuccess(false);
      setSignUpOpen(false);
    }, 4000);
  };

  const handleLicenseFileChange = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLicenseFileError('Por favor selecione uma imagem válida (PNG, JPG, JPEG, WEBP).');
      return;
    }
    setLicenseFileError(null);
    setLicenseFileUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      setSignupForm(prev => ({ ...prev, licenseAttachment: e.target?.result as string }));
      setLicenseFileUploading(false);
    };
    reader.onerror = () => {
      setLicenseFileError('Erro ao ler o ficheiro.');
      setLicenseFileUploading(false);
    };
    reader.readAsDataURL(file);
  };

  // [CORREÇÃO 5 - Processamento e Persistência do Formulário de Contacto Directo]
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      flashToast('Pedimos que preencha o Nome, Email e a Mensagem.');
      return;
    }

    const newMessage = {
      name: contactName,
      email: contactEmail,
      message: contactMessage,
      dateTime: new Date().toISOString()
    };

    try {
      await addContactMessageRaw(newMessage);
    } catch (err) {
      console.error('Erro ao salvar contacto no Firestore:', err);
    }

    setContactSuccess(true);
    flashToast('Mensagem enviada com sucesso! Entraremos em contacto em breve.');
    setTimeout(() => {
      setContactName('');
      setContactEmail('');
      setContactMessage('');
      setContactSuccess(false);
    }, 5000);
  };

  // [CORREÇÃO 7 - Processamento e Persistência de Subscrição de Newsletter]
  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;

    // Persist to local storage as fallback
    try {
      const stored = localStorage.getItem('neuropais_newsletter_emails');
      const list = stored ? JSON.parse(stored) : [];
      if (!list.includes(newsletterEmail)) {
        localStorage.setItem('neuropais_newsletter_emails', JSON.stringify([newsletterEmail, ...list]));
      }
    } catch (err) {
      console.error('Erro ao salvar email da newsletter localmente:', err);
    }

    // Persist to Firebase secure database
    try {
      await addSubscriberRaw(newsletterEmail);
    } catch (err) {
      console.error('Erro ao registar subscritor no Firestore:', err);
    }

    setNewsletterSuccess(true);
    flashToast('O seu email foi registado para receber atualizações educativas.');
    setNewsletterEmail('');
    setTimeout(() => {
      setNewsletterSuccess(false);
    }, 4000);
  };

  // [CORREÇÃO 8 - Enviar interesse na Lista de Espera do WhatsApp]
  const handleWhatsappSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatsappName || !whatsappPhone) {
      flashToast('Deves preencher o Nome e o contacto de WhatsApp.');
      return;
    }

    const newWaitlistEntry = {
      name: whatsappName,
      phone: whatsappPhone,
      dateTime: new Date().toISOString(),
      contacted: false
    };

    try {
      await addWhatsappWaitlistEntryRaw(newWaitlistEntry);
    } catch (err) {
      console.error('Erro ao guardar interesse no WhatsApp do Firestore:', err);
    }

    setWhatsappSuccess(true);
    flashToast('Inscrição na lista de espera realizada de forma bem sucedida!');
    setTimeout(() => {
      setWhatsappName('');
      setWhatsappPhone('');
      setWhatsappSuccess(false);
      setWhatsappModalOpen(false);
    }, 4500);
  };

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering article click
    if (bookmarkedArticles.includes(id)) {
      setBookmarkedArticles(bookmarkedArticles.filter(item => item !== id));
      flashToast('Artigo removido dos guardados.');
    } else {
      setBookmarkedArticles([...bookmarkedArticles, id]);
      flashToast('Artigo guardado para leitura futura offline.');
    }
  };

  // Logic to process results (encouraging, structured, non-diagnostic!)
  const processAssessmentResults = () => {
    let yesCount = 0;
    let sometimesCount = 0;
    let noCount = 0;
    let dontKnowCount = 0;

    const currentQuestions = selectedAgeGroup
      ? ASSESSMENT_QUESTIONS.filter(q => q.ageGroup === selectedAgeGroup)
      : ASSESSMENT_QUESTIONS;

    currentQuestions.forEach(q => {
      const val = answers[q.id];
      if (val === 'Sim') yesCount++;
      else if (val === 'Às vezes') sometimesCount++;
      else if (val === 'Não') noCount++;
      else if (val === 'Não sei') dontKnowCount++;
    });

    let signalsObservedCount = 0;
    const itemsOfAttention: string[] = [];

    currentQuestions.forEach(q => {
      const val = answers[q.id];
      if (!val) return;

      let isSignal = false;
      let displayMsg = '';

      // Simplify the clean text by removing initial subjects
      const cleanText = q.text
        .replace(/^[Aa]\s+sua\s+criança\s+/i, '')
        .replace(/^[Ee]la\s+/i, '')
        .replace(/^[Aa]presenta\s+/i, '')
        .replace(/\?$/, '');

      if (q.category === 'comunicacao' || q.category === 'interacao') {
        // Typical behaves are "Sim". Attention signs are "Não" or "Às vezes"
        if (val === 'Não' || val === 'Às vezes') {
          isSignal = true;
          displayMsg = `${q.categoryLabel}: Desafios em "${cleanText}" (Respondido como "${val}").`;
        }
      } else if (q.category === 'repetitivo' || q.category === 'sensorial') {
        // Typical behaves are "Não". Attention signs are "Sim" or "Às vezes"
        if (val === 'Sim' || val === 'Às vezes') {
          isSignal = true;
          displayMsg = `${q.categoryLabel}: Sinais de "${cleanText}" (Respondido como "${val}").`;
        }
      }

      if (isSignal) {
        signalsObservedCount++;
        itemsOfAttention.push(displayMsg);
      }
    });

    const maxQuestions = currentQuestions.length;
    // Thresholds: High >= 50% of questions, Moderate >= 25% of questions
    const highThreshold = Math.ceil(maxQuestions * 0.5); 
    const moderateThreshold = Math.ceil(maxQuestions * 0.25); 

    // Determine core status
    let title = '';
    let categoryClassification = '';
    let description = '';
    let actionPlan: string[] = [];

    const ageLabel = selectedAgeGroup 
      ? AGE_GROUPS.find(g => g.id === selectedAgeGroup)?.name + ' (' + AGE_GROUPS.find(g => g.id === selectedAgeGroup)?.range + ')'
      : 'NeuroPais';

    if (signalsObservedCount >= highThreshold) {
      title = `Sinais Relevantes de Atenção para ${ageLabel}`;
      categoryClassification = 'Sinais Fortes de Atenção';
      description = `A vossa criança apresenta diversos comportamentos observados (${signalsObservedCount} de ${maxQuestions}) que difergem do ritmo habitual de desenvolvimento e regulação sensorial para ${ageLabel}. Isto NÃO constitui um diagnóstico clínico definitivo, mas indica com clareza que ela beneficiará significativamente de uma avaliação especializada com profissionais qualificados.`;
      actionPlan = [
        'Anote as rotinas diárias: Use este resumo de pontos observantes e anote exemplos práticos ocorridos na sala ou quintal para partilhar com o especialista.',
        'Marque consultas preventivas: Recomendamos agendar uma avaliação inicial com um pediatra do desenvolvimento, terapeuta da fala ou clínico infantil em Angola.',
        'Estimulação lúdica sem ecrãs: Remova 100% de ecrãs (telemóveis, tablets, televisão) do quotidiano do seu filho. Invista em brincadeiras face a face e jogos interativos.',
        'Sincronize a rede de apoio familiar: Converse pausadamente, utilizando frases simples e diretas, e ensine aos tios ou avós a importância de respeitar o ritmo da criança.'
      ];
    } else if (signalsObservedCount >= moderateThreshold) {
      title = `Alguns Sinais Necessitando Acompanhamento Preventivo para ${ageLabel}`;
      categoryClassification = 'Acompanhamento Moderado';
      description = `A vossa criança aponta algumas particularidades específicas (${signalsObservedCount} de ${maxQuestions}) em torno dos marcos esperados de linguagem, socialização ou reações a texturas e sons. Na grande maioria das vezes, intervenções lúdicas simples e ricas no ambiente do lar ajudam a estabilizar e superar estes pequenos desvios com facilidade.`;
      actionPlan = [
        'Insista em jogos de correspondência recíproca: Atividades com bola ou blocos, exercitando a troca estruturada por turnos, preparam o cérebro para dialogar.',
        'Forneça escolhas duplas explícitas: Estimule o apontar e a fala colocando opções cara a cara ("Queres jogar bola ou queres ver o boneco?"), aguardando o tempo de resposta da criança.',
        'Repita o rastreio informal em 3 meses: Utilize a nossa ferramenta novamente para comparar progressos e detetar a superação de dificuldades.',
        'Aconselhamento clínico pontual: Uma simples consulta de rotina preventiva trará imensa paz mental, esclarecimento e eficácia à rotina em família.'
      ];
    } else {
      title = `Ritmo de Desenvolvimento Dentro da Média Regular para ${ageLabel}`;
      categoryClassification = 'Ritmo Regular / Sinais Ligeiros';
      description = `Nesta observação de rascunho, os comportamentos da criança situam-se maioritariamente (${signalsObservedCount} de ${maxQuestions}) dentro do espectro típico de marcos de crescimento adequados para ${ageLabel}. Birras ocasionais, teimosias ou dores de dentição são perfeitamente esperáveis. Lembre-se que o vosso instinto como cuidadores é precioso: se sentir dúvidas pendentes, fale com um especialista.`;
      actionPlan = [
        'Estimulação constante no quintal: Cantem canções tradicionais angolanas em família e associem sons a animais ou atividades diárias.',
        'Fomente a socialização saudável: Estimule de forma tranquila o contacto visual e as brincadeiras partilhadas com primos, amigos ou vizinhos.',
        'Nutra os momentos bilaterais: Reduzir ecrãs e interagir com foco visual individual é a melhor dádiva ao cérebro em expansão da criança.'
      ];
    }

    return {
      score: signalsObservedCount,
      title,
      categoryClassification,
      description,
      itemsOfAttention,
      actionPlan
    };
  };

  // Simulate downloading the report in PDF format
  const handleDownloadReport = () => {
    setDownloadingReport(true);
    setTimeout(() => {
      setDownloadingReport(false);
      setReportSuccessMessage(true);
      flashToast('Guia de Observação NeuroPais descarregado com sucesso para a pasta de Transferências!');
    }, 2000);
  };

  // Filter and prioritize premium professionals (Selo de Destaque Nacional) on the top of search results
  const filteredProfessionals = professionals
    .filter(prof => {
      if (prof.approved === false) return false;
      const matchesCity = selectedCity === 'Todas' || 
                          (selectedCity === 'Teleconsulta' 
                            ? (prof.notes?.toLowerCase().includes('teleconsulta') || 
                               prof.notes?.toLowerCase().includes('online') || 
                               prof.notes?.toLowerCase().includes('distância') || 
                               prof.certified) 
                            : prof.city === selectedCity);
      const matchesSearch = prof.name.toLowerCase().includes(directorySearch.toLowerCase()) || 
                            prof.specialty.toLowerCase().includes(directorySearch.toLowerCase()) ||
                            prof.location.toLowerCase().includes(directorySearch.toLowerCase());
      
      // Filter by radius if selected and coordinates exist
      if (searchRadius !== null && userCoords !== null) {
        // Skip radius limit for online teleconsultants
        const isOnline = selectedCity === 'Teleconsulta' || prof.notes?.toLowerCase().includes('teleconsulta') || prof.notes?.toLowerCase().includes('online');
        if (!isOnline) {
          const coords = getProfessionalCoordinates(prof);
          const distance = getHaversineDistance(userCoords.latitude, userCoords.longitude, coords.lat, coords.lng);
          if (distance > searchRadius) {
            return false;
          }
        }
      }
      
      return matchesCity && matchesSearch;
    })
    .sort((a, b) => {
      const aVal = a.isPremium ? 1 : 0;
      const bVal = b.isPremium ? 1 : 0;
      return bVal - aVal; // Sort premium true on top
    });

  // Filter blog articles
  const filteredArticles = articles.filter(art => 
    art.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
    art.category.toLowerCase().includes(blogSearch.toLowerCase()) ||
    art.excerpt.toLowerCase().includes(blogSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#203328] flex flex-col font-sans relative">
      
      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-[#23442C] text-[#F3EFEB] px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-3 animate-fade-in border border-[#7BB896]/30 text-sm md:text-base max-w-sm md:max-w-md">
          <Sparkles className="text-[#7BB896] shrink-0 animate-pulse" size={20} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header / Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#EBE6DD] py-4 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex justify-between items-center">
          
          {/* Logo */}
          <div 
            onClick={() => navigateTo('home')} 
            className="flex items-center gap-2.5 cursor-pointer select-none group"
            id="logo-container"
          >
            <div className="h-10 w-10 md:h-11 md:w-11 bg-[#1e3f20] rounded-xl flex items-center justify-center text-[#FBF9F6] transition-transform duration-300 group-hover:scale-105 shadow-md">
              <HeartHandshake size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xl md:text-2xl font-bold tracking-tight font-display text-[#1e3f20]">
                Neuro<span className="text-[#7bb896]">Pais</span>
              </span>
              <p className="text-[9px] md:text-[10px] font-mono tracking-widest text-[#d5c0a3] uppercase font-bold">Angola</p>
            </div>
          </div>

          {/* Desktop Navigation Links - [CORREÇÃO 4 - Menu/Navegação: Remover botão duplicado] */}
          <nav className="hidden lg:flex items-center gap-1.5" id="desktop-navbar">
            <button 
              id="nav-home"
              onClick={() => navigateTo('home')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'home' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Início
            </button>
            <button 
              id="nav-directory"
              onClick={() => navigateTo('directory')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'directory' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Especialistas
            </button>
            <button 
              id="nav-blog"
              onClick={() => navigateTo('blog')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'blog' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Artigos
            </button>
            <button 
              id="nav-play"
              onClick={() => navigateTo('play')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'play' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Brincadeiras
            </button>
            <button 
              id="nav-rights"
              onClick={() => navigateTo('rights')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'rights' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Leis & Direitos
            </button>
            <button 
              id="nav-documentation"
              onClick={() => navigateTo('documentation')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'documentation' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Documentos
            </button>
            <button 
              id="nav-about"
              onClick={() => navigateTo('about')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${activeTab === 'about' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:text-[#1e3f20] hover:bg-gray-100'}`}
            >
              Sobre Nós
            </button>
          </nav>

          {/* Core Action Call / Menu Trigger */}
          <div className="flex items-center gap-3">
            <button 
              id="header-cta"
              onClick={startNewAssessment}
              className="hidden sm:inline-flex items-center gap-2 bg-[#1e3f20] hover:bg-[#2f563d] text-[#FAF8F5] text-xs font-semibold px-4 py-2.5 rounded-lg transition-all duration-300 shadow hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Avaliação Gratuita</span>
              <ArrowRight size={14} />
            </button>

            {/* Mobile Hamburger Button */}
            <button 
              id="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-700 hover:bg-[#1e3f20]/5 rounded-lg transition-colors"
              aria-label="Abrir menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-[#FAF8F5] border-b border-[#EBE6DD] px-4 py-6 shadow-xl space-y-4 animate-slide-down">
            <div className="flex flex-col gap-2">
              <button 
                id="mobile-nav-home"
                onClick={() => navigateTo('home')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'home' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Início
              </button>
              <button 
                id="mobile-nav-assessment"
                onClick={() => navigateTo('assessment')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'assessment' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Avaliação Gratuita
              </button>
              <button 
                id="mobile-nav-directory"
                onClick={() => navigateTo('directory')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'directory' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Diretório de Especialistas
              </button>
              <button 
                id="mobile-nav-blog"
                onClick={() => navigateTo('blog')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'blog' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Artigos Educativos
              </button>
              <button 
                id="mobile-nav-play"
                onClick={() => navigateTo('play')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'play' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Guia de Brincadeiras
              </button>
              <button 
                id="mobile-nav-rights"
                onClick={() => navigateTo('rights')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'rights' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Guia de Direitos e Leis
              </button>
              <button 
                id="mobile-nav-documentation"
                onClick={() => navigateTo('documentation')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'documentation' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Documentação & Manuais
              </button>
              <button 
                id="mobile-nav-about"
                onClick={() => navigateTo('about')}
                className={`text-left px-4 py-3 rounded-xl font-medium ${activeTab === 'about' ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Quem Somos & Contacto
              </button>
            </div>
            
            <button 
              id="mobile-cta"
              onClick={startNewAssessment}
              className="w-full justify-center flex items-center gap-2 bg-[#1e3f20] text-white py-3 px-4 rounded-xl font-semibold shadow"
            >
              <span>Fazer Avaliação Gratuita</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </header>


      {/* Main Content Render Layout */}
      <main className="flex-grow">
        
        {/* TAB 1: HOME PAGE */}
        {activeTab === 'home' && (
          <section className="animate-fade-in" id="section-home">
            
            {/* Hero Section */}
            <div className="bg-gradient-to-b from-[#1e3f20]/8 via-[#1e3f20]/3 to-transparent pt-10 md:pt-14 pb-16 md:pb-24 px-4">
              <div className="max-w-4xl mx-auto text-center space-y-8">
                
                {/* Visual Slideshow / Hero Slider */}
                <div 
                  id="hero-slideshow-container"
                  onClick={() => {
                    const slide = activeSlides[currentHeroSlide] || activeSlides[0];
                    if (slide.targetTab === 'assessment') {
                      startNewAssessment();
                    } else {
                      navigateTo(slide.targetTab);
                    }
                  }}
                  className="w-full rounded-[28px] md:rounded-[32px] overflow-hidden aspect-[16/9] md:aspect-[21/9] bg-white border border-[#EBE6DD] shadow-md relative group select-none transition-all duration-500 hover:border-[#7bb896] hover:shadow-xl cursor-pointer"
                >
                  {/* Slider Images */}
                  {activeSlides.map((slide, index) => {
                    const isActive = index === currentHeroSlide;
                    return (
                      <div
                        key={slide.id}
                        className={`absolute inset-0 transition-all duration-[1000ms] ease-in-out ${
                          isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
                        }`}
                      >
                        {/* Shadow Overlays */}
                        <div className="absolute inset-x-0 bottom-0 top-1/4 bg-gradient-to-t from-black/85 via-black/35 to-transparent z-10" />
                        <div className="absolute inset-0 bg-[#1e3f20]/5 mix-blend-multiply z-1" />
                        
                        <img
                          src={slide.imageUrl}
                          alt={slide.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover select-none transition-transform duration-[6000ms] ease-out scale-100 group-hover:scale-[1.03]"
                        />
                        
                        {/* Slide Content text */}
                        <div className="absolute bottom-0 inset-x-0 p-5 md:p-8 text-left z-20 flex flex-col gap-1 md:gap-2">
                          <div className="flex items-center gap-2">
                            <span 
                              className="text-[9px] md:text-xs font-bold text-white px-2.5 py-0.5 rounded-full uppercase tracking-wider"
                              style={{ backgroundColor: slide.categoryColor }}
                            >
                              {slide.tabName}
                            </span>
                            <span className="text-[9px] md:text-xs text-white/70 font-mono tracking-wider">Destaque</span>
                          </div>
                          
                          <h2 className="text-base md:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight">
                            {slide.title}
                          </h2>
                          
                          <p className="text-[10px] md:text-sm text-white/95 font-sans max-w-xl leading-relaxed font-light line-clamp-2 md:line-clamp-none">
                            {slide.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {/* Manual Controls - Left & Right Arrows */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentHeroSlide((prev) => (prev === 0 ? activeSlides.length - 1 : prev - 1));
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-xs transition-all opacity-0 group-hover:opacity-100 cursor-pointer hidden md:flex items-center justify-center border border-white/10 hover:scale-105"
                    title="Slide anterior"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentHeroSlide((prev) => (prev + 1) % activeSlides.length);
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-xs transition-all opacity-0 group-hover:opacity-100 cursor-pointer hidden md:flex items-center justify-center border border-white/10 hover:scale-105"
                    title="Próximo slide"
                  >
                    <ChevronRight size={16} />
                  </button>

                  {/* Bullet Navigation indicator */}
                  <div className="absolute bottom-4 md:bottom-6 right-5 md:right-8 z-30 flex items-center gap-1.5 bg-black/30 px-2.5 py-1.5 rounded-full backdrop-blur-xs">
                    {activeSlides.map((_, index) => {
                      const isActive = index === currentHeroSlide;
                      return (
                        <button
                          key={index}
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentHeroSlide(index);
                          }}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            isActive ? 'w-5 bg-[#7bb896]' : 'w-1.5 bg-white/50 hover:bg-white/80'
                          }`}
                          title={`Ver slide ${index + 1}`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Supportive Tagline */}
                <div className="inline-flex items-center gap-2 bg-[#7bb896]/15 text-[#1e3f20] px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide">
                  <Heart className="fill-[#1e3f20]/20 text-[#1e3f20]" size={14} />
                  <span>Plataforma de Acolhimento NeuroPais Angola</span>
                </div>
                
                {/* Main Heading */}
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-display text-[#1e3f20] leading-tight md:leading-[1.15]">
                  Respira.<br className="sm:hidden" /> Não estás sozinha nesta jornada.
                </h1>
                
                {/* Subtitle */}
                <p className="text-base md:text-xl text-[#2F563D] max-w-2xl mx-auto leading-relaxed font-sans font-light">
                  Uma rede segura e amigável para pais angolanos com dúvidas sobre o desenvolvimento, a fala ou possíveis traços de autismo nos seus filhos. Sem julgamentos, adaptado ao contexto familiar das famílias angolanas.
                </p>

                {/* Main Action Banner */}
                <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
                  <button 
                    id="hero-cta-assessment"
                    onClick={startNewAssessment}
                    className="w-full sm:w-auto bg-[#1e3f20] hover:bg-[#2f563d] text-white text-base font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2.5 group cursor-pointer"
                  >
                    <span>Fazer Avaliação Gratuita</span>
                    <ArrowRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    id="hero-cta-directory"
                    onClick={() => navigateTo('directory')}
                    className="w-full sm:w-auto bg-white hover:bg-gray-50 text-[#1e3f20] border border-[#EBE6DD] text-base font-semibold px-8 py-4 rounded-xl shadow-sm transition-all duration-300 flex items-center justify-center gap-2 hover:border-[#1e3f20]"
                  >
                    <Search size={18} />
                    <span>Encontrar Profissionais</span>
                  </button>
                </div>

                {/* Micro metrics and Trust banners */}
                <div className="pt-8 flex flex-wrap justify-center items-center gap-x-8 gap-y-3 text-xs md:text-sm font-mono text-gray-500">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#7bb896]" />
                    <span>Privado e seguro</span>
                  </div>
                  <div className="h-4 w-px bg-gray-300 hidden md:block"></div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#7bb896]" />
                    <span>Adaptado à realidade angolana</span>
                  </div>
                  <div className="h-4 w-px bg-gray-300 hidden md:block"></div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#7bb896]" />
                    <span>Famílias acompanhadas e acolhidas</span>
                  </div>
                </div>

              </div>
            </div>


            {/* Context Problem / Explanation Section - Sand Soft Styling */}
            <div className="py-16 bg-[#FAF5EF] border-y border-[#EBE6DD] px-4">
              <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                
                {/* Left block */}
                <div className="lg:col-span-5 space-y-4">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#d5c0a3]">Porquê criámos o NeuroPais?</span>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-[#1e3f20]">
                    As dúvidas que pesam no coração de uma mãe
                  </h2>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                    Cuidar de uma criança em Angola envolve muitos palpites e olhares. Ouvimos "é preguiça", "no meu tempo falava mais tarde", ou "os rapazes demoram mais tempo". Mas o seu coração de mãe sabe quando o ritmo é diferente.
                  </p>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                    Sabemos que em Luanda ou nas restantes províncias de Angola é difícil e caro encontrar consultas rápidas. Queremos que sinta apoio no conforto da sua casa antes de dar o próximo passo em prol da saúde do seu filho.
                  </p>
                </div>

                {/* Right block: Custom layout with challenges */}
                <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                    <div className="h-10 w-10 bg-[#FAF5EF] rounded-xl flex items-center justify-center text-[#1e3f20]">
                      <Users size={20} />
                    </div>
                    <h3 className="font-semibold text-lg text-[#1e3f20]">Solidão Familiar</h3>
                    <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                      Sente que é a única da família a notar que o seu filho não reage quando o chamam? Não sinta culpa.
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                    <div className="h-10 w-10 bg-[#FAF5EF] rounded-xl flex items-center justify-center text-[#1e3f20]">
                      <AlertCircle size={20} />
                    </div>
                    <h3 className="font-semibold text-lg text-[#1e3f20]">Ausência de Informação</h3>
                    <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                      Às vezes o excesso de termos médicos assusta os familiares. Traduzimos marcos em ações diárias.
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                    <div className="h-10 w-10 bg--[#FAF5EF] rounded-xl flex items-center justify-center text-[#1e3f20]">
                      <MapPin size={20} />
                    </div>
                    <h3 className="font-semibold text-lg text-[#1e3f20]">Especialistas Distantes</h3>
                    <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                      Nem todas as cidades de Angola dispõem de terapia acessível. Mapeamos os terapeutas mais dedicados.
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border-2 border-dashed border-[#7bb896]/30 bg-[#7bb896]/5 p-6 space-y-3 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-[#1e3f20] flex items-center gap-1.5">
                        <Sparkles size={18} className="text-[#7bb896]" />
                        <span>Espaço Seguro</span>
                      </h3>
                      <p className="text-xs text-gray-600 leading-relaxed mt-1">
                        Esta ferramenta é 100% confidencial. O questionário é gratuito, não requer cartões de banco e as respostas permanecem consigo.
                      </p>
                    </div>
                    <button 
                      onClick={startNewAssessment}
                      className="text-xs font-bold text-[#1e3f20] hover:text-[#2f563d] inline-flex items-center gap-1 mt-3"
                    >
                      <span>Preencher avaliação grátis</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                </div>

              </div>
            </div>


            {/* Three Simple Steps Section */}
            <div className="py-20 max-w-7xl mx-auto px-4 md:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Caminho Sem Stress</span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-[#1e3f20]">
                  Como funciona o NeuroPais?
                </h2>
                <p className="text-gray-500 text-sm md:text-base">
                  Desenhamos uma abordagem que respeita as famílias, dividida em três fases amigáveis para cuidar sem ansiedade.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                
                {/* Connector lines for desktop layout */}
                <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gray-200 -z-10"></div>

                {/* Step 1 */}
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm relative hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute -top-5 left-8 h-10 w-10 rounded-full bg-[#1e3f20] text-white flex items-center justify-center font-bold font-mono">
                    1
                  </div>
                  <h3 className="text-xl font-bold text-[#1e3f20] mt-2 mb-3">Responda à Avaliação</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Dedique 5 minutos para preencher 8 perguntas fáceis baseadas no quotidiano real da criança (uso de gestos, vocalização e interação).
                  </p>
                  <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-mono">Leva 5 minutos</span>
                    <button onClick={startNewAssessment} className="text-xs font-semibold text-[#7bb896] hover:underline">Iniciar →</button>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm relative hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute -top-5 left-8 h-10 w-10 rounded-full bg-[#7bb896] text-white flex items-center justify-center font-bold font-mono">
                    2
                  </div>
                  <h3 className="text-xl font-bold text-[#1e3f20] mt-2 mb-3">Receba Orientação</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Esqueça relatórios assustadores. Receberá uma explicação amigável detalhando os pontos observados e um roteiro claro de exercícios.
                  </p>
                  <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-mono">Relatório Imediato</span>
                    <span className="text-xs text-gray-400">Totalmente Grátis</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm relative hover:-translate-y-1 transition-transform duration-300">
                  <div className="absolute -top-5 left-8 h-10 w-10 rounded-full bg-[#d5c0a3] text-white flex items-center justify-center font-bold font-mono">
                    3
                  </div>
                  <h3 className="text-xl font-bold text-[#1e3f20] mt-2 mb-3">Aja em Pequenos Passos</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Consulte os guias educativos para intervir nos lanches ou nas brincadeiras. Se justificar, consulte o nosso diretório regional.
                  </p>
                  <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-mono">Foco local em Angola</span>
                    <button onClick={() => navigateTo('directory')} className="text-xs font-semibold text-[#d5c0a3] hover:underline">Ver Diretório →</button>
                  </div>
                </div>

              </div>
            </div>


            {/* Testimonials Segment */}
            <div className="bg-[#FAF5EF] py-16 px-4 border-t border-b border-[#EBE6DD]">
              <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-12 gap-4">
                  <div className="max-w-xl space-y-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Histórias de Suporte</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-[#1e3f20]">
                      Cuidamos uns dos outros em Angola
                    </h2>
                    <p className="text-gray-500 text-sm md:text-base">
                      Depoimentos gentis de pais de várias províncias de Angola, incluindo Huambo, Lubango, Luanda, Benguela e muitas outras que encontraram no NeuroPais aquela palavra de acolhimento que lhes faltava em todo o território nacional.
                    </p>
                  </div>
                  <button 
                    onClick={() => navigateTo('about')}
                    className="text-sm font-semibold text-[#1e3f20] border-b-2 border-[#d5c0a3] hover:border-[#1e3f20] tracking-wide self-start md:self-end pb-1 transition-colors"
                  >
                    Ler sobre o nosso propósito
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {TESTIMONIALS_DATA.map((t) => (
                    <div 
                      key={t.id} 
                      className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between"
                      id={`testimonial-${t.id}`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center gap-1.5 text-amber-500">
                          {/* Five stars equivalent of love */}
                          <p className="text-sm font-mono text-[#d5c0a3] font-bold">Inspirador • {t.date}</p>
                        </div>
                        <p className="text-gray-600 italic text-sm md:text-base leading-relaxed">
                          "{t.quote}"
                        </p>
                      </div>
                      <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-50">
                        <div className="h-10 w-10 bg-[#7bb896]/15 rounded-full flex items-center justify-center font-bold text-[#1e3f20]">
                          {t.name[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-[#1e3f20] text-sm md:text-base">{t.name}</h4>
                          <p className="text-xs text-gray-500">{t.role} • <span>{t.city}</span></p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>


            {/* Mini Blog Highlights Section */}
            <div className="py-20 max-w-7xl mx-auto px-4 md:px-8">
              <div className="text-center max-w-xl mx-auto mb-12 space-y-3">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Saber Mais Para Agir</span>
                <h2 className="text-3xl font-extrabold font-display text-[#1e3f20]">Orientações fáceis, sem mistérios</h2>
                <p className="text-gray-500 text-sm md:text-base">
                  Fugimos de manuais teóricos e criámos guias práticos focados nas vivências reais, na rotina diária e nos desafios de cada lar angolano.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {articles.slice(0, 4).map((art) => (
                  <div 
                    key={art.id}
                    onClick={() => {
                      setSelectedArticle(art);
                      navigateTo('blog');
                    }}
                    className="bg-white hover:bg-gray-50/50 rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4 cursor-pointer hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#7bb896] font-semibold tracking-wider font-mono uppercase text-[10px] bg-[#7bb896]/10 px-2 py-0.5 rounded">
                          {art.category}
                        </span>
                        <span className="text-gray-400 font-mono text-[11px]">{art.readTime} leitura</span>
                      </div>
                      <h3 className="font-bold text-[#1e3f20] text-base md:text-lg tracking-tight hover:text-[#7bb896] line-clamp-2">
                        {art.title}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
                        {art.excerpt}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-gray-50 flex items-center justify-between text-xs text-[#1e3f20] font-semibold">
                      <span className="text-[10px] text-gray-400">Por {art.author}</span>
                      <span className="inline-flex items-center gap-1 hover:underline">
                        <span>Ler tudo</span>
                        <ChevronRight size={14} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>


            {/* NOVO: ENQUADRAMENTO DE RECURSOS INTEGRADOS (BRINCADEIRAS E DIREITOS DO ESTUDANTE) */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 pb-16">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* CARD 1: GUIA DE BRINCADEIRAS */}
                <div id="home-card-promo-play" className="bg-gradient-to-br from-[#FAF5EF] to-white border border-[#EBE6DD] rounded-3xl p-6 md:p-10 flex flex-col justify-between gap-6 shadow-xs relative overflow-hidden group hover:border-[#7bb896]/30 transition-all">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#7bb896]/5 rounded-full blur-xl pointer-events-none"></div>
                  <div className="space-y-3 relative z-10">
                    <span className="inline-flex bg-[#1e3f20]/10 text-[#1e3f20] text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                      Pedagogia de Recursos Locais
                    </span>
                    <h3 className="text-lg md:text-xl font-bold font-display text-[#1e3f20]">
                      Guia de Brincadeiras de Custo Zero
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                      Estimule a fala, atenção e interação através de brincadeiras tradicionais e caseiras de Angola. Descubra atividades usando caricas, latas e sacos, adaptadas com dicas inclusivas para crianças neurodivergentes.
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={() => navigateTo('play')}
                      className="bg-[#1e3f20] hover:bg-[#2f563d] text-[#FAF8F5] text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-xs shrink-0 cursor-pointer flex items-center gap-1.5 active:scale-95"
                    >
                      <span>Explorar Brincadeiras</span>
                      <ArrowRight size={14} className="stroke-[2.5]" />
                    </button>
                  </div>
                </div>

                {/* CARD 2: LEIS E DIREITOS DO ESTUDANTE */}
                <div id="home-card-promo-rights" className="bg-gradient-to-br from-[#D1E6F3]/30 to-white border border-[#D0E3F0]/60 rounded-3xl p-6 md:p-10 flex flex-col justify-between gap-6 shadow-xs relative overflow-hidden group hover:border-[#4FA0D8]/30 transition-all">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#4FA0D8]/5 rounded-full blur-xl pointer-events-none"></div>
                  <div className="space-y-3 relative z-10">
                    <span className="inline-flex bg-[#134062]/10 text-[#134062] text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full">
                      Cidadania & Advocacia Escolar
                    </span>
                    <h3 className="text-lg md:text-xl font-bold font-display text-[#134062]">
                      Guia de Leis & Modelos Escolares em Angola
                    </h3>
                    <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                      Entenda os direitos de inclusão escolar garantidos pela Lei n.º 17/16. Preencha, formate e copie de imediato modelos de cartas para requerer o PEI ou adaptações para a sala de aula.
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={() => navigateTo('rights')}
                      className="bg-[#134062] hover:bg-[#205b8a] text-white text-xs font-bold px-5 py-3 rounded-xl transition-all shadow-xs shrink-0 cursor-pointer flex items-center gap-1.5 active:scale-95"
                    >
                      <span>Ver Guia de Direitos</span>
                      <ArrowRight size={14} className="stroke-[2.5]" />
                    </button>
                  </div>
                </div>

              </div>
            </div>


            {/* Quick Banner Callout */}
            <div className="bg-[#1e3f20] text-[#FAF8F5] py-16 px-4 text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#7bb896]/10 rounded-full blur-2xl"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#d5c0a3]/10 rounded-full blur-2xl"></div>
              
              <div className="max-w-xl mx-auto space-y-4 relative z-10">
                <HeartHandshake className="mx-auto text-[#7bb896] stroke-[1.5]" size={42} />
                <h2 className="text-3xl font-extrabold tracking-tight font-display">Pronto para dar o primeiro passo?</h2>
                <p className="text-[#E1ECE5] text-sm md:text-base leading-relaxed font-light">
                  Lembramos que o seu filho é único e tem o seu próprio ritmo. Dedique 5 minutos para responder a nossa avaliação de observação gratuita.
                </p>
                <div className="pt-4">
                  <button 
                    onClick={startNewAssessment}
                    className="bg-[#7bb896] hover:bg-white hover:text-[#1e3f20] text-white font-bold px-8 py-3.5 rounded-xl transition-all duration-300 shadow hover:shadow-2xl cursor-pointer"
                  >
                    Iniciar Avaliação Grátis
                  </button>
                </div>
              </div>
            </div>

          </section>
        )}


        {/* TAB 2: QUESTIONNAIRE (AVALIAÇÃO) */}
        {activeTab === 'assessment' && (
          <section className="max-w-4xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-assessment">
            
            {/* Disclaimer Bar - [CORREÇÃO 3 - Vocabulário: consultas clínicas] */}
            <div className="bg-[#D0E3F0] text-[#134062] px-4 py-3.5 rounded-xl text-xs md:text-sm font-sans flex items-start gap-2.5 mb-8 border border-[#4FA0D8]/20 leading-relaxed">
              <Info size={18} className="shrink-0 text-[#4FA0D8] stroke-[2.5]" />
              <p>
                <strong>Atenção Obrigatória:</strong> Este questionário de observação serve exclusivamente como um instrumento de apoio orientativo e de esclarecimento primário. <strong>Não substitui, em circunstância alguma, consultas clínicas ou avaliações diagnósticas profissionais.</strong>
              </p>
            </div>

            {!isAssessmentFinished ? (
              selectedAgeGroup === null ? (
                // Age Group Selector Screen
                <div className="bg-white rounded-3xl border border-[#EBE6DD] p-5 md:p-10 shadow-sm space-y-8 animate-fade-in" id="age-group-selector">
                  <div className="text-center space-y-3 max-w-2xl mx-auto">
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896] bg-[#7bb896]/10 px-3 py-1 rounded-full">
                      Triagem Inteligente por Faixa Etária
                    </span>
                    <h2 className="text-2xl md:text-3xl font-bold font-display text-[#1e3f20]">
                      Selecione a Idade do seu Filho
                    </h2>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Para uma análise mais rigorosa e útil, dividimos o nosso instrumento em três faixas etárias específicas. Cada grupo contém perguntas adaptadas aos marcos esperados de crescimento e neurodesenvolvimento de 1 a 5 anos.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                    {AGE_GROUPS.map((group) => {
                      const IconComponent = group.id === 'bebes' ? Baby : group.id === 'primeira_infancia' ? Smile : BookOpen;
                      return (
                        <div 
                           key={group.id}
                           className="bg-white border border-[#EBE6DD] hover:border-[#1e3f20] rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition-all group duration-300"
                         >
                           <div className="space-y-4">
                             <div className="flex justify-between items-start">
                               <div className="h-12 w-12 bg-[#FAF5EF] rounded-xl flex items-center justify-center text-[#1e3f20] border border-[#d5c0a3]/20">
                                 <IconComponent size={24} className="stroke-[1.8]" />
                               </div>
                               <span className="text-xs font-mono font-extrabold bg-[#1e3f20]/5 text-[#1e3f20] px-3 py-1 rounded-full">
                                 {group.range}
                               </span>
                             </div>

                             <div className="space-y-2">
                               <h3 className="text-lg font-bold font-display text-[#1e3f20] group-hover:text-[#2f563d] transition-colors">
                                 {group.name}
                               </h3>
                               <p className="text-xs text-gray-500 leading-relaxed">
                                 {group.description}
                               </p>
                             </div>
                           </div>

                           <div className="pt-6 mt-6 border-t border-gray-50 space-y-3">
                             <span className="text-[11px] text-gray-400 italic block">
                               📌 {group.tips}
                             </span>
                             <button
                               onClick={() => {
                                 setSelectedAgeGroup(group.id);
                                 setAnswers({});
                                 setCurrentQuestionIndex(0);
                               }}
                               className="w-full bg-[#1e3f20] hover:bg-[#2c5332] text-white font-bold py-2.5 px-4 rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs"
                             >
                               <span>Iniciar Triagem</span>
                               <ChevronRight size={14} />
                             </button>
                           </div>
                         </div>
                      );
                    })}
                  </div>

                  <div className="bg-[#FAF5EF]/60 rounded-2xl p-5 border border-[#d5c0a3]/20 flex items-start gap-4 text-xs md:text-sm text-gray-600 leading-relaxed max-w-3xl mx-auto">
                    <Sparkles className="shrink-0 text-[#7bb896] mt-0.5" size={18} />
                    <p>
                      <strong>Dica de Escolha:</strong> Se o seu filho tiver, por exemplo, 2 anos e meio (30 meses), opte pela faixa de <strong>"Primeira Infância"</strong>. Caso tenha dúvidas persistentes entre duas faixas próximas, aconselhamos começar pelo grupo de idade menor para avaliar os marcos essenciais primeiro.
                    </p>
                  </div>
                </div>
              ) : (
                // Active Quiz Screen of the selected age group
                <div className="bg-white rounded-3xl border border-[#EBE6DD] p-5 md:p-10 shadow-sm space-y-8 animate-fade-in">
                  
                  {/* Header Information */}
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Instrumento NeuroPais</span>
                        <span className="text-[10px] bg-[#1e3f20]/10 text-[#1e3f20] font-mono uppercase px-2 py-0.5 rounded-md font-bold">
                          {AGE_GROUPS.find(g => g.id === selectedAgeGroup)?.name}
                        </span>
                      </div>
                      <h2 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20] mt-1">Sinais de Alerta no Desenvolvimento</h2>
                      
                      <button
                        onClick={() => setSelectedAgeGroup(null)}
                        className="text-xs text-gray-400 hover:text-[#1e3f20] font-sans font-medium mt-1.5 flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>← Voltar para seleção de idade</span>
                      </button>
                    </div>
                    
                    {/* Progress indicator */}
                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono text-gray-500 font-bold block">
                        Questão {currentQuestionIndex + 1} de {activeQuestions.length}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        ({Math.round(((currentQuestionIndex + 1) / activeQuestions.length) * 100)}% Concluído)
                      </span>
                    </div>
                  </div>

                  {/* Progress bar UI */}
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#1e3f20] transition-all duration-300"
                      style={{ width: `${((currentQuestionIndex + 1) / activeQuestions.length) * 100}%` }}
                    ></div>
                  </div>

                  {/* Question box display */}
                  <div className="space-y-4 py-4 min-h-[160px]">
                    {/* Category badge */}
                    <span className="inline-flex bg-[#FAF5EF] text-[#d5c0a3] border border-[#d5c0a3]/20 text-[10px] font-mono font-extrabold uppercase px-3 py-1 rounded-full">
                      Sinal em: {activeQuestions[currentQuestionIndex].categoryLabel}
                    </span>
                    
                    {/* The statement */}
                    <h3 className="text-lg md:text-2xl font-semibold text-[#1e3f20] leading-relaxed tracking-tight select-none">
                      {activeQuestions[currentQuestionIndex].text}
                    </h3>

                    {/* Help advice tip box */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-xs md:text-sm text-gray-500 flex items-start gap-2 italic">
                      <Sparkles className="shrink-0 text-[#7bb896] mt-0.5" size={16} />
                      <p>
                        <strong>Dica de Observação em Casa:</strong> {activeQuestions[currentQuestionIndex].helpText}
                      </p>
                    </div>
                  </div>

                  {/* Choice selection list - highly responsive touch targets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="quiz-choices">
                    {['Sim', 'Não', 'Às vezes', 'Não sei'].map((choiceValue) => {
                      const questionId = activeQuestions[currentQuestionIndex].id;
                      const isSelected = answers[questionId] === choiceValue;
                      return (
                        <button
                          key={choiceValue}
                          onClick={() => handleAnswerSelect(questionId, choiceValue as any)}
                          className={`py-4 px-6 rounded-xl border text-left text-sm md:text-base font-semibold transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-[#1e3f20] text-white border-[#1e3f20] shadow' 
                              : 'bg-white hover:bg-[#FAF8F5] border-gray-200 text-gray-700'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span>{choiceValue}</span>
                            <span className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                              isSelected ? 'bg-white border-white text-[#1e3f20]' : 'border-gray-200 text-transparent'
                            }`}>
                              ✓
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Back and Next Controls button row */}
                  <div className="flex justify-between items-center pt-6 border-t border-gray-100">
                    <button
                      onClick={() => {
                        if (currentQuestionIndex > 0) {
                          setCurrentQuestionIndex(prev => prev - 1);
                        }
                      }}
                      disabled={currentQuestionIndex === 0}
                      className="px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-500 text-sm font-semibold flex items-center gap-1 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                    >
                      <ArrowLeft size={16} />
                      <span>Anterior</span>
                    </button>

                    <div className="flex gap-2">
                      {(() => {
                        const isQuestionAnswered = answers[activeQuestions[currentQuestionIndex].id] !== undefined;
                        const isLastQuestion = currentQuestionIndex === activeQuestions.length - 1;
                        
                        if (!isLastQuestion) {
                          return (
                            <button
                              onClick={() => {
                                if (isQuestionAnswered) {
                                  setCurrentQuestionIndex(prev => prev + 1);
                                } else {
                                  flashToast('Por favor, responda a esta pergunta para avançar.');
                                }
                              }}
                              disabled={!isQuestionAnswered}
                              className={`px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-1 transition-all ${
                                isQuestionAnswered
                                  ? 'bg-[#1e3f20] hover:bg-[#2f563d] text-white shadow cursor-pointer'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              <span>Seguinte</span>
                              <ArrowRight size={16} />
                            </button>
                          );
                        } else {
                          return (
                            <button
                              onClick={finishAssessment}
                              disabled={!isQuestionAnswered}
                              className={`px-6 py-3 rounded-xl text-sm font-bold flex items-center gap-1.5 shadow transition-all ${
                                isQuestionAnswered
                                  ? 'bg-[#1e3f20] hover:bg-[#2f563d] text-[#FAF8F5] cursor-pointer'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              <ClipboardCheck size={18} />
                              <span>Ver Resultados</span>
                            </button>
                          );
                        }
                      })()}
                    </div>
                  </div>

                  {/* Ambient spacer element when the fixed footer is visible to prevent covering form inputs/buttons */}
                  {(() => {
                    const lastQuestion = activeQuestions[activeQuestions.length - 1];
                    const isLastQuestionFilled = lastQuestion && answers[lastQuestion.id] !== undefined;
                    return isLastQuestionFilled && (
                      <div className="h-20" />
                    );
                  })()}

                </div>
              )
            ) : (
              // Results Presentation screen - Beautiful, comprehensive, structured
              (() => {
                const results = processAssessmentResults();
                return (
                  <div className="space-y-8 animate-fade-in">
                    
                    {/* Main banner card */}
                    <div className="bg-white rounded-3xl border border-[#EBE6DD] overflow-hidden shadow-sm">
                      <div className="bg-[#1e3f20] text-white p-6 md:p-10 space-y-4 text-center">
                        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Análise Gerada com Sucesso</span>
                        <h2 className="text-2xl md:text-3xl font-bold font-display leading-tight">{results.title}</h2>
                        
                        <div className="inline-flex items-center gap-2 bg-[#7bb896]/30 px-4 py-1.5 rounded-full text-xs font-semibold">
                          <CheckCircle2 size={14} className="text-white" />
                          <span>Pontuação de Observação: {results.score} de {activeQuestions.length} sinais possíveis</span>
                        </div>

                        <p className="text-[#E1ECE5] text-xs md:text-sm italic">
                          Relatório processado em: {assessmentDate}
                        </p>
                      </div>

                      {/* Content panel */}
                      <div className="p-5 md:p-10 space-y-8">
                        
                        {/* [CORREÇÃO 10 - Orientativo Direto Não Diagnóstico - Requisitado] */}
                        <div className="bg-emerald-50 border-l-4 border-[#1e3f20] p-4 rounded-r-xl space-y-2 animate-fade-in shadow-sm">
                          <h4 className="text-sm font-extrabold text-[#1e3f20] tracking-tight uppercase font-mono">Resumo Amigável Directo</h4>
                          <p className="text-xs md:text-sm text-gray-700 leading-relaxed">
                            {results.categoryClassification === 'Elevado' ? (
                              <span>Com base nas suas respostas, a sua criança apresenta <strong>sinais significativos (Atendimento Recomendado)</strong> que merecem atenção clínica ou terapêutica oportuna. Recomendamos: <strong>procurar encaminhamento clínico com pediatra do desenvolvimento e avaliação especializada.</strong></span>
                            ) : results.categoryClassification === 'Moderado' ? (
                              <span>Com base nas suas respostas, a sua criança apresenta <strong>sinais moderados (Acompanhamento Próximo)</strong> que necessitam de carinho e foco. Recomendamos: <strong>observar em casa ativamente, buscar profissionais de apoio especializado e repetir este teste daqui a 3 meses.</strong></span>
                            ) : (
                              <span>Com base nas suas respostas, a sua criança apresenta <strong>poucos sinais de desvio (Marcos Esperados)</strong>. Recomendamos: <strong>manter observação carinhosa no convívio escolar/familiar e focar-se na estimulação lúdica domiciliar de rotina.</strong></span>
                            )}
                          </p>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-[#1e3f20] mb-2 flex items-center gap-2">
                            <Info size={18} className="text-[#7bb896]" />
                            <span>Parecer de Acolhimento</span>
                          </h3>
                          <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                            {results.description}
                          </p>
                        </div>

                        {/* List of observed behaviors (of concern) */}
                        {results.itemsOfAttention.length > 0 && (
                          <div className="bg-[#FAF5EF] p-5 md:p-7 rounded-2xl border border-gray-100">
                            <h4 className="font-bold text-[#1e3f20] mb-3 text-sm md:text-base">Sinais de desenvolvimento que devem ser vigiados:</h4>
                            <ul className="space-y-2.5">
                              {results.itemsOfAttention.map((item, idx) => (
                                <li key={idx} className="text-xs md:text-sm text-gray-600 flex items-start gap-2">
                                  <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0 mt-2"></span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Next Action Plan points */}
                        <div className="space-y-3">
                          <h4 className="font-bold text-[#1e3f20] text-sm md:text-base flex items-center gap-2">
                            <CheckCircle2 size={18} className="text-[#7bb896]" />
                            <span>Plano Prático de Apoio Caseiro</span>
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {results.actionPlan.map((stepText, index) => (
                              <div key={index} className="bg-white p-4 rounded-xl border border-gray-100 space-y-2">
                                <span className="font-mono text-xs font-bold text-[#d5c0a3]">Passo {index + 1}</span>
                                <p className="text-xs md:text-sm text-gray-600 leading-relaxed font-sans">{stepText}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Professional orientation advisory */}
                        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
                          <div className="space-y-1 text-center md:text-left">
                            <h5 className="font-bold text-[#1e3f20] text-sm md:text-base">Deseja procurar apoio médico agora?</h5>
                            <p className="text-xs text-gray-500">Mapeamos terapeutas em Luanda, Benguela, Huambo e Lubango.</p>
                          </div>
                          
                          <div className="flex flex-wrap gap-3 justify-center">
                            <button
                              onClick={() => {
                                setSelectedCity('Todas');
                                navigateTo('directory');
                              }}
                              className="px-5 py-2.5 bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-semibold rounded-lg shadow transition-colors"
                            >
                              Consultar Diretório
                            </button>
                            
                            <button
                              onClick={handleDownloadReport}
                              disabled={downloadingReport}
                              className="px-5 py-2.5 border border-gray-200 hover:border-[#1e3f20] text-gray-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
                            >
                              <Download size={14} />
                              <span>{downloadingReport ? 'A gerar PDF...' : 'Descarregar Guia (PDF)'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Success notification for download */}
                        {reportSuccessMessage && (
                          <div className="bg-green-50 text-green-800 p-4 rounded-xl text-xs md:text-sm border border-green-200 flex items-center gap-2 animate-fade-in">
                            <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                            <span>O relatório "Sinais_Observacao_NeuroPais.pdf" foi guardado. Leve o ficheiro ou mostre-o no telemóvel na primeira consulta clínica.</span>
                          </div>
                        )}

                        {/* Footer legal reinforcement */}
                        <div className="text-center pt-4 border-t border-gray-100">
                          <button
                            onClick={startNewAssessment}
                            className="text-xs font-bold text-gray-400 hover:text-[#1e3f20] outline-none flex items-center gap-1.5 mx-auto"
                          >
                            <RefreshCw size={12} />
                            <span>Refazer avaliação (Reiniciar de novo)</span>
                          </button>
                        </div>

                      </div>
                    </div>

                    {/* Simple explanatory block on what to do now */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-col md:flex-row gap-5 items-center">
                      <div className="h-12 w-12 bg-[#7bb896]/10 text-[#1e3f20] rounded-2xl flex items-center justify-center shrink-0">
                        <BookOpen size={24} />
                      </div>
                      <div className="text-center md:text-left space-y-1">
                        <h4 className="font-bold text-sm md:text-base text-[#1e3f20]">O que os pediatras recomendam de início?</h4>
                        <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                          Os pediatras sugerem paciência e consistência. Temos guias detalhados sobre como falar com avós e atividades para fazer durante a culinária ou sesta.
                        </p>
                      </div>
                      <button 
                        onClick={() => navigateTo('blog')}
                        className="text-xs font-bold text-[#7bb896] underline shrink-0 whitespace-nowrap cursor-pointer hover:text-[#1e3f20]"
                      >
                        Ver Guia de Estimulação
                      </button>
                    </div>

                  </div>
                );
              })()
            )}

            {/* Fixed Footer Bar when the last question is answered */}
            {(() => {
              const lastQuestion = activeQuestions[activeQuestions.length - 1];
              const isLastQuestionFilled = lastQuestion && answers[lastQuestion.id] !== undefined;
              return !isAssessmentFinished && selectedAgeGroup !== null && isLastQuestionFilled && (
                <div className="fixed bottom-0 left-0 right-0 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#EBE6DD] py-4 px-6 flex justify-between items-center z-50 animate-fade-in shadow-[0_-5px_20px_rgba(30,63,32,0.12)]" id="fixed-assessment-footer">
                  <div className="max-w-4xl mx-auto w-full flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-center sm:text-left">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#7bb896] block">
                        ✔ Todas as Perguntas Respondidas
                      </span>
                      <h4 className="text-xs md:text-sm font-bold text-[#1e3f20] mt-0.5 m-0">
                        O questionário de observação foi concluído! Pronto para ver o resultado?
                      </h4>
                    </div>
                    
                    <button
                      onClick={finishAssessment}
                      className="w-full sm:w-auto bg-[#1e3f20] hover:bg-[#2f563d] text-[#FAF8F5] font-bold py-3 px-6 rounded-2xl text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer border-0"
                    >
                      <ClipboardCheck size={14} />
                      <span>Ver Resultado</span>
                    </button>
                  </div>
                </div>
              );
            })()}

          </section>
        )}


        {/* TAB 3: DIRECTORY OF PROFESSIONALS (DIRETÓRIO) */}
        {activeTab === 'directory' && (
          <section className="max-w-7xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-directory">
            
            {/* Header info */}
            <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Rede local de especialistas em Angola</span>
              <h1 className="text-3xl md:text-5xl font-extrabold font-display tracking-tight text-[#1e3f20]">Encontre apoio perto de si</h1>
              <p className="text-gray-500 text-sm md:text-base leading-relaxed">
                Terapeutas da fala, pediatras do desenvolvimento, psicólogos infantis e centros multidisciplinares. Filtre por cidade ou nome rápido para descobrir contactos.
              </p>
            </div>

            {/* Quick warning if for demo purposes */}
            <div className="bg-[#FAF5EF] text-gray-600 px-4 py-3 rounded-2xl text-xs md:text-sm font-sans flex items-start gap-2 mb-8 border border-[#d5c0a3]/30 leading-relaxed" id="warning-demo-banner">
              <AlertCircle size={16} className="shrink-0 text-[#d5c0a3] stroke-[2.5] mt-0.5" />
              <p>
                <strong>Versão Demonstrativa Prática:</strong> Os profissionais apresentados são referências selecionadas. Pode ajudar-nos a alargar esta base sugerindo outros profissionais de saúde de confiança no formulário ao fundo da página.
              </p>
            </div>

            {/* Sub-tab switcher */}
            <div className="flex justify-center gap-4 mb-8 border-b border-gray-200/85 pb-3.5" id="directory-subtab-headers">
              <button
                type="button"
                onClick={() => setDirectorySubTab('list')}
                className={`px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                  directorySubTab === 'list'
                    ? 'bg-[#1e3f20] text-[#FAF8F5] shadow'
                    : 'bg-white hover:bg-gray-100 text-[#1e3f20] border border-gray-200'
                }`}
              >
                <Users size={14} />
                <span>Diretório de Especialistas</span>
              </button>
              <button
                type="button"
                onClick={() => setDirectorySubTab('avals')}
                className={`px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                  directorySubTab === 'avals'
                    ? 'bg-[#1e3f20] text-[#FAF8F5] shadow'
                    : 'bg-white hover:bg-gray-100 text-[#1e3f20] border border-gray-200'
                }`}
              >
                <Award size={14} />
                <span>Avals e Avaliações Cientificas</span>
              </button>
            </div>

            {directorySubTab === 'list' ? (
              <>
                {/* NOVO: Banner do Plano Premium e Subscrição para Especialistas */}
                <div className="bg-gradient-to-r from-[#1e3f20] via-[#244c26] to-[#1a381c] text-white p-6 rounded-3xl shadow-sm border border-amber-500/20 relative overflow-hidden mb-8" id="premium-promotion-banner">
              <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none transform translate-x-12 translate-y-12">
                <Crown size={240} className="text-amber-400" />
              </div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                <div className="space-y-2 max-w-3xl text-left">
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-500 text-[#1e3f20] text-[9.5px] font-mono font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                      <Sparkles size={10} className="animate-pulse" />
                      <span>Plano Destacado</span>
                    </span>
                    <span className="text-amber-300 text-xs font-semibold font-mono">Destaque o seu trabalho na NeuroPais</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold font-display tracking-tight text-white m-0">
                    É especialista em neurodivergência infantil? Adquira o Selo Premium
                  </h3>
                  <p className="text-xs text-gray-200 leading-relaxed m-0">
                    Aumente a visibilidade das suas consultas presenciais em Luanda, Benguela, Huambo ou por Teleconsulta. Obtenha prioridade máxima em pesquisas, selo dourado exclusivo e formulário integrado de contacto directo pelo WhatsApp.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => navigateTo('documentation')}
                      className="text-amber-300 hover:text-white transition-colors text-xs font-bold underline flex items-center gap-1.5 cursor-pointer text-left bg-transparent border-0 p-0"
                    >
                      <BookOpen size={13} />
                      <span>Ver Manuais Operacionais e Termos do Diretório (Angola LGPDP)</span>
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSubscriptionSuccess(false);
                    setPremiumModalOpen(true);
                  }}
                  className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:bg-amber-400 text-[#1e3f20] text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-2xl shadow hover:shadow-lg transition-all duration-300 shrink-0 border border-amber-200 active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  <Crown size={14} className="fill-[#1e3f20]" />
                  <span>Subscrever Plano Premium</span>
                </button>
              </div>
            </div>

            {/* NOVO: Filtro Geográfico Interactivo (Províncias de Angola) */}
            <div className="space-y-4 mb-8" id="geo-distribution-container">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <h2 className="text-lg md:text-xl font-bold font-display text-[#1e3f20]" id="province-header">
                    Cobertura Geográfica de Especialistas
                  </h2>
                  <p className="text-xs text-gray-400">
                    Selecione um polo provincial para ver a rede local ativa de cuidados e o número de especialistas de apoio
                  </p>
                </div>
                {selectedCity !== 'Todas' && (
                  <button
                    id="btn-reset-to-national"
                    onClick={() => setSelectedCity('Todas')}
                    className="text-xs font-bold text-[#7bb896] hover:text-[#1e3f20] hover:underline flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Ver Angola Inteira (Geral)</span>
                    <ArrowRight size={12} />
                  </button>
                )}
              </div>

              {/* Grelha de Províncias de Angola */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4" id="province-grelha-interactive">
                {[
                  { id: 'Todas', name: 'Angola Inteira', role: 'Todas as Províncias', badge: 'Cobertura Nacional', color: 'border-green-100 bg-white hover:bg-green-50/10' },
                  { id: 'Luanda', name: 'Luanda', role: 'Província Luanda', badge: 'Hub Principal • Capital', color: 'border-blue-100 bg-white hover:bg-blue-50/10' },
                  { id: 'Benguela', name: 'Benguela', role: 'Província Benguela', badge: 'Cuidado Litoral Sul', color: 'border-emerald-100 bg-white hover:bg-emerald-50/10' },
                  { id: 'Huambo', name: 'Huambo', role: 'Província Huambo', badge: 'Planalto Central', color: 'border-amber-100 bg-white hover:bg-amber-50/10' },
                  { id: 'Huíla', name: 'Huíla', role: 'Província Huíla', badge: 'Cobertura Região Sul', color: 'border-rose-100 bg-white hover:bg-rose-50/10' },
                  { id: 'Teleconsulta', name: 'Teleconsulta', role: 'Orientação Online', badge: 'Apoio Digital Ilimitado', color: 'border-purple-100 bg-white hover:bg-purple-50/10' }
                ].map((hub) => {
                  const isActive = selectedCity === hub.id;
                  
                  // Calculate dynamic count of active approved specialists
                  const count = hub.id === 'Todas' 
                    ? professionals.filter(p => p.approved !== false).length
                    : hub.id === 'Teleconsulta'
                      ? professionals.filter(p => p.approved !== false && (p.notes?.toLowerCase().includes('teleconsulta') || p.notes?.toLowerCase().includes('online') || p.notes?.toLowerCase().includes('distância') || p.certified)).length
                      : professionals.filter(p => p.approved !== false && p.city === hub.id).length;

                  return (
                    <button
                      key={hub.id}
                      id={`btn-province-hub-${hub.id}`}
                      onClick={() => {
                        setSelectedCity(hub.id);
                        const el = document.getElementById('city-filters-panel');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`border p-4 rounded-2xl text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden select-none cursor-pointer ${
                        isActive
                          ? 'border-[#1e3f20] bg-gradient-to-br from-[#1e3f20] to-[#264f2a] text-[#FAF8F5] shadow-md -translate-y-1'
                          : `border-gray-200/70 hover:border-gray-300 hover:shadow-xs active:scale-[0.98] ${hub.color}`
                      }`}
                    >
                      {/* Decorative subtle background icon indicator */}
                      <div className="absolute top-2 right-2 opacity-5 pointer-events-none">
                        <MapPin size={48} />
                      </div>

                      <div className="space-y-3 relative z-10 w-full pointer-events-none">
                        <div className="flex justify-between items-start w-full">
                          <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isActive ? 'bg-white/15 text-[#d5c0a3]' : 'bg-gray-100/80 text-gray-500 border border-gray-100'
                          }`}>
                            {hub.badge}
                          </span>
                          <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                            isActive ? 'bg-white/10 text-white' : 'bg-[#1e3f20]/5 text-[#1e3f20]'
                          }`}>
                            {count} {count === 1 ? 'Especialista' : 'Especialistas'}
                          </span>
                        </div>

                        <div>
                          <h3 className={`text-sm md:text-base font-bold font-display ${isActive ? 'text-white' : 'text-[#1e3f20]'}`}>
                            {hub.name}
                          </h3>
                          <p className={`text-[11px] font-mono ${isActive ? 'text-[#E1ECE5]' : 'text-gray-400'}`}>
                            {hub.role}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 mt-3 border-t border-dashed w-full flex items-center justify-between pointer-events-none">
                        <span className={`text-[10px] leading-relaxed transition-colors ${
                          isActive ? 'text-white/80 animate-pulse' : 'text-[#7bb896] font-semibold'
                        }`}>
                          {isActive ? 'Polo Ativo' : 'Explorar Polo'}
                        </span>
                        {isActive && <CheckCircle2 size={12} className="text-[#d5c0a3] shrink-0" />}
                      </div>
                    </button>
                  );
                })}

                {/* Dynamically appended other province selection card if active card not in GEOGRAPHIC_HUBS */}
                {!['Todas', 'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Teleconsulta'].includes(selectedCity) && (
                  <button
                    id="btn-province-hub-custom-selected"
                    onClick={() => {}}
                    className="border p-4 rounded-2xl text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden bg-gradient-to-br from-[#7bb896] to-[#5a9c78] text-white border-transparent shadow shadow-[#7bb896]/20 -translate-y-1"
                  >
                    <div className="absolute top-2 right-2 opacity-5 pointer-events-none">
                      <MapPin size={48} />
                    </div>

                    <div className="space-y-3 relative z-10 w-full pointer-events-none">
                      <div className="flex justify-between items-start w-full">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-white">
                          Filtro Ativo Secundário
                        </span>
                        <span className="text-xs font-bold font-mono px-1.5 py-0.5 rounded bg-white/10 text-white">
                          {professionals.filter(p => p.approved !== false && p.city === selectedCity).length} Especialistas
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm md:text-base font-bold font-display text-white">
                          {selectedCity}
                        </h3>
                        <p className="text-[11px] font-mono text-white/95">
                          Outra Província de Angola
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 mt-3 border-t border-dashed w-full flex items-center justify-between pointer-events-none">
                      <span className="text-[10px] leading-relaxed text-white/90">
                        Filtrado especificamente em {selectedCity}
                      </span>
                      <CheckCircle2 size={12} className="text-[#FAF8F5] shrink-0" />
                    </div>
                  </button>
                )}
              </div>

              {/* Educational info card explaining clinical support disparity in Angola */}
              {selectedCity !== 'Todas' && professionals.filter(p => p.approved !== false && (selectedCity === 'Teleconsulta' ? true : p.city === selectedCity)).length === 0 && (
                <div className="bg-[#FAF5EF] border border-[#d5c0a3]/20 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between animate-fade-in" id="province-alert-teleconsulta">
                  <div className="flex gap-2.5 items-start">
                    <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs md:text-sm font-bold text-[#1e3f20]">
                        Como obter suporte em {selectedCity} se não houver um especialista presencial local?
                      </p>
                      <p className="text-xs text-gray-500 leading-relaxed max-w-3xl">
                        Sabemos que muitas províncias fora de Luanda enfrentam escassez de terapeutas presenciais. Pode agendar uma <strong className="text-amber-800 font-bold">Teleconsulta</strong> online com especialistas de referência que atendem a nível nacional, ou sugerir um novo profissional conhecido localmente.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      id="btn-teleconsulta-redirect"
                      onClick={() => setSelectedCity('Teleconsulta')}
                      className="bg-[#1e3f20] hover:bg-[#284f2e] text-white text-[10px] font-bold uppercase px-3.5 py-2 rounded-xl transition-all cursor-pointer active:scale-95"
                    >
                      Ver Teleconsulta
                    </button>
                    <button
                      id="btn-teleconsulta-reset"
                      onClick={() => {
                        setSelectedCity('Todas');
                        setDirectorySearch('');
                      }}
                      className="bg-white hover:bg-gray-100 border border-gray-200 text-[#1e3f20] text-[10px] font-bold uppercase px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                    >
                      Limpar Filtros
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Filter Panel Layout */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col lg:flex-row justify-between items-stretch gap-4 mb-8" id="city-filters-panel">
              
              {/* Quick Search Field */}
              <div className="relative flex-grow">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                {/* [CORREÇÃO 2 - Placeholder da Barra de Pesquisa do Diretório] */}
                <input 
                  type="text"
                  placeholder="Pesquisar por nome, especialidade ou cidade..."
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  className="w-full text-sm md:text-base bg-gray-50 focus:bg-white pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#7bb896] focus:outline-none transition-all"
                />
                {directorySearch && (
                  <button 
                    onClick={() => setDirectorySearch('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Província Filter Dropdown */}
              <div className="flex items-center gap-2 shrink-0 bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl" id="city-filters">
                <span className="text-xs font-semibold text-gray-500 mr-1.5">Província:</span>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent border-none text-xs md:text-sm font-bold text-[#1e3f20] focus:outline-none cursor-pointer"
                >
                  <option value="Todas">Todas</option>
                  {ANGOLA_PROVINCES.map(prov => (
                    <option key={prov} value={prov}>{prov}</option>
                  ))}
                </select>
              </div>

              {/* Raio de Busca Filter Dropdown (NOVO) */}
              <div className="flex items-center gap-2 shrink-0 bg-gray-50 border border-gray-200 px-3 py-2 rounded-xl" id="radius-filters">
                <span className="text-xs font-semibold text-gray-500 mr-1.5">Raio de Busca:</span>
                <select
                  value={searchRadius === null ? "unlimited" : searchRadius.toString()}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "unlimited") {
                      setSearchRadius(null);
                    } else {
                      const rNum = parseInt(val, 10);
                      setSearchRadius(rNum);
                      // Auto-populate default location if not selected to provide real-time results immediately
                      if (!userCoords) {
                        setUserCoords({ latitude: -8.8383, longitude: 13.2281 }); // Maianga, Luanda
                        setSelectedSimulatedLocationName("Luanda (Maianga)");
                        flashToast("📍 Localização definida automaticamente em Luanda (Maianga) para teste do raio!");
                      }
                    }
                  }}
                  className="bg-transparent border-none text-xs md:text-sm font-bold text-[#1e3f20] focus:outline-none cursor-pointer"
                >
                  <option value="unlimited">Sem limite</option>
                  <option value="5">Até 5 km</option>
                  <option value="10">Até 10 km</option>
                  <option value="20">Até 20 km</option>
                </select>
              </div>

            </div>

            {/* Locator Assistant Panel (Visible when radius filter is chosen) */}
            {searchRadius !== null && (
              <div className="bg-[#FAF8F5] border border-[#d5c0a3]/30 rounded-2xl p-5 mb-8 space-y-4 animate-fade-in shadow-xs" id="radius-helper-panel">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 bg-[#1e3f20]/15 rounded-xl text-[#1e3f20] mt-0.5 shadow-xs shrink-0">
                      <MapPin size={18} className="stroke-[2.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs md:text-sm font-extrabold text-[#1e3f20] uppercase tracking-wider m-0">
                        A procurar num raio de <span className="text-[#bf9d60] font-mono text-sm">{searchRadius} km</span>
                      </h4>
                      <p className="text-xs text-gray-500 m-0 leading-relaxed">
                        {userCoords ? (
                          <>
                            A calcular distâncias a partir de: <strong className="text-gray-700 font-bold">{selectedSimulatedLocationName}</strong> ({userCoords.latitude.toFixed(4)}, {userCoords.longitude.toFixed(4)})
                          </>
                        ) : (
                          "Ative a sua localização no navegador ou escolha um ponto de partida abaixo para testar o filtro de proximidade:"
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleRequestGeolocation}
                    className="w-full sm:w-auto bg-[#1e3f20] hover:bg-[#284f2e] text-white text-xs font-bold uppercase py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow active:scale-95 cursor-pointer border-0"
                    id="btn-trigger-gps"
                  >
                    <Compass size={13} className="animate-pulse" />
                    <span>Usar Meu GPS</span>
                  </button>
                </div>

                {/* Simulated Location Preset Buttons (Crucial for testability inside iframes) */}
                <div className="pt-3 border-t border-gray-200/50 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-extrabold mr-1.5 block">
                    Simular Ponto de Partida em Angola:
                  </span>
                  {[
                    { name: "Luanda (Maianga)", lat: -8.8383, lng: 13.2281 },
                    { name: "Luanda (Talatona)", lat: -8.9224, lng: 13.1842 },
                    { name: "Huambo (Cidade Alta)", lat: -12.7761, lng: 15.7337 },
                    { name: "Benguela (Centro)", lat: -12.5783, lng: 13.4062 },
                    { name: "Lubango (Huíla)", lat: -14.9172, lng: 13.4925 }
                  ].map((preset) => {
                    const isSelected = selectedSimulatedLocationName === preset.name;
                    return (
                      <button
                        key={preset.name}
                        onClick={() => {
                          setUserCoords({ latitude: preset.lat, longitude: preset.lng });
                          setSelectedSimulatedLocationName(preset.name);
                          flashToast(`📍 Ponto de partida alterado para: ${preset.name}`);
                        }}
                        className={`text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 text-white border-transparent shadow shadow-amber-500/10'
                            : 'bg-white hover:bg-gray-100 text-gray-650 border-gray-200 shadow-xs'
                        }`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => {
                      setUserCoords(null);
                      setSelectedSimulatedLocationName('');
                      setSearchRadius(null);
                      flashToast("Filtro de proximidade desativado.");
                    }}
                    className="text-[10px] uppercase font-bold tracking-wider text-red-600 hover:text-red-700 hover:underline cursor-pointer bg-transparent border-0 p-1.5 transition-all ml-auto"
                  >
                    Desativar Raio
                  </button>
                </div>
              </div>
            )}


            {/* Professional Grid Display */}
            {filteredProfessionals.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="directory-grid">
                {filteredProfessionals.map((prof) => (
                  <div 
                    key={prof.id}
                    className={`bg-white rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative ${
                      prof.isPremium 
                        ? 'border-2 border-amber-200/80 shadow-md shadow-amber-500/5 bg-gradient-to-b from-amber-50/20 via-white to-white' 
                        : 'border border-gray-100 shadow-xs'
                    }`}
                  >
                    {prof.isPremium && (
                      <div className="absolute top-0 right-0">
                        <span className="bg-gradient-to-l from-amber-500 to-amber-600 text-[8px] font-extrabold text-white px-2 py-0.5 rounded-bl-xl uppercase tracking-widest block font-mono">
                          Prioritário
                        </span>
                      </div>
                    )}
                    <div className="space-y-4">
                      {/* Avatar and specialty */}
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-bold tracking-tight text-white shadow-xs relative ${
                            prof.isPremium ? 'bg-gradient-to-br from-amber-500 to-amber-600 border border-white' :
                            prof.city === 'Luanda' ? 'bg-[#1e3f20]' :
                            prof.city === 'Benguela' ? 'bg-[#7bb896]' :
                            prof.city === 'Huambo' ? 'bg-[#d5c0a3]' : 'bg-[#4fa0d8]'
                          }`}>
                            {prof.initials}
                            {prof.isPremium && (
                              <div className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full border border-amber-100">
                                <Crown size={10} className="text-amber-500 fill-amber-500" />
                              </div>
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold text-base md:text-lg text-[#1e3f20] leading-tight flex items-center gap-1.5 flex-wrap">
                              <span>{prof.name}</span>
                              {prof.licenseStatus === 'aprovado' && (
                                <span className="inline-flex items-center gap-0.5 bg-emerald-100 text-emerald-900 border border-emerald-300 py-0.5 px-1.5 rounded-md text-[9px] font-bold tracking-tight" title="Cédula Profissional Ativa, Verificada e Auditada pelo NeuroPais Angola">
                                  <Check size={9} className="text-emerald-700 stroke-[3]" />
                                  <span>Cédula Ativa</span>
                                </span>
                              )}
                            </h3>
                            <p className="text-xs md:text-sm text-[#7bb896] font-semibold">{prof.specialty}</p>
                          </div>
                        </div>

                        {prof.isPremium ? (
                          <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-1 px-2.5 rounded-full text-[9px] font-mono font-bold tracking-wider uppercase shadow-xs">
                            <Sparkles size={10} className="animate-pulse" />
                            <span>Premium</span>
                          </span>
                        ) : prof.certified ? (
                          <span className="inline-flex items-center gap-0.5 bg-[#FAF5EF] text-[#d5c0a3] border border-[#d5c0a3]/20 py-0.5 px-2 rounded-full text-[9px] font-mono font-bold tracking-wider uppercase">
                            <Award size={10} className="fill-[#d5c0a3]/10" />
                            <span>Verificado</span>
                          </span>
                        ) : (
                          <span className="bg-amber-50 text-amber-600 py-0.5 px-2 rounded-full text-[9px] font-mono tracking-wider font-bold uppercase">
                            Comunidade
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-xs md:text-sm text-gray-500 leading-relaxed italic height-[50px] overflow-hidden">
                        "{prof.notes}"
                      </p>

                      {/* Contact metadata list */}
                      <div className="space-y-2 pt-3 border-t border-gray-50 text-xs md:text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin size={15} className="text-gray-400 shrink-0" />
                          <span>
                            {prof.location} • <strong className="font-semibold text-gray-700">{prof.city}</strong>
                            {userCoords && (() => {
                              const coords = getProfessionalCoordinates(prof);
                              const distance = getHaversineDistance(userCoords.latitude, userCoords.longitude, coords.lat, coords.lng);
                              return (
                                <span className="ml-2 bg-[#1e3f20]/5 text-[#1e3f20] px-2 py-0.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center gap-0.5 select-none" title={`Aos ${distance.toFixed(2)} km de si`}>
                                  <span>↔</span>
                                  <span>{distance.toFixed(1)} km</span>
                                </span>
                              );
                            })()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone size={15} className="text-gray-400 shrink-0" />
                          <span 
                            onClick={() => {
                              navigator.clipboard.writeText(prof.phone);
                              flashToast(`Contacto ${prof.phone} copiado para a área de transferência.`);
                            }}
                            className="hover:underline cursor-pointer flex items-center gap-1"
                            title="Clike para copiar"
                          >
                            <span>{prof.phone}</span>
                            <span className="text-[10px] text-gray-400">(copiar)</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Mail size={15} className="text-gray-400 shrink-0" />
                          <span 
                            onClick={() => {
                              navigator.clipboard.writeText(prof.email);
                              flashToast(`Email ${prof.email} copiado para a área de transferência.`);
                            }}
                            className="hover:underline cursor-pointer flex items-center gap-1"
                            title="Clique para copiar"
                          >
                            <span className="break-all">{prof.email}</span>
                            <span className="text-[10px] text-gray-400 shrink-0">(copiar)</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-gray-50">
                      <button
                        onClick={() => {
                          setContactingProfessional(prof);
                          setContactMessageText(`Olá ${prof.name}, encontrei o seu contacto no diretório de especialistas da plataforma NeuroPais Angola e gostaria de obter informações ou agendar uma consulta sobre o desenvolvimento infantil do meu filho.`);
                          setProfessionalContactOpen(true);
                        }}
                        className="w-full py-2 bg-gray-50 hover:bg-[#1e3f20]/10 text-[#1e3f20] hover:text-[#1e3f20] hover:border-transparent text-xs font-semibold rounded-lg border border-gray-100 transition-colors cursor-pointer"
                      >
                        Enviar Mensagem Directa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl space-y-4">
                <Users className="mx-auto text-gray-300" size={48} />
                <h3 className="font-bold text-xl text-gray-600">Pedimos desculpa. Não encontrámos correspondências</h3>
                <p className="text-xs md:text-sm text-gray-400 max-w-sm mx-auto">
                  De momento não temos nenhum profissional registado em <strong>"{selectedCity}"</strong> com o termo <strong>"{directorySearch}"</strong>.
                </p>
                <div className="flex justify-center gap-2">
                  <button 
                    onClick={() => {
                      setSelectedCity('Todas');
                      setDirectorySearch('');
                    }}
                    className="text-xs font-bold text-[#7bb896] underline"
                  >
                    Repor os Filtros
                  </button>
                  <span className="text-gray-300 px-1">ou</span>
                  <button 
                    onClick={() => {
                      setRecCity(selectedCity !== 'Todas' ? selectedCity : 'Luanda');
                      setRecommendingOpen(true);
                    }}
                    className="text-xs font-bold text-[#1e3f20] hover:underline"
                  >
                    Recomendar Especialista
                  </button>
                </div>
              </div>
            )}


            {/* Forms section split */}
            <div className="mt-16 border-t border-gray-200 pt-16 grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* Box Left: Recommend specialist form toggle */}
              <div className="bg-[#FAF5EF] rounded-3xl p-6 md:p-8 border border-gray-100 space-y-6">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20]">Recomende um Especialista</h3>
                  <p className="text-xs md:text-sm text-gray-500 leading-relaxed mt-1">
                    Conhece um profissional ético e empático em Angola que não está no diretório? Diga-nos quem é para podermos incluí-lo gratuitamente no apoio de mais famílias.
                  </p>
                </div>

                {!recommendingOpen ? (
                  <button
                    onClick={() => setRecommendingOpen(true)}
                    className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-xs md:text-sm px-6 py-3 rounded-xl shadow-xs transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Plus size={16} />
                    <span>Preencher dados da recomendação</span>
                  </button>
                ) : (
                  <form onSubmit={handleRecommendProfessionalSubmit} className="space-y-4 animate-fade-in" id="recommendation-form">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Nome do Especialista *</label>
                        <input 
                          type="text"
                          required
                          value={recName}
                          onChange={(e) => setRecName(e.target.value)}
                          placeholder="Ex: Dra. Marta Kiluanje"
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Especialidade *</label>
                        <input 
                          type="text"
                          required
                          value={recSpecialty}
                          onChange={(e) => setRecSpecialty(e.target.value)}
                          placeholder="Ex: Terapeuta Ocupacional"
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Cidade *</label>
                        <select
                          value={recCity}
                          onChange={(e) => setRecCity(e.target.value)}
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none cursor-pointer"
                        >
                          {ANGOLA_PROVINCES.map(prov => (
                            <option key={prov} value={prov}>{prov}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Bairro / Zona *</label>
                        <input 
                          type="text"
                          required
                          value={recLocation}
                          onChange={(e) => setRecLocation(e.target.value)}
                          placeholder="Ex: Maianga, Talatona"
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* [CORREÇÃO 5 - Formulário de Recomendação: Incluir campo Nome de quem recomenda] */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Telefone de Contacto *</label>
                        <input 
                          type="tel"
                          required
                          value={recPhone}
                          onChange={(e) => setRecPhone(e.target.value)}
                          placeholder="+244 923..."
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Email institucional (se souber)</label>
                        <input 
                          type="email"
                          value={recEmail}
                          onChange={(e) => setRecEmail(e.target.value)}
                          placeholder="nome@servico.ao"
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Nome de Quem Recomenda *</label>
                        <input 
                          type="text"
                          required
                          value={recByWho}
                          onChange={(e) => setRecByWho(e.target.value)}
                          placeholder="Ex: Mãe Joana Pedro"
                          className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-600 block">Notas de Experiência / Motivo da Indicação</label>
                      <textarea 
                        rows={2}
                        value={recNotes}
                        onChange={(e) => setRecNotes(e.target.value)}
                        placeholder="Ex: Trata as crianças com imenso carinho, já me deu ótimas orientações..."
                        className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:border-[#7bb896] focus:outline-none"
                      ></textarea>
                    </div>

                    {recSubmitSuccess && (
                      <p className="text-xs text-green-700 font-semibold bg-green-50 p-2.5 rounded-lg border border-green-200">
                        Indicação registada com absoluto sucesso. Obrigado por enriquecer a nossa rede!
                      </p>
                    )}

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="submit"
                        className="bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow cursor-pointer"
                      >
                        Enviar Recomendação
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecommendingOpen(false)}
                        className="px-4 py-2 text-xs text-gray-500 hover:text-gray-700 rounded-lg"
                      >
                        Cancelar
                      </button>
                    </div>

                  </form>
                )}
              </div>


              {/* Box Right: Professional signup form */}
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 space-y-6">
                <div>
                  <h3 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20]">Para Profissionais de Saúde</h3>
                  <p className="text-xs md:text-sm text-gray-500 leading-relaxed mt-1">
                    É terapeuta, pediatra, educador ou neurologista em Angola? Registe o seu perfil profissional no nosso diretório e apoie famílias na sua região de forma gratuita.
                  </p>
                </div>

                {!signUpOpen ? (
                  <button
                    onClick={() => setSignUpOpen(true)}
                    className="inline-flex items-center gap-2 bg-[#1e3f20] hover:bg-[#2f563d] text-white font-semibold text-xs md:text-sm px-6 py-3 rounded-xl shadow-xs transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Fazer Candidatura ao Diretório</span>
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <form onSubmit={handleSignupSubmit} className="space-y-4 animate-fade-in" id="professional-signup-form">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Nome Completo *</label>
                        <input 
                          type="text"
                          required
                          value={signupForm.name}
                          onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                          placeholder="Ex: Dra. Sara Antunes"
                          className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Minha Especialidade *</label>
                        <select
                          value={signupForm.specialty}
                          onChange={(e) => setSignupForm({ ...signupForm, specialty: e.target.value })}
                          className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none cursor-pointer"
                        >
                          {CLINICAL_SPECIALTIES.map(spec => (
                            <option key={spec} value={spec}>{spec}</option>
                          ))}
                          <option value="Outra">Outra (Especificar...)</option>
                        </select>
                        
                        {signupForm.specialty === 'Outra' && (
                          <div className="mt-2 text-left animate-slide-down">
                            <input
                              type="text"
                              required
                              placeholder="Especifique a sua Especialidade (Ex: Psicomotricista)"
                              value={customSpecialty}
                              onChange={(e) => setCustomSpecialty(e.target.value)}
                              className="w-full text-xs bg-[#FAF5EF] focus:bg-white border-2 border-[#1e3f20] rounded-lg p-2.5 focus:outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Cidade de Atuação *</label>
                        <select
                          value={signupForm.city}
                          onChange={(e) => setSignupForm({ ...signupForm, city: e.target.value })}
                          className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none cursor-pointer"
                        >
                          {ANGOLA_PROVINCES.map(prov => (
                            <option key={prov} value={prov}>{prov}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Endereço Completo do Consultório *</label>
                        <input 
                          type="text"
                          required
                          value={signupForm.location}
                          onChange={(e) => setSignupForm({ ...signupForm, location: e.target.value })}
                          placeholder="Ex: Clinica X, Rua das Flores, Maianga"
                          className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Telemóvel de Consulta *</label>
                        <input 
                          type="tel"
                          required
                          value={signupForm.phone}
                          onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                          placeholder="+244 9..."
                          className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-gray-600 block">Email Corporativo *</label>
                        <input 
                          type="email"
                          required
                          value={signupForm.email}
                          onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                          placeholder="nome.sobrenome@servico.ao"
                          className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-600 block">Notas Adicionais (Experiência ou Certificação)</label>
                      <textarea 
                        rows={2}
                        value={signupForm.notes}
                        onChange={(e) => setSignupForm({ ...signupForm, notes: e.target.value })}
                        placeholder="Ex: Formada em Terapia da Fala pela instituição Y, dou consultas pré-agendadas..."
                        className="w-full text-xs bg-gray-50 focus:bg-white border border-gray-200 rounded-lg p-2 focus:border-[#7bb896] focus:outline-none"
                      ></textarea>
                    </div>

                    {/* MÓDULO DE VERIFICAÇÃO DE CARTEIRA */}
                    <div className="bg-[#FAF5EF] p-4 rounded-xl border border-[#EBE6DD] space-y-3">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          id="verify-license-checkbox"
                          checked={wantVerifyLicense}
                          onChange={(e) => setWantVerifyLicense(e.target.checked)}
                          className="h-4.5 w-4.5 text-[#1e3f20] border-gray-300 rounded focus:ring-0 cursor-pointer mt-0.5"
                        />
                        <div className="text-left">
                          <label htmlFor="verify-license-checkbox" className="text-xs font-bold text-[#1e3f20] select-none cursor-pointer flex items-center gap-1.5">
                            <Award size={14} className="stroke-[2.5]" />
                            <span>Solicitar Verificação de Carteira / Cédula Profissional</span>
                          </label>
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            Especialistas com carteira verificada recebem o selo oficial de verificação "Carteira Regulada" no diretório para aumentar a confiança dos utentes.
                          </p>
                        </div>
                      </div>

                      {wantVerifyLicense && (
                        <div className="space-y-3 pt-2 pl-7 animate-slide-down text-left border-l border-gray-250">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Número da Cédula / Carteira *</label>
                              <input 
                                type="text"
                                required={wantVerifyLicense}
                                value={signupForm.licenseNumber}
                                onChange={(e) => setSignupForm({ ...signupForm, licenseNumber: e.target.value })}
                                placeholder="Ex: OPP-AO-6789"
                                className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:border-[#1e3f20] focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Entidade Emissora *</label>
                              <input 
                                type="text"
                                required={wantVerifyLicense}
                                value={signupForm.licenseIssuer}
                                onChange={(e) => setSignupForm({ ...signupForm, licenseIssuer: e.target.value })}
                                placeholder="Ex: Ordem dos Psicólogos / Ministério da Saúde"
                                className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2 focus:border-[#1e3f20] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Foto / Comprovativo da Carteira Profissional</label>
                            <div 
                              onDragOver={(e) => { e.preventDefault(); setLicenseFileDragActive(true); }}
                              onDragLeave={() => setLicenseFileDragActive(false)}
                              onDrop={(e) => {
                                e.preventDefault();
                                setLicenseFileDragActive(false);
                                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                  handleLicenseFileChange(e.dataTransfer.files[0]);
                                }
                              }}
                              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                                licenseFileDragActive ? 'border-[#1e3f20] bg-[#1e3f20]/5' : 'border-gray-200 hover:border-gray-300'
                              }`}
                              onClick={() => document.getElementById('license-file-input')?.click()}
                            >
                              <input 
                                type="file" 
                                id="license-file-input" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    handleLicenseFileChange(e.target.files[0]);
                                  }
                                }}
                              />
                              {signupForm.licenseAttachment ? (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-center gap-1 text-emerald-700 text-xs font-semibold">
                                    <CheckCircle size={14} />
                                    <span>Imagem da Carteira Carregada!</span>
                                  </div>
                                  <img 
                                    src={signupForm.licenseAttachment} 
                                    alt="Cédula Preview" 
                                    referrerPolicy="no-referrer"
                                    className="max-h-24 mx-auto object-contain rounded-md border border-gray-200 shadow-xs" 
                                  />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSignupForm(p => ({ ...p, licenseAttachment: '' }));
                                    }}
                                    className="text-[10px] text-red-600 hover:underline font-bold"
                                  >
                                    Remover imagem
                                  </button>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <Upload size={18} className="mx-auto text-gray-400" />
                                  <p className="text-xs text-gray-600">
                                    {licenseFileUploading ? 'Lendo ficheiro...' : 'Arraste ou clique para carregar cópia da Cédula'}
                                  </p>
                                  <p className="text-[10px] text-gray-400">PNG, JPG, WEBP até 3MB</p>
                                </div>
                              )}
                            </div>
                            {licenseFileError && (
                              <p className="text-[10px] text-red-600 font-semibold">{licenseFileError}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {signupSuccess && (
                      <p className="text-xs text-green-700 font-semibold bg-green-50 p-2.5 rounded-lg border border-green-200">
                        Candidatura enviada para moderação da equipa NeuroPais. Ficará provisoriamente ativa.
                      </p>
                    )}

                    <div className="flex gap-2.5 pt-2">
                      <button
                        type="submit"
                        className="bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow cursor-pointer"
                      >
                        Enviar Inscrição
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignUpOpen(false)}
                        className="px-4 py-2 text-xs text-gray-500 hover:text-gray-700 rounded-lg"
                      >
                        Cancelar
                      </button>
                    </div>

                  </form>
                )}
              </div>

            </div>
            </>
            ) : (
              <SpecialistEvaluations />
            )}

          </section>
        )}


        {/* TAB 4: BLOG / ARTIGOS EDUCATIVOS (CONTEÚDO) */}
        {activeTab === 'blog' && (
          <section className="max-w-6xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-blog">
            
            {!selectedArticle ? (
              // List View of Guides
              <div className="space-y-10">
                <div className="text-center max-w-2xl mx-auto space-y-3">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Biblioteca NeuroPais</span>
                  <h1 className="text-3xl md:text-5xl font-extrabold font-display text-[#1e3f20]">Orientação para a rotina diária</h1>
                  <p className="text-gray-500 text-sm md:text-base leading-relaxed">
                    Artigos preparados por profissionais de saúde infantil com conselhos diretos, baseados na nossa rotina angolana e estruturados para leitura fácil por telemóvel.
                  </p>
                </div>

                {/* Local search engine for articles */}
                <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-xs max-w-xl mx-auto flex items-center">
                  <Search className="text-gray-400 ml-2" size={18} />
                  <input 
                    type="text"
                    placeholder="Pesquise por temas: fala, família, médico..."
                    value={blogSearch}
                    onChange={(e) => setBlogSearch(e.target.value)}
                    className="w-full text-xs md:text-sm pl-2 pr-4 py-2 rounded-xl focus:outline-none"
                  />
                  {blogSearch && (
                    <button onClick={() => setBlogSearch('')} className="text-xs text-gray-400 hover:text-gray-600 shrink-0 pr-1">
                      Limpar
                    </button>
                  )}
                </div>

                {/* Article Feed Grid */}
                {filteredArticles.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="blog-grid">
                    {filteredArticles.map((art) => {
                      const isBookmarked = bookmarkedArticles.includes(art.id);
                      return (
                        <div
                          key={art.id}
                          onClick={() => setSelectedArticle(art)}
                          className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover-shadow duration-300 transform transition-all cursor-pointer hover:-translate-y-1.5 flex flex-col justify-between group"
                        >
                          {art.imageUrl && (
                            <div className="w-full h-48 overflow-hidden bg-gray-50 relative shrink-0">
                              <img
                                src={art.imageUrl}
                                alt={art.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              {art.badge && (
                                <span className="absolute top-4 left-4 text-[10px] font-bold bg-[#1e3f20] text-white px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                                  {art.badge}
                                </span>
                              )}
                            </div>
                          )}

                          <div className="p-6 flex-1 flex flex-col justify-between">
                            <div className="space-y-4">
                              {/* Top info and Bookmark */}
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-[#7bb896] bg-[#7bb896]/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                                  {art.category}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono text-gray-400">{art.readTime} leitura</span>
                                  <button
                                    onClick={(e) => toggleBookmark(art.id, e)}
                                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                      isBookmarked ? 'bg-[#7bb896]/10 text-[#7bb896]' : 'text-gray-300 hover:text-gray-400 hover:bg-gray-100'
                                    }`}
                                    title={isBookmarked ? 'Remover dos guardados' : 'Guardar artigo'}
                                  >
                                    <Bookmark size={15} className={isBookmarked ? 'fill-[#7bb896]' : ''} />
                                  </button>
                                </div>
                              </div>

                              <h3 className="text-xl font-bold text-[#1e3f20] leading-snug group-hover:text-[#7bb896] tracking-tight">
                                {art.title}
                              </h3>

                              <p className="text-xs md:text-sm text-gray-500 leading-relaxed line-clamp-3">
                                {art.excerpt}
                              </p>

                              {/* Cultural citation callout tag */}
                              <div className="bg-[#FAF5EF] px-4 py-2.5 rounded-xl border-l-4 border-[#d5c0a3] text-[11px] md:text-xs text-gray-600 flex items-center gap-1.5 leading-relaxed">
                                <span>🌍 {art.angolanContext}</span>
                              </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                              <div className="text-xs text-gray-400">
                                <span>Por: </span><strong className="text-gray-600">{art.author}</strong>
                              </div>
                              <span className="text-xs font-bold text-[#1e3f20] hover:underline flex items-center gap-0.5">
                                <span>Ler Artigo completo</span>
                                <ChevronRight size={14} />
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl space-y-4">
                    <BookOpen size={48} className="mx-auto text-gray-300" />
                    <h3 className="font-bold text-xl text-gray-600">Nenhum artigo encontrado</h3>
                    <p className="text-xs md:text-sm text-gray-400 max-w-sm mx-auto">
                      Experimente procurar por termos alternativos como "fala", "comportamento" ou "médico".
                    </p>
                    <button onClick={() => setBlogSearch('')} className="text-xs font-bold text-[#7bb896] underline">
                      Retornar à lista completa
                    </button>
                  </div>
                )}
              </div>
            ) : (


              // Stylized Focussed Reading Modal/View
              <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#EBE6DD] p-5 md:p-10 shadow-sm space-y-8 animate-fade-in" id="article-reader">
                
                {/* Back button */}
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="inline-flex items-center gap-1.5 text-xs md:text-sm text-gray-500 hover:text-[#1e3f20] font-semibold cursor-pointer py-1"
                >
                  <ArrowLeft size={16} />
                  <span>Voltar para a Biblioteca</span>
                </button>

                {/* Article Top metrics header */}
                <div className="space-y-4 border-b border-gray-100 pb-6">
                  <div className="flex flex-wrap items-center gap-2 justify-between">
                    <span className="text-xs font-bold bg-[#7bb896]/10 text-[#1e3f20] px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                      {selectedArticle.category}
                    </span>
                    <span className="text-xs font-mono text-gray-400">Tempo de leitura: {selectedArticle.readTime}</span>
                  </div>

                  <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight font-display text-[#1e3f20] leading-snug">
                    {selectedArticle.title}
                  </h1>

                  <div className="flex flex-col sm:flex-row gap-3 sm:items-center text-xs md:text-sm text-gray-500 border-none pt-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-[#1e3f20]/10 text-[#1e3f20] font-bold flex items-center justify-center">
                        {selectedArticle.author[4]}
                      </div>
                      <div>
                        <span>Escrito por: </span><strong className="text-gray-700">{selectedArticle.author}</strong>
                      </div>
                    </div>
                    <span className="hidden sm:inline text-gray-300">•</span>
                    <p className="text-[#d5c0a3]">🌍 {selectedArticle.angolanContext}</p>
                  </div>
                </div>

                {/* Article Cover Image */}
                {selectedArticle.imageUrl && (
                  <div className="w-full aspect-video md:h-80 overflow-hidden rounded-2xl bg-gray-50 border border-gray-100 shadow-xs relative">
                    <img 
                      src={selectedArticle.imageUrl}
                      alt={selectedArticle.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {/* Main article body rendering */}
                <div className="space-y-6 font-serif text-base md:text-lg text-gray-700 leading-relaxed tracking-wide">
                  {selectedArticle.content.map((para, index) => (
                    <p key={index} className="indent-2">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Bullet checklist block */}
                <div className="bg-[#FAF5EF] p-6 rounded-2xl border border-gray-100 space-y-3">
                  <h4 className="font-sans font-bold text-sm md:text-base text-[#1e3f20] flex items-center gap-1.5">
                    <Heart size={16} className="text-[#1e3f20] fill-[#1e3f20]/10" />
                    <span>Lembrete NeuroPais sobre este artigo</span>
                  </h4>
                  <p className="font-sans text-xs md:text-sm text-gray-600 leading-relaxed">
                    A estimulação precoce e persistente em casa transforma-se em conquistas duradouras. Se tem dúvidas adicionais sobre a abordagem deste artigo, marque uma consulta rápida preventiva com um especialista.
                  </p>
                </div>

                {/* Navigation and interactive actions */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 mt-6 border-t border-gray-100">
                  <button
                    onClick={() => {
                      const shareText = `Olá! Recomendo este excelente artigo do portal NeuroPais Angola:\n\n*${selectedArticle.title}*\n\nLeia mais em:\n${window.location.origin}/?artigo=${selectedArticle.id}`;
                      const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
                      
                      try {
                        navigator.clipboard.writeText(`${window.location.origin}/?artigo=${selectedArticle.id}`);
                        flashToast('Link do artigo copiado! A abrir o WhatsApp para partilhar...');
                      } catch (err) {
                        flashToast('A abrir o WhatsApp para partilhar...');
                      }
                      
                      window.open(whatsappUrl, '_blank');
                    }}
                    className="w-full sm:w-auto px-5 py-3 border border-gray-200 hover:border-[#1e3f20] hover:bg-[#FAF8F5] text-xs font-bold rounded-lg text-gray-700 transition-colors cursor-pointer"
                  >
                    Partilhar por WhatsApp
                  </button>

                  <button
                    onClick={() => setSelectedArticle(null)}
                    className="w-full sm:w-auto bg-[#1e3f20] text-white text-xs font-bold px-6 py-3 rounded-lg text-center cursor-pointer hover:bg-[#2f563d]"
                  >
                    Voltar a Biblioteca
                  </button>
                </div>

              </div>
            )}

          </section>
        )}


        {/* TAB: GUIA DE BRINCADEIRAS ANGOLANAS */}
        {activeTab === 'play' && (
          <section className="max-w-6xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-play">
            <PlayGuide />
          </section>
        )}


        {/* TAB: GUIA DE DIREITOS E RECURSOS ESCOLARES */}
        {activeTab === 'rights' && (
          <section className="max-w-6xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-rights">
            <RightsGuide />
          </section>
        )}


        {/* TAB: DOCUMENTAÇÃO & MANUAIS OFICIAIS */}
        {activeTab === 'documentation' && (
          <section className="max-w-6xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-documentation">
            <Documentation />
          </section>
        )}


        {/* TAB 5: ABOUT AND CONTACT (SOBRE / CONTACTO) */}
        {activeTab === 'about' && (
          <section className="max-w-6xl mx-auto px-4 py-8 md:py-14 animate-fade-in" id="section-about">
            
            {/* Split layout: About Story left, contact form right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-14 items-start">
              
              {/* Left Column: Purpose description */}
              <div className="lg:col-span-7 space-y-6">
                
                <div className="space-y-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Iniciativa Solidária Angolana</span>
                  <h1 className="text-3xl md:text-4xl font-extrabold font-display text-[#1e3f20] tracking-tight">O que é o NeuroPais?</h1>
                  <p className="text-[#d5c0a3] font-mono text-xs uppercase tracking-wider font-bold">Amor, Informação e Acolhimento</p>
                </div>

                <div className="space-y-4 text-xs md:text-sm text-gray-600 leading-relaxed">
                  <p>
                    Fundado por um pai cuidador determinado a ajudar o seu filho com atraso de fala, o <strong>NeuroPais</strong> surgiu após uma busca por profissionais de desenvolvimento infantil em Angola. O projeto nasceu ao se constatar que o isolamento e a desinformação sobre o autismo e os atrasos de fala geravam barreiras invisíveis, trazendo solidão e culpa para a dinâmica das famílias angolanas.
                  </p>
                  <p>
                    Fora das imediações centrais de Luanda, o acesso a avaliações médicas de ponta ainda é escasso, e o desconforto familiar atrai muitos palpites e olhares. Queremos descentralizar orientações básicas e confiáveis, disponibilizando exercícios diários descomplicados que qualquer avó, ama ou cuidador sênior possa praticar em conjunto no lar.
                  </p>
                  <p>
                    Nossa missão é trazer apoio seguro às famílias angolanas:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="bg-white p-4 rounded-xl border border-gray-100 flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-[#7bb896] mt-0.5 shrink-0" />
                      <div>
                        <strong className="text-gray-800 text-xs">Orientação Sem Medo</strong>
                        <p className="text-[11px] text-gray-400">Explicamos os sinais sem linguagem assustadora ou medicalizada.</p>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-gray-100 flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-[#7bb896] mt-0.5 shrink-0" />
                      <div>
                        <strong className="text-gray-800 text-xs">Acesso Descentralizado</strong>
                        <p className="text-[11px] text-gray-400">Apoio para as famílias angolanas nas 21 províncias do país.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Embedded WhatsApp block banner - [CORREÇÃO 8 - Grupo de Apoio WhatsApp / Link Funcional] */}
                <div className="bg-[#FAF5EF] p-6 rounded-2xl border-2 border-dashed border-[#d5c0a3]/40 space-y-4">
                  <h3 className="font-bold text-base md:text-lg text-[#1e3f20] flex items-center gap-1.5">
                    <MessagesSquare size={20} className="text-[#1e3f20]" />
                    <span>Grupo de Apoio WhatsApp NeuroPais (Adesão Regional)</span>
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Estamos na fase preparatória da nossa rede segura de famílias em Angola para partilha empática e sem julgamento. <strong>Grupo de Apoio WhatsApp: Em breve.</strong> Registe o seu interesse na nossa lista de prioridades para ser adicionado(a) assim que o canal da sua cidade for inaugurado.
                  </p>

                  <button
                    onClick={() => setWhatsappModalOpen(true)}
                    className="bg-[#1e3f20] text-white hover:bg-[#2f563d] text-xs font-bold px-5 py-2.5 rounded-lg inline-flex items-center gap-1 shadow cursor-pointer transition-transform hover:-translate-y-0.5"
                  >
                    <span>Registar Interesse no Grupo (Em breve)</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {/* Core medical disclaimer reinforced and boxed */}
                <div className="p-4 bg-red-50 text-red-800 rounded-xl text-[11px] md:text-xs space-y-1.5 border border-red-200">
                  <div className="flex items-center gap-1 font-bold">
                    <AlertCircle size={14} className="text-red-600" />
                    <span>AVISO MÉDICO OBRIGATÓRIO REFORÇADO</span>
                  </div>
                  <p className="leading-relaxed">
                    As informações disponíveis neste portal educativo não substituem, em situação alguma, diagnósticos médicos formais, exames laboratoriais ou terapias clínicas. Se o seu filho exibe perda súbita de fala ou recusa severa de alimentos, dirija-se de imediato à pediatria do hospital de saúde mais próximo.
                  </p>
                </div>

              </div>


              {/* Right Column: Dynamic Simple contact feedback form */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20]">Fale Directamente Connosco</h2>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Tem dúvidas sobre o site, dificuldades técnicas para preencher ou deseja mandar um agradecimento sincero? Preencha o formulário e responderemos em menos de 48 horas.
                  </p>
                </div>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 block">O seu Nome Completo *</label>
                    <input 
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ex: Eunice Mateus Chipindo"
                      className="w-full text-xs md:text-sm bg-gray-50 focus:bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 block">O seu Endereço de Email *</label>
                    <input 
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="seu.email@exemplo.ao"
                      className="w-full text-xs md:text-sm bg-gray-50 focus:bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 block">A sua Mensagem *</label>
                    <textarea 
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Escreva a sua mensagem com as suas dúvidas ou testemunho pessoal..."
                      className="w-full text-xs md:text-sm bg-gray-50 focus:bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none transition-all"
                    ></textarea>
                  </div>

                  {contactSuccess && (
                    <div className="bg-green-50 text-green-800 p-3.5 rounded-xl text-xs border border-green-150 animate-fade-in font-sans leading-relaxed">
                      ✓ A sua mensagem foi enviada. Obrigado pelo seu carinho e preocupação sincera!
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#1e3f20] hover:bg-[#2f563d] text-white font-bold text-xs md:text-sm rounded-xl shadow cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    Enviar Mensagem Segura
                  </button>

                </form>

                {/* INFO FLOW EXPLANATION: Where does data go and who answers? */}
                <div className="pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowDataFlowInfo(!showDataFlowInfo)}
                    className="w-full flex items-center justify-between text-left text-xs font-semibold text-[#1e3f20] hover:text-[#2f563d] focus:outline-none py-1 cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-[#7bb896]" />
                      Para onde vão os meus dados e quem responde?
                    </span>
                    <span className="text-[10px] bg-[#FAF5EF] text-[#1e3f20] px-2 py-0.5 rounded-full border border-[#EBE6DD]">
                      {showDataFlowInfo ? 'Ocultar' : 'Saber mais'}
                    </span>
                  </button>

                  {showDataFlowInfo && (
                    <div className="mt-3 p-4 bg-[#FAF5EF] rounded-2xl border border-[#d5c0a3]/30 text-xs text-gray-600 space-y-3.5 animate-fade-in leading-relaxed">
                      <div>
                        <div className="font-bold text-[#1e3f20] flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#7bb896]"></span>
                          Onde param os dados?
                        </div>
                        <p className="mt-1 text-[11px] text-gray-500 pl-2.5">
                          As mensagens enviadas são integradas e salvas de forma segura na nossa base de dados. O acesso é restrito e blindado através de regras de segurança rígidas, protegendo a privacidade da sua família contra terceiros não autorizados.
                        </p>
                      </div>

                      <div className="border-t border-[#d5c0a3]/20 pt-2">
                        <div className="font-bold text-[#1e3f20] flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#7bb896]"></span>
                          Quem responde?
                        </div>
                        <p className="mt-1 text-[11px] text-gray-500 pl-2.5">
                          Apenas os <strong>Administradores do NeuroPais Angola</strong> (profissionais e terapeutas parceiros credenciados, como o criador e director do projecto <strong>Octávio Queta</strong>) conseguem aceder à Caixa de Entrada segura. Eles respondem de forma personalizada directamente para o email de contacto que introduziu acima, num prazo de <strong>24h a 48h</strong>.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-around text-xs text-gray-400">
                  <div className="text-center">
                    <strong className="text-gray-600 block">24h / 48h</strong>
                    <span>Resposta Média</span>
                  </div>
                  <div className="h-6 w-px bg-gray-200"></div>
                  <div className="text-center">
                    <strong className="text-gray-650 block">100% Seguro</strong>
                    <span>Regulamento Pessoal</span>
                  </div>
                </div>

              </div>

            </div>

          </section>
        )}

        {/* TAB 6: ADMIN PANEL */}
        {activeTab === 'admin' && (
          <AdminDashboard
            professionals={professionals}
            setProfessionals={setProfessionals}
            articles={articles}
            setArticles={setArticles}
            heroSlides={heroSlides}
            setHeroSlides={setHeroSlides}
          />
        )}

      </main>


      {/* Responsive Footer */}
      <footer className="bg-[#1e3f20] text-[#FAF8F5] pt-16 pb-8 px-4 border-t border-[#EBE6DD]">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Column 1: App Info */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2 select-none">
                <div className="h-9 w-9 bg-white text-[#1e3f20] rounded-xl flex items-center justify-center font-bold">
                  <HeartHandshake size={20} className="stroke-[2.5]" />
                </div>
                <span className="text-xl font-bold font-display tracking-tight text-white">Neuro<span className="text-[#a5d2b7]">Pais</span></span>
              </div>
              <p className="text-xs md:text-sm text-[#E1ECE5] max-w-sm leading-relaxed">
                Um farol de apoio empático, orientação amigável e desmistificação do autismo e do atraso de fala na infância em Angola. Realizado com carinho focado no bem-estar de toda a família.
              </p>
              
              <div className="pt-2 text-xs text-[#a5d2b7] font-mono">
                <span>Versão estável v1.1.0 (Angola Recurso)</span>
              </div>
            </div>

            {/* Column 2: Navigation Links */}
            <div className="md:col-span-3 space-y-3 col-start-6">
              <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-[#d5c0a3]">Acesso Rápido</h4>
              <ul className="space-y-2 text-xs md:text-sm text-[#FAF8F5]/80">
                <li>
                  <button onClick={() => navigateTo('home')} className="hover:text-white hover:underline transition-colors cursor-pointer text-left">
                    Página Inicial
                  </button>
                </li>
                <li>
                  <button onClick={startNewAssessment} className="hover:text-white hover:underline transition-colors cursor-pointer text-left">
                    Fazer Avaliação Gratuita
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateTo('directory')} className="hover:text-white hover:underline transition-colors cursor-pointer text-left">
                    Procurar Especialistas
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateTo('blog')} className="hover:text-white hover:underline transition-colors cursor-pointer text-left">
                    Biblioteca de Artigos
                  </button>
                </li>
                <li>
                  <button onClick={() => navigateTo('about')} className="hover:text-white hover:underline transition-colors cursor-pointer text-left">
                    Sobre Nós e Contacto
                  </button>
                </li>
                <li className="pt-2 border-t border-[#E1ECE5]/10 mt-2">
                  <button 
                    onClick={() => navigateTo('admin')} 
                    className="hover:text-[#a5d2b7] font-semibold text-xs text-gray-400 hover:underline transition-all duration-200 cursor-pointer text-left flex items-center gap-1"
                  >
                    <ShieldCheck size={12} />
                    <span>Painel Administrativo</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Newsletter */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-[#d5c0a3]">Orientações por Email</h4>
              <p className="text-xs text-[#E1ECE5]">Registe o seu email para receber novos artigos e ideias de atividades de fala em casa diretamente.</p>
              
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <input 
                  type="email"
                  required
                  placeholder="Seu email..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="bg-[#2c5333] border border-[#2c5333] text-white focus:bg-white focus:text-[#1e3f20] placeholder-gray-300 text-xs rounded-lg px-3 py-2 w-full focus:outline-none transition-colors"
                />
                <button 
                  type="submit"
                  className="bg-[#7bb896] hover:bg-white hover:text-[#1e3f20] text-white text-xs font-bold px-3 py-2 rounded-lg shrink-0 transition-colors cursor-pointer"
                >
                  Subscrever
                </button>
              </form>
              
              {newsletterSuccess && (
                <p className="text-[10px] text-[#a5d2b7] animate-fade-in font-mono">✓ Email subscrito de forma bem sucedida!</p>
              )}
            </div>

          </div>


          {/* Mandatory Medical Disclaimer (Reinforced in Footer) - [CORREÇÃO 9 - Rodapé e Unificação do Disclaimer] */}
          <div className="border-t border-[#E1ECE5]/10 pt-8 text-[11px] text-[#E1ECE5]/70 text-center leading-relaxed max-w-4xl mx-auto space-y-4">
            <p>
              <strong>Aviso Médico Obrigatório:</strong> Este site e o questionário de apoio à triagem amigável destinam-se unicamente ao esclarecimento inicial e estimulação caseira. <strong>Em caso de dúvida real ou suspeita, procure sempre um profissional de saúde qualificado ou pediatra de referência.</strong> O NeuroPais não fornece aconselhamento médico oficial nem diagnósticos formais.
            </p>
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} NeuroPais Angola • <button type="button" onClick={() => setPrivacyModalOpen(true)} className="underline hover:text-white transition-colors cursor-pointer inline-block">Política de Privacidade</button> • Construído com dedicação e carinho para apoiar o desenvolvimento infantil no nosso país.
            </p>
          </div>

        </div>
      </footer>

      {/* [CORREÇÃO 6 - Política de Privacidade Modal] */}
      {privacyModalOpen && (
        <div className="fixed inset-0 z-55 overflow-y-auto bg-black/60 backdrop-blur-xs p-4 sm:p-6" id="privacy-policy-modal">
          <div className="flex min-h-full items-center justify-center">
            <div className="bg-white text-gray-800 rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative animate-slide-down">
            <button 
              type="button"
              onClick={() => setPrivacyModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-lg font-mono p-2"
            >
              ✕
            </button>
            <div className="space-y-2 border-b border-gray-100 pb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Segurança e Confiança</span>
              <h3 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20]">Política de Privacidade</h3>
            </div>
            
            <div className="space-y-4 text-xs md:text-sm text-gray-650 leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
              <p>
                No <strong>NeuroPais</strong>, respeitamos profundamente a privacidade das famílias angolanas. O nosso compromisso é ser um espaço 100% seguro, confidencial e sem julgamentos.
              </p>
              <div>
                <h4 className="font-bold text-[#1e3f20] mb-1">1. Que dados recolhemos?</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Email de Newsletter:</strong> Recolhido apenas se decidir subscrever voluntariamente na secção de actualizações.</li>
                  <li><strong>Respostas do Questionário:</strong> O processamento das 12 perguntas de observação é feito de forma privada e instantânea no seu telemóvel/computador. Não guardamos as respostas dos seus filhos em servidores externos.</li>
                  <li><strong>Dados de Formulários:</strong> Informações de recomendação e candidatura voluntária que submeter cooperativamente na nossa plataforma.</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[#1e3f20] mb-1">2. Não Venda de Dados Familiares</h4>
                <p>
                  Temos uma política estrita contra a mercantilização de dados familiares. <strong>Nós nunca vendemos, alugamos ou partilhamos quaisquer dados pessoais ou respostas</strong> de triagem com empresas comerciais, anunciantes ou redes terceiras.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-[#1e3f20] mb-1">3. Direito de Remoção Completa</h4>
                <p>
                  A qualquer momento, pode requerer a remoção total das suas informações (como email de newsletter ou indicação de profissional) da nossa plataforma local. Para tal, basta contactar-nos enviando um email para <a href="mailto:privacidade@neuropais.ao" className="font-semibold text-[#1e3f20] underline">privacidade@neuropais.ao</a> com o assunto "Remoção de Dados".
                </p>
              </div>
              <p className="pt-2 border-t border-gray-100 text-[11px] text-gray-400 font-mono">
                Actualizado em: {new Date().toLocaleDateString('pt-AO')} • NeuroPais Angola.
              </p>
            </div>
            
            <div className="flex justify-end pt-2">
              <button 
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold px-6 py-2.5 rounded-lg cursor-pointer transition-colors"
              >
                Compreendi e Aceito
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* [CORREÇÃO 8 - Grupo de Apoio WhatsApp Interest Waiting List Modal] */}
      {whatsappModalOpen && (
        <div className="fixed inset-0 z-55 overflow-y-auto bg-black/60 backdrop-blur-xs p-4 sm:p-6" id="whatsapp-modal">
          <div className="flex min-h-full items-center justify-center">
            <div className="bg-white text-gray-800 rounded-3xl max-w-md w-full p-6 md:p-8 space-y-6 shadow-2xl relative animate-slide-down">
            <button 
              type="button"
              onClick={() => setWhatsappModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-lg font-mono p-2"
            >
              ✕
            </button>
            
            <div className="space-y-2 border-b border-gray-100 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Comunidade Angolana</span>
              <h3 className="text-xl font-bold font-display text-[#1e3f20]">Lista de Interesse do WhatsApp</h3>
            </div>
            
            <p className="text-xs text-gray-500 leading-relaxed">
              Deixe o seu contacto de WhatsApp abaixo. Iremos notificá-lo(a) em primeira mão assim que abrirmos o grupo regional com terapeutas e pais da sua cidade em Angola!
            </p>
            
            {whatsappSuccess ? (
              <div className="bg-emerald-50 text-emerald-850 p-4 border border-emerald-250 rounded-xl space-y-2 animate-fade-in text-xs font-medium">
                <p className="font-bold text-emerald-900">✓ Registo efectuado!</p>
                <p>Muito obrigado pela sua inscrição. Entraremos em contacto pelo WhatsApp em breve com os detalhes de abertura da comunidade.</p>
              </div>
            ) : (
              <form onSubmit={handleWhatsappSubmit} className="space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Seu Nome Completo *</label>
                  <input 
                    type="text"
                    required
                    value={whatsappName}
                    onChange={(e) => setWhatsappName(e.target.value)}
                    placeholder="Ex: Adelaide Cassoma"
                    className="w-full text-xs bg-white border border-gray-250 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Contacto de WhatsApp *</label>
                  <input 
                    type="tel"
                    required
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="Ex: 923 000 000"
                    className="w-full text-xs bg-white border border-gray-250 rounded-lg p-2.5 focus:border-[#7bb896] focus:outline-none"
                  />
                </div>
                
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow cursor-pointer w-full transition-colors"
                  >
                    Registar na Lista de Espera
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      )}

      {/* DIRECT CONTACT PROFESSIONAL INTERACTION MODAL */}
      {professionalContactOpen && contactingProfessional && (
        <div className="fixed inset-0 z-55 overflow-y-auto bg-black/60 backdrop-blur-xs p-4 sm:p-6 animate-fade-in" id="direct-contact-modal">
          <div className="flex min-h-full items-center justify-center">
            <div className="bg-white text-gray-800 rounded-3xl max-w-lg w-full p-6 md:p-8 space-y-6 shadow-2xl relative animate-slide-down">
            <button 
              type="button"
              onClick={() => {
                setProfessionalContactOpen(false);
                setContactingProfessional(null);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-lg font-mono p-2"
              aria-label="Fechar"
            >
              ✕
            </button>
            
            <div className="space-y-2 border-b border-gray-100 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Contacto no NeuroPais</span>
              <h3 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20]">Enviar Mensagem Direta</h3>
            </div>

            {/* Micro card detail of current health professional */}
            <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl flex items-center gap-3">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-bold text-sm text-white shadow-xs shrink-0 ${
                contactingProfessional.city === 'Luanda' ? 'bg-[#1e3f20]' :
                contactingProfessional.city === 'Benguela' ? 'bg-[#7bb896]' :
                contactingProfessional.city === 'Huambo' ? 'bg-[#d5c0a3]' : 'bg-[#4fa0d8]'
              }`}>
                {contactingProfessional.initials}
              </div>
              <div className="text-left">
                <h4 className="font-bold text-sm md:text-base text-[#1e3f20] leading-tight">
                  {contactingProfessional.name}
                </h4>
                <p className="text-xs text-[#7bb896] font-semibold mt-0.5">{contactingProfessional.specialty}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{contactingProfessional.location}</p>
              </div>
            </div>

            {/* Custom message text composer */}
            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold text-gray-600 flex justify-between">
                <span>Refine a sua mensagem de apresentação:</span>
                <span className="text-gray-400 font-normal">Sincronizado automaticamente</span>
              </label>
              <textarea 
                rows={4}
                value={contactMessageText}
                onChange={(e) => setContactMessageText(e.target.value)}
                placeholder="Introduza a sua mensagem personalizada..."
                className="w-full text-xs md:text-sm bg-white border border-gray-250 rounded-xl p-3 focus:border-[#7bb896] focus:outline-none focus:ring-1 focus:ring-[#7bb896]/15 leading-relaxed font-sans"
              />
            </div>

            {/* Immediate call to action buttons of selected contact options */}
            <div className="space-y-3 pt-1">
              <p className="text-xs font-semibold text-gray-500 text-left">Escolha o canal para efetuar o envio real:</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Canal 1: WhatsApp (Preferred for Angola) */}
                <a
                  href={`https://wa.me/${contactingProfessional.phone.replace(/\D/g, '').startsWith('244') ? contactingProfessional.phone.replace(/\D/g, '') : '244' + contactingProfessional.phone.replace(/\D/g, '')}?text=${encodeURIComponent(contactMessageText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    flashToast('A encaminhar para o WhatsApp...');
                    setProfessionalContactOpen(false);
                  }}
                  className="bg-[#25D366] hover:bg-[#20ba56] text-white py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm shadow-[#25D366]/20 active:scale-95 text-center"
                >
                  <MessagesSquare size={15} />
                  <span>Enviar pelo WhatsApp</span>
                </a>

                {/* Canal 2: Correio Electrónico / Email */}
                <a
                  href={`mailto:${contactingProfessional.email}?subject=${encodeURIComponent('Contacto - Plataforma NeuroPais Angola')}&body=${encodeURIComponent(contactMessageText)}`}
                  onClick={() => {
                    flashToast('A direcionar para o seu leitor de email...');
                    setProfessionalContactOpen(false);
                  }}
                  className="bg-white hover:bg-gray-50 border border-gray-250 text-gray-700 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer text-center"
                >
                  <Mail size={15} className="text-gray-500" />
                  <span>Enviar por Email</span>
                </a>
              </div>

              {/* Canal 3: Linha de Voz Clássica */}
              <a
                href={`tel:${contactingProfessional.phone.replace(/[^\d+]/g, '')}`}
                onClick={() => {
                  flashToast(`A iniciar chamada telefónica para ${contactingProfessional.phone}...`);
                  setProfessionalContactOpen(false);
                }}
                className="w-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer block text-center"
              >
                <Phone size={13} className="text-gray-400" />
                <span>Efetuar Ligação Telefónica: {contactingProfessional.phone}</span>
              </a>
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400 leading-tight">
              <span>* Conversação direta e 100% privada entre si e o profissional de saúde.</span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* PREMIUM SUBSCRIPTION INTERACTIVE FLOW MODAL */}
      {premiumModalOpen && (
        <div className="fixed inset-0 z-55 overflow-y-auto bg-black/60 backdrop-blur-xs p-4 sm:p-6 animate-fade-in" id="premium-subscription-modal">
          <div className="flex min-h-full items-center justify-center">
            <div className="bg-[#FAF8F5] text-gray-800 rounded-3xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative border-2 border-amber-300/40 animate-slide-down">
            <button 
              type="button"
              onClick={() => {
                setPremiumModalOpen(false);
                setSubscriptionSuccess(false);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-lg font-mono p-2"
              aria-label="Fechar"
            >
              ✕
            </button>
            
            {/* Header */}
            <div className="space-y-2 border-b border-gray-100 pb-4 text-left">
              <span className="bg-gradient-to-r from-amber-500 to-amber-600 text-[9px] font-mono text-white px-2.5 py-0.5 rounded-full uppercase tracking-widest font-extrabold inline-flex items-center gap-1">
                <Crown size={10} className="fill-white" />
                <span>Parceiro Clínico Premium</span>
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold font-display text-[#1e3f20] m-0">
                Impulsione as suas consultas
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed m-0">
                Adira à rede priorizada de cuidados e ajude dezenas de famílias angolanas que diáriamente procuram profissionais especialistas na nossa plataforma.
              </p>
            </div>

            {subscriptionSuccess ? (
              // SUCCESS SCREEN
              <div className="bg-white border-2 border-amber-200 p-6 md:p-8 rounded-2xl text-center space-y-5 animate-fade-in relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"></div>
                
                <div className="h-16 w-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto border border-amber-100 shadow-xs">
                  <Sparkles size={32} className="text-amber-500 animate-bounce" />
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-bold text-xl md:text-2xl text-[#1e3f20] m-0">Solicitação de Destaque Registada!</h4>
                  <p className="text-xs text-amber-800 font-semibold font-mono bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-250 inline-block m-0">
                    ⏳ Pagamento em Auditoria (Aguardando Admin)
                  </p>
                  <p className="text-xs md:text-sm text-gray-500 leading-relaxed max-w-md mx-auto m-0">
                    A solicitação do plano <strong className="font-semibold text-gray-700">{selectedPremiumPlan === 'mensal' ? 'Mensal Kwanza Estímulo' : 'Anual Super Crescer'}</strong> foi recebida com sucesso. Para segurança da comunidade, o Selo de Destaque Nacional oficial será ativado assim que um dos nossos administradores validar a receção do pagamento na conta.
                  </p>
                </div>

                {/* Simulated payment detail receipt */}
                <div className="bg-amber-50/20 border border-amber-200/60 rounded-xl p-4 text-left space-y-2 max-w-sm mx-auto text-xs font-mono">
                  <div className="flex justify-between text-gray-400 text-[10px]">
                    <span>PROCESSO REQUISITADO:</span>
                    <span>#NP-{Math.floor(100000 + Math.random() * 900000)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">MÉTODO ESCOLHIDO:</span>
                    <span className="text-gray-700 font-semibold uppercase">
                      {subscriptionPaymentMethod === 'express' ? 'Multicaixa Express' :
                       subscriptionPaymentMethod === 'transferencia' ? 'Transferência IBAN' : 'Referência ATM'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">REGISTO / PROTOCOLO:</span>
                    <span className="text-gray-700 font-bold">
                      {subscriptionPaymentMethod === 'express' ? (subscriptionPaymentPhone || 'Express') : (subscriptionPaymentProof || 'N/A')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">VALOR DA CONTRIBUIÇÃO:</span>
                    <span className="text-[#1e3f20] font-extrabold">{selectedPremiumPlan === 'mensal' ? '8.500 Kz / mês' : '76.500 Kz / ano (Desconto 25%)'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">ESTADO DO SELO:</span>
                    <span className="text-amber-600 font-bold uppercase tracking-wider">Aguardando Validação</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setPremiumModalOpen(false);
                      setSubscriptionSuccess(false);
                      // Clear forms
                      setSubscriptionName('');
                      setSubscriptionEmail('');
                      setSubscriptionPhone('');
                      setSubscriptionCustomSpecialty('');
                      setSelectedPremiumProToUpgrade('');
                      
                      // Scroll view and flash notification
                      const el = document.getElementById('geo-distribution-container');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto bg-[#1e3f20] hover:bg-[#284f2e] text-white font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-xl shadow cursor-pointer transition-all active:scale-95"
                  >
                    Ir para o Diretório & Ver Destaque
                  </button>
                </div>
              </div>
            ) : (
              // PLAN SELECTOR AND RECRUITING FORM
              <div className="space-y-6 text-left">
                {/* Visual Benefits Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white p-4 rounded-2xl border border-gray-100">
                  <div className="flex gap-2.5 items-start">
                    <div className="h-7 w-7 bg-amber-50 rounded-lg flex items-center justify-center shrink-0 border border-amber-100">
                      <Sparkles size={14} className="text-amber-500" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-xs text-[#1e3f20] m-0">Selo Dourado Destaque</p>
                      <p className="text-[10px] text-gray-400 leading-tight m-0">Crachá brilhante de destaque nacional no diretório geral.</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <div className="h-7 w-7 bg-[#1e3f20]/5 rounded-lg flex items-center justify-center shrink-0 border border-[#1e3f20]/10">
                      <Zap size={14} className="text-[#1e3f20]" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-xs text-[#1e3f20] m-0">Visualização Prioritária</p>
                      <p className="text-[10px] text-gray-400 leading-tight m-0">Exibição no topo da pesquisa e nas províncias selecionadas.</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <div className="h-7 w-7 bg-emerald-50 rounded-lg flex items-center justify-center shrink-0 border border-emerald-100">
                      <MessagesSquare size={14} className="text-emerald-600" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-xs text-[#1e3f20] m-0">Contacto Directo WhatsApp</p>
                      <p className="text-[10px] text-gray-400 leading-tight m-0">Contorno rápido para agendamentos pelo WhatsApp comercial em 1 clique.</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <div className="h-7 w-7 bg-blue-50 rounded-lg flex items-center justify-center shrink-0 border border-blue-100">
                      <Award size={14} className="text-blue-500" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-xs text-[#1e3f20] m-0">Recomendação Cruzada</p>
                      <p className="text-[10px] text-gray-400 leading-tight m-0">Recomendação activa nos fluxos de triagem e artigos científicos.</p>
                    </div>
                  </div>
                </div>

                {/* Plans Select Toggle */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-gray-600 block">Selecione o plano de contribuição:</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedPremiumPlan('mensal')}
                      className={`border-2 p-4 rounded-xl text-left transition-all relative overflow-hidden ${
                        selectedPremiumPlan === 'mensal'
                          ? 'border-[#1e3f20] bg-[#1e3f20]/5 text-[#1e3f20]'
                          : 'border-gray-250 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-wider font-mono">Plano Mensal Estímulo</span>
                        {selectedPremiumPlan === 'mensal' && <CheckCircle2 size={14} className="text-[#1e3f20]" />}
                      </div>
                      <p className="text-xl font-extrabold tracking-tight mt-1 text-gray-900 m-0">8.500 Kz<span className="text-xs font-normal text-gray-450"> / mês</span></p>
                      <p className="text-[10px] text-gray-400 mt-1 leading-tight m-0">Pagamento simples mês a mês por Multicaixa Express ou transferência bancária.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPremiumPlan('anual')}
                      className={`border-2 p-4 rounded-xl text-left transition-all relative overflow-hidden ${
                        selectedPremiumPlan === 'anual'
                          ? 'border-amber-400 bg-amber-500/5 text-amber-900 shadow-sm'
                          : 'border-gray-250 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="absolute top-0 right-0 bg-amber-400 text-[8px] font-bold text-amber-950 px-2 py-0.5 rounded-bl font-mono">
                        POUPE 25%
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-wider font-mono">Plano Anual Super Crescer</span>
                        {selectedPremiumPlan === 'anual' && <CheckCircle2 size={14} className="text-amber-500" />}
                      </div>
                      <p className="text-xl font-extrabold tracking-tight mt-1 text-[#1e3f20] m-0">76.500 Kz<span className="text-xs font-normal text-gray-400"> / ano</span></p>
                      <p className="text-[10px] text-amber-700/80 mt-1 leading-tight m-0">Equivale a apenas <strong className="font-semibold text-[#1e3f20]">6.375 Kz/mês</strong>. Destaque garantido por 12 meses mais suporte de agência.</p>
                    </button>
                  </div>
                </div>

                {/* Dual simulation section */}
                <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4">
                  <div className="border-b border-gray-100 pb-2">
                    <p className="text-xs font-bold text-[#1e3f20] m-0">Como gostaria de testar o funcionamento?</p>
                    <p className="text-[10px] text-gray-400 m-0">Escolha um profissional em catálogo para fazer upgrade OU simule o registo de um novo.</p>
                  </div>

                  <div className="space-y-4">
                    {/* OPTION 1: Upgrading existing specialist */}
                    <div className="space-y-1.5 p-3.5 bg-gray-50 rounded-xl relative text-left">
                      <label className="text-xs font-bold text-gray-700 block mt-0">Opção A: Fazer Upgrade de Profissional Existente</label>
                      <select
                        value={selectedPremiumProToUpgrade}
                        onChange={(e) => {
                          setSelectedPremiumProToUpgrade(e.target.value);
                          // Clear Option B input
                          setSubscriptionName('');
                        }}
                        className="w-full text-xs bg-white border border-gray-250 p-2.5 rounded-lg focus:outline-none focus:border-[#7bb896]"
                      >
                        <option value="">-- Selecione um Especialista da Lista --</option>
                        {professionals.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.specialty} • {p.city}) {p.isPremium ? '[Já Premium!]' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="text-center py-1 flex items-center justify-center">
                      <span className="h-px bg-gray-200 flex-grow"></span>
                      <span className="px-3 text-[10px] font-mono font-bold text-gray-400 uppercase">OU</span>
                      <span className="h-px bg-gray-200 flex-grow"></span>
                    </div>

                    {/* OPTION 2: Simulating new sign up with premium */}
                    <div className="space-y-3 p-3.5 border border-dashed border-gray-250 rounded-xl text-left">
                      <label className="text-xs font-bold text-gray-700 block m-0">Opção B: Criar Novo Perfil Premium do Zero</label>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">Nome Completo *</label>
                          <input
                            type="text"
                            value={subscriptionName}
                            onChange={(e) => {
                              setSubscriptionName(e.target.value);
                              // Clear Option A selection
                              setSelectedPremiumProToUpgrade('');
                            }}
                            placeholder="Ex: Dra. Manuelita Neto"
                            className="w-full text-xs bg-white border border-gray-250 p-2 rounded-lg focus:outline-none focus:border-[#7bb896]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">Especialidade *</label>
                          <select
                            value={subscriptionSpecialty}
                            onChange={(e) => setSubscriptionSpecialty(e.target.value)}
                            className="w-full text-xs bg-white border border-gray-250 p-2 rounded-lg focus:outline-none focus:border-[#7bb896]"
                          >
                            <option value="Terapeuta da Fala">Terapeuta da Fala</option>
                            <option value="Psicóloga Infantil">Psicóloga Infantil</option>
                            <option value="Pediatra do Desenvolvimento">Pediatra do Desenvolvimento</option>
                            <option value="Terapia Ocupacional">Terapia Ocupacional</option>
                            <option value="Fisioterapia Pediátrica">Fisioterapia Pediátrica</option>
                            <option value="Outra Especialidade">Outra Especialidade...</option>
                          </select>
                        </div>
                      </div>

                      {subscriptionSpecialty === 'Outra Especialidade' && (
                        <div className="space-y-1 animate-fade-in">
                          <label className="text-[10px] font-semibold text-gray-500 block">Nome da Especialidade Personalizada *</label>
                          <input
                            type="text"
                            value={subscriptionCustomSpecialty}
                            onChange={(e) => setSubscriptionCustomSpecialty(e.target.value)}
                            placeholder="Ex: Psicopedagoga Clínica"
                            className="w-full text-xs bg-white border border-gray-250 p-2 rounded-lg focus:outline-none focus:border-[#7bb896]"
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">Província *</label>
                          <select 
                            value={subscriptionCity}
                            onChange={(e) => setSubscriptionCity(e.target.value)}
                            className="w-full text-xs bg-white border border-gray-250 p-2 rounded-lg focus:outline-none"
                          >
                            {ANGOLA_PROVINCES.map(prov => (
                              <option key={prov} value={prov}>{prov}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">Contacto Telefónico *</label>
                          <input
                            type="tel"
                            value={subscriptionPhone}
                            onChange={(e) => setSubscriptionPhone(e.target.value)}
                            placeholder="Ex: +244 923 000 000"
                            className="w-full text-xs bg-white border border-gray-250 p-2 rounded-lg focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">E-mail Comercial *</label>
                          <input
                            type="email"
                            value={subscriptionEmail}
                            onChange={(e) => setSubscriptionEmail(e.target.value)}
                            placeholder="Ex: geral.neto@neuropais.ao"
                            />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTOR DE PAGAMENTO E COMPROVATIVO */}
                <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
                  <div className="border-b border-gray-100 pb-2 text-left">
                    <p className="text-xs font-bold text-[#1e3f20] m-0">Como pretende simular o pagamento em Kwanza?</p>
                    <p className="text-[10px] text-gray-400 m-0">Em Angola as subscrições são liquidadas via transferência bancária, referência ATM ou Express. Selecione:</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSubscriptionPaymentMethod('express')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                        subscriptionPaymentMethod === 'express'
                          ? 'bg-[#1e3f20] text-[#FAF8F5] border-[#1e3f20]'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      Multicaixa Express
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubscriptionPaymentMethod('transferencia')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                        subscriptionPaymentMethod === 'transferencia'
                          ? 'bg-[#1e3f20] text-[#FAF8F5] border-[#1e3f20]'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      Transferência (IBAN)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubscriptionPaymentMethod('referencia')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border text-center transition-all cursor-pointer ${
                        subscriptionPaymentMethod === 'referencia'
                          ? 'bg-[#1e3f20] text-[#FAF8F5] border-[#1e3f20]'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      Pagamento Referência
                    </button>
                  </div>

                  <div className="p-3.5 bg-[#FAF5EF] rounded-xl space-y-3.5 border border-[#EBE6DD] text-left">
                    {subscriptionPaymentMethod === 'express' && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-[#1e3f20] m-0 uppercase tracking-wider">Simulador de Débito Multicaixa Express</p>
                        <p className="text-[10px] text-gray-500 m-0">Confirmará a transação através de uma notificação na aplicação Express no telemóvel associado:</p>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Telemóvel associado ao Multicaixa Express *</label>
                          <input
                            type="tel"
                            required
                            value={subscriptionPaymentPhone}
                            onChange={(e) => setSubscriptionPaymentPhone(e.target.value)}
                            placeholder="Ex: 923456789 ou 912345678"
                            className="w-full max-w-xs text-xs bg-white border border-gray-250 p-2.5 rounded-lg focus:outline-none focus:border-[#1e3f20]"
                          />
                        </div>
                      </div>
                    )}

                    {subscriptionPaymentMethod === 'transferencia' && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-[#1e3f20] m-0 uppercase tracking-wider">Dados Bancários para Transferência</p>
                        <p className="text-[10px] text-gray-500 m-0">Envie o pagamento de <strong>{selectedPremiumPlan === 'mensal' ? '8.500 Kz' : '76.500 Kz'}</strong> para o IBAN oficial da plataforma:</p>
                        <div className="bg-white p-2.5 rounded-xl border border-gray-200 select-all font-mono text-[10.5px] text-gray-700 leading-snug">
                          <span className="text-gray-400 block text-[9px] uppercase tracking-widest font-sans font-bold">IBAN DA EMPRESA (BANCO BAI)</span>
                          <strong>AO06.0040.0000.1234.5678.9012.3</strong>
                          <span className="text-gray-400 block text-[9.5px] mt-0.5 font-sans">Beneficiário: NeuroPais Angola, Lda.</span>
                        </div>
                        <div className="space-y-1 pt-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Referência da Transação / Comprovativo *</label>
                          <input
                            type="text"
                            required
                            value={subscriptionPaymentProof}
                            onChange={(e) => setSubscriptionPaymentProof(e.target.value)}
                            placeholder="Ex: Nº de Borderô, Nome do Ordenante, BAI-TRF-001"
                            className="w-full text-xs bg-white border border-gray-250 p-2.5 rounded-lg focus:outline-none focus:border-[#1e3f20]"
                          />
                        </div>
                      </div>
                    )}

                    {subscriptionPaymentMethod === 'referencia' && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-[#1e3f20] m-0 uppercase tracking-wider">Entidade e Referência de Pagamento</p>
                        <p className="text-[10px] text-gray-500 m-0">Pague no ATM ou App do seu Banco em: Pagamento de Serviços &gt; Telecomunicações:</p>
                        <div className="bg-white p-1.5 rounded-xl border border-gray-200 text-xs font-mono space-y-0.5">
                          <p className="m-0 text-gray-500 text-[10px]">Entidade: <strong className="font-sans font-bold text-[#1e3f20]">00345</strong></p>
                          <p className="m-0 text-gray-500 text-[10px]">Referência: <strong className="font-sans font-bold text-[#1e3f20]">987 654 321</strong></p>
                          <p className="m-0 text-gray-500 text-[10px]">Valor exato: <strong className="font-sans font-bold text-[#1e3f20]">{selectedPremiumPlan === 'mensal' ? '8.500 Kz' : '76.500 Kz'}</strong></p>
                        </div>
                        <div className="space-y-1 pt-1">
                          <label className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Nº de Confirmação do Pagamento *</label>
                          <input
                            type="text"
                            required
                            value={subscriptionPaymentProof}
                            onChange={(e) => setSubscriptionPaymentProof(e.target.value)}
                            placeholder="Ex: REF-ATM-881273 ou comprovativo numérico"
                            className="w-full text-xs bg-white border border-gray-250 p-2.5 rounded-lg focus:outline-none focus:border-[#1e3f20]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit action button */}
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={submittingSubscription}
                    onClick={() => {
                      // Validate choice
                      if (!selectedPremiumProToUpgrade && !subscriptionName) {
                        flashToast('Por favor, escolha a Opção A (Selecionar da lista) ou introduza os dados na Opção B!');
                        return;
                      }

                      // Validate payments details
                      if (subscriptionPaymentMethod === 'express' && !subscriptionPaymentPhone.trim()) {
                        flashToast('Por favor, insira o número de telemóvel associado ao Multicaixa Express!');
                        return;
                      }
                      if (subscriptionPaymentMethod === 'transferencia' && !subscriptionPaymentProof.trim()) {
                        flashToast('Por favor, insira a Referência ou Borderô da Transferência Bancária!');
                        return;
                      }
                      if (subscriptionPaymentMethod === 'referencia' && !subscriptionPaymentProof.trim()) {
                        flashToast('Por favor, insira o número do comprovante ou Token de Pagamento por Referência!');
                        return;
                      }

                      setSubmittingSubscription(true);
                      const paymentMethodLabel = 
                        subscriptionPaymentMethod === 'express' ? 'Multicaixa Express' :
                        subscriptionPaymentMethod === 'transferencia' ? 'IBAN Bancário' : 'Referência ATM';
                      
                      flashToast(`A contactar a rede interbancária via ${paymentMethodLabel}...`);

                      setTimeout(() => {
                        let finalNameOfUpgraded = "";
                        const finalProof = subscriptionPaymentMethod === 'express' ? subscriptionPaymentPhone : subscriptionPaymentProof;
                        
                        // Scenario 1: Upgrade existing
                        if (selectedPremiumProToUpgrade) {
                          const updated = professionals.map(p => {
                            if (p.id === selectedPremiumProToUpgrade) {
                              finalNameOfUpgraded = p.name;
                              return { 
                                ...p, 
                                isPremium: false, // NOT PREMIUM/ACTIVE YET!
                                premiumStatus: 'pendente' as 'pendente',
                                premiumPaymentMethod: subscriptionPaymentMethod,
                                premiumReferenceCode: finalProof,
                                premiumNotes: ''
                              };
                            }
                            return p;
                          });
                          setProfessionals(updated);
                          // Save local copies
                          localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(updated.filter(p => !p.id.startsWith('prof-'))));
                        } 
                        // Scenario 2: Create new
                        else if (subscriptionName) {
                          finalNameOfUpgraded = subscriptionName;
                          const spec = subscriptionSpecialty === 'Outra Especialidade' ? (subscriptionCustomSpecialty || 'Terapeuta da Fala') : subscriptionSpecialty;
                          const nameParts = subscriptionName.trim().split(' ');
                          const initials = nameParts.length >= 2 
                            ? (nameParts[0][0] + nameParts[nameParts.length-1][0]).toUpperCase()
                            : subscriptionName.substring(0, 2).toUpperCase();

                          const newPremiumPro: Professional = {
                            id: 'prof-premium-' + Date.now(),
                            name: subscriptionName,
                            initials: initials,
                            specialty: spec,
                            location: subscriptionCity + ' Centro',
                            city: subscriptionCity,
                            phone: subscriptionPhone || '+244 999 111 222',
                            email: subscriptionEmail || 'geral@neuropais.ao',
                            certified: true,
                            isPremium: false, // NOT ACTIVE YET
                            premiumStatus: 'pendente',
                            premiumPaymentMethod: subscriptionPaymentMethod,
                            premiumReferenceCode: finalProof,
                            approved: true, // Approved as base professional but no sticker
                            notes: "Inscrição de subscritor premium. Aguarda que um administrador valide o borderô/recepção de pagamento."
                          };

                          const newProfs = [newPremiumPro, ...professionals];
                          setProfessionals(newProfs);
                          // Persistent Save
                          const currentCustomProfs = localStorage.getItem('neuropais_submitted_professionals');
                          const list = currentCustomProfs ? JSON.parse(currentCustomProfs) : [];
                          localStorage.setItem('neuropais_submitted_professionals', JSON.stringify([newPremiumPro, ...list]));
                          
                          // Pre-select city to match newly added
                          setSelectedCity(subscriptionCity);
                        }

                        setSubmittingSubscription(false);
                        setSubscriptionSuccess(true);
                        flashToast(`Solicitação de Destaque submetida para auditoria para ${finalNameOfUpgraded}!`);
                      }, 1200);
                    }}
                    className={`w-full py-4 rounded-xl text-xs font-bold uppercase tracking-widest text-[#1e3f20] transition-colors relative cursor-pointer active:scale-98 ${
                      submittingSubscription 
                        ? 'bg-amber-100 text-amber-900 cursor-not-allowed'
                        : 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-500 hover:to-amber-600 font-extrabold text-amber-950 border border-amber-300 shadow-sm'
                    }`}
                  >
                    {submittingSubscription ? (
                      <span className="flex items-center justify-center gap-2 animate-pulse">
                        <RefreshCw size={14} className="animate-spin" />
                        <span>A simular verificação de transação interbancária...</span>
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Crown size={14} className="fill-amber-950 text-amber-950" />
                        <span>Submeter Comprovativo & Solicitar Destaque</span>
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPremiumModalOpen(false);
                      setSubscriptionSuccess(false);
                    }}
                    className="w-full mt-2.5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-widest bg-gray-100 hover:bg-gray-200 text-gray-600 transition-all cursor-pointer border border-gray-200 text-center"
                  >
                    FECHAR (SAIR SEM ADERIR SELEÇÃO)
                  </button>
                </div>
              </div>
            )}

            {/* QUICK LINK TO MANUALS */}
            <div className="bg-[#FAF5EF] p-4 rounded-2.5xl border border-amber-250/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="space-y-0.5">
                <span className="font-bold text-xs text-[#1e3f20] flex items-center gap-1.5">
                  <BookOpen size={13} className="text-[#7bb896]" />
                  <span>Manuais de Operação e Políticas do Especialista</span>
                </span>
                <p className="text-[10px] text-gray-500 m-0 leading-snug">
                  Consulte os termos adicionais de adesão, conformidade com a LGPDP angolana e o manual de boas práticas do especialista premium.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPremiumModalOpen(false);
                  navigateTo('documentation');
                }}
                className="bg-white hover:bg-gray-50 border border-gray-250 text-gray-700 text-[10.5px] font-bold px-3 py-2 rounded-xl shrink-0 transition-colors cursor-pointer focus:outline-none"
              >
                Ler Documentação →
              </button>
            </div>

            {/* Footer notice */}
            <div className="pt-2 border-t border-gray-150 flex justify-between items-center text-[10px] text-gray-400 leading-tight">
              <span>* Pagamento simulado com moedas representativas angolanas para avaliação prévia.</span>
            </div>
          </div>
        </div>
      </div>
      )}

    </div>
  );
}
