import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { VerifiedMapPin, ZeroPiiImpactEvent } from '../../shared/types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export async function signInPartnerWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutPartner(): Promise<void> {
  await signOut(auth);
}

export async function writeZeroPiiImpactEventToFirestore(
  event: Omit<ZeroPiiImpactEvent, 'timestampISO'>
): Promise<boolean> {
  const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `impact_events/${eventId}`;
  try {
    // Strictly whitelist Zero-PII fields matching firestore.rules
    const payload: Record<string, unknown> = {
      eventType: event.eventType,
      category: event.category.slice(0, 48),
      districtBucket: event.districtBucket.slice(0, 48),
      monthBucket: event.monthBucket,
      createdAt: serverTimestamp(),
    };
    if (event.barrierReduced) {
      payload.barrierReduced = event.barrierReduced;
    }
    await setDoc(doc(db, 'impact_events', eventId), payload);
    return true;
  } catch (error) {
    console.warn('[Firestore Zero-PII sync fallback]:', error instanceof Error ? error.message : String(error));
    return false;
  }
}

export async function publishVerifiedResourceToFirestore(
  pin: Omit<VerifiedMapPin, 'id'>
): Promise<VerifiedMapPin> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Partner Google Sign-In is required to publish verified listings.');
  }

  const resourceId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `verified_resources/${resourceId}`;

  const docPayload: Record<string, unknown> = {
    name: pin.name.trim().slice(0, 140),
    layer: pin.layer,
    subCategory: pin.subCategory.trim().slice(0, 80),
    address: pin.address.trim().slice(0, 240),
    district: pin.district.trim().slice(0, 80),
    pincode: pin.pincode.trim(),
    lat: Number(pin.lat),
    lng: Number(pin.lng),
    openHours: pin.openHours.trim().slice(0, 80),
    costTier: pin.costTier,
    verifiedSource: pin.verifiedSource.trim().slice(0, 140),
    lastUpdatedISO: pin.lastUpdatedISO.slice(0, 32),
    submittedByUid: currentUser.uid,
  };

  if (pin.phone?.trim()) docPayload.phone = pin.phone.trim().slice(0, 32);
  if (pin.whatsapp?.trim()) docPayload.whatsapp = pin.whatsapp.trim().slice(0, 32);
  if (typeof pin.monthlyPayINR === 'number' && pin.monthlyPayINR > 0) {
    docPayload.monthlyPayINR = Math.min(500000, Math.round(pin.monthlyPayINR));
  }
  if (typeof pin.daytimeOnly === 'boolean') {
    docPayload.daytimeOnly = pin.daytimeOnly;
  }

  try {
    await setDoc(doc(db, 'verified_resources', resourceId), docPayload);
    return {
      ...pin,
      id: resourceId,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchVerifiedResourcesFromFirestore(): Promise<VerifiedMapPin[]> {
  const path = 'verified_resources';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        layer: data.layer as VerifiedMapPin['layer'],
        subCategory: String(data.subCategory || ''),
        address: String(data.address || ''),
        district: String(data.district || ''),
        pincode: String(data.pincode || ''),
        lat: Number(data.lat || 18.52),
        lng: Number(data.lng || 73.68),
        phone: data.phone ? String(data.phone) : undefined,
        whatsapp: data.whatsapp ? String(data.whatsapp) : undefined,
        openHours: String(data.openHours || ''),
        costTier: (data.costTier as VerifiedMapPin['costTier']) || 'Free',
        verifiedSource: String(data.verifiedSource || ''),
        lastUpdatedISO: String(data.lastUpdatedISO || ''),
        monthlyPayINR: typeof data.monthlyPayINR === 'number' ? data.monthlyPayINR : undefined,
        daytimeOnly: typeof data.daytimeOnly === 'boolean' ? data.daytimeOnly : undefined,
      };
    });
  } catch (error) {
    console.warn('[Firestore verified_resources read fallback]:', error instanceof Error ? error.message : String(error));
    return [];
  }
}
