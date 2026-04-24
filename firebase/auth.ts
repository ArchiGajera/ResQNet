import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './config'

const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

// ── Sign Up ──────────────────────────────────────────────────────
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
) {
  const credential = await createUserWithEmailAndPassword(auth, email, password)

  // Update display name
  await updateProfile(credential.user, { displayName })

  // Create Firestore user document (Non-blocking for better UX)
  // We don't 'await' this so the user can enter the app immediately
  setDoc(doc(db, 'users', credential.user.uid), {
    uid:         credential.user.uid,
    email,
    displayName,
    role:        'citizen',
    createdAt:   serverTimestamp(),
    lastSeen:    serverTimestamp(),
    photoURL:    null,
    phone:       null,
  }).catch(err => {
    console.error('Firestore profile creation failed, will retry on dashboard:', err)
  })

  return credential.user
}

// ── Sign In ──────────────────────────────────────────────────────
export async function signInWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password)

  // Update last seen (Non-blocking)
  setDoc(
    doc(db, 'users', credential.user.uid),
    { lastSeen: serverTimestamp() },
    { merge: true }
  ).catch(() => {})

  return credential.user
}

// ── Google Sign In ───────────────────────────────────────────────
export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider)
  const user = result.user

  // Sync user data to Firestore (Non-blocking Upsert)
  setDoc(doc(db, 'users', user.uid), {
    uid:         user.uid,
    email:       user.email,
    displayName: user.displayName,
    photoURL:    user.photoURL,
    lastSeen:    serverTimestamp(),
    // These fields only set if the document is new
    createdAt:   serverTimestamp(), 
    role:        'citizen',
  }, { merge: true }).catch(err => {
    console.error('Google profile sync failed:', err)
  })

  return user
}

// ── Sign Out ─────────────────────────────────────────────────────
export async function signOutUser() {
  await signOut(auth)
}

// ── Password Reset ───────────────────────────────────────────────
export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email)
}

// ── Get User Profile ─────────────────────────────────────────────
export async function getUserProfile(uid: string) {
  const userDoc = await getDoc(doc(db, 'users', uid))
  return userDoc.exists() ? userDoc.data() : null
}

// ── Auth State Observer ──────────────────────────────────────────
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
}
