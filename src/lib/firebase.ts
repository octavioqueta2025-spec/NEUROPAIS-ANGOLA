/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Professional, Article, ContactMessage, SubscriberItem, HeroSlide, SpecialistEvaluation } from '../types';
import { INITIAL_PROFESSIONALS, ARTICLES_DATA } from '../data';

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide_fala',
    imageUrl: '/images/hero_slider_speech_1781352875808.jpg',
    title: 'Estimulação de Fala no Lar',
    description: 'A comunicação e a fala florescem no afeto e nas brincadeiras integradas no quotidiano das famílias angolanas.',
    categoryColor: '#7bb896',
    tabName: 'Artigos & Dicas',
    targetTab: 'blog'
  },
  {
    id: 'slide_sensorial',
    imageUrl: '/images/hero_slider_sensory_1781352889329.jpg',
    title: 'Acolhimento & Reações Sensoriais',
    description: 'Compreender o silêncio, respeitar as reações individuais e aprender a lidar com as sobrecargas auditivas ou táteis.',
    categoryColor: '#4fa0d8',
    tabName: 'Avaliação Amigável',
    targetTab: 'assessment'
  },
  {
    id: 'slide_especialistas',
    imageUrl: '/images/hero_slider_community_1781352902067.jpg',
    title: 'Guias de Apoio Clínico',
    description: 'Encontre orientação simplificada e conecte-se com profissionais e terapeutas em Angola sem tabus ou medos.',
    categoryColor: '#d5c0a3',
    tabName: 'Encontrar Especialistas',
    targetTab: 'directory'
  }
];

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth();
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Check connection on boot (Mandatory constraint in firebase-integration SKILL.md)
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test-connection-doc', 'ping'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Please check your Firebase configuration or network status.");
    }
  }
}
testConnection();

// --- Firestore CRUD functions with error wrapping ---

