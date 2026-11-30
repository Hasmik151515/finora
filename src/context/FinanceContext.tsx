import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import type { Budget, Category, Transaction, UserSettings } from '../types/finance';
import { DEFAULT_CATEGORIES } from '../constants/defaults';
interface FinanceContextType {
  user: User | null;
  loading: boolean;
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  settings: UserSettings;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => Promise<void>;
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (id: string, tx: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  saveBudget: (budget: Omit<Budget, 'id'>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addCategory: (cat: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, cat: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string, reassignToId?: string) => Promise<void>;
}

const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'User',
  email: '',
  currency: 'USD',
  language: 'en',
  theme: 'dark',
};

const FinanceContext = createContext<FinanceContextType | null>(null);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  // Dark/Light Theme synchronization
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setTransactions([]);
        setBudgets([]);
        setCategories(DEFAULT_CATEGORIES);
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  // Firestore real-time listeners
  useEffect(() => {
    if (!user) return;
    setLoading(true);

    const userRef = doc(db, 'users', user.uid);
    const settingsRef = doc(db, 'users', user.uid, 'settings', 'profile');
    const txCol = collection(db, 'users', user.uid, 'transactions');
    const catCol = collection(db, 'users', user.uid, 'categories');
    const budgetCol = collection(db, 'users', user.uid, 'budgets');

    const unsubSettings = onSnapshot(settingsRef, async (snap) => {
      if (snap.exists()) {
        setSettings(snap.data() as UserSettings);
      } else {
        const initSettings: UserSettings = {
          displayName: user.displayName || 'Finora User',
          email: user.email || '',
          currency: 'USD',
          language: 'en',
          theme: 'dark',
        };
        await setDoc(userRef, { email: user.email, createdAt: Date.now() }, { merge: true });
        await setDoc(settingsRef, initSettings);
        setSettings(initSettings);
      }
    });

    const unsubTx = onSnapshot(query(txCol, orderBy('date', 'desc')), (snap) => {
      setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction)));
      setLoading(false);
    });

    const unsubCats = onSnapshot(catCol, async (snap) => {
      if (snap.empty) {
        const batch = writeBatch(db);
        DEFAULT_CATEGORIES.forEach((c) => {
          batch.set(doc(catCol, c.id), c);
        });
        await batch.commit();
      } else {
        setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Category)));
      }
    });

    const unsubBudgets = onSnapshot(budgetCol, (snap) => {
      setBudgets(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Budget)));
    });

    return () => {
      unsubSettings();
      unsubTx();
      unsubCats();
      unsubBudgets();
    };
  }, [user]);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const register = async (name: string, email: string, pass: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, 'users', cred.user.uid, 'settings', 'profile'), {
      displayName: name,
      email,
      currency: 'USD',
      language: 'en',
      theme: 'dark',
    });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updateSettings = async (partial: Partial<UserSettings>) => {
    if (!user) return;
    const next = { ...settings, ...partial };
    setSettings(next);
    if (partial.displayName) {
      await updateProfile(user, { displayName: partial.displayName });
    }
    await setDoc(doc(db, 'users', user.uid, 'settings', 'profile'), next, { merge: true });
  };

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (!user) return;
    await addDoc(collection(db, 'users', user.uid, 'transactions'), {
      ...tx,
      createdAt: Date.now(),
    });
  };

  const updateTransaction = async (id: string, tx: Partial<Transaction>) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid, 'transactions', id), tx);
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'transactions', id));
  };

  const saveBudget = async (budget: Omit<Budget, 'id'>) => {
    if (!user) return;
    const budgetId = `${budget.month}_${budget.categoryId}`;
    await setDoc(doc(db, 'users', user.uid, 'budgets', budgetId), budget);
  };

  const deleteBudget = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'budgets', id));
  };

  const addCategory = async (cat: Omit<Category, 'id'>) => {
    if (!user) return;
    await addDoc(collection(db, 'users', user.uid, 'categories'), cat);
  };

  const updateCategory = async (id: string, cat: Partial<Category>) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid, 'categories', id), cat);
  };

  const deleteCategory = async (id: string, reassignToId?: string) => {
    if (!user) return;
    const batch = writeBatch(db);
    if (reassignToId) {
      transactions
        .filter((t) => t.categoryId === id)
        .forEach((t) => {
          batch.update(doc(db, 'users', user.uid, 'transactions', t.id), {
            categoryId: reassignToId,
          });
        });
    }
    batch.delete(doc(db, 'users', user.uid, 'categories', id));
    await batch.commit();
  };

  return (
    <FinanceContext.Provider
      value={{
        user,
        loading,
        transactions,
        categories,
        budgets,
        settings,
        login,
        register,
        logout,
        resetPassword,
        updateSettings,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        saveBudget,
        deleteBudget,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
};