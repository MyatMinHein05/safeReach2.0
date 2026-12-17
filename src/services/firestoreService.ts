import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ConnectivityMode,
  EmergencyContact,
  Language,
  SCHEMA_LIMITS,
  SosEvent,
  UserProfile,
} from '../types/safereach';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export async function ensureUserProfile(
  user: User,
  options?: {
    displayName?: string;
    preferredLang?: Language;
    initialContactName?: string;
    initialContactPhone?: string;
  },
): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const data = snap.data();
    return {
      uid: String(data.uid ?? user.uid),
      displayName: String(data.displayName ?? user.displayName ?? 'SafeReach User'),
      email: String(data.email ?? user.email ?? ''),
      phone: typeof data.phone === 'string' ? data.phone : '',
      bloodType: typeof data.bloodType === 'string' ? data.bloodType : '',
      medicalNote: typeof data.medicalNote === 'string' ? data.medicalNote : '',
      preferredLang: data.preferredLang === 'my' ? 'my' : 'en',
      simulateNoData: Boolean(data.simulateNoData),
      useDemoCoords: Boolean(data.useDemoCoords),
      createdAt: toDate(data.createdAt),
      updatedAt: toDate(data.updatedAt),
    };
  }

  const displayName = clampString(
    options?.displayName || user.displayName || user.email?.split('@')[0] || 'SafeReach User',
    SCHEMA_LIMITS.DISPLAY_NAME_MAX,
  );
  const email = clampString(user.email || `${user.uid}@safereach.local`, SCHEMA_LIMITS.EMAIL_MAX);
  const preferredLang: Language = options?.preferredLang === 'my' ? 'my' : 'en';

  const payload = {
    uid: user.uid,
    displayName: displayName || 'SafeReach User',
    email,
    phone: '',
    bloodType: '',
    medicalNote: '',
    preferredLang,
    simulateNoData: false,
    useDemoCoords: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const initName = clampString(options?.initialContactName || '', SCHEMA_LIMITS.CONTACT_NAME_MAX);
  const initPhone = clampString(options?.initialContactPhone || '', SCHEMA_LIMITS.PHONE_MAX);
  if (initName.length >= 1 && initPhone.length >= 3) {
    await addEmergencyContact(user.uid, {
      name: initName,
      phone: initPhone,
      relationship: 'Emergency',
      isPrimary: true,
    });
  }

  return {
    uid: user.uid,
    displayName: payload.displayName,
    email: payload.email,
    phone: '',
    bloodType: '',
    medicalNote: '',
    preferredLang,
    simulateNoData: false,
    useDemoCoords: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function updateUserProfile(
  uid: string,
  patch: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'phone'
      | 'bloodType'
      | 'medicalNote'
      | 'preferredLang'
      | 'simulateNoData'
      | 'useDemoCoords'
    >
  >,
): Promise<void> {
  const path = `users/${uid}`;
  const clean: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.displayName !== undefined) {
    const val = clampString(patch.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
    if (val.length >= 1) clean.displayName = val;
  }
  if (patch.phone !== undefined) {
    clean.phone = clampString(patch.phone, SCHEMA_LIMITS.PHONE_MAX);
  }
  if (patch.bloodType !== undefined) {
    clean.bloodType = clampString(patch.bloodType, SCHEMA_LIMITS.BLOOD_TYPE_MAX);
  }
  if (patch.medicalNote !== undefined) {
    clean.medicalNote = clampString(patch.medicalNote, SCHEMA_LIMITS.MEDICAL_NOTE_MAX);
  }
  if (patch.preferredLang !== undefined) {
    clean.preferredLang = patch.preferredLang === 'my' ? 'my' : 'en';
  }
  if (patch.simulateNoData !== undefined) {
    clean.simulateNoData = Boolean(patch.simulateNoData);
  }
  if (patch.useDemoCoords !== undefined) {
    clean.useDemoCoords = Boolean(patch.useDemoCoords);
  }

  try {
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeContacts(
  uid: string,
  onData: (contacts: EmergencyContact[]) => void,
  onError: (err: Error) => void,
): () => void {
  const colPath = `users/${uid}/contacts`;
  const q = query(
    collection(db, 'users', uid, 'contacts'),
    where('ownerId', '==', uid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: EmergencyContact[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId ?? uid),
            name: String(data.name ?? ''),
            phone: String(data.phone ?? ''),
            relationship: String(data.relationship ?? ''),
            isPrimary: Boolean(data.isPrimary),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
          };
        })
        .sort((a, b) => (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function addEmergencyContact(
  uid: string,
  input: {
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  },
): Promise<string> {
  const colRef = collection(db, 'users', uid, 'contacts');
  const newDocRef = doc(colRef);
  const path = `users/${uid}/contacts/${newDocRef.id}`;

  const payload = {
    ownerId: uid,
    name: clampString(input.name, SCHEMA_LIMITS.CONTACT_NAME_MAX) || 'Contact',
    phone: clampString(input.phone, SCHEMA_LIMITS.PHONE_MAX),
    relationship: clampString(input.relationship || 'Family', SCHEMA_LIMITS.RELATIONSHIP_MAX),
    isPrimary: Boolean(input.isPrimary),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(newDocRef, payload);
    return newDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function setPrimaryContact(
  uid: string,
  contacts: EmergencyContact[],
  targetId: string,
): Promise<void> {
  const path = `users/${uid}/contacts`;
  const batch = writeBatch(db);
  for (const contact of contacts) {
    const shouldBePrimary = contact.id === targetId;
    if (contact.isPrimary !== shouldBePrimary) {
      batch.update(doc(db, 'users', uid, 'contacts', contact.id), {
        isPrimary: shouldBePrimary,
        updatedAt: serverTimestamp(),
      });
    }
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEmergencyContact(uid: string, contactId: string): Promise<void> {
  const path = `users/${uid}/contacts/${contactId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'contacts', contactId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeSosEvents(
  uid: string,
  onData: (events: SosEvent[]) => void,
  onError: (err: Error) => void,
): () => void {
  const colPath = `users/${uid}/sosEvents`;
  const q = query(
    collection(db, 'users', uid, 'sosEvents'),
    where('ownerId', '==', uid),
    limit(50),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: SosEvent[] = snapshot.docs
        .map((d): SosEvent => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId ?? uid),
            status: data.status === 'RESOLVED' ? 'RESOLVED' : 'ACTIVE',
            mode: data.mode === 'SMS_ONLY' ? 'SMS_ONLY' : 'ONLINE',
            latitude: typeof data.latitude === 'number' ? data.latitude : undefined,
            longitude: typeof data.longitude === 'number' ? data.longitude : undefined,
            locationLabel: String(data.locationLabel ?? ''),
            smsPayload: String(data.smsPayload ?? ''),
            contactPhone: String(data.contactPhone ?? ''),
            escalated: Boolean(data.escalated),
            durationSeconds: Number(data.durationSeconds ?? 0),
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
            resolvedAt: toDate(data.resolvedAt),
          };
        })
        .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createSosEvent(
  uid: string,
  input: {
    mode: ConnectivityMode;
    latitude?: number;
    longitude?: number;
    locationLabel: string;
    smsPayload: string;
    contactPhone: string;
  },
): Promise<string> {
  const colRef = collection(db, 'users', uid, 'sosEvents');
  const newDocRef = doc(colRef);
  const path = `users/${uid}/sosEvents/${newDocRef.id}`;

  const payload: Record<string, unknown> = {
    ownerId: uid,
    status: 'ACTIVE',
    mode: input.mode,
    locationLabel: clampString(input.locationLabel, SCHEMA_LIMITS.LOCATION_LABEL_MAX) || 'Unknown location',
    smsPayload: clampString(input.smsPayload, SCHEMA_LIMITS.SMS_PAYLOAD_MAX) || 'SOS! Need help.',
    contactPhone: clampString(input.contactPhone, SCHEMA_LIMITS.PHONE_MAX),
    escalated: false,
    durationSeconds: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof input.latitude === 'number' && Number.isFinite(input.latitude)) {
    payload.latitude = Math.max(-90, Math.min(90, input.latitude));
  }
  if (typeof input.longitude === 'number' && Number.isFinite(input.longitude)) {
    payload.longitude = Math.max(-180, Math.min(180, input.longitude));
  }

  try {
    await setDoc(newDocRef, payload);
    return newDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markSosEventEscalated(
  uid: string,
  eventId: string,
  durationSeconds: number,
): Promise<void> {
  const path = `users/${uid}/sosEvents/${eventId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'sosEvents', eventId), {
      escalated: true,
      durationSeconds: Math.max(0, Math.min(86400, Math.round(durationSeconds))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resolveSosEvent(
  uid: string,
  eventId: string,
  durationSeconds: number,
  escalated: boolean,
): Promise<void> {
  const path = `users/${uid}/sosEvents/${eventId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'sosEvents', eventId), {
      status: 'RESOLVED',
      escalated: Boolean(escalated),
      durationSeconds: Math.max(0, Math.min(86400, Math.round(durationSeconds))),
      resolvedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
