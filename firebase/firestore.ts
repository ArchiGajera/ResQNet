import {
  collection, doc, addDoc, setDoc, getDoc, getDocs,
  updateDoc, deleteDoc, query, where, orderBy, limit,
  onSnapshot, serverTimestamp, Timestamp,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from './config'
import type { Emergency, Volunteer, Alert, SOSAlert, Report } from '@/types'

// ── Collection References ────────────────────────────────────────
export const Collections = {
  USERS:       'users',
  EMERGENCIES: 'emergencies',
  VOLUNTEERS:  'volunteers',
  ALERTS:      'alerts',
  REPORTS:     'reports',
  SOS:         'sos_alerts',
  CHAT:        'chat_sessions',
} as const

// ── Generic Helpers ───────────────────────────────────────────────
export async function createDoc<T extends object>(
  collectionName: string,
  data: T,
  id?: string
) {
  const payload = { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }
  if (id) {
    await setDoc(doc(db, collectionName, id), payload)
    return id
  }
  const ref = await addDoc(collection(db, collectionName), payload)
  return ref.id
}

export async function readDoc<T>(collectionName: string, id: string): Promise<T | null> {
  const snap = await getDoc(doc(db, collectionName, id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as T
}

export async function updateDocById(collectionName: string, id: string, data: object) {
  await updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteDocById(collectionName: string, id: string) {
  await deleteDoc(doc(db, collectionName, id))
}

export async function queryCollection<T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> {
  const q = query(collection(db, collectionName), ...constraints)
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }) as T)
}

// ── Real-time Listener ────────────────────────────────────────────
export function subscribeToCollection<T>(
  collectionName: string,
  callback: (data: T[]) => void,
  ...constraints: QueryConstraint[]
) {
  const q = query(collection(db, collectionName), ...constraints)
  return onSnapshot(q, snap => {
    const data = snap.docs.map(d => ({ id: d.id, ...d.data() }) as T)
    callback(data)
  })
}

// ── Emergencies ───────────────────────────────────────────────────
export const emergencyService = {
  getActive: () =>
    queryCollection<Emergency>(
      Collections.EMERGENCIES,
      where('status', 'in', ['active', 'responded']),
      orderBy('createdAt', 'desc'),
      limit(20)
    ),

  getAll: () =>
    queryCollection<Emergency>(
      Collections.EMERGENCIES,
      orderBy('createdAt', 'desc'),
      limit(50)
    ),

  subscribe: (callback: (e: Emergency[]) => void) =>
    subscribeToCollection<Emergency>(
      Collections.EMERGENCIES,
      callback,
      where('status', 'in', ['active', 'responded']),
      orderBy('createdAt', 'desc')
    ),

  create: (data: Omit<Emergency, 'id' | 'createdAt' | 'updatedAt'>) =>
    createDoc(Collections.EMERGENCIES, data),

  update: (id: string, data: Partial<Emergency>) =>
    updateDocById(Collections.EMERGENCIES, id, data),
}

// ── Volunteers ────────────────────────────────────────────────────
export const volunteerService = {
  getAll: () =>
    queryCollection<Volunteer>(Collections.VOLUNTEERS, orderBy('name')),

  getAvailable: () =>
    queryCollection<Volunteer>(
      Collections.VOLUNTEERS,
      where('status', '==', 'available')
    ),

  update: (id: string, data: Partial<Volunteer>) =>
    updateDocById(Collections.VOLUNTEERS, id, data),
}

// ── Alerts ────────────────────────────────────────────────────────
export const alertService = {
  getActive: () =>
    queryCollection<Alert>(
      Collections.ALERTS,
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    ),

  subscribe: (callback: (a: Alert[]) => void) =>
    subscribeToCollection<Alert>(
      Collections.ALERTS,
      callback,
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    ),
}

// ── SOS ───────────────────────────────────────────────────────────
export const sosService = {
  create: (data: Omit<SOSAlert, 'id' | 'createdAt'>) =>
    createDoc(Collections.SOS, data),

  updateStatus: (id: string, status: SOSAlert['status']) =>
    updateDocById(Collections.SOS, id, { status }),
}

// ── Reports ───────────────────────────────────────────────────────
export const reportService = {
  create: (data: Omit<Report, 'id' | 'createdAt'>) =>
    createDoc(Collections.REPORTS, data),

  getRecent: () =>
    queryCollection<Report>(
      Collections.REPORTS,
      orderBy('createdAt', 'desc'),
      limit(20)
    ),
}

// ── Seed Firestore with mock data ─────────────────────────────────
export async function seedFirestore() {
  const { mockEmergencies, mockVolunteers, mockAlerts } = await import('@/data/mockData')

  // Seed emergencies
  for (const e of mockEmergencies) {
    await setDoc(doc(db, Collections.EMERGENCIES, e.id), {
      ...e,
      createdAt: Timestamp.fromDate(e.createdAt),
      updatedAt: Timestamp.fromDate(e.updatedAt),
    })
  }

  // Seed volunteers
  for (const v of mockVolunteers) {
    await setDoc(doc(db, Collections.VOLUNTEERS, v.id), v)
  }

  // Seed alerts
  for (const a of mockAlerts) {
    await setDoc(doc(db, Collections.ALERTS, a.id), {
      ...a,
      createdAt: Timestamp.fromDate(a.createdAt),
    })
  }

  console.log('✅ Firestore seeded with mock data')
}
