import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';

// Firebase (~780 KB, gzip ~190 KB) được tải bất đồng bộ sau khi trang hiển thị, không nằm trong chunk chính.
const loadFirebase = () =>
  Promise.all([import('firebase/auth'), import('../services/firebase')]).then(([authSdk, fb]) => ({
    ...authSdk,
    auth: fb.auth,
    googleProvider: fb.googleProvider,
  }));

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    loadFirebase()
      .then(({ onAuthStateChanged, auth }) => {
        if (cancelled) return;
        unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);
          setLoading(false);
        });
      })
      .catch((error) => {
        console.warn('Không tải được Firebase Auth:', error);
        setLoading(false);
      });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const signInWithGoogle = async () => {
    const { signInWithPopup, signInWithRedirect, auth, googleProvider } = await loadFirebase();
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.warn('Google Sign-In Popup Warning/Error:', error);
      if (error.code === 'auth/popup-blocked') {
        // Fallback to redirect if popup is blocked by browser
        await signInWithRedirect(auth, googleProvider);
      } else if (error.code !== 'auth/popup-closed-by-user') {
        alert(`Đăng nhập Google: ${error.message}`);
      }
    }
  };

  const logout = async () => {
    try {
      const { signOut, auth } = await loadFirebase();
      await signOut(auth);
    } catch (error) {
      console.error('Sign Out Error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
