/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  MessagesSquare,
  FileText,
  Plus,
  Upload,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  Check,
  CheckCircle,
  Copy,
  X,
  Search,
  MapPin,
  ExternalLink,
  Phone,
  Mail,
  RefreshCw,
  LogOut,
  Sparkles,
  Award,
  BookOpen,
  Calendar,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Target,
  Percent,
  Briefcase,
  PieChart,
  Crown,
  Clock,
  Star
} from 'lucide-react';
import { Professional, Article, ContactMessage, SubscriberItem, HeroSlide, SpecialistEvaluation } from '../types';
import {
  auth,
  googleProvider,
  saveProfessionalRaw,
  deleteProfessionalRaw,
  fetchWhatsappWaitlistRaw,
  updateWhatsappWaitlistContactedRaw,
  deleteWhatsappWaitlistEntryRaw,
  fetchContactMessagesRaw,
  deleteContactMessageRaw,
  updateContactMessageRaw,
  saveArticleRaw,
  deleteArticleRaw,
  MessageItem,
  WaitlistItem,
  AdminItem,
  fetchAdminsRaw,
  addAdminRaw,
  deleteAdminRaw,
  isUserAdmin,
  fetchSubscribersRaw,
  deleteSubscriberRaw,
  saveHeroSlideRaw,
  deleteHeroSlideRaw,
  DEFAULT_HERO_SLIDES,
  fetchSpecialistEvaluationsRaw,
  saveSpecialistEvaluationRaw,
  deleteSpecialistEvaluationRaw,
  DEFAULT_EVALUATIONS
} from '../lib/firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { ANGOLA_PROVINCES, CLINICAL_SPECIALTIES } from '../data';

interface AdminDashboardProps {
  professionals: Professional[];
  setProfessionals: React.Dispatch<React.SetStateAction<Professional[]>>;
  articles: Article[];
  setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  heroSlides: HeroSlide[];
  setHeroSlides: React.Dispatch<React.SetStateAction<HeroSlide[]>>;
}

