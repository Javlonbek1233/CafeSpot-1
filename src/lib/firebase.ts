import { Cafe, Review } from '../types';

let db: any = null;
let auth: any = null;
let isFirebaseAvailable = false;

// Safely attempt setup using a dynamic lazy initializer
export async function getFirebase() {
  if (isFirebaseAvailable && db) {
    return { db, auth, isAvailable: true };
  }

  try {
    // Dynamically check if our project config is available yet
    const configModule = await import('../../firebase-applet-config.json');
    const { initializeApp } = await import('firebase/app');
    const { getFirestore } = await import('firebase/firestore');
    const { getAuth } = await import('firebase/auth');

    if (configModule && configModule.default) {
      const app = initializeApp(configModule.default);
      db = getFirestore(app);
      auth = getAuth(app);
      isFirebaseAvailable = true;
      return { db, auth, isAvailable: true };
    }
  } catch (error) {
    // In many development states, the terms window is loading, so we fallback gracefully
    console.warn("Firebase config not ready or terms pending. Falling back to local storage engine.");
  }

  return { db: null, auth: null, isAvailable: false };
}

// Error handler specified by the Firebase integration skill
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Unified Review Management
export async function fetchReviews(cafeId: string): Promise<Review[]> {
  const { db, isAvailable } = await getFirebase();
  if (isAvailable && db) {
    try {
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const reviewsPath = `cafes/${cafeId}/reviews`;
      const q = query(collection(db, reviewsPath), orderBy('date', 'desc'));
      const querySnapshot = await getDocs(q);
      const reviews: Review[] = [];
      querySnapshot.forEach((doc) => {
        reviews.push({ id: doc.id, ...doc.data() } as Review);
      });
      return reviews;
    } catch (e) {
      console.error('Firestore reviews fetch failed, returning localStorage:', e);
    }
  }

  // LocalStorage Fallback
  const key = `cafes_reviews_${cafeId}`;
  const local = localStorage.getItem(key);
  return local ? JSON.parse(local) : [];
}

export async function addReviewToCafe(cafeId: string, review: Review): Promise<void> {
  const { db, isAvailable } = await getFirebase();
  if (isAvailable && db) {
    const reviewsPath = `cafes/${cafeId}/reviews`;
    try {
      const { collection, addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, reviewsPath), {
        author: review.author,
        rating: review.rating,
        text: review.text,
        date: review.date,
        workspaceRating: review.workspaceRating
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, reviewsPath);
    }
  }

  // LocalStorage Fallback
  const key = `cafes_reviews_${cafeId}`;
  const local = localStorage.getItem(key);
  const list: Review[] = local ? JSON.parse(local) : [];
  list.unshift(review);
  localStorage.setItem(key, JSON.stringify(list));
}

// Unified Favorites Storage
export async function saveFavoriteCafes(cafeIds: string[]): Promise<void> {
  const { db, auth, isAvailable } = await getFirebase();
  if (isAvailable && db && auth?.currentUser) {
    const userPath = `users/${auth.currentUser.uid}`;
    try {
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, userPath), { favorites: cafeIds }, { merge: true });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }

  // LocalStorage fallback
  localStorage.setItem('cafes_favorites', JSON.stringify(cafeIds));
}

export async function getFavoriteCafes(): Promise<string[]> {
  const { db, auth, isAvailable } = await getFirebase();
  if (isAvailable && db && auth?.currentUser) {
    const userPath = `users/${auth.currentUser.uid}`;
    try {
      const { doc, getDoc } = await import('firebase/firestore');
      const userDoc = await getDoc(doc(db, userPath));
      if (userDoc.exists()) {
        return userDoc.data()?.favorites || [];
      }
    } catch (e) {
      console.error('Firestore read favorites failed:', e);
    }
  }

  // LocalStorage fallback
  const local = localStorage.getItem('cafes_favorites');
  return local ? JSON.parse(local) : [];
}
