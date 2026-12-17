export type Language = 'en' | 'my';
export type ConnectivityMode = 'ONLINE' | 'SMS_ONLY';
export type SosStatus = 'ACTIVE' | 'RESOLVED';
export type AppTab = 'console' | 'contacts' | 'history' | 'guide';

export const SCHEMA_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 200,
  PHONE_MAX: 30,
  BLOOD_TYPE_MAX: 16,
  MEDICAL_NOTE_MAX: 300,
  CONTACT_NAME_MAX: 80,
  RELATIONSHIP_MAX: 50,
  LOCATION_LABEL_MAX: 160,
  SMS_PAYLOAD_MAX: 200,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  bloodType?: string;
  medicalNote?: string;
  preferredLang: Language;
  simulateNoData: boolean;
  useDemoCoords: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface EmergencyContact {
  id: string;
  ownerId: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export interface SosEvent {
  id: string;
  ownerId: string;
  status: SosStatus;
  mode: ConnectivityMode;
  latitude?: number;
  longitude?: number;
  locationLabel: string;
  smsPayload: string;
  contactPhone: string;
  escalated: boolean;
  durationSeconds: number;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  resolvedAt?: Date | null;
}

export interface OrchestratorLogEntry {
  timestamp: string;
  title: string;
  detail: string;
  level: 'info' | 'success' | 'alert';
}

export interface GeoFix {
  latitude?: number;
  longitude?: number;
  label: string;
  source: 'gps' | 'last_known' | 'demo' | 'fallback';
}