export default function AdminDashboard({
  professionals,
  setProfessionals,
  articles,
  setArticles,
  heroSlides,
  setHeroSlides
}: AdminDashboardProps) {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('neuropais_admin_auth') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isGoogleLoggingIn, setIsGoogleLoggingIn] = useState<boolean>(false);

  // States for confirmation UI to bypass window.confirm and prevent issues in iframes
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteMsgId, setConfirmDeleteMsgId] = useState<string | null>(null);
  const [confirmDeleteWaitId, setConfirmDeleteWaitId] = useState<string | null>(null);
  const [confirmDeleteArtId, setConfirmDeleteArtId] = useState<string | null>(null);

  // State to hold the professional currently being edited
  const [editingPro, setEditingPro] = useState<Professional | null>(null);
  const [customSpecialtyNew, setCustomSpecialtyNew] = useState('');
  const [customSpecialtyEdit, setCustomSpecialtyEdit] = useState('');

  // Admin sub-tabs: 'overview' | 'professionals' | 'whatsapp' | 'messages' | 'articles' | 'admins' | 'subscribers' | 'slideshow' | 'metrics' | 'licensing' | 'subscriptions' | 'evaluations'
  const [adminTab, setAdminTab] = useState<'overview' | 'professionals' | 'whatsapp' | 'messages' | 'articles' | 'admins' | 'subscribers' | 'slideshow' | 'metrics' | 'licensing' | 'subscriptions' | 'evaluations'>('overview');
  const [specialistEvaluations, setSpecialistEvaluations] = useState<SpecialistEvaluation[]>([]);
  const [confirmDeleteEvalId, setConfirmDeleteEvalId] = useState<string | null>(null);

  // Slideshow Customizer States
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [newSlideData, setNewSlideData] = useState<Omit<HeroSlide, 'id'>>({
    imageUrl: '',
    title: '',
    description: '',
    categoryColor: '#7bb896',
    tabName: '',
    targetTab: 'blog'
  });
  const [slideUploading, setSlideUploading] = useState(false);
  const [slideDragActive, setSlideDragActive] = useState(false);
  const [slideImageError, setSlideImageError] = useState<string | null>(null);
  const [slideFormError, setSlideFormError] = useState<string | null>(null);
  const [slideFormSuccess, setSlideFormSuccess] = useState<string | null>(null);
  const [confirmDeleteSlideId, setConfirmDeleteSlideId] = useState<string | null>(null);
  const [confirmResetSlides, setConfirmResetSlides] = useState(false);

  const processSlideImageFile = (file: File, isEdit = false) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSlideImageError('Selecione uma imagem válida (PNG, JPG, JPEG, WEBP).');
      return;
    }
    setSlideImageError(null);
    setSlideUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const max_size = 960; // Slideshow aspect ratio looks great with wide images

        if (width > height) {
          if (width > max_size) {
            height *= max_size / width;
            width = max_size;
          }
        } else {
          if (height > max_size) {
            width *= max_size / height;
            height = max_size;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
            if (isEdit) {
              setEditingSlide(prev => prev ? ({ ...prev, imageUrl: compressedDataUrl }) : null);
            } else {
              setNewSlideData(prev => ({ ...prev, imageUrl: compressedDataUrl }));
            }
          } catch (err) {
            console.error('Erro de compressão do slide:', err);
            setSlideImageError('Não foi possível comprimir a imagem.');
          }
        }
        setSlideUploading(false);
      };
      img.onerror = () => {
        setSlideImageError('Não foi possível processar o ficheiro.');
        setSlideUploading(false);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlideData.title || !newSlideData.description) {
      setSlideFormError('Preencha pelo menos o Título e a Descrição do slide.');
      return;
    }
    setSlideFormError(null);
    setSlideFormSuccess(null);
    const generatedId = 'slide_' + Date.now();
    const createdSlide: HeroSlide = {
      id: generatedId,
      ...newSlideData
    };
    try {
      await saveHeroSlideRaw(createdSlide);
      setHeroSlides((prev) => [...prev, createdSlide]);
      setNewSlideData({
        imageUrl: '',
        title: '',
        description: '',
        categoryColor: '#7bb896',
        tabName: '',
        targetTab: 'blog'
      });
      setSlideFormSuccess('Novo slide adicionado com sucesso ao slideshow!');
      setTimeout(() => setSlideFormSuccess(null), 5000);
    } catch (err) {
      setSlideFormError('Erro ao guardar o slide no Firestore.');
    }
  };

  const handleUpdateSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlide || !editingSlide.title || !editingSlide.description) {
      setSlideFormError('Título e Descrição do slide são obrigatórios.');
      return;
    }
    setSlideFormError(null);
    setSlideFormSuccess(null);
    try {
      await saveHeroSlideRaw(editingSlide);
      setHeroSlides((prev) => prev.map(s => s.id === editingSlide.id ? editingSlide : s));
      setEditingSlide(null);
      setSlideFormSuccess('Slide atualizado com sucesso!');
      setTimeout(() => setSlideFormSuccess(null), 5000);
    } catch (err) {
      setSlideFormError('Erro ao atualizar o slide no Firestore.');
    }
  };

  const handleDeleteSlide = async (id: string) => {
    try {
      setSlideFormError(null);
      await deleteHeroSlideRaw(id);
      setHeroSlides((prev) => prev.filter(s => s.id !== id));
      setConfirmDeleteSlideId(null);
      setSlideFormSuccess('Slide removido do slideshow do portal.');
      setTimeout(() => setSlideFormSuccess(null), 4000);
    } catch (err) {
      setSlideFormError('Erro ao remover o slide do Firestore.');
    }
  };

  const handleResetDefaultSlides = async () => {
    try {
      setSlideFormError(null);
      setSlideFormSuccess(null);
      // Delete existing
      for (const slide of heroSlides) {
        await deleteHeroSlideRaw(slide.id);
      }
      // Save default slides
      for (const slide of DEFAULT_HERO_SLIDES) {
        await saveHeroSlideRaw(slide);
      }
      setHeroSlides(DEFAULT_HERO_SLIDES);
      setConfirmResetSlides(false);
      setSlideFormSuccess('Slideshow redefinido com sucesso para as configurações padrão!');
      setTimeout(() => setSlideFormSuccess(null), 5000);
    } catch (err) {
      setSlideFormError('Houve um erro ao restaurar os padrões de fábrica.');
    }
  };

  // Local administrative databases loaded from Firestore
  const [contactMessages, setContactMessages] = useState<MessageItem[]>([]);
  const [whatsappWaitlist, setWhatsappWaitlist] = useState<WaitlistItem[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
  
  // Business projection simulator states
  const [metricPremiumPrice, setMetricPremiumPrice] = useState<number>(15000);
  const [metricPremiumConv, setMetricPremiumConv] = useState<number>(12);
  const [metricMonthlyGrowth, setMetricMonthlyGrowth] = useState<number>(8);
  const [metricCommissionFee, setMetricCommissionFee] = useState<number>(2000);
  const [metricConsultationsPerPro, setMetricConsultationsPerPro] = useState<number>(3);
  const [metricSelectedScenario, setMetricSelectedScenario] = useState<'conservador' | 'moderado' | 'otimista'>('moderado');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [confirmDeleteSubId, setConfirmDeleteSubId] = useState<string | null>(null);
  const [subscriberSuccess, setSubscriberSuccess] = useState<string | null>(null);
  const [adminsList, setAdminsList] = useState<AdminItem[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [confirmDeleteAdminEmail, setConfirmDeleteAdminEmail] = useState<string | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [adminFormError, setAdminFormError] = useState<string | null>(null);
  const [adminFormSuccess, setAdminFormSuccess] = useState<string | null>(null);

  // Message reply composer states
  const [replyingMessageId, setReplyingMessageId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [replySubject, setReplySubject] = useState<string>('NeuroPais Angola - Resposta ao seu Contacto');
  const [replySuccessMessageId, setReplySuccessMessageId] = useState<string | null>(null);
  const [copyFeedbackId, setCopyFeedbackId] = useState<string | null>(null);
  const [copyEmailFeedbackId, setCopyEmailFeedbackId] = useState<string | null>(null);
  const [copySubjectFeedbackId, setCopySubjectFeedbackId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState<string>('Todas');

  // Licensing moderation states
  const [licenseEditId, setLicenseEditId] = useState<string | null>(null);
  const [licenseEditStatus, setLicenseEditStatus] = useState<'pendente' | 'aprovado' | 'rejeitado' | 'nao_enviado'>('pendente');
  const [licenseEditNotes, setLicenseEditNotes] = useState('');
  const [licenseFilter, setLicenseFilter] = useState<'all' | 'pendente' | 'aprovado' | 'rejeitado' | 'nao_enviado'>('all');

  // Premium Subscription payment moderation states
  const [premiumEditId, setPremiumEditId] = useState<string | null>(null);
  const [premiumEditStatus, setPremiumEditStatus] = useState<'nenhum' | 'pendente' | 'ativo' | 'recusado'>('pendente');
  const [premiumEditNotes, setPremiumEditNotes] = useState('');
  const [premiumFilter, setPremiumFilter] = useState<'all' | 'pendente' | 'ativo' | 'recusado' | 'nenhum'>('all');

  // Form states for adding a new therapist manually
  const [showAddProForm, setShowAddProForm] = useState(false);
  const [newPro, setNewPro] = useState({
    name: '',
    specialty: 'Terapeuta da Fala',
    city: 'Luanda' as string,
    location: '',
    phone: '',
    email: '',
    notes: '',
    certified: true,
    isPremium: false
  });

  // Form states for creating a new article
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'Estimulação',
    excerpt: '',
    author: '',
    angolanContext: 'Especialmente adaptado ao quotidiano familiar em Angola.',
    contentParagraphs: '',
    readTime: '5 min',
    badge: 'Novo',
    imageUrl: ''
  });
  const [articleSuccess, setArticleSuccess] = useState(false);

  // Reusable File Upload States & Handlers
  const [imageUploading, setImageUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const processImageFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Por favor, selecione um ficheiro de imagem válido (PNG, JPG, JPEG, WEBP).');
      return;
    }

    setImageError(null);
    setImageUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        // Scale to maximum 720px width/height while maintaining aspect ratio (excellent quality-to-size ratio)
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const max_size = 720;

        if (width > height) {
          if (width > max_size) {
            height *= max_size / width;
            width = max_size;
          }
        } else {
          if (height > max_size) {
            width *= max_size / height;
            height = max_size;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          try {
            // High-efficiency JPEG compression to ensure Firestore size is minimized (usually 30-60KB)
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
            setNewArticle(prev => ({ ...prev, imageUrl: compressedDataUrl }));
          } catch (err) {
            console.error('Erro de compressão da imagem:', err);
            setImageError('Não foi possível comprimir a imagem. Tente usar outro ficheiro.');
          }
        }
        setImageUploading(false);
      };
      img.onerror = () => {
        setImageError('Não foi possível carregar a imagem selecionada.');
        setImageUploading(false);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      setImageError('Erro ao ler o ficheiro.');
      setImageUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  // Track real Google authentication
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setIsCheckingAuth(true);
      if (user) {
        const isadmin = await isUserAdmin(user.email);
        if (isadmin) {
          setIsAuthenticated(true);
          setLoginError(null);
        } else {
          setIsAuthenticated(false);
          await signOut(auth);
          setLoginError(
            `A conta Google (${user.email}) não está registada como Administrador. Entre em contacto com o administrador principal para autorizar o seu acesso.`
          );
        }
      } else {
        const isLocalAuth = localStorage.getItem('neuropais_admin_auth') === 'true';
        if (!isLocalAuth) {
          setIsAuthenticated(false);
        }
      }
      setIsCheckingAuth(false);
    });
    return () => unsub();
  }, []);

  // Reload admin data from Firestore on credential changes or render
  useEffect(() => {
    if (isAuthenticated) {
      loadDynamicData();
    }
  }, [isAuthenticated]);

  const loadLocalMockData = () => {
    // 1. Messages
    try {
      const storedMsgs = localStorage.getItem('neuropais_contact_messages');
      if (storedMsgs) {
        setContactMessages(JSON.parse(storedMsgs));
      } else {
        setContactMessages([
          {
            name: 'Maria Adelaide Nzaji',
            email: 'maria.nzaji@gmail.com',
            message: 'Preciso de ajuda urgente no Huambo. O meu genro diz que o menino é teimoso por não olhar nos olhos, mas eu acho que é atraso de fala.',
            dateTime: new Date(Date.now() - 3600000 * 5).toISOString()
          },
          {
            name: 'Carlos Cassule',
            email: 'carlos.cassule@hotmail.com',
            message: 'Gostaria de saber se organizam palestras no Bairro Operário ou Viana para explicar o autismo para os tios.',
            dateTime: new Date(Date.now() - 3600000 * 24).toISOString()
          }
        ]);
      }
    } catch (e) {
      console.error(e);
    }

    // 2. WhatsApp waitlist
    try {
      const storedWait = localStorage.getItem('neuropais_whatsapp_interest_list');
      if (storedWait) {
        setWhatsappWaitlist(JSON.parse(storedWait));
      } else {
        setWhatsappWaitlist([
          { name: 'Bernarda Miguel', phone: '923 111 222', dateTime: new Date(Date.now() - 3600000 * 12).toISOString(), contacted: true },
          { name: 'Domingos Chitumbo', phone: '934 555 666', dateTime: new Date(Date.now() - 3600000 * 48).toISOString() },
          { name: 'Isabel Gouveia', phone: '912 888 777', dateTime: new Date(Date.now() - 3600000 * 72).toISOString() }
        ]);
      }
    } catch (e) {
      console.error(e);
    }

    // 3. Newsletter Subscribers
    try {
      const storedSubs = localStorage.getItem('neuropais_newsletter_emails');
      if (storedSubs) {
        const list: string[] = JSON.parse(storedSubs);
        const parsedSubs: SubscriberItem[] = list.map((email) => ({
          id: email.replace(/[^a-zA-Z0-9]/g, '_'),
          email,
          subscribedAt: new Date().toISOString()
        }));
        setSubscribers(parsedSubs);
      } else {
        setSubscribers([
          { id: 'octavio_queta_gmail', email: 'octavio.queta2025@gmail.com', subscribedAt: new Date(Date.now() - 3600000 * 5).toISOString() },
          { id: 'familia_estimulacao_ao', email: 'familia_estimulacao@ao.example.org', subscribedAt: new Date(Date.now() - 3600000 * 18).toISOString() }
        ]);
      }
    } catch (e) {
      console.error(e);
    }

    setSpecialistEvaluations(DEFAULT_EVALUATIONS);
  };

  const loadDynamicData = async () => {
    // Prevent querying Firestore if we are not signed in to Firebase Auth
    if (!auth.currentUser) {
      loadLocalMockData();
      return;
    }

    // 1. Messages from Firestore
    try {
      const msgs = await fetchContactMessagesRaw();
      setContactMessages(msgs);
    } catch (e) {
      console.error('Erro ao resgatar emails recebidos do Firestore:', e);
    }

    // 2. WhatsApp list from Firestore
    try {
      const wait = await fetchWhatsappWaitlistRaw();
      setWhatsappWaitlist(wait);
    } catch (e) {
      console.error('Erro ao resgatar lista do WhatsApp do Firestore:', e);
    }

    // 3. Newsletter subscribers from Firestore
    try {
      const listSubs = await fetchSubscribersRaw();
      setSubscribers(listSubs);
    } catch (e) {
      console.error('Erro ao resgatar subscritores do Firestore:', e);
    }

    // 4. Specialist evaluations from Firestore
    try {
      const evs = await fetchSpecialistEvaluationsRaw();
      if (evs.length > 0) {
        setSpecialistEvaluations(evs);
      } else {
        setSpecialistEvaluations(DEFAULT_EVALUATIONS);
      }
    } catch (e) {
      console.error('Erro ao resgatar avals de especialistas do Firestore:', e);
      setSpecialistEvaluations(DEFAULT_EVALUATIONS);
    }

    // 5. Admins from Firestore (Only fetched by the Super Admin to prevent list exceptions for general admins)
    if (auth.currentUser?.email === 'octavio.queta2025@gmail.com') {
      try {
        const admins = await fetchAdminsRaw();
        setAdminsList(admins);
      } catch (e) {
        console.error('Erro ao resgatar administradores do Firestore:', e);
      }
    }
  };

  // Google Login handler
  const handleGoogleLogin = async () => {
    if (isGoogleLoggingIn) return;
    setIsGoogleLoggingIn(true);
    setLoginError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        const isadmin = await isUserAdmin(result.user.email);
        if (isadmin) {
          setIsAuthenticated(true);
          setLoginError(null);
        } else {
          setIsAuthenticated(false);
          await signOut(auth);
          setLoginError(
            `A conta Google (${result.user.email}) não está registada como Administrador. Entre em contacto com o administrador principal para autorizar o seu acesso.`
          );
        }
      }
    } catch (err: any) {
      console.error('Erro no login via Google:', err);
      const errMsg = err.message || String(err);
      if (errMsg.includes('popup-blocked') || errMsg.includes('cancelled-popup-request') || errMsg.includes('Pending promise')) {
        setLoginError(
          'O pop-up de login do Google foi bloqueado, fechado ou interrompido. Como a aplicação está a rodar dentro do visualizador (iframe) do AI Studio, deves clicar no botão "Abrir em nova aba" (Open in a new tab) no topo para permitir o funcionamento correto do login social.'
        );
      } else {
        setLoginError(`Falha na autenticação Google: ${errMsg}`);
      }
    } finally {
      setIsGoogleLoggingIn(false);
    }
  };

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().toLowerCase() === 'admin' && password === 'admin123') {
      setIsAuthenticated(true);
      setLoginError(null);
      localStorage.setItem('neuropais_admin_auth', 'true');
    } else {
      setLoginError('Credenciais administrativas incorretas. Tente novamente.');
    }
  };

  // Logout handler
  const handleLogout = async () => {
    setIsAuthenticated(false);
    localStorage.removeItem('neuropais_admin_auth');
    try {
      await signOut(auth);
    } catch (e) {
      console.error('Erro ao sair do Firebase Auth:', e);
    }
  };

  // Add a new administrator email
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminFormError(null);
    setAdminFormSuccess(null);
    if (!newAdminEmail.trim()) return;
    const emailToRegister = newAdminEmail.trim().toLowerCase();
    
    // Regular expression to validate standard emails
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailToRegister)) {
      setAdminFormError('Por favor, introduza um email de administrador válido.');
      return;
    }

    if (adminsList.some(adm => adm.email === emailToRegister) || emailToRegister === 'octavio.queta2025@gmail.com') {
      setAdminFormError('Este email já está registado como administrador.');
      return;
    }

    setIsAddingAdmin(true);
    try {
      const addedBy = auth.currentUser?.email || 'admin';
      await addAdminRaw(emailToRegister, addedBy);
      setNewAdminEmail('');
      setAdminFormSuccess(`Administrador (${emailToRegister}) adicionado com sucesso!`);
      // Reload admins
      const updated = await fetchAdminsRaw();
      setAdminsList(updated);
      setTimeout(() => setAdminFormSuccess(null), 5000);
    } catch (err) {
      console.error('Erro ao adicionar administrador:', err);
      setAdminFormError('Erro ao registar o administrador no Firestore.');
    } finally {
      setIsAddingAdmin(false);
    }
  };

  // Delete an administrator email
  const handleDeleteAdmin = async (email: string) => {
    setAdminFormError(null);
    setAdminFormSuccess(null);
    if (email === 'octavio.queta2025@gmail.com') {
      setAdminFormError('Não é possível remover o administrador principal.');
      return;
    }

    try {
      await deleteAdminRaw(email);
      setConfirmDeleteAdminEmail(null);
      setAdminFormSuccess(`Administrador ${email} removido com sucesso.`);
      // Reload admins
      const updated = await fetchAdminsRaw();
      setAdminsList(updated);
      setTimeout(() => setAdminFormSuccess(null), 5000);
    } catch (err) {
      console.error('Erro ao remover administrador:', err);
      setAdminFormError('Erro ao remover o administrador do Firestore.');
    }
  };

  // Toggle/Certify Professional
  const handleToggleCertificate = async (id: string) => {
    let targetPro: Professional | undefined;
    const updated = professionals.map(pro => {
      if (pro.id === id) {
        targetPro = { ...pro, certified: !pro.certified };
        return targetPro;
      }
      return pro;
    });
    setProfessionals(updated);
    if (targetPro) {
      if (auth.currentUser) {
        try {
          await saveProfessionalRaw(targetPro);
        } catch (err) {
          console.error('Erro no toggle do certificado no Firestore:', err);
        }
      } else {
        try {
          const stored = localStorage.getItem('neuropais_submitted_professionals');
          const customList: Professional[] = stored ? JSON.parse(stored) : [];
          const index = customList.findIndex(pro => pro.id === id);
          if (index !== -1) {
            customList[index].certified = !customList[index].certified;
            localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customList));
          }
        } catch (err) {
          console.error('Erro no toggle do certificado local:', err);
        }
      }
    }
  };

  // Toggle/Approve Professional Visibility
  const handleToggleApproval = async (id: string) => {
    let targetPro: Professional | undefined;
    const updated = professionals.map(pro => {
      if (pro.id === id) {
        const currentApprovedStatus = pro.approved !== false;
        targetPro = { ...pro, approved: !currentApprovedStatus };
        return targetPro;
      }
      return pro;
    });
    setProfessionals(updated);
    if (targetPro) {
      if (auth.currentUser) {
        try {
          await saveProfessionalRaw(targetPro);
        } catch (err) {
          console.error('Erro no toggle da autorizacao no Firestore:', err);
        }
      } else {
        try {
          const stored = localStorage.getItem('neuropais_submitted_professionals');
          const customList: Professional[] = stored ? JSON.parse(stored) : [];
          const index = customList.findIndex(pro => pro.id === id);
          if (index !== -1) {
            const currentApprovedStatus = customList[index].approved !== false;
            customList[index].approved = !currentApprovedStatus;
            localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customList));
          }
        } catch (err) {
          console.error('Erro no toggle da autorizacao local:', err);
        }
      }
    }
  };

  // Toggle/Approve Professional Premium Status
  const handleTogglePremium = async (id: string) => {
    let targetPro: Professional | undefined;
    const updated = professionals.map(pro => {
      if (pro.id === id) {
        const currentPremiumStatus = !!pro.isPremium;
        targetPro = { ...pro, isPremium: !currentPremiumStatus };
        return targetPro;
      }
      return pro;
    });
    setProfessionals(updated);
    if (targetPro) {
      if (auth.currentUser) {
        try {
          await saveProfessionalRaw(targetPro);
        } catch (err) {
          console.error('Erro no toggle do premium no Firestore:', err);
        }
      } else {
        try {
          const stored = localStorage.getItem('neuropais_submitted_professionals');
          const customList: Professional[] = stored ? JSON.parse(stored) : [];
          const index = customList.findIndex(pro => pro.id === id);
          if (index !== -1) {
            const currentPremiumStatus = !!customList[index].isPremium;
            customList[index].isPremium = !currentPremiumStatus;
            localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customList));
          }
        } catch (err) {
          console.error('Erro no toggle do premium local:', err);
        }
      }
    }
  };

  // Save License status and justification notes
  const handleSaveLicenseStatus = async (id: string, status: 'pendente' | 'aprovado' | 'rejeitado' | 'nao_enviado', notes: string) => {
    let targetPro: Professional | undefined;
    const updated = professionals.map(pro => {
      if (pro.id === id) {
        targetPro = { ...pro, licenseStatus: status, licenseNotes: notes };
        return targetPro;
      }
      return pro;
    });
    setProfessionals(updated);
    if (targetPro) {
      if (auth.currentUser) {
        try {
          await saveProfessionalRaw(targetPro);
        } catch (err) {
          console.error('Erro ao guardar status da cedula no Firestore:', err);
        }
      } else {
        try {
          const stored = localStorage.getItem('neuropais_submitted_professionals');
          const customList: Professional[] = stored ? JSON.parse(stored) : [];
          const index = customList.findIndex(pro => pro.id === id);
          if (index !== -1) {
            customList[index].licenseStatus = status;
            customList[index].licenseNotes = notes;
            localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customList));
          }
        } catch (err) {
          console.error('Erro ao guardar status da cedula local:', err);
        }
      }
    }
    setLicenseEditId(null);
  };

  // Save Premium status and update isPremium accordingly!
  const handleSavePremiumStatus = async (id: string, status: 'nenhum' | 'pendente' | 'ativo' | 'recusado', notes: string) => {
    let targetPro: Professional | undefined;
    const isPremiumActive = status === 'ativo'; 
    const updated = professionals.map(pro => {
      if (pro.id === id) {
        targetPro = { 
          ...pro, 
          premiumStatus: status, 
          premiumNotes: notes,
          isPremium: isPremiumActive
        };
        return targetPro;
      }
      return pro;
    });
    setProfessionals(updated);
    if (targetPro) {
      if (auth.currentUser) {
        try {
          await saveProfessionalRaw(targetPro);
        } catch (err) {
          console.error('Erro ao guardar status premium no Firestore:', err);
        }
      } else {
        try {
          const stored = localStorage.getItem('neuropais_submitted_professionals');
          const customList: Professional[] = stored ? JSON.parse(stored) : [];
          const index = customList.findIndex(pro => pro.id === id);
          if (index !== -1) {
            customList[index].premiumStatus = status;
            customList[index].premiumNotes = notes;
            customList[index].isPremium = isPremiumActive;
            localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customList));
          }
        } catch (err) {
          console.error('Erro ao guardar status premium local:', err);
        }
      }
    }
    setPremiumEditId(null);
  };

  // Delete Professional
  const handleDeleteProfessional = async (id: string) => {
    const updated = professionals.filter(pro => pro.id !== id);
    setProfessionals(updated);
    setConfirmDeleteId(null); // Reset confirmation state

    // Track deleted IDs locally to maintain persistence across reloads in iframe/offline testing
    try {
      const storedDeleted = localStorage.getItem('neuropais_deleted_professional_ids');
      const deletedList: string[] = storedDeleted ? JSON.parse(storedDeleted) : [];
      if (!deletedList.includes(id)) {
        localStorage.setItem('neuropais_deleted_professional_ids', JSON.stringify([...deletedList, id]));
      }
    } catch (e) {
      console.error('Erro ao guardar ID eliminado localmente:', e);
    }

    if (auth.currentUser) {
      try {
        await deleteProfessionalRaw(id);
      } catch (err) {
        console.error('Erro ao eliminar profissional do Firestore:', err);
      }
    } else {
      try {
        const stored = localStorage.getItem('neuropais_submitted_professionals');
        const customList: Professional[] = stored ? JSON.parse(stored) : [];
        const customUpdated = customList.filter(pro => pro.id !== id);
        localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customUpdated));
      } catch (err) {
        console.error('Erro ao eliminar profissional local:', err);
      }
    }
  };

  // Submit updated professional details
  const handleEditProSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPro) return;
    if (!editingPro.name || !editingPro.phone || !editingPro.location) {
      alert('Por favor preencha todos os campos obrigatórios.');
      return;
    }

    const finalSpecialty = (editingPro.specialty === 'Outra' || !CLINICAL_SPECIALTIES.includes(editingPro.specialty))
      ? (customSpecialtyEdit.trim() || 'Especialista')
      : editingPro.specialty;
    const initials = editingPro.name.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'P';
    const updatedPro: Professional = {
      ...editingPro,
      specialty: finalSpecialty,
      initials
    };

    const updated = professionals.map(pro => pro.id === updatedPro.id ? updatedPro : pro);
    setProfessionals(updated);

    if (auth.currentUser) {
      try {
        await saveProfessionalRaw(updatedPro);
      } catch (err) {
        console.error('Erro ao editar profissional no Firestore:', err);
      }
    } else {
      try {
        const stored = localStorage.getItem('neuropais_submitted_professionals');
        const customList: Professional[] = stored ? JSON.parse(stored) : [];
        const index = customList.findIndex(pro => pro.id === updatedPro.id);
        if (index !== -1) {
          customList[index] = updatedPro;
        } else {
          customList.push(updatedPro);
        }
        localStorage.setItem('neuropais_submitted_professionals', JSON.stringify(customList));
      } catch (err) {
        console.error('Erro ao editar profissional local:', err);
      }
    }

    setCustomSpecialtyEdit('');
    setEditingPro(null);
  };

  // Manual register of a professional
  const handleAddProSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPro.name || !newPro.phone || !newPro.location) {
      alert('Por favor preencha todos os campos obrigatórios.');
      return;
    }

    const finalSpecialty = newPro.specialty === 'Outra' ? (customSpecialtyNew.trim() || 'Especialista') : newPro.specialty;

    const brandNew: Professional = {
      id: `manual-prof-${Date.now()}`,
      name: newPro.name,
      initials: newPro.name.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'P',
      specialty: finalSpecialty,
      location: newPro.location,
      city: newPro.city,
      phone: newPro.phone,
      email: newPro.email || 'contacto@neuropais.ao',
      certified: newPro.certified,
      notes: newPro.notes,
      approved: true,
      isPremium: newPro.isPremium
    };

    const updated = [brandNew, ...professionals];
    setProfessionals(updated);

    if (auth.currentUser) {
      try {
        await saveProfessionalRaw(brandNew);
      } catch (err) {
        console.error('Erro ao salvar profissional no Firestore:', err);
      }
    } else {
      try {
        const stored = localStorage.getItem('neuropais_submitted_professionals');
        const customList = stored ? JSON.parse(stored) : [];
        localStorage.setItem('neuropais_submitted_professionals', JSON.stringify([brandNew, ...customList]));
      } catch (e) {
        console.error('Erro ao salvar profissional localmente:', e);
      }
    }

    // Clear and Toast
    setCustomSpecialtyNew('');
    setNewPro({
      name: '',
      specialty: 'Terapeuta da Fala',
      city: 'Luanda',
      location: '',
      phone: '',
      email: '',
      notes: '',
      certified: true
    });
    setShowAddProForm(false);
  };

  // Direct actions for message inbox
  const handleDeleteMessage = async (id: string) => {
    const updated = contactMessages.filter(msg => msg.id !== id);
    setContactMessages(updated);
    setConfirmDeleteMsgId(null);
    if (auth.currentUser) {
      try {
        await deleteContactMessageRaw(id);
      } catch (err) {
        console.error('Erro ao eliminar mensagem do Firestore:', err);
      }
    } else {
      try {
        localStorage.setItem('neuropais_contact_messages', JSON.stringify(updated));
      } catch (e) {
        console.error('Erro ao eliminar mensagem localmente:', e);
      }
    }
  };

  const handleUseTemplate = (msgName: string, templateType: 'thanks' | 'info' | 'help') => {
    let text = '';
    if (templateType === 'thanks') {
      text = `Olá ${msgName},\n\nAgradecemos imenso o seu contacto e a sua mensagem de apoio ao NeuroPais Angola. É maravilhoso contar com o vosso carinho nesta missão de inclusão e auxílio a famílias de crianças neurodivergentes.\n\nFicamos inteiramente à vossa disposição!\n\nCom os melhores cumprimentos,\nA Equipa do NeuroPais Angola`;
    } else if (templateType === 'info') {
      text = `Olá ${msgName},\n\nAgradecemos o seu contacto.\n\nO NeuroPais Angola é um portal de recursos e rede de apoio que liga famílias angolanas a médicos, terapeutas e psicólogos certificados.\n\nO preenchimento do formulário de contacto envia os seus dados de forma blindada para o nosso Firestore seguro. Nós, os administradores e directores, respondemos às dúvidas directamente para este endereço de email dentro de 24h a 48h.\n\nFique à vontade para acompanhar os nossos artigos científicos e especialistas registados.\n\nCom muito carinho,\nA Equipa do NeuroPais Angola`;
    } else if (templateType === 'help') {
      text = `Olá ${msgName},\n\nRecebemos o seu reporte de dificuldades técnicas na utilização da nossa plataforma.\n\nPedimos que responda a esta mensagem descrevendo o navegador/dispositivo utilizado ou envie fotos/capturas de ecrã para solucionarmos com a máxima urgência.\n\nCom os melhores cumprimentos,\nSuporte do NeuroPais Angola`;
    }
    setReplyText(text);
  };

  const handleSaveReply = async (id: string) => {
    if (!replyText.trim()) return;
    const replierEmail = auth.currentUser?.email || 'octavio.queta2025@gmail.com';
    const updates = {
      replied: true,
      repliedAt: new Date().toISOString(),
      replyText: replyText,
      repliedBy: replierEmail
    };

    const updated = contactMessages.map(msg => {
      if (msg.id === id) {
        return { ...msg, ...updates };
      }
      return msg;
    });
    setContactMessages(updated);

    if (auth.currentUser) {
      try {
        await updateContactMessageRaw(id, updates);
      } catch (err) {
        console.error('Erro ao atualizar mensagem com resposta no Firestore:', err);
      }
    } else {
      try {
        localStorage.setItem('neuropais_contact_messages', JSON.stringify(updated));
      } catch (e) {
        console.error('Erro ao salvar resposta localmente:', e);
      }
    }

    setReplySuccessMessageId(id);
    setTimeout(() => {
      setReplySuccessMessageId(null);
      setReplyingMessageId(null);
      setReplyText('');
    }, 4500);
  };

  // Direct actions for subscribers
  const handleDeleteSubscriber = async (id: string, email: string) => {
    const updated = subscribers.filter(sub => sub.id !== id);
    setSubscribers(updated);
    setConfirmDeleteSubId(null);
    if (auth.currentUser) {
      try {
        await deleteSubscriberRaw(id);
      } catch (err) {
        console.error('Erro ao eliminar subscritor do Firestore:', err);
      }
    } else {
      try {
        const stored = localStorage.getItem('neuropais_newsletter_emails');
        if (stored) {
          const list: string[] = JSON.parse(stored);
          const filtered = list.filter(e => e.trim().toLowerCase() !== email.trim().toLowerCase());
          localStorage.setItem('neuropais_newsletter_emails', JSON.stringify(filtered));
        }
      } catch (err) {
        console.error('Erro ao eliminar subscritor localmente:', err);
      }
    }
  };

  // WhatsApp waittlist actions
  const handleToggleContactedWaitlist = async (id: string, currentContacted: boolean) => {
    const updated = whatsappWaitlist.map(item => {
      if (item.id === id) {
        return { ...item, contacted: !currentContacted };
      }
      return item;
    });
    setWhatsappWaitlist(updated);
    if (auth.currentUser) {
      try {
        await updateWhatsappWaitlistContactedRaw(id, !currentContacted);
      } catch (err) {
        console.error('Erro ao atualizar contacto da lista de espera do WhatsApp no Firestore:', err);
      }
    } else {
      try {
        localStorage.setItem('neuropais_whatsapp_interest_list', JSON.stringify(updated));
      } catch (e) {
        console.error('Erro ao atualizar status localmente:', e);
      }
    }
  };

  const handleDeleteWaitlistEntry = async (id: string) => {
    const updated = whatsappWaitlist.filter(item => item.id !== id);
    setWhatsappWaitlist(updated);
    setConfirmDeleteWaitId(null);
    if (auth.currentUser) {
      try {
        await deleteWhatsappWaitlistEntryRaw(id);
      } catch (err) {
        console.error('Erro ao eliminar membro do WhatsApp do Firestore:', err);
      }
    } else {
      try {
        localStorage.setItem('neuropais_whatsapp_interest_list', JSON.stringify(updated));
      } catch (e) {
        console.error('Erro ao eliminar membro localmente:', e);
      }
    }
  };

  // Article Publishing Logic
  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArticle.title || !newArticle.author || !newArticle.contentParagraphs) {
      alert('Preencha os campos obrigatórios do artigo.');
      return;
    }

    // Split paragraphs by newline
    const paragraphs = newArticle.contentParagraphs
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const artToAdd: Article = {
      id: `custom-art-${Date.now()}`,
      title: newArticle.title,
      category: newArticle.category,
      excerpt: newArticle.excerpt || paragraphs[0]?.substring(0, 120) + '...',
      content: paragraphs,
      readTime: newArticle.readTime,
      author: newArticle.author,
      angolanContext: newArticle.angolanContext,
      badge: newArticle.badge || undefined,
      imageUrl: newArticle.imageUrl || undefined
    };

    // Update dynamic state
    const updatedArticles = [artToAdd, ...articles];
    setArticles(updatedArticles);

    if (auth.currentUser) {
      try {
        await saveArticleRaw(artToAdd);
      } catch (err) {
        console.error('Erro ao salvar artigo no Firestore:', err);
      }
    } else {
      try {
        const stored = localStorage.getItem('neuropais_custom_articles');
        const customList = stored ? JSON.parse(stored) : [];
        localStorage.setItem('neuropais_custom_articles', JSON.stringify([artToAdd, ...customList]));
      } catch (err) {
        console.error('Erro ao salvar artigo localmente:', err);
      }
    }

    setArticleSuccess(true);
    // Clear Form
    setNewArticle({
      title: '',
      category: 'Estimulação',
      excerpt: '',
      author: '',
      angolanContext: 'Especialmente adaptado ao quotidiano familiar em Angola.',
      contentParagraphs: '',
      readTime: '5 min',
      badge: 'Novo',
      imageUrl: ''
    });

    setTimeout(() => {
      setArticleSuccess(false);
    }, 4000);
  };

  // Remove Article
  const handleDeleteArticle = async (id: string) => {
    const updated = articles.filter(art => art.id !== id);
    setArticles(updated);
    setConfirmDeleteArtId(null);

    if (auth.currentUser) {
      try {
        await deleteArticleRaw(id);
      } catch (err) {
        console.error('Erro ao eliminar artigo do Firestore:', err);
      }
    } else {
      try {
        const stored = localStorage.getItem('neuropais_custom_articles');
        const customList: Article[] = stored ? JSON.parse(stored) : [];
        const customUpdated = customList.filter(art => art.id !== id);
        localStorage.setItem('neuropais_custom_articles', JSON.stringify(customUpdated));
      } catch (err) {
        console.error('Erro ao eliminar artigo localmente:', err);
      }
    }
  };

  // Filtering professionals
  const filteredPros = professionals.filter(pro => {
    const matchesCity = cityFilter === 'Todas' || pro.city === cityFilter;
    const matchesSearch = pro.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          pro.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          pro.notes?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCity && matchesSearch;
  });

  // Render Login state if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="py-20 max-w-7xl mx-auto px-4 flex justify-center items-center" id="admin-login-view">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-[#EBE6DD] shadow-xl text-center space-y-6 animate-fade-in relative z-10">
          <div className="h-14 w-14 bg-[#1e3f20]/10 rounded-2xl flex items-center justify-center text-[#1e3f20] mx-auto">
            <ShieldAlert size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold font-display text-[#1e3f20] tracking-tight">Área Administrativa</h2>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-mono">Controlo Seguro NeurorPais</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 block">Utilizador *</label>
              <input
                type="text"
                required
                placeholder="Ex: admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full text-xs md:text-sm bg-[#FAF8F5] border border-gray-200 focus:border-[#7bb896] rounded-xl p-3 focus:outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 block">Senha de Acesso *</label>
              <input
                type="password"
                required
                placeholder="Introduza a sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-xs md:text-sm bg-[#FAF8F5] border border-gray-200 focus:border-[#7bb896] rounded-xl p-3 focus:outline-none transition-all"
              />
            </div>

            {loginError && (
              <div className="text-center bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 leading-relaxed">
                <AlertCircle size={14} className="shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-[#1e3f20] hover:bg-[#2f563d] text-white font-bold text-xs md:text-sm rounded-xl shadow cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
            >
              Autenticar Administrador
            </button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink mx-4 text-gray-400 text-[10px] uppercase tracking-widest font-mono">ou</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <button
              type="button"
              disabled={isGoogleLoggingIn}
              onClick={handleGoogleLogin}
              className={`w-full py-3 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold text-xs md:text-sm rounded-xl shadow cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 ${isGoogleLoggingIn ? 'opacity-55 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
            >
              {isGoogleLoggingIn ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>A autenticar via Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114A5.99 5.99 0 0 1 8 12.527a5.99 5.99 0 0 1 5.99-5.991c1.554 0 2.964.59 4.045 1.56l3.12-3.12C19.294 3.201 16.8 2 13.991 2 8.196 2 3.5 6.696 3.5 12.527c0 5.83 4.696 10.527 10.491 10.527 5.76 0 10.155-4.043 10.155-9.827 0-.584-.047-1.167-.145-1.741H12.24Z"/>
                  </svg>
                  <span>Entrar com o Google</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <section className="animate-fade-in py-8 max-w-7xl mx-auto px-4 md:px-8 space-y-8" id="admin-panel-view">
      
      {/* Admin Panel Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 bg-[#1e3f20] rounded-2xl flex items-center justify-center text-white">
            <ShieldAlert size={24} />
          </div>
          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896]">Painel do Administrador</span>
            <h2 className="text-2xl font-bold font-display text-[#1e3f20] tracking-tight">Área de Controlo da Mesa de Trabalho</h2>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-700 hover:text-white border border-red-200 hover:bg-red-700 rounded-xl transition-all duration-200 cursor-pointer"
        >
          <LogOut size={14} />
          <span>Sair Sessão</span>
        </button>
      </div>

      {/* Admin Navigation System */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#EBE6DD] pb-2">
        <button
          onClick={() => setAdminTab('overview')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'overview' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Visão Geral
        </button>
        <button
          onClick={() => setAdminTab('professionals')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'professionals' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Mapeamento & Sugestões ({professionals.length})
        </button>
        <button
          onClick={() => setAdminTab('whatsapp')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'whatsapp' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Lista do WhatsApp ({whatsappWaitlist.length})
        </button>
        <button
          onClick={() => setAdminTab('messages')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'messages' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Caixa de Entrada ({contactMessages.length})
        </button>
        <button
          onClick={() => setAdminTab('articles')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'articles' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Escrever Novo Artigo ({articles.length})
        </button>
        <button
          onClick={() => setAdminTab('subscribers')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'subscribers' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Subscritores Newsletter ({subscribers.length})
        </button>
        <button
          onClick={() => setAdminTab('admins')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'admins' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Gestão de Admins ({adminsList.length + 1})
        </button>
        <button
          onClick={() => setAdminTab('slideshow')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'slideshow' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          Slides de Destaques ({heroSlides.length})
        </button>
        <button
          onClick={() => setAdminTab('metrics')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${adminTab === 'metrics' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          📈 Métricas & Projeções Financeiras
        </button>
        <button
          onClick={() => setAdminTab('licensing')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${adminTab === 'licensing' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          <Award size={14} />
          <span>Verificação de Carteiras</span>
          {professionals.filter(p => p.licenseStatus === 'pendente').length > 0 && (
            <span className="bg-amber-500 text-white font-bold text-[10px] h-4.5 w-4.5 rounded-full flex items-center justify-center animate-pulse">
              {professionals.filter(p => p.licenseStatus === 'pendente').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setAdminTab('subscriptions')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${adminTab === 'subscriptions' ? 'bg-[#bf9d60] text-white shadow' : 'text-gray-650 hover:bg-white hover:text-[#bf9d60]'}`}
        >
          <Crown size={14} className="fill-current" />
          <span>Gestão de Pagamentos Pendentes ({professionals.filter(p => p.premiumStatus && p.premiumStatus !== 'nenhum').length})</span>
          {professionals.filter(p => p.premiumStatus === 'pendente').length > 0 && (
            <span className="bg-amber-600 text-white font-bold text-[10px] h-4.5 w-4.5 rounded-full flex items-center justify-center animate-pulse">
              {professionals.filter(p => p.premiumStatus === 'pendente').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setAdminTab('evaluations')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${adminTab === 'evaluations' ? 'bg-[#1e3f20] text-[#FAF8F5] shadow' : 'text-gray-600 hover:bg-white hover:text-[#1e3f20]'}`}
        >
          <Award size={14} />
          <span>Avals e Avaliações ({specialistEvaluations.length})</span>
          {specialistEvaluations.filter(e => !e.approved).length > 0 && (
            <span className="bg-amber-500 text-white font-bold text-[10px] h-4.5 w-4.5 rounded-full flex items-center justify-center animate-pulse">
              {specialistEvaluations.filter(e => !e.approved).length}
            </span>
          )}
        </button>
      </div>

      {/* SUB-TAB 1: OVERVIEW */}
      {adminTab === 'overview' && (
        <div className="space-y-6 animate-fade-in" id="panel-tab-overview">
          
          {/* Bento stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            
            <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-3">
              <div className="h-10 w-10 bg-[#1e3f20]/10 text-[#1e3f20] rounded-xl flex items-center justify-center">
                <Users size={20} />
              </div>
              <div>
                <span className="text-2xl font-bold text-[#1e3f20]">{professionals.length}</span>
                <span className="text-xs text-gray-500 block">Especialistas</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono">Diretório de profissionais</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-3">
              <div className="h-10 w-10 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center">
                <Award size={20} />
              </div>
              <div>
                <span className="text-2xl font-bold text-emerald-800">{professionals.filter(p => p.certified).length}</span>
                <span className="text-xs text-gray-500 block">Certificados</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono">Selo verificado</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-3">
              <div className="h-10 w-10 bg-amber-100 text-amber-800 rounded-xl flex items-center justify-center">
                <MessagesSquare size={20} />
              </div>
              <div>
                <span className="text-2xl font-bold text-amber-800">
                  {whatsappWaitlist.filter(i => !i.contacted).length}
                </span>
                <span className="text-xs text-gray-500 block">No WhatsApp</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono">Pendentes de contacto</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-3">
              <div className="h-10 w-10 bg-indigo-100 text-indigo-800 rounded-xl flex items-center justify-center">
                <Mail size={20} />
              </div>
              <div>
                <span className="text-2xl font-bold text-indigo-800">{contactMessages.length}</span>
                <span className="text-xs text-gray-500 block">Mensagens</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono">Correio de dúvidas de pais</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-3">
              <div className="h-10 w-10 bg-teal-100 text-teal-800 rounded-xl flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <div>
                <span className="text-2xl font-bold text-teal-800">{subscribers.length}</span>
                <span className="text-xs text-gray-500 block">Subscritores</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono">Lista do Boletim Geral</p>
            </div>

          </div>

          {/* Quick instructions / Status panel */}
          <div className="bg-[#FAF5EF] p-8 rounded-3xl border border-[#EBE6DD] space-y-4">
            <h3 className="text-lg font-bold text-[#1e3f20] flex items-center gap-1.5 font-display">
              <Sparkles size={18} className="text-[#7bb896]" />
              <span>Instruções da Mesa de Coordenação</span>
            </h3>
            <div className="text-xs md:text-sm text-gray-650 leading-relaxed space-y-3">
              <p>
                Como administrador da plataforma <strong>NeuroPais Angola</strong>, a sua principal missão é apoiar a triagem comunitária e mapear profissionais empáticos para cuidar dos mais novos.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Mapeamento:</strong> Reveja as indicações sugeridas voluntariamente por pais sob a aba de Especialistas. Aprove novas inscrições concedendo-lhes o selo <span className="bg-[#1e3f20]/10 text-[#1e3f20] px-1 rounded font-semibold inline-block">Certificado</span> para que figurem no diretório.</li>
                <li><strong>Mensagens de Contacto:</strong> Leia atentamente as preocupações pessoais enviadas. São histórias de mães e cuidadoras que requerem paciência e encaminhamento para terapeutas credenciados.</li>
                <li><strong>WhatsApp:</strong> A lista de espera sincroniza parentes de todas as províncias de Angola interessados em partilhar apoio mútuo a nível nacional. Entre em contacto pelo telefone e marque como contactado assim que os orientar.</li>
                <li><strong>Publicações:</strong> Escreva novos conselhos pedagógicos no Blog do formulário. Os seus novos artigos tornam-se disponíveis de forma dinâmica às famílias no mesmo instante!</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PROFESSIONALS & SUGGESTIONS */}
      {adminTab === 'professionals' && (
        <div className="space-y-6 animate-fade-in" id="panel-tab-professionals">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#1e3f20] font-display">Especialistas Mapeados no Diretório</h3>
              <p className="text-xs text-gray-500">Adicione novos perfis, aprove sugestões de cuidadores e retire perfis inativos.</p>
            </div>
            
            <button
              onClick={() => setShowAddProForm(!showAddProForm)}
              className="px-5 py-2.5 bg-[#1e3f20] hover:bg-[#2f563d] text-white rounded-xl text-xs font-bold leading-none flex items-center gap-2 transition-transform duration-200 cursor-pointer shadow-sm hover:-translate-y-0.5"
            >
              <Plus size={16} />
              <span>Inserir Especialista Manualmente</span>
            </button>
          </div>

          {/* Form manual insert - expandable collapse */}
          {showAddProForm && (
            <form onSubmit={handleAddProSubmit} className="bg-[#FAF5EF] p-6 rounded-3xl border border-[#EBE6DD] space-y-4 text-left animate-slide-down">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-sm font-bold text-[#1e3f20]">Novo Perfil Profissional</span>
                <button type="button" onClick={() => setShowAddProForm(false)} className="text-xs text-gray-500 hover:text-red-700">✕ Cancelar</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Nome do Terapeuta / Clínica *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Dra. Adelaide Cassoma"
                    value={newPro.name}
                    onChange={(e) => setNewPro({ ...newPro, name: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Especialidade Clínica *</label>
                  <select
                    value={newPro.specialty}
                    onChange={(e) => setNewPro({ ...newPro, specialty: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {CLINICAL_SPECIALTIES.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                    <option value="Outra">Outra (Especificar...)</option>
                  </select>
                  
                  {newPro.specialty === 'Outra' && (
                    <div className="mt-2 text-left animate-slide-down">
                      <input
                        type="text"
                        required
                        placeholder="Especifique a Especialidade (Ex: Psicomotricista)"
                        value={customSpecialtyNew}
                        onChange={(e) => setCustomSpecialtyNew(e.target.value)}
                        className="w-full text-xs bg-[#FAF5EF] focus:bg-white border-2 border-[#1e3f20] rounded-xl p-2.5 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Província *</label>
                  <select
                    value={newPro.city}
                    onChange={(e) => setNewPro({ ...newPro, city: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {ANGOLA_PROVINCES.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Bairro / Localização Exata *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Maianga, Rua Direta de Celas"
                    value={newPro.location}
                    onChange={(e) => setNewPro({ ...newPro, location: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Contacto de Telefone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: +244 923 000 000"
                    value={newPro.phone}
                    onChange={(e) => setNewPro({ ...newPro, phone: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Email de Contacto</label>
                  <input
                    type="email"
                    placeholder="Ex: clinica@exemplo.ao"
                    value={newPro.email}
                    onChange={(e) => setNewPro({ ...newPro, email: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Notas de Observação / Horários / Recomendações</label>
                <textarea
                  rows={3}
                  placeholder="Escreva breve resumo sobre os pilares clínicos e se aceita agendamentos aos sábados..."
                  value={newPro.notes}
                  onChange={(e) => setNewPro({ ...newPro, notes: e.target.value })}
                  className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                ></textarea>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="certified-checkbox"
                    checked={newPro.certified}
                    onChange={(e) => setNewPro({ ...newPro, certified: e.target.checked })}
                    className="h-4 w-4 text-[#1e3f20] border-gray-300 rounded focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="certified-checkbox" className="text-xs text-gray-700 font-medium select-none cursor-pointer">
                    Implantar Selo de Aprovação Verificado NeuroPais Angola
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="premium-checkbox"
                    checked={newPro.isPremium}
                    onChange={(e) => setNewPro({ ...newPro, isPremium: e.target.checked })}
                    className="h-4 w-4 text-amber-500 border-gray-200 rounded focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="premium-checkbox" className="text-xs text-amber-805 font-bold select-none cursor-pointer flex items-center gap-1">
                    <Crown size={12} className="text-amber-500 fill-amber-500" />
                    <span>Habilitar Categoria Premium (Destaque Dourado)</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="py-3 px-6 bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold rounded-xl shadow transition"
              >
                Gravar Especialista na Base de Dados
              </button>
            </form>
          )}

          {/* Edit form - expandable collapse */}
          {editingPro && (
            <form onSubmit={handleEditProSubmit} className="bg-[#FAF5EF] p-6 rounded-3xl border-2 border-[#1e3f20] space-y-4 text-left animate-slide-down scroll-mt-6 hover:shadow-md transition-shadow" id="edit-pro-form">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="p-1 px-2.5 bg-[#1e3f20] text-white text-[10px] font-bold rounded-md leading-none uppercase tracking-wider">Modo Edição</span>
                  <span className="text-sm font-bold text-[#1e3f20]">Editar Perfil de "{editingPro.name}"</span>
                </div>
                <button type="button" onClick={() => setEditingPro(null)} className="text-xs text-gray-500 hover:text-red-700 cursor-pointer font-bold">✕ Cancelar</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Nome do Terapeuta / Clínica *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Dra. Adelaide Cassoma"
                    value={editingPro.name}
                    onChange={(e) => setEditingPro({ ...editingPro, name: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Especialidade Clínica *</label>
                  <select
                    value={CLINICAL_SPECIALTIES.includes(editingPro.specialty) ? editingPro.specialty : "Outra"}
                    onChange={(e) => setEditingPro({ ...editingPro, specialty: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {CLINICAL_SPECIALTIES.map(spec => (
                      <option key={spec} value={spec}>{spec}</option>
                    ))}
                    <option value="Outra">Outra (Especificar...)</option>
                  </select>
                  
                  {(editingPro.specialty === 'Outra' || !CLINICAL_SPECIALTIES.includes(editingPro.specialty)) && (
                    <div className="mt-2 text-left animate-slide-down">
                      <input
                        type="text"
                        required
                        placeholder="Especifique a Especialidade (Ex: Psicomotricista)"
                        value={customSpecialtyEdit}
                        onChange={(e) => setCustomSpecialtyEdit(e.target.value)}
                        className="w-full text-xs bg-[#FAF5EF] focus:bg-white border-2 border-[#1e3f20] rounded-xl p-2.5 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Província *</label>
                  <select
                    value={editingPro.city}
                    onChange={(e) => setEditingPro({ ...editingPro, city: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    {ANGOLA_PROVINCES.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Bairro / Localização Exata *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Maianga, Rua Direta de Celas"
                    value={editingPro.location}
                    onChange={(e) => setEditingPro({ ...editingPro, location: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Contacto de Telefone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: +244 923 000 000"
                    value={editingPro.phone}
                    onChange={(e) => setEditingPro({ ...editingPro, phone: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Email de Contacto</label>
                  <input
                    type="email"
                    placeholder="Ex: clinica@exemplo.ao"
                    value={editingPro.email}
                    onChange={(e) => setEditingPro({ ...editingPro, email: e.target.value })}
                    className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Notas de Observação / Horários / Recomendações</label>
                <textarea
                  rows={3}
                  placeholder="Escreva breve resumo sobre os pilares clínicos e se aceita agendamentos aos sábados..."
                  value={editingPro.notes || ''}
                  onChange={(e) => setEditingPro({ ...editingPro, notes: e.target.value })}
                  className="w-full text-xs bg-white border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none"
                ></textarea>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="edit-certified-checkbox"
                    checked={editingPro.certified}
                    onChange={(e) => setEditingPro({ ...editingPro, certified: e.target.checked })}
                    className="h-4 w-4 text-[#1e3f20] border-gray-300 rounded focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="edit-certified-checkbox" className="text-xs text-gray-700 font-medium select-none cursor-pointer">
                    Implantar Selo de Aprovação Verificado NeuroPais Angola
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="edit-premium-checkbox"
                    checked={editingPro.isPremium || false}
                    onChange={(e) => setEditingPro({ ...editingPro, isPremium: e.target.checked })}
                    className="h-4 w-4 text-amber-500 border-gray-300 rounded focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="edit-premium-checkbox" className="text-xs text-amber-805 font-bold select-none cursor-pointer flex items-center gap-1">
                    <Crown size={12} className="text-amber-500 fill-amber-500" />
                    <span>Habilitar Categoria Premium (Destaque Dourado)</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="py-2.5 px-6 bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold rounded-xl shadow transition cursor-pointer hover:-translate-y-0.5 duration-200"
                >
                  Salvar Alterações
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPro(null)}
                  className="py-2.5 px-6 bg-gray-150 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {/* Filters shelf */}
          <div className="bg-white p-4 rounded-2xl border border-gray-150 flex flex-wrap gap-4 items-center">
            <div className="flex bg-gray-150 rounded-xl p-2 text-xs items-center gap-1.5 flex-grow max-w-sm">
              <Search size={16} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Filtrar especialistas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none focus:outline-none text-xs w-full"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Província:</span>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="text-xs bg-gray-50 border border-gray-200 rounded-xl p-1.5 focus:outline-none cursor-pointer"
              >
                <option value="Todas">Todas</option>
                {ANGOLA_PROVINCES.map(prov => (
                  <option key={prov} value={prov}>{prov}</option>
                ))}
              </select>
            </div>
          </div>

          {/* List Specialists grid mapping */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPros.map((pro) => (
              <div
                key={pro.id}
                className="bg-white p-5 rounded-3xl border border-gray-150 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-10 w-10 bg-[#FAF5EF] text-[#1e3f20] border border-[#EBE6DD] rounded-xl flex items-center justify-center font-bold">
                        {pro.initials}
                      </div>
                      <div>
                        <h4 className="font-bold text-[#1e3f20] leading-none text-sm md:text-base">{pro.name}</h4>
                        <span className="text-[11px] text-gray-400 font-mono inline-block mt-0.5">{pro.specialty}</span>
                      </div>
                    </div>

                    {/* Badges for Certified & Approval */}
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <button
                        onClick={() => handleTogglePremium(pro.id)}
                        className={`text-[10px] py-1 px-2.5 rounded-full font-bold flex items-center gap-1 leading-none ${pro.isPremium ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-gray-50 text-gray-400 border border-gray-200'}`}
                        title="Clique para alternar o status Premium"
                        type="button"
                      >
                        <Crown size={10} className={pro.isPremium ? 'fill-amber-600 text-amber-600' : 'text-gray-400'} />
                        <span>{pro.isPremium ? 'Membro Premium' : 'Upgrade Premium'}</span>
                      </button>

                      <button
                        onClick={() => handleToggleCertificate(pro.id)}
                        className={`text-[10px] py-1 px-2.5 rounded-full font-bold flex items-center gap-1 leading-none ${pro.certified ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' : 'bg-red-50 text-red-800 border border-red-150'}`}
                        title="Clique para alternar o selo verificado"
                        type="button"
                      >
                        {pro.certified ? <Award size={10} className="stroke-[2.5]" /> : <AlertCircle size={10} />}
                        <span>{pro.certified ? 'Certificado' : 'Não Certificado'}</span>
                      </button>

                      <button
                        onClick={() => handleToggleApproval(pro.id)}
                        className={`text-[10px] py-1 px-2.5 rounded-full font-bold flex items-center gap-1 leading-none ${pro.approved !== false ? 'bg-[#FAF5EF] text-[#1e3f20] border border-[#EBE6DD]' : 'bg-amber-50 text-amber-800 border border-amber-150'}`}
                        title="Clique para alternar se o especialista aparece no site"
                        type="button"
                      >
                        {pro.approved !== false ? <Eye size={10} /> : <EyeOff size={10} />}
                        <span>{pro.approved !== false ? 'Autorizado' : 'Aguardando Aprovação'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1 bg-[#FAF8F5] p-3 rounded-2xl text-xs text-gray-600">
                    <p className="flex items-start gap-1">
                      <MapPin size={12} className="text-gray-400 shrink-0 mt-0.5" />
                      <span>{pro.location}, <strong>{pro.city}</strong></span>
                    </p>
                    <p className="flex items-center gap-1">
                      <Phone size={12} className="text-gray-400 shrink-0" />
                      <span>{pro.phone}</span>
                    </p>
                    <p className="flex items-center gap-1">
                      <Mail size={12} className="text-gray-400 shrink-0" />
                      <span>{pro.email}</span>
                    </p>
                  </div>

                  {pro.notes && (
                    <p className="text-xs text-gray-500 italic px-1 line-clamp-3">" {pro.notes} "</p>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-100 mt-4 flex justify-between items-center text-xs gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => handleToggleApproval(pro.id)}
                      className="text-[#1e3f20] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {pro.approved !== false ? <EyeOff size={11} className="text-amber-700 font-bold" /> : <Eye size={11} className="text-teal-700 font-bold" />}
                      <span>{pro.approved !== false ? 'Ocultar' : 'Autorizar'}</span>
                    </button>

                    <span className="text-gray-300">|</span>

                    <button
                      onClick={() => handleToggleCertificate(pro.id)}
                      className="text-[#1e3f20] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {pro.certified ? <X size={11} /> : <Check size={11} />}
                      <span>{pro.certified ? 'Remover Selo' : 'Selo Verificado'}</span>
                    </button>

                    <span className="text-gray-300">|</span>

                    <button
                      onClick={() => handleTogglePremium(pro.id)}
                      className="text-[#1e3f20] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Crown size={11} className={`${pro.isPremium ? 'text-amber-500 fill-amber-500' : 'text-gray-400'}`} />
                      <span className={pro.isPremium ? "text-amber-800" : "text-gray-600"}>{pro.isPremium ? 'Remover Premium' : 'Tornar Premium'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const isKnownSpec = CLINICAL_SPECIALTIES.includes(pro.specialty);
                        setEditingPro(pro);
                        setCustomSpecialtyEdit(isKnownSpec ? '' : pro.specialty);
                        setShowAddProForm(false);
                        setTimeout(() => {
                          const formEl = document.getElementById('edit-pro-form');
                          if (formEl) {
                            formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }, 50);
                      }}
                      className="text-blue-700 hover:text-blue-900 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil size={11} />
                      <span>Editar</span>
                    </button>

                    {confirmDeleteId === pro.id ? (
                      <div className="flex items-center gap-1.5 bg-red-50 p-1 rounded-lg border border-red-100">
                        <span className="text-[10px] text-red-800 font-bold">Apagar?</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteProfessional(pro.id)}
                          className="bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors duration-200"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors duration-200"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(pro.id)}
                        className="text-red-700 hover:text-red-900 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={12} />
                        <span>Eliminar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredPros.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-400 bg-white border border-[#EBE6DD] rounded-3xl">
                Nenhum profissional encontrado com os filtros atuais.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: WHATSAPP WAITING LIST */}
      {adminTab === 'whatsapp' && (
        <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4 animate-fade-in" id="panel-tab-whatsapp">
          <div>
            <h3 className="text-lg font-bold text-[#1e3f20] font-display">Utilizadores Registados na Comunidade WhatsApp</h3>
            <p className="text-xs text-gray-500">Lista de espera para grupos de acolhimento parental por telemóvel em Angola.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-[#EBE6DD] bg-[#FAF8F5] text-gray-500 font-mono text-xs">
                  <th className="p-3">Nome do Encarregado</th>
                  <th className="p-3">Telemóvel WhatsApp</th>
                  <th className="p-3">Data de Entrada</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Ações de Resolução</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {whatsappWaitlist.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-700">{item.name}</td>
                    <td className="p-3 font-mono">
                      <a
                        href={`https://wa.me/${item.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        className="text-emerald-800 hover:underline inline-flex items-center gap-1"
                      >
                        <Phone size={12} />
                        <span>{item.phone}</span>
                        <ExternalLink size={10} className="opacity-60" />
                      </a>
                    </td>
                    <td className="p-3 text-gray-500">
                      {new Date(item.dateTime).toLocaleDateString('pt-AO')} às {new Date(item.dateTime).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 text-[10px] font-semibold leading-none rounded-full inline-block ${item.contacted ? 'bg-[#1e3f20]/10 text-[#1e3f20]' : 'bg-red-50 text-red-800'}`}>
                        {item.contacted ? 'Sinalizado / Contactado' : 'Por Contactar'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleToggleContactedWaitlist(item.id || '', !!item.contacted)}
                        className="text-emerald-800 font-semibold hover:underline"
                      >
                        {item.contacted ? 'Marcar Pendente' : 'Marcar Resolvido'}
                      </button>
                      {confirmDeleteWaitId === item.id ? (
                        <span className="inline-flex items-center gap-1 bg-red-50 p-1 rounded border border-red-100 ml-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteWaitlistEntry(item.id || '')}
                            className="text-red-600 hover:text-red-700 font-bold text-xs cursor-pointer"
                          >
                            Sim
                          </button>
                          <span className="text-gray-300">|</span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteWaitId(null)}
                            className="text-gray-500 hover:text-gray-600 font-medium text-xs cursor-pointer"
                          >
                            Não
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteWaitId(item.id || '')}
                          className="text-red-700 hover:text-red-900 font-bold ml-2 cursor-pointer"
                        >
                          Eliminar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {whatsappWaitlist.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">Nenhum interesse registado para a lista do WhatsApp.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: RECEIVED EMAILS / MESSAGES */}
      {adminTab === 'messages' && (
        <div className="space-y-6 animate-fade-in" id="panel-tab-messages">
          <div>
            <h3 className="text-lg font-bold text-[#1e3f20] font-display">Mensagens dos Encarregados de Educação</h3>
            <p className="text-xs text-gray-500">Mensagens enviadas pelo formulário seguro de apoio direto na aba Sobre Nós.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contactMessages.map((msg, idx) => {
              const isReplying = replyingMessageId === msg.id;
              const hasReplied = msg.replied;
              
              return (
                <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-150 flex flex-col justify-between space-y-4 text-left">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-[#1e3f20]">{msg.name}</h4>
                          {hasReplied && (
                            <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-200/55">
                              <CheckCircle size={8} className="text-emerald-600" />
                              Respondido
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">{msg.email}</p>
                      </div>
                      <span className="text-[10px] font-mono text-gray-400">
                        {new Date(msg.dateTime).toLocaleDateString('pt-AO')}
                      </span>
                    </div>
                    
                    <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-650 leading-relaxed italic border border-gray-100">
                      "{msg.message}"
                    </div>

                    {/* Pre-existing reply display history */}
                    {hasReplied && !isReplying && (
                      <div className="p-3 bg-emerald-50/20 rounded-2xl border border-emerald-100/50 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-[10px] text-[#1e3f20] font-bold">
                          <span>Histórico de Resposta:</span>
                          <span className="text-[9px] text-gray-400 font-mono">
                            Por: {msg.repliedBy === 'octavio.queta2025@gmail.com' ? 'Super Admin' : msg.repliedBy?.split('@')[0]}
                          </span>
                        </div>
                        <p className="text-gray-600 leading-relaxed text-[10px] whitespace-pre-wrap font-sans italic bg-white/70 p-2.5 rounded-xl border border-emerald-50">
                          "{msg.replyText}"
                        </p>
                        <p className="text-[8px] text-gray-400 text-right">
                          Gravado em: {msg.repliedAt ? new Date(msg.repliedAt).toLocaleString('pt-AO') : ''}
                        </p>
                      </div>
                    )}

                    {/* Inline Composer Panel */}
                    {isReplying && (
                      <div className="mt-4 p-4 bg-[#FAF5EF]/90 rounded-2xl border border-[#d5c0a3]/40 space-y-3 animate-fade-in text-left">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-[#1e3f20]">Rascunho de E-mail de Resposta</span>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingMessageId(null);
                              setReplyText('');
                            }}
                            className="text-gray-400 hover:text-gray-600 cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        </div>

                        {/* Quick Templates Selector */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-gray-500 block">Deseja usar um modelo rápido?</span>
                          <div className="flex flex-wrap gap-1">
                            <button
                              type="button"
                              onClick={() => handleUseTemplate(msg.name, 'thanks')}
                              className="text-[9px] bg-white border border-gray-200 hover:border-[#7bb896] hover:bg-[#7bb896]/5 text-gray-650 px-2 py-1 rounded-lg cursor-pointer transition-all"
                            >
                              ✍️ Agradecimento
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUseTemplate(msg.name, 'info')}
                              className="text-[9px] bg-white border border-gray-200 hover:border-[#7bb896] hover:bg-[#7bb896]/5 text-gray-650 px-2 py-1 rounded-lg cursor-pointer transition-all"
                            >
                              📘 Info Geral Site
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUseTemplate(msg.name, 'help')}
                              className="text-[9px] bg-white border border-gray-200 hover:border-[#7bb896] hover:bg-[#7bb896]/5 text-gray-650 px-2 py-1 rounded-lg cursor-pointer transition-all"
                            >
                              🛠️ Apoio Técnico
                            </button>
                          </div>
                        </div>

                        {/* Text Draft Area */}
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">Assunto:</label>
                          <input
                            type="text"
                            value={replySubject}
                            onChange={(e) => setReplySubject(e.target.value)}
                            className="w-full text-xs bg-white border border-gray-200 rounded-lg p-1.5 focus:outline-none focus:border-[#7bb896]"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-gray-500 block">Conteúdo da Mensagem:</label>
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            rows={6}
                            placeholder="Escreva a resposta personalizada aqui..."
                            className="w-full text-xs bg-white border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-[#7bb896] font-sans leading-relaxed text-gray-700"
                          />
                        </div>

                        {/* INFO PARA ENVIO DE EMAIL */}
                        <div className="bg-[#FAF5EF] p-4 rounded-2xl border border-amber-200 text-xs space-y-2 animate-fade-in text-left">
                          <div className="font-bold flex items-center gap-1.5 text-amber-950">
                            <span className="flex h-2 w-2 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                            </span>
                            <span>Como funciona o envio?</span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-gray-650">
                            Para a sua total privacidade e segurança, o site do NeuroPais Angola não faz disparos automáticos de e-mails de servidores anónimos. Em vez disso, propomos o envio direto e seguro do seu próprio domínio.
                          </p>
                          <div className="bg-white/95 p-3 rounded-xl border border-amber-100 space-y-2 text-[11px] text-gray-700 leading-relaxed">
                            <p className="font-bold text-gray-800">💡 Guias de Envio Prático:</p>
                            <ul className="list-disc pl-4 space-y-1.5 text-gray-600">
                              <li><strong>Opção A (Atalho Mailto):</strong> O botão "<em>Abrir Cliente de E-mail</em>" abaixo tenta abrir automaticamente a sua app local (Outlook, Apple Mail, etc.). <strong>Atenção:</strong> Se estiver a testar num browser dentro do estúdio AI (iframe), este atalho é bloqueado pelo próprio navegador por razões de segurança. Além disso, lembre-se que <strong>terá de clicar em "Enviar"</strong> no seu próprio e-mail!</li>
                              <li><strong>Opção B (Cópia Direta - 100% Garantida):</strong> Se a app não abrir ou se preferir usar webmail (ex: aceder manualmente no Gmail), use o assistente de cópia abaixo para colar os dados diretamente na sua caixa de saída e clique em "<em>Apenas Gravar na BD</em>" após enviar.</li>
                            </ul>
                          </div>
                        </div>

                        {/* MANUAL COPY HELPER (100% GARANTIDO) */}
                        <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-150 space-y-2.5 text-left">
                          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Assistente de Cópia Manual</span>
                          
                          <div className="grid grid-cols-1 gap-2">
                            {/* Copy Recipient Email */}
                            <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-gray-100 text-[11px] gap-2">
                              <span className="text-gray-600 font-medium font-mono text-[10px] truncate"><strong>Para:</strong> {msg.email}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.email);
                                  setCopyEmailFeedbackId(msg.id || null);
                                  setTimeout(() => setCopyEmailFeedbackId(null), 2000);
                                }}
                                className="text-xs text-[#1e3f20] hover:text-[#2c5332] font-semibold cursor-pointer py-1 px-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-1 transition-colors shrink-0"
                              >
                                {copyEmailFeedbackId === msg.id ? (
                                  <>
                                    <Check size={11} className="text-green-600" />
                                    <span className="text-green-600">Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={11} />
                                    <span>Copiar Email</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Copy Subject */}
                            <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-gray-100 text-[11px] gap-2">
                              <span className="text-gray-600 font-medium font-mono text-[10px] truncate"><strong>Assunto:</strong> {replySubject}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(replySubject);
                                  setCopySubjectFeedbackId(msg.id || null);
                                  setTimeout(() => setCopySubjectFeedbackId(null), 2000);
                                }}
                                className="text-xs text-[#1e3f20] hover:text-[#2c5332] font-semibold cursor-pointer py-1 px-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-1 transition-colors shrink-0"
                              >
                                {copySubjectFeedbackId === msg.id ? (
                                  <>
                                    <Check size={11} className="text-green-600" />
                                    <span className="text-green-600">Copiado</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={11} />
                                    <span>Copiar Assunto</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Buttons Row */}
                        <div className="flex flex-col gap-2 pt-1.5">
                          {/* Send using mailto */}
                          <a
                            href={`mailto:${msg.email}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyText)}`}
                            onClick={() => handleSaveReply(msg.id || '')}
                            className="w-full bg-[#1e3f20] hover:bg-[#2c5332] text-white font-bold py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs"
                          >
                            <Mail size={12} />
                            <span>1. Abrir no meu Cliente de E-mail (Abre Outlook/Gmail)</span>
                          </a>

                          <div className="grid grid-cols-2 gap-1.5">
                            {/* Copy draft button */}
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(replyText);
                                setCopyFeedbackId(msg.id || '');
                                setTimeout(() => setCopyFeedbackId(null), 2500);
                              }}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2 px-2.5 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer text-[11px]"
                            >
                              {copyFeedbackId === msg.id ? (
                                <>
                                  <Check size={12} className="text-green-600" />
                                  <span className="text-green-600">Texto Copiado!</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={12} />
                                  <span>2. Copiar Texto do Rascunho</span>
                                </>
                              )}
                            </button>

                            {/* Mark resolved directly */}
                            <button
                              type="button"
                              onClick={() => handleSaveReply(msg.id || '')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-2.5 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer text-[11px]"
                            >
                              <CheckCircle size={12} />
                              <span>3. Apenas Gravar na BD</span>
                            </button>
                          </div>
                        </div>

                        {replySuccessMessageId === msg.id && (
                          <p className="text-[10px] text-green-700 font-semibold text-center animate-pulse pt-1">
                            ✓ Resposta guardada com sucesso no Firestore!
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-100 mt-2 flex justify-between items-center text-xs">
                    {!isReplying ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingMessageId(msg.id || '');
                          setReplySubject(`NeuroPais Angola - Resposta a ${msg.name}`);
                          setReplyText(
                            `Olá ${msg.name},\n\nAgradecemos imenso o seu contacto com o NeuroPais Angola ("${msg.message}").\n\n[Escreva a sua resposta personalizada aqui]\n\nCom os melhores cumprimentos,\nA Equipa do NeuroPais Angola`
                          );
                        }}
                        className="text-[#1e3f20] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Mail size={12} />
                        <span>{hasReplied ? 'Responder Novamente' : 'Responder via Email'}</span>
                      </button>
                    ) : (
                      <span className="text-gray-400 italic">A compor resposta...</span>
                    )}
                    
                    {confirmDeleteMsgId === msg.id ? (
                      <div className="flex items-center gap-1.5 bg-red-50 p-1 rounded border border-red-100">
                        <span className="text-[10px] text-red-800 font-bold">Apagar?</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id || '')}
                          className="bg-red-600 hover:bg-red-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors duration-200"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMsgId(null)}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-[9px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors duration-200"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMsgId(msg.id || '')}
                        className="text-red-700 hover:text-red-900 font-bold cursor-pointer"
                      >
                        Eliminar Correspondência
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {contactMessages.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-400 bg-white border border-[#EBE6DD] rounded-3xl">
                A sua caixa de entrada está limpa de momento.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: CREATE / PUBLISH ARTICLE */}
      {adminTab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in" id="panel-tab-articles">
          
          {/* Form write */}
          <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4 text-left">
            <div>
              <h3 className="text-lg font-bold text-[#1e3f20] font-display">Editor Dinâmico de Artigos</h3>
              <p className="text-xs text-gray-500">Escreva novos artigos e insira-os automaticamente na aba de leitura para as famílias.</p>
            </div>

            {articleSuccess && (
              <div className="bg-green-50 text-green-800 p-4 border border-green-250 rounded-xl text-xs font-semibold animate-fade-in">
                ✓ Artigo criado e publicado! Já se encontra acessível aos familiares na Secção de Leituras de Apoio.
              </div>
            )}

            <form onSubmit={handlePublishArticle} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Título do Artigo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Como lidar com reatividades sensoriais de cheiros em Viana"
                  value={newArticle.title}
                  onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                  className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Autor / Especialista Assinante *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Dra. Adelaide Cassoma"
                    value={newArticle.author}
                    onChange={(e) => setNewArticle({ ...newArticle, author: e.target.value })}
                    className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Categoria de Leitura *</label>
                  <select
                    value={newArticle.category}
                    onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                    className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white"
                  >
                    <option value="Estimulação">Estimulação</option>
                    <option value="Desenvolvimento">Desenvolvimento</option>
                    <option value="Apoio Familiar">Apoio Familiar</option>
                    <option value="Orientação">Orientação</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Tempo Estimado de Leitura *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 5 min"
                    value={newArticle.readTime}
                    onChange={(e) => setNewArticle({ ...newArticle, readTime: e.target.value })}
                    className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 block">Selo Promocional de Destaque</label>
                  <input
                    type="text"
                    placeholder="Ex: Recomendo, Novo, Popular"
                    value={newArticle.badge}
                    onChange={(e) => setNewArticle({ ...newArticle, badge: e.target.value })}
                    className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Contextualização Angular (Acolhimento da nossa cultura) *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Ilustrado sob o dia-a-dia do quintal com irmãos e primos"
                  value={newArticle.angolanContext}
                  onChange={(e) => setNewArticle({ ...newArticle, angolanContext: e.target.value })}
                  className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white transition-all"
                />
              </div>

              {/* UPLOAD OU INSIRA IMAGEM ILUSTRATIVA */}
              <div className="border border-gray-150 rounded-2xl p-4 bg-gray-50/50 space-y-3">
                <span className="text-xs font-bold text-[#1e3f20] block font-display">Imagem Ilustrativa do Artigo</span>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Container de Dropzone/Carregamento */}
                  <div className="md:col-span-2">
                    <div 
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center min-h-[140px] cursor-pointer ${
                        dragActive ? "border-[#7bb896] bg-[#7bb896]/5" : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                      onClick={() => document.getElementById('article-image-file')?.click()}
                    >
                      <input 
                        type="file" 
                        id="article-image-file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleImageFileChange}
                      />
                      
                      {imageUploading ? (
                        <div className="space-y-2">
                          <RefreshCw className="text-[#1e3f20] animate-spin mx-auto" size={24} />
                          <p className="text-[11px] font-semibold text-gray-500">A processar e comprimir imagem...</p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Upload className="text-gray-400 mx-auto mb-1.5" size={22} />
                          <p className="text-xs font-bold text-[#1e3f20]">Carregar foto do computador</p>
                          <p className="text-[10px] text-gray-400">Arraste e solte o ficheiro ou clique para procurar</p>
                          <p className="text-[9px] text-gray-400 font-mono">Suporta PNG, JPG, JPEG, WEBP</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Container de Previsualização ou Informações */}
                  <div className="bg-white border border-gray-100 rounded-xl p-3 flex flex-col justify-center items-center relative gap-2 text-center min-h-[140px]">
                    {newArticle.imageUrl ? (
                      <>
                        <div className="w-full h-20 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                          <img 
                            src={newArticle.imageUrl} 
                            alt="Pré-visualização do Artigo" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                          <span className="text-[10px] font-semibold text-green-600 flex items-center justify-center gap-0.5">
                            <CheckCircle size={11} /> Pronto para publicar
                          </span>
                          <button
                            type="button"
                            onClick={() => setNewArticle(prev => ({ ...prev, imageUrl: '' }))}
                            className="text-[10px] font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 py-1 px-2.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Remover Imagem
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-gray-450 flex flex-col items-center justify-center space-y-1">
                        <div className="h-10 w-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 font-semibold text-xs border border-gray-100">
                          ?
                        </div>
                        <p className="text-[10px] text-gray-400 font-semibold">Sem foto definida</p>
                        <p className="text-[9px] text-gray-400 leading-tight">Escolha uma foto do PC ou acrescente um link abaixo</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Alternativa: URL Manual */}
                <div className="space-y-1 pt-1 text-left">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Ou introduzir endereço web alternativo (Link da Imagem)</label>
                  <input
                    type="text"
                    placeholder="Ex: https://imagens.com/minha-foto-de-desenvolvimento.jpg"
                    value={newArticle.imageUrl.startsWith('data:') ? 'Imagem carregada localmente (Codificada em Base64)' : newArticle.imageUrl}
                    disabled={newArticle.imageUrl.startsWith('data:')}
                    onChange={(e) => setNewArticle({ ...newArticle, imageUrl: e.target.value })}
                    className={`w-full text-xs border rounded-xl p-2.5 focus:outline-none focus:bg-white transition-all ${
                      newArticle.imageUrl.startsWith('data:') 
                        ? 'bg-gray-150 text-gray-500 border-gray-250 cursor-not-allowed font-semibold' 
                        : 'bg-white border-gray-200 focus:border-[#7bb896]'
                    }`}
                  />
                  {newArticle.imageUrl.startsWith('data:') && (
                    <p className="text-[9px] text-[#7bb895] font-semibold leading-relaxed">
                      ✓ A foto enviada do seu computador foi convertida em formato compacto e será armazenada diretamente com o artigo.
                    </p>
                  )}
                </div>

                {imageError && (
                  <p className="text-[11px] font-bold text-red-500 bg-red-50 py-1.5 px-3 rounded-xl border border-red-100 text-left">
                    {imageError}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Excerto do Artigo (Breve descrição rápida de 1-2 linhas) *</label>
                <input
                  type="text"
                  required
                  placeholder="Escreva um rápido resumo atrativo..."
                  value={newArticle.excerpt}
                  onChange={(e) => setNewArticle({ ...newArticle, excerpt: e.target.value })}
                  className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Conteúdo do Artigo (Cole o texto. Quebre com parágrafos apertando Enter) *</label>
                <textarea
                  rows={8}
                  required
                  placeholder="Escreva aqui o artigo educativo completo..."
                  value={newArticle.contentParagraphs}
                  onChange={(e) => setNewArticle({ ...newArticle, contentParagraphs: e.target.value })}
                  className="w-full text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold rounded-xl shadow cursor-pointer transition"
              >
                Publicar Artigo Educativo na Plataforma
              </button>
            </form>
          </div>

          {/* List articles current */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4 text-left">
            <div>
              <h3 className="text-sm font-bold text-[#1e3f20] font-display">Títulos Publicados Recentemente</h3>
              <p className="text-[11px] text-gray-400">Total de {articles.length} conselhos pedagógicos online no site.</p>
            </div>

            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {articles.map((art) => (
                <div key={art.id} className="p-3.5 bg-gray-50 rounded-xl border border-gray-150 space-y-2 relative group">
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-[9px] font-mono bg-white border border-gray-200 text-gray-500 px-2 py-0.5 rounded-full uppercase leading-none">{art.category}</span>
                    {confirmDeleteArtId === art.id ? (
                      <span className="absolute top-2 right-2 inline-flex items-center gap-1 bg-red-50 p-1 rounded border border-red-100 shadow-sm z-10">
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          className="text-red-600 hover:text-red-700 font-bold text-[9px] cursor-pointer px-1 py-0.5"
                        >
                          Sim
                        </button>
                        <span className="text-gray-300 text-[9px]">|</span>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteArtId(null)}
                          className="text-gray-500 hover:text-gray-600 font-medium text-[9px] cursor-pointer px-1 py-0.5"
                        >
                          Não
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteArtId(art.id)}
                        className="text-red-700 hover:text-red-900 absolute top-2 right-2 p-1 bg-white hover:bg-red-50 rounded-lg hover:shadow-xs transition-all pointer-events-auto border border-transparent hover:border-red-100 cursor-pointer"
                        title="Apagar artigo"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                  
                  <h4 className="font-bold text-xs text-[#1e3f20] pr-6">{art.title}</h4>
                  <p className="text-[10px] text-gray-400">Escrito por: <strong>{art.author}</strong> • {art.readTime}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 6: ADMINS */}
      {adminTab === 'admins' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-[#1e3f20] font-display flex items-center gap-2">
              <Plus size={20} className="text-[#10e21a] shrink-0" />
              <span>Gestão Dinâmica de Administradores</span>
            </h3>
            <p className="text-xs text-gray-500 max-w-3xl leading-relaxed">
              O modelo de <strong>Gestão Dinâmica (Abordagem 2)</strong> permite delegar responsabilidade a outros membros da equipa sem partilhar contas ou palavras-passe vulneráveis. Admins adicionados nesta página poderão iniciar sessão de forma totalmente segura com a sua própria <strong>Conta Google</strong>.
            </p>

            {(adminFormError || adminFormSuccess) && (
              <div className="space-y-2 max-w-lg">
                {adminFormError && (
                  <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                    <AlertCircle size={15} />
                    <span>{adminFormError}</span>
                  </div>
                )}
                {adminFormSuccess && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                    <Check size={15} />
                    <span>{adminFormSuccess}</span>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="max-w-lg space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Endereço de Email (Conta Google do Novo Admin) *</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    placeholder="exemplo@gmail.com"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="flex-1 text-xs bg-gray-50 border border-gray-200 focus:border-[#7bb896] rounded-xl p-2.5 focus:outline-none focus:bg-white transition-all"
                  />
                  <button
                    type="submit"
                    disabled={isAddingAdmin}
                    className="px-5 py-2.5 bg-[#1e3f20] hover:bg-[#2f563d] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition-all duration-200 animate-fade-in"
                  >
                    {isAddingAdmin ? 'A registar...' : 'Adicionar Admin'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* List of Admins */}
          <div className="bg-white rounded-3xl border border-[#EBE6DD] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1e3f20] font-display">Tabela de Administradores Registados</h3>
              <p className="text-[11px] text-gray-400">Estes utilizadores têm permissões administrativas totais de leitura/escrita no Firestore.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider font-mono text-[10px] border-b border-gray-100">
                    <th className="p-4 font-semibold">Email do Administrador</th>
                    <th className="p-4 font-semibold">Nível / Origem</th>
                    <th className="p-4 font-semibold">Adicionado por</th>
                    <th className="p-4 font-semibold">Data de Registo</th>
                    <th className="p-4 font-semibold text-center w-36">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {/* Super admin / Primary developer */}
                  <tr className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 font-medium text-[#1e3f20]">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                        <span>octavio.queta2025@gmail.com</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-850 font-semibold rounded-full text-[9px] uppercase tracking-wide">
                        Super Admin Principal
                      </span>
                    </td>
                    <td className="p-4 text-gray-400 font-mono text-[10px]">Sistema (Hardcoded)</td>
                    <td className="p-4 text-gray-400">Criador da Plataforma</td>
                    <td className="p-4 text-center">
                      <span className="text-[10px] text-gray-400 italic">Intocável</span>
                    </td>
                  </tr>

                  {/* Other administrators */}
                  {adminsList.map((admin) => (
                    <tr key={admin.email} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-semibold text-gray-700">{admin.email}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-[#e8f5e9] text-[#1e3f20] font-semibold rounded-full text-[9px] uppercase tracking-wide">
                          Gestor Autorizado
                        </span>
                      </td>
                      <td className="p-4 text-gray-500 font-mono text-[10px] max-w-xs truncate">{admin.addedBy}</td>
                      <td className="p-4 text-gray-400">
                        {admin.addedAt ? new Date(admin.addedAt).toLocaleDateString('pt-AO', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        }) + ' ' + new Date(admin.addedAt).toLocaleTimeString('pt-AO', {
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/D'}
                      </td>
                      <td className="p-4 text-center">
                        {confirmDeleteAdminEmail === admin.email ? (
                          <span className="inline-flex items-center gap-1.5 bg-red-50 p-1.5 rounded-lg border border-red-100 shadow-xs">
                            <span className="text-red-700 font-bold text-[10px] mr-1">Remover?</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmin(admin.email)}
                              className="bg-red-600 hover:bg-red-700 text-white font-bold px-2 py-0.5 rounded cursor-pointer transition-colors"
                            >
                              Sim
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAdminEmail(null)}
                              className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium px-2 py-0.5 rounded cursor-pointer transition-colors"
                            >
                              Não
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAdminEmail(admin.email)}
                            className="bg-white border border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer inline-flex items-center gap-1 transition-colors shadow-xs"
                          >
                            <Trash2 size={11} />
                            <span>Remover</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {adminsList.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-400">
                        Nenhum administrador adicional registado por enquanto. Use o formulário acima para adicionar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 7: SUBSCRIBERS */}
      {adminTab === 'subscribers' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#1e3f20] font-display flex items-center gap-2">
                  <Mail size={20} className="text-[#bf9d60] shrink-0" />
                  <span>Subscritores do Boletim de Atividades</span>
                </h3>
                <p className="text-xs text-gray-500 max-w-3xl leading-relaxed">
                  Lista consolidada de encarregados de educação registados para receber novos artigos e orientações pedagógicas para exercitar a fala em casa.
                </p>
              </div>
              
              {subscribers.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const emails = subscribers.map(s => s.email).join(', ');
                      try {
                        navigator.clipboard.writeText(emails);
                        setSubscriberSuccess('Todos os e-mails copiados para a área de transferência!');
                        setTimeout(() => setSubscriberSuccess(null), 4000);
                      } catch (err) {
                        alert(`Não foi possível copiar automaticamente devido às restrições do navegador. Copie esta lista:\n\n${emails}`);
                      }
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-[#1e3f20] hover:bg-[#2f563d] text-white text-xs font-bold rounded-xl shadow cursor-pointer transition-all duration-200"
                  >
                    <RefreshCw size={12} className="animate-pulse" />
                    <span>Copiar Todos os Emails ({subscribers.length})</span>
                  </button>
                </div>
              )}
            </div>

            {subscriberSuccess && (
              <div className="bg-emerald-50 border border-emerald-100 text-emerald-850 px-4 py-3 rounded-xl text-xs flex items-center gap-2 max-w-md animate-fade-in">
                <Check size={14} className="text-[#10e21a]" />
                <span>{subscriberSuccess}</span>
              </div>
            )}

            {/* Explainer Box */}
            <div className="bg-[#FAF5EF] p-4 rounded-2xl border border-[#EBE6DD] text-xs text-gray-650 leading-relaxed md:grid md:grid-cols-2 md:gap-6 space-y-3 md:space-y-0">
              <div className="space-y-1.5">
                <span className="font-bold text-[#1e3f20] block">Onde vai parar o email de registo?</span>
                <p>
                  Quando as famílias se registam no rodapé para receber novos artigos e ideias de atividades de fala em casa diretamente, os emails vão parar à coleção <strong>subscribers</strong> do seu banco de dados na cloud (Firestore), além do navegador de origem como redundância.
                </p>
              </div>
              <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-[#EBE6DD] pt-3 md:pt-0 md:pl-6">
                <span className="font-bold text-[#1e3f20] block">Como é enviado o email para os encarregados?</span>
                <p>
                  Para manter custos nulos e máxima flexibilidade, os boletins são disparados por si! Clique no botão <strong>"Copiar Todos os Emails"</strong> acima para copiar a lista e colá-la na sua ferramenta preferida de marketing por correio (ex: Mailchimp, Brevo, ou Gmail comercial).
                </p>
              </div>
            </div>
          </div>

          {/* Subscribers Table List */}
          <div className="bg-white rounded-3xl border border-[#EBE6DD] shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-sm font-bold text-[#1e3f20] font-display">Tabela Ativa de Subscritores</h3>
              <p className="text-[11px] text-gray-400">Total de famílias assinaladas interessadas no boletim de novidades educativas.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider font-mono text-[10px] border-b border-gray-100">
                    <th className="p-4 font-semibold">Endereço de Correio Eletrónico</th>
                    <th className="p-4 font-semibold">Inscrição</th>
                    <th className="p-4 font-semibold text-center w-40">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {subscribers.map((sub, idx) => (
                    <tr key={sub.id || idx} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-semibold text-gray-700">{sub.email}</td>
                      <td className="p-4 text-gray-400">
                        {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleDateString('pt-AO', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        }) + ' ' + new Date(sub.subscribedAt).toLocaleTimeString('pt-AO', {
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/D'}
                      </td>
                      <td className="p-4 text-center">
                        {confirmDeleteSubId === sub.id ? (
                          <span className="inline-flex items-center gap-1.5 bg-red-50 p-1.5 rounded-lg border border-red-100 shadow-xs">
                            <span className="text-red-700 font-bold text-[10px] mr-1">Remover?</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSubscriber(sub.id, sub.email)}
                              className="bg-red-600 hover:bg-red-700 text-white font-bold px-2 py-0.5 rounded cursor-pointer transition-colors"
                            >
                              Sim
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSubId(null)}
                              className="bg-gray-200 hover:bg-gray-350 text-gray-700 font-medium px-2 py-0.5 rounded cursor-pointer transition-colors"
                            >
                              Não
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSubId(sub.id)}
                            className="bg-white border border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 font-bold px-3 py-1.5 rounded-lg text-[11px] cursor-pointer inline-flex items-center gap-1 transition-colors shadow-xs"
                          >
                            <Trash2 size={11} />
                            <span>Remover</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {subscribers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-gray-400">
                        Não existem subscritores registados de momento.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 8: SLIDESHOW CUSTOMIZER */}
      {adminTab === 'slideshow' && (
        <div className="space-y-6 animate-fade-in text-left">
          
          {/* Header Card */}
          <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#1e3f20] font-display flex items-center gap-2">
                  <Sparkles size={20} className="text-[#bf9d60] shrink-0" />
                  <span>Gestão do Slideshow de Boas-vindas</span>
                </h3>
                <p className="text-xs text-gray-500 max-w-3xl leading-relaxed">
                  Adicione, edite ou remova os slides apresentados no painel rotativo de boas-vindas do portal NeuroPais. Pode personalizar as imagens reais, títulos, descrições e o botão de destino para cada slide.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {confirmResetSlides ? (
                  <span className="inline-flex items-center gap-2 bg-amber-50 p-2 rounded-xl border border-amber-200 shadow-xs text-xs">
                    <span className="text-amber-800 font-bold">Restaurar slides originais?</span>
                    <button
                      type="button"
                      onClick={handleResetDefaultSlides}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1 rounded-lg text-xs cursor-pointer transition-colors"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetSlides(false)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-3 py-1 rounded-lg text-xs cursor-pointer transition-colors"
                    >
                      Cancelar
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetSlides(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 border border-amber-200 hover:bg-amber-50 text-amber-600 hover:text-amber-700 text-xs font-semibold rounded-xl cursor-pointer transition-all duration-200 shadow-xs"
                    title="Restaurar slides de fábrica em caso de erro"
                  >
                    <RefreshCw size={12} />
                    <span>Restaurar Padrões de Fábrica</span>
                  </button>
                )}
              </div>
            </div>

            {slideFormError && (
              <div className="bg-red-50 border border-red-155 text-red-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
                <AlertCircle size={14} className="text-red-500 shrink-0" />
                <span>{slideFormError}</span>
              </div>
            )}

            {slideFormSuccess && (
              <div className="bg-emerald-50 border border-emerald-155 text-emerald-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2 animate-fade-in">
                <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                <span>{slideFormSuccess}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Form Section: Add / Edit Slide */}
            <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4 h-fit">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-550 font-mono pb-2 border-b border-gray-100 flex items-center gap-1.5">
                <Pencil size={12} />
                <span>{editingSlide ? 'Editar Slide de Destaque' : 'Criar Novo Slide'}</span>
              </h4>

              <form onSubmit={editingSlide ? handleUpdateSlide : handleCreateSlide} className="space-y-4 text-xs">
                
                {/* Title */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700 block">Título do Slide</label>
                  <input
                    type="text"
                    required
                    maxLength={70}
                    placeholder="Ex: Estimulação de Fala no Lar"
                    value={editingSlide ? editingSlide.title : newSlideData.title}
                    onChange={(e) => {
                      if (editingSlide) {
                        setEditingSlide({ ...editingSlide, title: e.target.value });
                      } else {
                        setNewSlideData({ ...newSlideData, title: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#EBE6DD] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7bb896]/30 focus:border-[#7bb896]"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700 block">Texto Descritivo / Parágrafo</label>
                  <textarea
                    required
                    rows={3}
                    maxLength={180}
                    placeholder="Mantenha o texto com menos de 180 caracteres para caber bem no ecrã rotativo..."
                    value={editingSlide ? editingSlide.description : newSlideData.description}
                    onChange={(e) => {
                      if (editingSlide) {
                        setEditingSlide({ ...editingSlide, description: e.target.value });
                      } else {
                        setNewSlideData({ ...newSlideData, description: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#EBE6DD] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7bb896]/30 focus:border-[#7bb896] resize-none"
                  />
                </div>

                {/* Tag Name & Category Color */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Texto da Etiqueta</label>
                    <input
                      type="text"
                      placeholder="Ex: Biblioteca"
                      value={editingSlide ? editingSlide.tabName : newSlideData.tabName}
                      onChange={(e) => {
                        if (editingSlide) {
                          setEditingSlide({ ...editingSlide, tabName: e.target.value });
                        } else {
                          setNewSlideData({ ...newSlideData, tabName: e.target.value });
                        }
                      }}
                      className="w-full px-3 py-2 border border-[#EBE6DD] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7bb896]/30 focus:border-[#7bb896]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-gray-700 block">Cor de Fundo da Tag</label>
                    <div className="flex gap-1">
                      <input
                        type="color"
                        value={editingSlide ? editingSlide.categoryColor : newSlideData.categoryColor}
                        onChange={(e) => {
                          if (editingSlide) {
                            setEditingSlide({ ...editingSlide, categoryColor: e.target.value });
                          } else {
                            setNewSlideData({ ...newSlideData, categoryColor: e.target.value });
                          }
                        }}
                        className="h-8.5 w-10 border border-[#EBE6DD] rounded-xl cursor-pointer bg-white shrink-0 p-1"
                      />
                      <input
                        type="text"
                        placeholder="#7bb896"
                        value={editingSlide ? editingSlide.categoryColor : newSlideData.categoryColor}
                        onChange={(e) => {
                          if (editingSlide) {
                            setEditingSlide({ ...editingSlide, categoryColor: e.target.value });
                          } else {
                            setNewSlideData({ ...newSlideData, categoryColor: e.target.value });
                          }
                        }}
                        className="w-full px-2 py-1 border border-[#EBE6DD] rounded-xl text-center text-[10.5px] font-mono font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* Destination Route (Target Tab) */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700 block">Link/Página de Destino do Slide</label>
                  <select
                    value={editingSlide ? editingSlide.targetTab : newSlideData.targetTab}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      if (editingSlide) {
                        setEditingSlide({ ...editingSlide, targetTab: val });
                      } else {
                        setNewSlideData({ ...newSlideData, targetTab: val });
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#EBE6DD] rounded-xl bg-[#FAF8F5] focus:outline-none focus:ring-2 focus:ring-[#7bb896]/30 focus:border-[#7bb896] font-medium"
                  >
                    <option value="blog">Artigos & Dicas Pedagógicas (Biblioteca)</option>
                    <option value="assessment">Fazer o Teste de Avaliação do Desenvolvimento</option>
                    <option value="directory">Lista de Especialistas em Angola (Mapeamento)</option>
                    <option value="play">Guia de Brincadeiras Angolanas (Atividades)</option>
                    <option value="rights">Direitos das Crianças Angolanas (Legislação)</option>
                    <option value="about">Conhecer o NeuroPais (Sobre Nós)</option>
                    <option value="home">Página Principal (Início)</option>
                  </select>
                </div>

                {/* Slide Image Real Upload */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-700 block">Imagem Real (Upload de Imagem)</label>
                  
                  <div
                    onDragOver={(e) => { e.preventDefault(); setSlideDragActive(true); }}
                    onDragLeave={() => setSlideDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setSlideDragActive(false);
                      if (e.dataTransfer.files?.[0]) {
                        processSlideImageFile(e.dataTransfer.files[0], !!editingSlide);
                      }
                    }}
                    className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-colors ${
                      slideDragActive ? 'border-[#7bb896] bg-[#7bb896]/5' : 'border-[#EBE6DD] hover:border-[#7bb896]/55'
                    }`}
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          processSlideImageFile(file, !!editingSlide);
                        }
                      };
                      input.click();
                    }}
                  >
                    {slideUploading ? (
                      <div className="space-y-2 py-2">
                        <RefreshCw className="animate-spin text-[#7bb896] mx-auto" size={18} />
                        <span className="text-[10px] text-gray-500 block">Ajustando imagem real...</span>
                      </div>
                    ) : (editingSlide ? editingSlide.imageUrl : newSlideData.imageUrl) ? (
                      <div className="space-y-3">
                        <img
                          src={editingSlide ? editingSlide.imageUrl : newSlideData.imageUrl}
                          alt="Pré-visualização do slide"
                          className="max-h-24 mx-auto rounded-lg object-contain shadow-xs border border-gray-100"
                        />
                        <span className="text-[10px] text-[#2c774b] font-bold block">✓ Imagem carregada (Clique p/ alterar)</span>
                      </div>
                    ) : (
                      <div className="space-y-1.5 py-4">
                        <Upload className="text-gray-400 mx-auto" size={18} />
                        <p className="text-[10px] text-gray-500 leading-tight">
                          Arraste a foto real aqui ou <span className="text-[#109153] font-semibold underline">procure nos ficheiros</span>
                        </p>
                        <span className="text-[9px] text-gray-400 block font-light">Ideal: proporção panorâmica (21:9)</span>
                      </div>
                    )}
                  </div>

                  {slideImageError && (
                    <span className="text-[10px] text-red-650 block pt-1">{slideImageError}</span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={slideUploading}
                    className="flex-grow py-2.5 bg-[#1e3f20] hover:bg-[#2d5231] text-white font-bold rounded-xl shadow cursor-pointer transition-all disabled:opacity-50"
                  >
                    {editingSlide ? 'Guardar Alterações' : 'Publicar no Slideshow'}
                  </button>

                  {editingSlide && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlide(null);
                        setSlideImageError(null);
                      }}
                      className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl cursor-pointer transition-colors"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

              </form>
            </div>

            {/* Live Gallery List preview */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm">
                <div className="pb-3 border-b border-gray-100">
                  <h4 className="text-sm font-bold text-[#1e3f20] font-display">Fila Ativa de Slides do Portal ({heroSlides.length})</h4>
                  <p className="text-[11px] text-gray-400">Todos estes banners rodam na página inicial. Recomendamos manter entre 2 e 5 slides para carregar rapidamente.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  {heroSlides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="bg-[#FAF8F5] p-3 rounded-2xl border border-[#EBE6DD] flex flex-col justify-between gap-3 relative overflow-hidden group hover:border-[#7bb896] hover:shadow-md transition-all duration-300"
                    >
                      {/* Image Preview */}
                      <div className="aspect-[21/9] w-full bg-gray-150 rounded-xl overflow-hidden relative border border-gray-100">
                        {slide.imageUrl ? (
                          <img
                            src={slide.imageUrl}
                            alt={slide.title}
                            className="w-full h-full object-cover select-none"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400 font-mono text-[10px]">
                            Sem imagem
                          </div>
                        )}
                        
                        <span
                          className="absolute top-2 left-2 text-[8px] font-bold text-white px-2 py-0.5 rounded-full uppercase tracking-wider"
                          style={{ backgroundColor: slide.categoryColor }}
                        >
                          {slide.tabName || 'Destaque'}
                        </span>

                        <span className="absolute top-2 right-2 bg-black/50 text-white font-mono text-[8px] px-1.5 py-0.5 rounded-md">
                          Slide {index + 1}
                        </span>
                      </div>

                      {/* Header and Details */}
                      <div className="space-y-1 text-xs">
                        <h5 className="font-extrabold text-[#1e3f20] line-clamp-1">{slide.title}</h5>
                        <p className="text-gray-500 font-light text-[10.5px] line-clamp-2 leading-tight">
                          {slide.description}
                        </p>
                        <div className="text-[9px] text-[#bf9d60] font-semibold pt-1 uppercase tracking-wide">
                          Destino: {slide.targetTab}
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center justify-between border-t border-gray-100 pt-2 ml-0.5">
                        <span className="text-[8.5px] text-gray-400 font-mono font-light mt-0.5">ID: {slide.id}</span>
                        
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlide(slide);
                              setSlideFormError(null);
                              setSlideFormSuccess(null);
                            }}
                            className="p-1.5 hover:bg-gray-200 text-gray-650 hover:text-[#1e3f20] rounded-lg transition-colors cursor-pointer"
                            title="Editar slide"
                          >
                            <Pencil size={12} />
                          </button>

                          {confirmDeleteSlideId === slide.id ? (
                            <div className="flex items-center gap-1 bg-red-50 px-1.5 py-0.5 rounded-lg border border-red-200 shadow-xs">
                              <span className="text-[8.5px] text-red-700 font-bold uppercase">Apagar?</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteSlide(slide.id)}
                                className="bg-red-600 hover:bg-red-700 text-white text-[9.5px] font-bold px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                              >
                                Sim
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSlideId(null)}
                                className="bg-gray-200 hover:bg-gray-350 text-gray-700 text-[9.5px] font-medium px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSlideId(slide.id)}
                              className="p-1.5 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                              title="Remover slide"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  ))}

                  {heroSlides.length === 0 && (
                    <div className="col-span-full py-16 text-center text-gray-400 space-y-3">
                      <p>Não existem slides de destaques no momento.</p>
                      <button
                        type="button"
                        onClick={handleResetDefaultSlides}
                        className="px-4 py-2 bg-[#1e3f20] hover:bg-[#345d39] text-white text-xs font-bold rounded-xl cursor-pointer shadow transition-colors"
                      >
                        Carregar Slides Padrão
                      </button>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* SUB-TAB 9: BUSINESS METRICS & FINANCIAL PROJECTIONS */}
      {adminTab === 'metrics' && (() => {
        // Safe defaults for real metrics calculations
        const currentProsCount = professionals.length || 38;
        const currentSubscribersCount = subscribers.length || 65;
        const currentWaitlistCount = whatsappWaitlist.length || 24;
        const totalMessagesCount = contactMessages.length || 18;
        
        // General metrics & audience pools
        const totalAudiencePool = currentProsCount + currentSubscribersCount + currentWaitlistCount;
        
        // 12 Months projections generator
        const projectionMonths = [
          'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
          'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        
        const projectionsData = projectionMonths.map((monthName, index) => {
          // Specialists grow linearly by selected growth rate
          const totalMapped = currentProsCount + (metricMonthlyGrowth * index);
          // Premium paying specialists based on conversion rate slider
          const premiumPros = Math.max(1, Math.round(totalMapped * (metricPremiumConv / 100)));
          // Subscription revenue
          const subRev = premiumPros * metricPremiumPrice;
          // Facilitated bookings
          const estimatedBookings = premiumPros * metricConsultationsPerPro;
          // Commission revenue
          const commRev = estimatedBookings * metricCommissionFee;
          // Total Monthly Recurring Revenue (MRR)
          const mrr = subRev + commRev;
          
          return {
            monthIndex: index,
            monthName,
            totalMapped,
            premiumPros,
            subRev,
            estimatedBookings,
            commRev,
            mrr
          };
        });
        
        // Key financial calculations for visual metrics cards
        const firstMonthMrr = projectionsData[0].mrr;
        const lastMonthMrr = projectionsData[11].mrr;
        const totalArr = projectionsData.reduce((acc, item) => acc + item.mrr, 0);
        const totalBookingsFacilitated = projectionsData.reduce((acc, item) => acc + item.estimatedBookings, 0);
        const endPayingProsCount = projectionsData[11].premiumPros;
        
        // Preset scenarios handler
        const applyScenario = (scen: 'conservador' | 'moderado' | 'otimista') => {
          setMetricSelectedScenario(scen);
          if (scen === 'conservador') {
            setMetricPremiumPrice(10000);
            setMetricPremiumConv(5);
            setMetricMonthlyGrowth(4);
            setMetricCommissionFee(1000);
            setMetricConsultationsPerPro(1);
          } else if (scen === 'moderado') {
            setMetricPremiumPrice(15000);
            setMetricPremiumConv(12);
            setMetricMonthlyGrowth(8);
            setMetricCommissionFee(2000);
            setMetricConsultationsPerPro(3);
          } else {
            setMetricPremiumPrice(25000);
            setMetricPremiumConv(22);
            setMetricMonthlyGrowth(15);
            setMetricCommissionFee(3500);
            setMetricConsultationsPerPro(5);
          }
        };
        
        // Helpers
        const formatKz = (val: number) => {
          return new Intl.NumberFormat('pt-AO', {
            style: 'currency',
            currency: 'AOA',
            maximumFractionDigits: 0
          }).format(val).replace('AOA', 'Kz');
        };

        // Graph calculations
        const maxMRR = Math.max(...projectionsData.map(d => d.mrr), 100000);
        const w = 720;
        const h = 220;
        const pLeft = 70;
        const pRight = 20;
        const pTop = 20;
        const pBottom = 30;
        const cWidth = w - pLeft - pRight;
        const cHeight = h - pTop - pBottom;
        
        const graphPoints = projectionsData.map((d, idx) => {
          const x = pLeft + (idx / 11) * cWidth;
          const y = pTop + cHeight - (d.mrr / maxMRR) * cHeight;
          return { x, y, ...d };
        });
        
        const linePath = graphPoints.reduce((acc, p, idx) => {
          return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
        }, '');
        
        const areaPath = graphPoints.length > 0
          ? `${linePath} L ${graphPoints[graphPoints.length - 1].x} ${pTop + cHeight} L ${graphPoints[0].x} ${pTop + cHeight} Z`
          : '';

        return (
          <div className="space-y-6 animate-fade-in text-left mt-6" id="panel-tab-metrics">
            
            {/* Header banner */}
            <div className="bg-[#1e3f20] text-white p-6 rounded-3xl shadow-sm space-y-4 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-12">
                <TrendingUp size={300} />
              </div>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
                <div className="space-y-1 flex-1">
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896] bg-[#294c2b] px-3 py-1 rounded-full inline-block">
                    Pitch Deck & Business Intelligence Sandbox
                  </span>
                  <h3 className="text-2xl font-bold font-display tracking-tight mt-3">
                    Métricas de Impacto & Projeções Financeiras
                  </h3>
                  <p className="text-xs text-gray-200 max-w-2xl leading-relaxed">
                    Painel estruturado com modelos de monetização da NeuroPais em Angola. Simule cenários ajustáveis de receitas recorrentes por subscrição profissional, taxas de agendamento de consultas integradas no WhatsApp e métricas de tráfego orgânico para investidores.
                  </p>
                </div>
                
                <div className="flex items-center gap-2 bg-[#294c2b] p-1.5 rounded-2xl border border-[#3e6040] shrink-0">
                  <span className="text-[10px] font-bold text-[#faf8f5] px-2">Cenário Rápido:</span>
                  <button
                    type="button"
                    onClick={() => applyScenario('conservador')}
                    className={`px-3 py-1 text-[11px] font-bold rounded-xl cursor-pointer transition-all ${metricSelectedScenario === 'conservador' ? 'bg-[#bf9d60] text-white shadow' : 'text-gray-300 hover:text-white'}`}
                  >
                    Conservador
                  </button>
                  <button
                    type="button"
                    onClick={() => applyScenario('moderado')}
                    className={`px-3 py-1 text-[11px] font-bold rounded-xl cursor-pointer transition-all ${metricSelectedScenario === 'moderado' ? 'bg-white text-[#1e3f20] shadow' : 'text-gray-300 hover:text-white'}`}
                  >
                    Moderado
                  </button>
                  <button
                    type="button"
                    onClick={() => applyScenario('otimista')}
                    className={`px-3 py-1 text-[11px] font-bold rounded-xl cursor-pointer transition-all ${metricSelectedScenario === 'otimista' ? 'bg-[#bf9d60] text-white shadow' : 'text-gray-300 hover:text-white'}`}
                  >
                    Otimista
                  </button>
                </div>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Simulation sliders panel */}
              <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-[#1e3f20] tracking-tight pb-3 border-b border-gray-100 flex items-center gap-2">
                    <Target size={16} className="text-[#bf9d60]" />
                    <span>Controlos da Projeção</span>
                  </h4>
                  
                  <div className="mt-4 space-y-4">
                    {/* Parameter 1: Premium Price */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium font-sans">Subscrição Premium Mensal</span>
                        <span className="font-mono font-bold text-[#1e3f20] bg-gray-50 px-2 py-0.5 rounded">
                          {formatKz(metricPremiumPrice)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="5000"
                        max="40000"
                        step="2500"
                        value={metricPremiumPrice}
                        onChange={(e) => {
                          setMetricPremiumPrice(Number(e.target.value));
                          setMetricSelectedScenario('moderado'); // Custom configuration
                        }}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1e3f20]"
                      />
                      <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                        <span>5.000 Kz</span>
                        <span>40.000 Kz</span>
                      </div>
                    </div>

                    {/* Parameter 2: Premium Conversion rate */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium font-sans">Taxa de Conversão Premium</span>
                        <span className="font-mono font-bold text-[#1e3f20] bg-gray-50 px-2 py-0.5 rounded">
                          {metricPremiumConv}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="35"
                        step="1"
                        value={metricPremiumConv}
                        onChange={(e) => {
                          setMetricPremiumConv(Number(e.target.value));
                          setMetricSelectedScenario('moderado');
                        }}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1e3f20]"
                      />
                      <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                        <span>2% (Min)</span>
                        <span>35% (Max)</span>
                      </div>
                    </div>

                    {/* Parameter 3: Monthly specialist growth */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium font-sans">Crescimento de Mapeamento</span>
                        <span className="font-mono font-bold text-[#1e3f20] bg-gray-50 px-2 py-0.5 rounded">
                          +{metricMonthlyGrowth} / mês
                        </span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="25"
                        step="1"
                        value={metricMonthlyGrowth}
                        onChange={(e) => {
                          setMetricMonthlyGrowth(Number(e.target.value));
                          setMetricSelectedScenario('moderado');
                        }}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1e3f20]"
                      />
                      <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                        <span>+2 pros/mês</span>
                        <span>+25 pros/mês</span>
                      </div>
                    </div>

                    {/* Parameter 4: Consultations booking commission */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium font-sans">Comissão de Agendamento</span>
                        <span className="font-mono font-bold text-[#1e3f20] bg-gray-50 px-2 py-0.5 rounded">
                          {formatKz(metricCommissionFee)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="8000"
                        step="500"
                        value={metricCommissionFee}
                        onChange={(e) => {
                          setMetricCommissionFee(Number(e.target.value));
                          setMetricSelectedScenario('moderado');
                        }}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1e3f20]"
                      />
                      <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                        <span>Grátis</span>
                        <span>8.000 Kz /ticket</span>
                      </div>
                    </div>

                    {/* Parameter 5: Bookings per active pro */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium font-sans">Frequência de Consultas</span>
                        <span className="font-mono font-bold text-[#1e3f20] bg-gray-50 px-2 py-0.5 rounded">
                          {metricConsultationsPerPro} / pro / mês
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="8"
                        step="1"
                        value={metricConsultationsPerPro}
                        onChange={(e) => {
                          setMetricConsultationsPerPro(Number(e.target.value));
                          setMetricSelectedScenario('moderado');
                        }}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#1e3f20]"
                      />
                      <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                        <span>1 consulta</span>
                        <span>8 consultas</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-dashed border-[#EBE6DD] mt-6 text-[11px] text-gray-500 leading-relaxed font-sans">
                  <span className="font-bold text-[#1e3f20] block mb-1">💡 Mecanismos de Financiamento:</span>
                  Os especialistas registados adquirem mais visibilidade e ferramentas organizacionais através de planos personalizados.
                </div>
              </div>

              {/* Projections Key Indicators Bento Grid */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* 4 Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* KPI 1 */}
                  <div className="bg-white p-4 rounded-2xl border-l-[4px] border-[#1e3f20] border-t border-r border-b border-[#EBE6DD] shadow-sm flex flex-col justify-between">
                    <div className="text-[10px] uppercase font-mono font-extrabold tracking-wider text-gray-400">
                      MRR Inicial Projetado
                    </div>
                    <div className="mt-2 text-xl font-black text-[#1e3f20] font-sans">
                      {formatKz(firstMonthMrr)}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      No 1.º mês da projeção
                    </p>
                  </div>

                  {/* KPI 2 */}
                  <div className="bg-white p-4 rounded-2xl border-l-[4px] border-[#bf9d60] border-t border-r border-b border-[#EBE6DD] shadow-sm flex flex-col justify-between">
                    <div className="text-[10px] uppercase font-mono font-extrabold tracking-wider text-gray-400">
                      MRR Final (Mês 12)
                    </div>
                    <div className="mt-2 text-xl font-black text-[#1e3f20] font-sans">
                      {formatKz(lastMonthMrr)}
                    </div>
                    <p className="text-[10px] text-emerald-600 font-semibold mt-1 font-mono">
                      Cresc: +{Math.round((lastMonthMrr / (firstMonthMrr || 1) - 1) * 100)}%
                    </p>
                  </div>

                  {/* KPI 3 */}
                  <div className="bg-white p-4 rounded-2xl border-l-[4px] border-[#7bb896] border-t border-r border-b border-[#EBE6DD] shadow-sm flex flex-col justify-between">
                    <div className="text-[10px] uppercase font-mono font-extrabold tracking-wider text-gray-400">
                      ARR Projetado (Anual)
                    </div>
                    <div className="mt-2 text-xl font-black text-[#bf9d60] font-sans">
                      {formatKz(totalArr)}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Faturação total anualizada
                    </p>
                  </div>

                  {/* KPI 4 */}
                  <div className="bg-white p-4 rounded-2xl border-l-[4px] border-emerald-500 border-t border-r border-b border-[#EBE6DD] shadow-sm flex flex-col justify-between">
                    <div className="text-[10px] uppercase font-mono font-extrabold tracking-wider text-gray-400">
                      Cons. Facilitadas
                    </div>
                    <div className="mt-2 text-xl font-black text-gray-800 font-sans">
                      {totalBookingsFacilitated}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Atendimentos por ano
                    </p>
                  </div>
                </div>

                {/* Main Graph Card */}
                <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#1e3f20] flex items-center gap-1.5">
                        <TrendingUp size={16} className="text-[#bf9d60]" />
                        <span>Curva de Crescimento Financeiro (MRR Projetado)</span>
                      </h4>
                      <p className="text-[11px] text-gray-400">
                        Receitas estimadas ao longo dos 12 meses baseadas em subscrição premium e taxas de agendamento por especialista
                      </p>
                    </div>
                    
                    <div className="text-right text-[11px] font-mono text-gray-500 bg-gray-50 px-2.5 py-1 rounded-xl">
                      MRR Máximo: <span className="font-bold text-[#1e3f20]">{formatKz(maxMRR)}</span>
                    </div>
                  </div>

                  {/* SVG Chart */}
                  <div className="relative pt-2">
                    <svg
                      viewBox={`0 0 ${w} ${h}`}
                      className="w-full h-auto overflow-visible select-none"
                    >
                      <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1e3f20" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#7bb896" stopOpacity="0.01" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal Grid lines */}
                      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                        const yVal = pTop + cHeight - ratio * cHeight;
                        const labelText = formatKz((maxMRR || 100000) * ratio);
                        return (
                          <g key={`grid-line-${i}`}>
                            <line
                              x1={pLeft}
                              y1={yVal}
                              x2={w - pRight}
                              y2={yVal}
                              stroke="#F0EDE7"
                              strokeWidth="1"
                              strokeDasharray={ratio === 0 ? "0" : "4 4"}
                            />
                            <text
                              x={pLeft - 8}
                              y={yVal + 3}
                              className="text-[9px] fill-gray-400 text-right font-mono"
                              textAnchor="end"
                            >
                              {labelText}
                            </text>
                          </g>
                        );
                      })}

                      {/* Area beneath the curve */}
                      <path
                        d={areaPath}
                        fill="url(#chartGradient)"
                        stroke="none"
                      />

                      {/* Line connecting the points */}
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#1e3f20"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Connect points & interactivity */}
                      {graphPoints.map((pt, idx) => {
                        const isHovered = hoveredMonth === idx;
                        return (
                          <g key={`dot-${idx}`}>
                            {/* Larger invisible touch targets for better mouse triggers */}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="18"
                              className="fill-transparent cursor-pointer"
                              onMouseEnter={() => setHoveredMonth(idx)}
                              onMouseLeave={() => setHoveredMonth(null)}
                            />
                            
                            {/* Glowing effect on hover */}
                            {isHovered && (
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r="9"
                                className="fill-emerald-200 opacity-60"
                              />
                            )}

                            {/* Base data point */}
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isHovered ? "6" : "4.5"}
                              className={`${isHovered ? 'fill-[#bf9d60]' : 'fill-[#1e3f20]'} transition-all`}
                              stroke="#FFFFFF"
                              strokeWidth="1.5"
                            />

                            {/* X-axis labels */}
                            <text
                              x={pt.x}
                              y={h - pBottom + 16}
                              className={`text-[9.5px] text-center font-bold font-sans ${isHovered ? 'fill-[#1e3f20]' : 'fill-gray-400'}`}
                              textAnchor="middle"
                            >
                              {pt.monthName.slice(0, 3)}
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    {/* Live HTML Floating Tooltip */}
                    {hoveredMonth !== null && (() => {
                      const data = projectionsData[hoveredMonth];
                      const xPositionPercent = ((hoveredMonth / 11) * 75) + 6;
                      
                      return (
                        <div
                          className="absolute bg-[#1e3f20]/95 text-[#FAF8F5] p-3.5 rounded-2xl shadow-xl text-left border border-[#bf9d60]/30 backdrop-blur-sm z-50 pointer-events-none text-xs space-y-1.5 transition-all w-56 animate-fade-in"
                          style={{
                            left: `${xPositionPercent}%`,
                            top: '40px',
                          }}
                        >
                          <div className="font-extrabold pb-1.5 border-b border-[#315733] flex justify-between items-center text-[11px] font-sans">
                            <span>Mês {data.monthIndex + 1} ({data.monthName})</span>
                            <span className="text-[#bf9d60] font-mono text-[9px] uppercase tracking-wider">#{metricSelectedScenario}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Total Esp. Mapeados:</span>
                            <span className="font-bold font-mono">{data.totalMapped}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Membros Premium ({metricPremiumConv}%):</span>
                            <span className="font-bold text-emerald-300 font-mono">{data.premiumPros}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Mensalidades (Kz):</span>
                            <span className="font-bold font-mono text-gray-200">{formatKz(data.subRev)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Consultas Agendadas:</span>
                            <span className="font-bold font-mono text-gray-200">{data.estimatedBookings}</span>
                          </div>
                          <div className="flex justify-between border-t border-[#315733] pt-1.5 mt-1">
                            <span className="font-bold text-gray-200 font-sans">MRR Total Estimado:</span>
                            <span className="font-black text-rose-300 font-mono text-[13px]">{formatKz(data.mrr)}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Section: Funnel & Projection breakdown Table */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              
              {/* Marketing & Activation Funnel UI */}
              <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm space-y-4">
                <h4 className="text-sm font-extrabold text-[#1e3f20] flex items-center gap-1.5">
                  <PieChart size={17} className="text-[#bf9d60]" strokeWidth={2.5} />
                  <span>Funil de Conversão & Monetização (Angola)</span>
                </h4>
                <p className="text-[11px] text-gray-400 leading-normal">
                  Comportamento de aquisição de clientes idealizado para o ecossistema local NeuroPais.
                </p>

                <div className="space-y-4 pt-2">
                  {/* Step 1 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600">1. Audiência Orgânica / Visitantes</span>
                      <span className="font-mono text-[#1e3f20]">~2.500 / mês</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-[#1e3f20] h-full rounded-full transition-all duration-300" style={{ width: "100%" }}></div>
                    </div>
                    <span className="text-[10px] text-gray-400 block font-normal">Pais e famílias que buscam apoio neurodivergente em Angola.</span>
                  </div>

                  {/* Step 2 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600">2. Comunidade / Leads Interativos</span>
                      <span className="font-mono text-[#1e3f20]">{totalAudiencePool} registados</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-[#7bb896] h-full rounded-full transition-all duration-300" style={{ width: "55%" }}></div>
                    </div>
                    <span className="text-[10px] text-gray-400 block font-normal">Inscritos na newsletter, e lista de espera WhatsApp.</span>
                  </div>

                  {/* Step 3 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600">3. Rede de Apoio / Especialistas Ativos</span>
                      <span className="font-mono text-[#1e3f20]">{projectionsData[11].totalMapped} mapeados</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-[#bf9d60] h-full rounded-full transition-all duration-300" style={{ width: "32%" }}></div>
                    </div>
                    <span className="text-[10px] text-gray-400 block font-normal">Médicos, terapeutas e psicólogos localizados em Angola.</span>
                  </div>

                  {/* Step 4 */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-emerald-700 font-bold">4. Clientes Premium Pagantes</span>
                      <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 rounded">{endPayingProsCount} activos</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full rounded-full transition-all duration-300" style={{ width: `${Math.max(5, Math.min(metricPremiumConv * 1.5, 38))}%` }}></div>
                    </div>
                    <span className="text-[10px] text-gray-400 block font-normal">Profissionais com pacotes ativos e consultas recomendadas.</span>
                  </div>
                </div>
              </div>

              {/* Detailed Projections ledger table */}
              <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-sm flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-[#1e3f20] flex items-center gap-1.5">
                    <Briefcase size={16} className="text-[#bf9d60]" />
                    <span>Cronograma Detalhado do Plano de Negócios (Year 1)</span>
                  </h4>
                  <p className="text-[11px] text-gray-400 leading-normal">
                    Previsões mensais de receitas baseadas nas métricas estimadas. Passe o cursor por cima de qualquer mês para analisar o impacto.
                  </p>
                </div>

                <div className="overflow-x-auto max-h-[220px] overflow-y-auto mt-3 border border-gray-100 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-[#FAF8F5] text-gray-500 font-mono uppercase text-[9px] tracking-wider sticky top-0">
                      <tr>
                        <th className="p-3">Mês</th>
                        <th className="p-3 text-center">Esp. Mapeados</th>
                        <th className="p-3 text-center">Esp. Premium</th>
                        <th className="p-3 text-right">Mensalidades</th>
                        <th className="p-3 text-right font-black text-[#1e3f20]">MRR Projetado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {projectionsData.map((row, idx) => {
                        const isSelectedRow = hoveredMonth === idx;
                        return (
                          <tr
                            key={`ledger-row-${idx}`}
                            className={`transition-all duration-150 cursor-default text-[11px] ${isSelectedRow ? 'bg-emerald-50/70 font-semibold text-[#1e3f20]' : 'hover:bg-gray-50 text-gray-600'}`}
                            onMouseEnter={() => setHoveredMonth(idx)}
                            onMouseLeave={() => setHoveredMonth(null)}
                          >
                            <td className="p-3 font-medium flex items-center gap-1.5">
                              {isSelectedRow && <span className="w-1.5 h-1.5 bg-[#bf9d60] rounded-full animate-pulse shrink-0"></span>}
                              Mês {row.monthIndex + 1} ({row.monthName})
                            </td>
                            <td className="p-3 text-center font-mono">{row.totalMapped}</td>
                            <td className="p-3 text-center font-mono text-emerald-700 font-bold">{row.premiumPros}</td>
                            <td className="p-3 text-right font-mono text-gray-500">{formatKz(row.subRev)}</td>
                            <td className="p-3 text-right font-mono font-bold text-[#1e3f20] bg-gray-50/40">
                              {formatKz(row.mrr)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-3 border-t border-gray-100 gap-2 mt-4">
                  <span className="text-[10px] text-gray-400 italic">
                    * Projeções calculadas com base no inventário real do portal NeuroPais.
                  </span>
                  <div className="text-[10px] font-bold text-[#1e3f20] bg-[#bf9d60]/10 border border-[#bf9d60]/20 px-3 py-1 rounded-full font-mono">
                    PONTO DE EQUILÍBRIO: <span className="text-[#bf9d60]">ATINGIDO (MÊS 1)</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        );
      })()}

      {/* SUB-TAB 10: MODERAÇÃO E VERIFICAÇÃO DE CARTEIRAS DE ESPECIALISTAS */}
      {adminTab === 'licensing' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold font-display text-[#1e3f20] flex items-center gap-2">
                  <Award className="text-[#bf9d60]" />
                  <span>Moderação & Verificação de Cédulas Especiais</span>
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Gerencie a autenticidade profissional de terapeutas, psicólogos e pediatras inscritos na plataforma NeuroPais Angola.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLicenseFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${licenseFilter === 'all' ? 'bg-[#1e3f20] text-white shadow-xs' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  Todas ({professionals.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLicenseFilter('pendente')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${licenseFilter === 'pendente' ? 'bg-amber-600 text-white shadow-xs' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
                >
                  <Clock size={12} />
                  <span>Pendentes ({professionals.filter(p => p.licenseStatus === 'pendente').length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLicenseFilter('aprovado')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${licenseFilter === 'aprovado' ? 'bg-emerald-700 text-white shadow-xs' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'}`}
                >
                  <CheckCircle size={12} />
                  <span>Aprovados ({professionals.filter(p => p.licenseStatus === 'aprovado').length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLicenseFilter('rejeitado')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${licenseFilter === 'rejeitado' ? 'bg-red-600 text-white shadow-xs' : 'bg-red-50 text-red-800 hover:bg-red-100'}`}
                >
                  <X size={12} />
                  <span>Recusados ({professionals.filter(p => p.licenseStatus === 'rejeitado').length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLicenseFilter('nao_enviado')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${licenseFilter === 'nao_enviado' ? 'bg-[#5e5a52] text-white shadow-xs' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                >
                  Sem Envio ({professionals.filter(p => !p.licenseStatus || p.licenseStatus === 'nao_enviado').length})
                </button>
              </div>
            </div>

            {/* Micro stats banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 mb-2">
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <span className="text-[10px] text-gray-400 block uppercase tracking-wider font-bold">Solicitudes de Cédula</span>
                <span className="text-lg font-bold text-gray-700">{professionals.filter(p => p.licenseStatus && p.licenseStatus !== 'nao_enviado').length}</span>
              </div>
              <div className="bg-[#FAF5EF] p-3 rounded-2xl border border-[#EBE6DD]">
                <span className="text-[10px] text-amber-700 block uppercase tracking-wider font-bold">Aguardando Avaliação</span>
                <span className="text-lg font-bold text-amber-600">{professionals.filter(p => p.licenseStatus === 'pendente').length}</span>
              </div>
              <div className="bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">
                <span className="text-[10px] text-emerald-700 block uppercase tracking-wider font-bold">Inscrições Auditadas</span>
                <span className="text-lg font-bold text-emerald-800">{professionals.filter(p => p.licenseStatus === 'aprovado').length}</span>
              </div>
              <div className="bg-red-50/40 p-3 rounded-2xl border border-red-100">
                <span className="text-[10px] text-red-700 block uppercase tracking-wider font-bold">Inscrições Rejeitadas</span>
                <span className="text-lg font-bold text-red-700">{professionals.filter(p => p.licenseStatus === 'rejeitado').length}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Col: Master Lists */}
            <div className={`space-y-4 ${licenseEditId ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
              <div className="bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-xs space-y-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 border-b border-gray-100 pb-2">
                  Especialistas Filtrados ({
                    professionals.filter(p => {
                      if (licenseFilter === 'all') return true;
                      if (licenseFilter === 'nao_enviado') return !p.licenseStatus || p.licenseStatus === 'nao_enviado';
                      return p.licenseStatus === licenseFilter;
                    }).length
                  })
                </h4>

                <div className="divide-y divide-gray-100 overflow-y-auto max-h-[600px] pr-1">
                  {professionals.filter(p => {
                    if (licenseFilter === 'all') return true;
                    if (licenseFilter === 'nao_enviado') return !p.licenseStatus || p.licenseStatus === 'nao_enviado';
                    return p.licenseStatus === licenseFilter;
                  }).length === 0 ? (
                    <div className="text-center py-12 space-y-2">
                      <AlertCircle className="mx-auto text-gray-300" size={32} />
                      <p className="text-xs text-gray-500 font-semibold">Nenhum especialista coincide com o filtro de cédulas selecionado.</p>
                      <button 
                        onClick={() => setLicenseFilter('all')}
                        className="text-xs text-[#1e3f20] font-bold hover:underline"
                      >
                        Ver todos especialistas
                      </button>
                    </div>
                  ) : (
                    professionals.filter(p => {
                      if (licenseFilter === 'all') return true;
                      if (licenseFilter === 'nao_enviado') return !p.licenseStatus || p.licenseStatus === 'nao_enviado';
                      return p.licenseStatus === licenseFilter;
                    }).map((pro) => {
                      const isPending = pro.licenseStatus === 'pendente';
                      const isApproved = pro.licenseStatus === 'aprovado';
                      const isRejected = pro.licenseStatus === 'rejeitado';

                      return (
                        <div 
                          key={pro.id} 
                          className={`py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors p-3 rounded-2xl ${licenseEditId === pro.id ? 'bg-amber-50/40 border border-amber-200' : 'hover:bg-gray-50'}`}
                        >
                          <div className="flex gap-3 items-start">
                            <div className="h-10 w-10 bg-gray-100 rounded-xl flex items-center justify-center font-bold text-gray-600 shrink-0 text-sm">
                              {pro.initials}
                            </div>
                            <div className="space-y-0.5 text-left">
                              <h5 className="font-bold text-[#1e3f20] text-xs sm:text-sm flex items-center gap-1.5 flex-wrap">
                                <span>{pro.name}</span>
                                {pro.isPremium && <Crown size={11} className="text-amber-500 fill-amber-500" />}
                              </h5>
                              <p className="text-[11.5px] text-[#7bb896] font-semibold">{pro.specialty} • {pro.city}</p>
                              {pro.licenseNumber ? (
                                <p className="text-[10px] text-gray-500 font-mono">
                                  Cédula: <strong className="text-gray-700">{pro.licenseNumber}</strong> • Emissor: <strong className="text-gray-700">{pro.licenseIssuer}</strong>
                                </p>
                              ) : (
                                <p className="text-[10px] text-gray-400 italic">Nenhuma cédula fornecida ainda.</p>
                              )}
                              
                              {pro.licenseNotes && (
                                <p className="text-[10px] bg-red-50 text-red-800 p-1.5 rounded-md border border-red-100 max-w-sm mt-1">
                                  Motivo de Recusa: "{pro.licenseNotes}"
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                            {/* License status badge */}
                            <span className={`text-[9px] font-mono leading-none font-bold py-1 px-2 rounded-full uppercase tracking-wider border ${
                              isApproved ? 'bg-emerald-50 text-emerald-800 border-emerald-150' :
                              isRejected ? 'bg-red-50 text-red-800 border-red-150' :
                              isPending ? 'bg-amber-50 text-amber-850 border-amber-200 animate-pulse' :
                              'bg-gray-50 text-gray-400 border-gray-200'
                            }`}>
                              {isApproved ? 'Cédula Ativa' :
                               isRejected ? 'Cédula Recusada' :
                               isPending ? 'Pendente Análise' : 'Sem Cédula'}
                            </span>

                            {pro.licenseNumber ? (
                              <button
                                onClick={() => {
                                  setLicenseEditId(pro.id);
                                  setLicenseEditStatus(pro.licenseStatus || 'pendente');
                                  setLicenseEditNotes(pro.licenseNotes || '');
                                }}
                                className="text-xs bg-[#1e3f20] hover:bg-[#2f563d] text-white font-bold py-1.5 px-3 rounded-lg cursor-pointer flex items-center gap-1 transition-all"
                              >
                                <span>Avaliar</span>
                                <ExternalLink size={10} />
                              </button>
                            ) : (
                              <button
                                disabled
                                className="text-xs bg-gray-50 text-gray-400 font-bold py-1.5 px-3 rounded-lg cursor-not-allowed border border-gray-150"
                              >
                                Indisponível
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Right Col: Moderation Sandbox Box */}
            {licenseEditId && (() => {
              const selectedPro = professionals.find(p => p.id === licenseEditId);
              if (!selectedPro) return null;

              return (
                <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-[#EBE6DD] shadow-md space-y-5 animate-slide-up sticky top-6">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                      <ShieldAlert size={16} className="text-amber-500" />
                      <span>Console de Auditoria</span>
                    </h4>
                    <button
                      onClick={() => setLicenseEditId(null)}
                      className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg cursor-pointer animate-fade-in"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Professional ID Badge Replica/Mockup */}
                  <div className="space-y-1.5 text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Prévia da Cédula Registada</span>
                    
                    {/* Realistic ID Badge Card render */}
                    <div className="relative overflow-hidden w-full aspect-video bg-gradient-to-br from-[#122A16] to-[#1e3f20] rounded-2xl border-4 border-[#bf9d60] p-4 text-white shadow-md flex flex-col justify-between">
                      {/* Grid background texture overlay */}
                      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
                      
                      {/* Gold Header stamp */}
                      <div className="flex justify-between items-start border-b border-[#bf9d60]/30 pb-2">
                        <div className="text-left">
                          <span className="text-[8px] tracking-widest font-mono text-[#bf9d60] uppercase block">REPÚBLICA DE ANGOLA</span>
                          <span className="text-[9px] font-bold text-gray-200 tracking-wider">REGISTO NACIONAL DE TERAPEUTAS</span>
                        </div>
                        <Award size={18} className="text-[#bf9d60] shrink-0" />
                      </div>

                      {/* Main card detail */}
                      <div className="flex gap-3 my-2 items-center">
                        <div className="h-12 w-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center font-bold text-lg text-[#bf9d60] tracking-tight relative overflow-hidden shrink-0">
                          {selectedPro.licenseAttachment ? (
                            <img src={selectedPro.licenseAttachment} alt="Audit preview" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                          ) : (
                            <span>{selectedPro.initials}</span>
                          )}
                          {licenseEditStatus === 'aprovado' && (
                            <div className="absolute top-0 right-0 h-3 w-3 bg-emerald-500 border border-white rounded-full"></div>
                          )}
                        </div>
                        <div className="text-left space-y-0.5">
                          <p className="text-xs font-bold leading-none">{selectedPro.name}</p>
                          <p className="text-[9px] text-[#7bb896] font-semibold">{selectedPro.specialty}</p>
                          <p className="text-[9px] font-mono text-gray-305">Cidade: {selectedPro.city}</p>
                        </div>
                      </div>

                      {/* Bottom stamp */}
                      <div className="flex justify-between items-end border-t border-[#bf9d60]/20 pt-2 font-mono text-[8px] text-gray-450">
                        <div>
                          <span>CÉDULA Nº: </span>
                          <span className="text-white font-bold text-[9.5px] uppercase">{selectedPro.licenseNumber || 'PENDENTE'}</span>
                        </div>
                        <div className="text-right">
                          <span className="block text-gray-400">ENTIDADE EMISSORA:</span>
                          <span className="text-[#bf9d65] font-bold font-sans uppercase">{selectedPro.licenseIssuer || 'NÃO DESIGNADO'}</span>
                        </div>
                      </div>

                      {/* Watermark badge sticker */}
                      <div className="absolute bottom-5 right-5 h-16 w-16 rounded-full border-4 border-dashed border-[#bf9d60]/10 flex items-center justify-center -rotate-12 pointer-events-none font-bold text-[6px] tracking-widest text-[#bf9d60]/15 select-none uppercase">
                        {licenseEditStatus === 'aprovado' ? 'VALIDADA' : 'AUDITORIA'}
                      </div>
                    </div>
                  </div>

                  {/* Document Attachment Preview */}
                  {selectedPro.licenseAttachment && (
                    <div className="space-y-1.5 text-left">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Documento Original Fornecido</span>
                      <div className="border border-gray-150 p-2 rounded-xl bg-gray-50 flex flex-col items-center">
                        <img 
                          src={selectedPro.licenseAttachment} 
                          alt="Anexo de Cédula de Identificação" 
                          referrerPolicy="no-referrer"
                          className="max-h-44 object-contain rounded-lg shadow-sm border border-white" 
                        />
                        <a 
                          href={selectedPro.licenseAttachment} 
                          download={`cedula_${selectedPro.name.toLowerCase().replace(/\s+/g, '_')}`}
                          className="mt-2 text-[10px] text-[#1e3f20] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink size={10} />
                          <span>Descarregar Fotografia Original</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Moderation Controls Form */}
                  <div className="space-y-4 pt-1 border-t border-gray-100 text-left">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 block">Status de Validação Cédula</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setLicenseEditStatus('pendente')}
                          className={`py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${licenseEditStatus === 'pendente' ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-3xs' : 'bg-white text-gray-600 border-gray-250 hover:bg-gray-50'}`}
                        >
                          Pendente
                        </button>
                        <button
                          type="button"
                          onClick={() => setLicenseEditStatus('aprovado')}
                          className={`py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${licenseEditStatus === 'aprovado' ? 'bg-emerald-50 text-emerald-950 border-emerald-300 shadow-3xs' : 'bg-white text-gray-600 border-gray-250 hover:bg-gray-50'}`}
                        >
                          Aprovar
                        </button>
                        <button
                          type="button"
                          onClick={() => setLicenseEditStatus('rejeitado')}
                          className={`py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${licenseEditStatus === 'rejeitado' ? 'bg-red-50 text-red-955 border-red-300 shadow-3xs' : 'bg-white text-gray-600 border-gray-250 hover:bg-gray-50'}`}
                        >
                          Recusar
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-700 block">
                        {licenseEditStatus === 'rejeitado' ? 'Motivo da Recusa (Obrigatório) *' : 'Notas do Auditor / Observações'}
                      </label>
                      <textarea
                        rows={3}
                        value={licenseEditNotes}
                        onChange={(e) => setLicenseEditNotes(e.target.value)}
                        placeholder={licenseEditStatus === 'rejeitado' ? 'Escreva o motivo para orientação do profissional (Ex: Fotocópia da cédula desfocada, por favor envie uma imagem legível. Ou o número de cédula não consta do registro oficial).' : 'Observações internas da auditoria...'}
                        className="w-full text-xs bg-gray-50 border border-gray-200 focus:bg-white rounded-xl p-2.5 focus:border-[#1e3f20] focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (licenseEditStatus === 'rejeitado' && !licenseEditNotes.trim()) {
                            alert('Escreva o motivo da recusa para orientar o profissional.');
                            return;
                          }
                          handleSaveLicenseStatus(licenseEditId, licenseEditStatus, licenseEditNotes);
                        }}
                        className="flex-1 bg-[#1e3f20] hover:bg-[#2f563d] text-white font-bold py-2.5 rounded-xl text-xs tracking-wide uppercase cursor-pointer"
                      >
                        Confirmar Avaliação
                      </button>
                      <button
                        type="button"
                        onClick={() => setLicenseEditId(null)}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-250 text-gray-600 font-bold rounded-xl text-xs uppercase cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SUB-TAB 11: PREMIUM SUBSCRIPTIONS MODERATION */}
      {adminTab === 'subscriptions' && (
        <div className="space-y-6 animate-fade-in" id="panel-tab-subscriptions">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-amber-50 to-amber-100/30 p-6 rounded-3xl border border-amber-200">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">Gestão de Finanças & Auditoria</span>
              <h3 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20] m-0">
                Gestão de Pagamentos Pendentes
              </h3>
              <p className="text-xs text-gray-500 m-0 leading-relaxed max-w-xl">
                Valide os comprovativos de transferências (IBAN), pagamentos por referência ou depósitos bancários dos especialistas. Ative o Selo de Destaque Nacional somente após confirmar a liquidação financeira.
              </p>
            </div>
            
            <div className="flex gap-4">
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-gray-150 text-center shadow-xs">
                <span className="text-lg font-bold text-[#1e3f20] block">
                  {professionals.filter(p => p.premiumStatus === 'pendente').length}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pendentes</span>
              </div>
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-gray-150 text-center shadow-xs">
                <span className="text-lg font-bold text-amber-600 block">
                  {professionals.filter(p => p.isPremium).length}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Ativos</span>
              </div>
            </div>
          </div>

          {/* Subscriptions Filter Bars */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-150">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPremiumFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${premiumFilter === 'all' ? 'bg-[#1e3f20] text-white shadow-xs' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                Todos ({professionals.filter(p => p.premiumStatus && p.premiumStatus !== 'nenhum').length})
              </button>
              <button
                type="button"
                onClick={() => setPremiumFilter('pendente')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${premiumFilter === 'pendente' ? 'bg-amber-600 text-white shadow-xs' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
              >
                <Clock size={12} />
                <span>Pendentes de Auditoria ({professionals.filter(p => p.premiumStatus === 'pendente').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setPremiumFilter('ativo')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${premiumFilter === 'ativo' ? 'bg-emerald-700 text-white shadow-xs' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'}`}
              >
                <CheckCircle size={12} />
                <span>Ativas / Aprovadas ({professionals.filter(p => p.premiumStatus === 'ativo').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setPremiumFilter('recusado')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${premiumFilter === 'recusado' ? 'bg-red-600 text-white shadow-xs' : 'bg-red-50 text-red-800 hover:bg-red-100'}`}
              >
                <X size={12} />
                <span>Rejeitadas ({professionals.filter(p => p.premiumStatus === 'recusado').length})</span>
              </button>
            </div>
          </div>

          {/* Double column Split View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left list block */}
            <div className={`space-y-4 ${premiumEditId ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
              <div className="bg-white rounded-3xl border border-[#EBE6DD] shadow-sm overflow-hidden">
                <div className="border-b border-[#EBE6DD] bg-gray-50/50 px-6 py-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#1e3f20] m-0">Lista de Subscritores</h4>
                </div>

                <div className="divide-y divide-gray-100">
                  {(() => {
                    const subset = professionals.filter(p => {
                      if (!p.premiumStatus || p.premiumStatus === 'nenhum') return false;
                      if (premiumFilter === 'all') return true;
                      return p.premiumStatus === premiumFilter;
                    });

                    if (subset.length === 0) {
                      return (
                        <div className="p-8 text-center text-gray-400 text-xs py-12">
                          Não foram encontradas solicitações para este filtro.
                        </div>
                      );
                    }

                    return subset.map(pro => {
                      // Status styling
                      let statusBadge = null;
                      if (pro.premiumStatus === 'pendente') {
                        statusBadge = <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-200">Aguardando Aprovação</span>;
                      } else if (pro.premiumStatus === 'ativo') {
                        statusBadge = <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-250 flex items-center gap-1">★ Destaque Ativo</span>;
                      } else if (pro.premiumStatus === 'recusado') {
                        statusBadge = <span className="bg-red-50 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded border border-red-200">Recusada</span>;
                      }

                      return (
                        <div 
                          key={pro.id}
                          className={`py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors p-4 rounded-2xl ${premiumEditId === pro.id ? 'bg-amber-50/20 border border-amber-300' : 'hover:bg-gray-50/60'}`}
                        >
                          <div className="flex gap-3">
                            <span className="h-10 w-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-900 font-extrabold text-xs shrink-0 font-mono">
                              {pro.initials || pro.name.substring(0,2).toUpperCase()}
                            </span>
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <h5 className="font-bold text-[#1e3f20] text-sm m-0">{pro.name}</h5>
                                {statusBadge}
                              </div>
                              <p className="text-xs text-gray-500 m-0">{pro.specialty} em {pro.location}</p>
                              
                              <div className="flex items-center gap-4 text-[10.5px] text-gray-500 font-mono pt-1">
                                <span>Méto: <strong className="text-gray-700 uppercase">{pro.premiumPaymentMethod || 'Indefinido'}</strong></span>
                                <span>Ref/Comprovante: <strong className="text-gray-700">{pro.premiumReferenceCode || 'Não indicado'}</strong></span>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setPremiumEditId(pro.id);
                                setPremiumEditStatus(pro.premiumStatus || 'pendente');
                                setPremiumEditNotes(pro.premiumNotes || '');
                              }}
                              className="px-3.5 py-1.5 bg-[#1e3f20] hover:bg-[#2e5d33] text-white text-[11px] font-bold tracking-wide rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                            >
                              <Award size={13} />
                              <span>Auditar Pagamento</span>
                            </button>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>

            {/* Right edit block */}
            {premiumEditId && (() => {
              const selectedPro = professionals.find(p => p.id === premiumEditId);
              if (!selectedPro) return null;

              return (
                <div className="lg:col-span-5 bg-white rounded-3xl border border-amber-200 shadow-md p-6 space-y-5 animate-slide-in relative">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-400 to-amber-500"></div>
                  
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 uppercase tracking-widest block w-fit">Avaliação do Admin</span>
                      <h4 className="font-bold text-base text-[#1e3f20] m-0">Avaliar Borderô Financeiro</h4>
                      <p className="text-[11px] text-gray-400 m-0">Especialista: <strong>{selectedPro.name}</strong></p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPremiumEditId(null)}
                      className="text-gray-400 hover:text-gray-600 p-1 bg-gray-50 hover:bg-gray-100 rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-150 space-y-2 font-mono text-xs">
                    <p className="m-0 text-[10px] text-gray-400 uppercase tracking-wider font-sans font-bold">Resumo Registado pelo Requerente:</p>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Especialista ID:</span>
                      <span className="text-gray-800 font-bold">{selectedPro.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Canal de Liquidação:</span>
                      <span className="text-gray-800 font-bold uppercase">{selectedPro.premiumPaymentMethod || 'Multicaixa'}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-100 pb-1.5">
                      <span className="text-gray-500">Comprovativo / Telefone:</span>
                      <span className="text-[#1e3f20] font-extrabold select-all bg-amber-55 px-1.5 py-0.5 rounded">{selectedPro.premiumReferenceCode}</span>
                    </div>
                    {selectedPro.email && (
                      <div className="flex justify-between pt-1">
                        <span className="text-gray-500">E-mail:</span>
                        <span className="text-gray-700">{selectedPro.email}</span>
                      </div>
                    )}
                    {selectedPro.phone && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">Contact:</span>
                        <span className="text-gray-700">{selectedPro.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3.5 pt-1">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block">Decisão da Auditoria Bancária *</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPremiumEditStatus('ativo')}
                          className={`py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${premiumEditStatus === 'ativo' ? 'bg-emerald-50 text-emerald-950 border-emerald-300 shadow-sm' : 'bg-white text-gray-600 border-gray-250 hover:bg-gray-50'}`}
                        >
                          Confirmar Receção & Ativar Destaque
                        </button>
                        <button
                          type="button"
                          onClick={() => setPremiumEditStatus('recusado')}
                          className={`py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${premiumEditStatus === 'recusado' ? 'bg-red-50 text-red-955 border-red-300 shadow-sm' : 'bg-white text-gray-600 border-gray-250 hover:bg-gray-50'}`}
                        >
                          Recusar Comprovativo
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-700 block">
                        {premiumEditStatus === 'recusado' ? 'Motivo da Recusa (Obrigatório) *' : 'Notas do Auditor / Justificativo'}
                      </label>
                      <textarea
                        rows={3}
                        value={premiumEditNotes}
                        onChange={(e) => setPremiumEditNotes(e.target.value)}
                        placeholder={premiumEditStatus === 'recusado' ? 'Escreva o motivo para orientação do profissional (Ex: O Borderô nº 1234789 foi rejeitado pelo banco com status de saldo insuficiente ou valor incoerente com o plano selecionado).' : 'Observações adicionais para arquivo...'}
                        className="w-full text-xs bg-gray-50 border border-gray-200 focus:bg-white rounded-xl p-2.5 focus:border-[#1e3f20] focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (premiumEditStatus === 'recusado' && !premiumEditNotes.trim()) {
                            alert('Escreva o motivo da recusa para notificar o especialista da falha.');
                            return;
                          }
                          handleSavePremiumStatus(premiumEditId, premiumEditStatus, premiumEditNotes);
                        }}
                        className="flex-1 bg-[#1e3f20] hover:bg-[#284f2e] text-white font-bold py-2.5 rounded-xl text-xs tracking-wide uppercase cursor-pointer"
                      >
                        Confirmar Avaliação Financeira
                      </button>
                      <button
                        type="button"
                        onClick={() => setPremiumEditId(null)}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-250 text-gray-600 font-bold rounded-xl text-xs uppercase cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SUB-TAB 12: SPECIALIST EVALUATIONS MODERATION */}
      {adminTab === 'evaluations' && (
        <div className="space-y-6 animate-fade-in" id="panel-tab-evaluations">
          {/* Header Block */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-50 to-emerald-100/30 p-6 rounded-3xl border border-emerald-200">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-105 px-2.5 py-1 rounded-full">
                Moderação de Selos & Inscrições
              </span>
              <h3 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20] m-0">
                Módulo de Auditoria de Avals Científicos
              </h3>
              <p className="text-xs text-gray-500 m-0 leading-relaxed max-w-xl">
                Valide a fidedignidade do registo profissional (Ordem dos Médicos, APSA) e o parecer científico emitido pelos especialistas. Ative o selo público de Aval para que os encarregados de educação vejam o suporte comunitário.
              </p>
            </div>

            <div className="flex gap-4">
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-gray-150 text-center shadow-xs">
                <span className="text-lg font-bold text-amber-500 block">
                  {specialistEvaluations.filter(e => !e.approved).length}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Pendentes</span>
              </div>
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-gray-150 text-center shadow-xs">
                <span className="text-lg font-bold text-[#1e3f20] block">
                  {specialistEvaluations.filter(e => e.approved).length}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Aprovados</span>
              </div>
            </div>
          </div>

          {/* Evaluations Admin Table List */}
          <div className="bg-white rounded-3xl border border-[#EBE6DD] overflow-hidden shadow-xs">
            {specialistEvaluations.length === 0 ? (
              <div className="text-center py-12 text-gray-400 space-y-1">
                <p className="font-bold text-sm">Sem avaliações registadas.</p>
                <p className="text-xs">Não existem avals para exibir na administração ainda.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-[#EBE6DD] text-gray-600 font-bold font-mono text-[10px] uppercase tracking-wider">
                      <th className="p-4">Especialista</th>
                      <th className="p-4">Cédula & Província</th>
                      <th className="p-4">Parecer / Avaliação</th>
                      <th className="p-4">Nível de Aval</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE6DD] text-xs">
                    {specialistEvaluations.map((ev) => (
                      <tr key={ev.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 bg-[#1e3f20]/10 rounded-full flex items-center justify-center font-bold text-[#1e3f20]">
                              {ev.name[0]}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 m-0">{ev.name}</p>
                              <p className="text-[10px] text-gray-400 font-bold m-0">{ev.specialty}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="font-mono text-xs font-bold text-emerald-800 m-0">{ev.licenseNumber}</p>
                          <p className="text-[10px] text-gray-500 m-0">{ev.city}</p>
                        </td>
                        <td className="p-4 max-w-xs md:max-w-md">
                          <div className="flex items-center gap-1 mb-1 text-amber-500">
                            {Array.from({ length: ev.rating }).map((_, i) => (
                              <Star key={i} size={10} className="fill-current" />
                            ))}
                          </div>
                          <p className="text-gray-600 leading-relaxed m-0 italic">"{ev.comment}"</p>
                          <p className="text-[9px] text-gray-400 font-mono mt-1">Data: {new Date(ev.createdAt).toLocaleString('pt-PT')}</p>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold leading-none ${
                            ev.endorsementType === 'Aval Pleno' 
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                              : ev.endorsementType === 'Aval de Conteúdo'
                                ? 'bg-blue-50 text-blue-800 border border-blue-100'
                                : 'bg-amber-50 text-amber-800 border border-amber-100'
                          }`}>
                            {ev.endorsementType}
                          </span>
                        </td>
                        <td className="p-4">
                          {ev.approved ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase">
                              <Check size={10} />
                              <span>Ativo / Público</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase animate-pulse">
                              <AlertCircle size={10} />
                              <span>Pendente Moderação</span>
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            {!ev.approved && (
                              <button
                                onClick={async () => {
                                  try {
                                    const updated = { ...ev, approved: true };
                                    await saveSpecialistEvaluationRaw(updated);
                                    setSpecialistEvaluations(prev => prev.map(item => item.id === ev.id ? updated : item));
                                  } catch (err) {
                                    console.error(err);
                                    alert('Erro ao aprovar.');
                                  }
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] uppercase shadow-xs cursor-pointer border-0"
                              >
                                Ativar Selo
                              </button>
                            )}
                            <button
                              onClick={() => setConfirmDeleteEvalId(ev.id)}
                              className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-2 py-1.5 rounded-xl text-[10px] uppercase cursor-pointer border-0"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Delete Dialog Confirmation */}
          {confirmDeleteEvalId && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
                <Trash2 size={40} className="text-red-500 mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-gray-900">Eliminar Aval Técnico</h4>
                  <p className="text-xs text-gray-500">
                    Tem certeza de que deseja apagar permanentemente este endosso científico da plataforma NeuroPais? Esta ação é irreversível.
                  </p>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={async () => {
                      try {
                        await deleteSpecialistEvaluationRaw(confirmDeleteEvalId);
                        setSpecialistEvaluations(prev => prev.filter(e => e.id !== confirmDeleteEvalId));
                        setConfirmDeleteEvalId(null);
                      } catch (err) {
                        console.error(err);
                        alert('Erro ao apagar.');
                      }
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase cursor-pointer border-0"
                  >
                    Sim, Eliminar
                  </button>
                  <button
                    onClick={() => setConfirmDeleteEvalId(null)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-250 text-gray-600 font-bold rounded-xl text-xs uppercase cursor-pointer border-0"
                  >
                    Voltar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </section>
  );
}
