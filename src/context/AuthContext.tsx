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

const AUTH_HINT_KEY = 'vne_auth_active';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let hasSessionHint = false;
    try {
      hasSessionHint = window.localStorage.getItem(AUTH_HINT_KEY) === '1';
    } catch {
      hasSessionHint = false;
    }

    // Khách vãng lai chưa từng đăng nhập sẽ không tải chunk Firebase (~782 KB) ngay khi mở trang.
    if (!hasSessionHint) {
      setLoading(false);
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let cancelled = false;
    loadFirebase()
      .then(({ onAuthStateChanged, auth }) => {
        if (cancelled) return;
        unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);
          setLoading(false);
          try {
            if (currentUser) window.localStorage.setItem(AUTH_HINT_KEY, '1');
            else window.localStorage.removeItem(AUTH_HINT_KEY);
          } catch {
            // Ignore storage errors
          }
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
      const cred = await signInWithPopup(auth, googleProvider);
      setUser(cred.user);
      try {
        window.localStorage.setItem(AUTH_HINT_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    } catch (error: any) {
      console.warn('Google Sign-In Popup Warning/Error:', error);
      if (error.code === 'auth/popup-blocked') {
        try {
          window.localStorage.setItem(AUTH_HINT_KEY, '1');
        } catch {
          // Ignore storage errors
        }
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
      setUser(null);
      try {
        window.localStorage.removeItem(AUTH_HINT_KEY);
      } catch {
        // Ignore storage errors
      }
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