// 1. Professionals
export async function fetchProfessionalsRaw(): Promise<Professional[]> {
  const pathStr = 'professionals';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: Professional[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as Professional);
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function fetchProfessionalsAndSeed(): Promise<Professional[]> {
  try {
    const list = await fetchProfessionalsRaw();
    if (list.length > 0) {
      return list;
    }
    // Only seed if we have a logged-in admin
    if (auth.currentUser?.email === 'octavio.queta2025@gmail.com') {
      console.log("Seeding professionals into Firestore...");
      for (const pro of INITIAL_PROFESSIONALS) {
        await saveProfessionalRaw(pro);
      }
    }
    return INITIAL_PROFESSIONALS;
  } catch (err) {
    return INITIAL_PROFESSIONALS;
  }
}

export async function saveProfessionalRaw(pro: Professional): Promise<void> {
  const pathStr = `professionals/${pro.id}`;
  try {
    await setDoc(doc(db, 'professionals', pro.id), pro);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function deleteProfessionalRaw(id: string): Promise<void> {
  const pathStr = `professionals/${id}`;
  try {
    await deleteDoc(doc(db, 'professionals', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

// 2. WhatsApp Waitlist
export interface WaitlistItem {
  name: string;
  phone: string;
  dateTime: string;
  contacted: boolean;
  id?: string; // local firestore doc ID
}

export async function fetchWhatsappWaitlistRaw(): Promise<WaitlistItem[]> {
  const pathStr = 'whatsapp_waitlist';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: WaitlistItem[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({
        id: docSnap.id,
        ...(docSnap.data() as Omit<WaitlistItem, 'id'>)
      });
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function addWhatsappWaitlistEntryRaw(item: Omit<WaitlistItem, 'id'>): Promise<string> {
  const pathStr = 'whatsapp_waitlist';
  try {
    const docRef = await addDoc(collection(db, pathStr), item);
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, pathStr);
    return '';
  }
}

export async function updateWhatsappWaitlistContactedRaw(id: string, contacted: boolean): Promise<void> {
  const pathStr = `whatsapp_waitlist/${id}`;
  try {
    await updateDoc(doc(db, 'whatsapp_waitlist', id), { contacted });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, pathStr);
  }
}

export async function deleteWhatsappWaitlistEntryRaw(id: string): Promise<void> {
  const pathStr = `whatsapp_waitlist/${id}`;
  try {
    await deleteDoc(doc(db, 'whatsapp_waitlist', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

// 3. Contact Messages
export interface MessageItem extends ContactMessage {
  id?: string;
}

export async function fetchContactMessagesRaw(): Promise<MessageItem[]> {
  const pathStr = 'contact_messages';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: MessageItem[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({
        id: docSnap.id,
        ...(docSnap.data() as ContactMessage)
      });
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function addContactMessageRaw(msg: ContactMessage): Promise<void> {
  const pathStr = 'contact_messages';
  try {
    await addDoc(collection(db, pathStr), msg);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, pathStr);
  }
}

export async function updateContactMessageRaw(id: string, updates: Partial<ContactMessage>): Promise<void> {
  const pathStr = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), updates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, pathStr);
  }
}

export async function deleteContactMessageRaw(id: string): Promise<void> {
  const pathStr = `contact_messages/${id}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

// 4. Articles
export async function fetchArticlesRaw(): Promise<Article[]> {
  const pathStr = 'articles';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: Article[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as Article);
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function fetchArticlesAndSeed(): Promise<Article[]> {
  try {
    const list = await fetchArticlesRaw();
    if (list.length > 0) {
      // Merge local properties like imageUrl, in case they are not in Firestore yet
      const mergedList = list.map(item => {
        const local = ARTICLES_DATA.find(a => a.id === item.id);
        if (local) {
          const needsUpdate = !item.imageUrl && local.imageUrl;
          const updatedItem = {
            ...item,
            imageUrl: item.imageUrl || local.imageUrl
          };
          
          if (needsUpdate) {
            // Also save back to Firestore if we have a logged-in admin (the user)
            if (auth.currentUser?.email === 'octavio.queta2025@gmail.com') {
              saveArticleRaw(updatedItem).catch(err => console.error("Erro ao atualizar artigo com imagem:", err));
            }
          }
          return updatedItem;
        }
        return item;
      });
      return mergedList;
    }
    // Only seed if we have a logged-in admin
    if (auth.currentUser?.email === 'octavio.queta2025@gmail.com') {
      console.log("Seeding articles into Firestore...");
      for (const art of ARTICLES_DATA) {
        await saveArticleRaw(art);
      }
    }
    return ARTICLES_DATA;
  } catch (err) {
    return ARTICLES_DATA;
  }
}

export async function saveArticleRaw(art: Article): Promise<void> {
  const pathStr = `articles/${art.id}`;
  try {
    await setDoc(doc(db, 'articles', art.id), art);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function deleteArticleRaw(id: string): Promise<void> {
  const pathStr = `articles/${id}`;
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

// 5. Admins Collection CRUD & Helper
export interface AdminItem {
  email: string;
  addedBy: string;
  addedAt: string;
}

export async function fetchAdminsRaw(): Promise<AdminItem[]> {
  const pathStr = 'admins';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: AdminItem[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as AdminItem);
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function addAdminRaw(email: string, addedBy: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const pathStr = `admins/${normalizedEmail}`;
  try {
    const adminData: AdminItem = {
      email: normalizedEmail,
      addedBy,
      addedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'admins', normalizedEmail), adminData);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function deleteAdminRaw(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const pathStr = `admins/${normalizedEmail}`;
  try {
    await deleteDoc(doc(db, 'admins', normalizedEmail));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

export async function isUserAdmin(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === 'octavio.queta2025@gmail.com') return true;
  try {
    const docSnap = await getDoc(doc(db, 'admins', normalizedEmail));
    return docSnap.exists();
  } catch (err) {
    console.error('Error checking if user is admin:', err);
    return false;
  }
}

export async function fetchSubscribersRaw(): Promise<SubscriberItem[]> {
  const pathStr = 'subscribers';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: SubscriberItem[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as SubscriberItem);
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function addSubscriberRaw(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const idStr = normalizedEmail.replace(/[^a-zA-Z0-9]/g, '_');
  const pathStr = `subscribers/${idStr}`;
  try {
    const itemData: SubscriberItem = {
      id: idStr,
      email: normalizedEmail,
      subscribedAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'subscribers', idStr), itemData);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function deleteSubscriberRaw(id: string): Promise<void> {
  const pathStr = `subscribers/${id}`;
  try {
    await deleteDoc(doc(db, 'subscribers', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

// 6. Hero Slideshow
export async function fetchHeroSlidesRaw(): Promise<HeroSlide[]> {
  const pathStr = 'hero_slides';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: HeroSlide[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as HeroSlide);
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function fetchHeroSlidesAndSeed(): Promise<HeroSlide[]> {
  try {
    const list = await fetchHeroSlidesRaw();
    if (list.length > 0) {
      return list;
    }
    // Only seed default hero slides if a logged in user is an administrator
    if (auth.currentUser) {
      const isAdminUser = await isUserAdmin(auth.currentUser.email);
      if (isAdminUser) {
        console.log("Seeding default hero slides into Firestore...");
        for (const slide of DEFAULT_HERO_SLIDES) {
          await saveHeroSlideRaw(slide);
        }
      }
    }
    return DEFAULT_HERO_SLIDES;
  } catch (err) {
    console.warn("Could not retrieve hero slides from Firestore, using defaults:", err);
    return DEFAULT_HERO_SLIDES;
  }
}

export async function saveHeroSlideRaw(slide: HeroSlide): Promise<void> {
  const pathStr = `hero_slides/${slide.id}`;
  try {
    await setDoc(doc(db, 'hero_slides', slide.id), slide);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function deleteHeroSlideRaw(id: string): Promise<void> {
  const pathStr = `hero_slides/${id}`;
  try {
    await deleteDoc(doc(db, 'hero_slides', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}

// 7. Specialist Evaluations CRUD
export const DEFAULT_EVALUATIONS: SpecialistEvaluation[] = [
  {
    id: 'eval_default_1',
    name: 'Dra. Amélia de Sousa',
    specialty: 'Pediatra do Desenvolvimento',
    licenseNumber: 'OM-AO/8841-21',
    city: 'Luanda',
    rating: 5,
    endorsementType: 'Aval Pleno',
    comment: 'A plataforma NeuroPais representa um marco histórico para o apoio ao autismo em Angola. Os manuais de brincar e a avaliação amigável estão desenhados de forma fidedigna às necessidades locais, ajudando imensamente as famílias a navegar os primeiros sinais de alerta sem tabus e com absoluta leveza técnica.',
    createdAt: '2026-06-10T10:00:00Z',
    approved: true
  },
  {
    id: 'eval_default_2',
    name: 'Dr. Sílvio Quitembo',
    specialty: 'Psicólogo Clínico & Terapeuta Familiar',
    licenseNumber: 'APS-AO/1109-24',
    city: 'Lubango',
    rating: 5,
    endorsementType: 'Aval de Conteúdo',
    comment: 'Como profissional de saúde mental em Angola, valido integralmente os Guias de Direitos e os Manuais Operacionais aqui disponibilizados. É uma ferramenta de extrema utilidade clínica que empodera tanto os pais como as equipas multidisciplinares escolares que trabalham com inclusão.',
    createdAt: '2026-06-12T14:30:00Z',
    approved: true
  },
  {
    id: 'eval_default_3',
    name: 'Drª. Margarida Catete',
    specialty: 'Terapeuta da Fala',
    licenseNumber: 'SLT-AO/903-25',
    city: 'Huambo',
    rating: 5,
    endorsementType: 'Aval Comunitário',
    comment: 'A estimulação precoce da fala através do brincar estruturado é um dos maiores desafios nas províncias em Angola. Recomendo o portal NeuroPais a qualquer encarregado de educação. Os recursos são pedagogicamente ricos e culturalmente contextualizados com a nossa angolanidade.',
    createdAt: '2026-06-13T09:15:00Z',
    approved: true
  }
];

export async function fetchSpecialistEvaluationsRaw(): Promise<SpecialistEvaluation[]> {
  const pathStr = 'specialist_evaluations';
  try {
    const querySnapshot = await getDocs(collection(db, pathStr));
    const list: SpecialistEvaluation[] = [];
    querySnapshot.forEach((doc) => {
      list.push(doc.data() as SpecialistEvaluation);
    });
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, pathStr);
    return [];
  }
}

export async function fetchSpecialistEvaluationsAndSeed(): Promise<SpecialistEvaluation[]> {
  try {
    const list = await fetchSpecialistEvaluationsRaw();
    if (list.length > 0) {
      return list;
    }
    // Seed default evaluations if there are none. We only do this of the user is the super administrator
    if (auth.currentUser?.email === 'octavio.queta2025@gmail.com') {
      console.log("Seeding default specialist evaluations into Firestore...");
      for (const ev of DEFAULT_EVALUATIONS) {
        await saveSpecialistEvaluationRaw(ev);
      }
      return DEFAULT_EVALUATIONS;
    }
    return DEFAULT_EVALUATIONS;
  } catch (err) {
    console.warn("Could not retrieve specialist evaluations from Firestore, using defaults:", err);
    return DEFAULT_EVALUATIONS;
  }
}

export async function saveSpecialistEvaluationRaw(ev: SpecialistEvaluation): Promise<void> {
  const pathStr = `specialist_evaluations/${ev.id}`;
  try {
    await setDoc(doc(db, 'specialist_evaluations', ev.id), ev);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pathStr);
  }
}

export async function deleteSpecialistEvaluationRaw(id: string): Promise<void> {
  const pathStr = `specialist_evaluations/${id}`;
  try {
    await deleteDoc(doc(db, 'specialist_evaluations', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, pathStr);
  }
}




