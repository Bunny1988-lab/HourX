import React, { createContext, useContext, useState, useEffect } from 'react';
import { get, post, remove } from '../../services/api';

// Use null as the default value so useAuth() can detect when a component
// is rendered outside <AuthProvider> and throw a clear error.
const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

function toPublicUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null;
  const { password: _password, ...publicFields } = rawUser;
  return publicFields;
}

/**
 * Safely reads authentication state from localStorage.
 * Returns { isAuthenticated: false, user: null } if data is missing or malformed.
 *
 * Security note: Storing user credentials and login state in browser localStorage
 * is used here only for this university prototype/demo. It is NOT secure for
 * production because localStorage is accessible to client-side scripts (XSS)
 * and does not perform server-side password hashing or token verification.
 */
function loadStoredAuth() {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  if (!isLoggedIn) {
    return { isAuthenticated: false, user: null };
  }

  const storedUser = localStorage.getItem('user');
  if (!storedUser) {
    return { isAuthenticated: false, user: null };
  }

  try {
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser && typeof parsedUser === 'object') {
      return { isAuthenticated: true, user: toPublicUser(parsedUser) };
    }
  } catch (error) {
    console.error('Error parsing stored user from localStorage:', error);
  }

  return { isAuthenticated: false, user: null };
}

async function findDatabaseUserByEmail(email) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  if (!normalizedEmail) return null;

  const users = await get('/users');
  if (!Array.isArray(users)) return null;

  return (
    users.find(
      (u) => (u.email || '').trim().toLowerCase() === normalizedEmail
    ) || null
  );
}

export function AuthProvider({ children }) {
  const initialAuth = loadStoredAuth();
  const [isAuthenticated, setIsAuthenticated] = useState(
    initialAuth.isAuthenticated
  );
  const [user, setUser] = useState(initialAuth.user);

  // If a legacy localStorage session is active without a db.json user ID,
  // look up their existing database record; if none exists, require fresh login.
  useEffect(() => {
    if (!isAuthenticated || !user || user.id || !user.email) return;

    let isMounted = true;
    findDatabaseUserByEmail(user.email)
      .then((dbUser) => {
        if (!isMounted) return;
        if (!dbUser?.id) {
          localStorage.removeItem('isLoggedIn');
          setIsAuthenticated(false);
          setUser(null);
          return;
        }
        const storedRaw = localStorage.getItem('user');
        try {
          const parsed = storedRaw ? JSON.parse(storedRaw) : {};
          localStorage.setItem(
            'user',
            JSON.stringify({ ...parsed, ...dbUser })
          );
        } catch {
          // Ignore localStorage sync error
        }
        setUser(toPublicUser(dbUser));
      })
      .catch((error) => {
        console.error('Could not verify user record with API:', error);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user]);

  // Keep auth state synchronized if the user logs in or out in another browser tab.
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === 'isLoggedIn' || event.key === 'user') {
        const nextAuth = loadStoredAuth();
        setIsAuthenticated(nextAuth.isAuthenticated);
        setUser(nextAuth.user);
      }
    }

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  async function login(email, password) {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const storedUserStr = localStorage.getItem('user');

    if (!storedUserStr) {
      return {
        success: false,
        message: 'No account found. Please sign up first.',
      };
    }

    try {
      const storedUser = JSON.parse(storedUserStr);
      const storedEmail = (storedUser.email || '').trim().toLowerCase();

      if (normalizedEmail !== storedEmail || password !== storedUser.password) {
        return { success: false, message: 'Invalid email or password.' };
      }

      // Login only retrieves an existing database user; it never creates one.
      const dbUser = await findDatabaseUserByEmail(normalizedEmail);
      if (!dbUser?.id) {
        return {
          success: false,
          message: 'Account record not found in directory. Please sign up first.',
        };
      }

      const syncedLocalUser = { ...storedUser, ...dbUser };
      localStorage.setItem('user', JSON.stringify(syncedLocalUser));
      localStorage.setItem('isLoggedIn', 'true');
      setIsAuthenticated(true);
      setUser(toPublicUser(dbUser));
      return { success: true };
    } catch (error) {
      console.error('Error during login:', error);
      return {
        success: false,
        message: error.message || 'Could not sign in right now.',
      };
    }
  }

  async function signup(userData) {
    const normalizedEmail = (userData?.email || '').trim().toLowerCase();
    const trimmedName = (userData?.name || '').trim();

    let createdUser = null;

    try {
      // 1. Check the API database as the source of truth for duplicate emails.
      const existingUser = await findDatabaseUserByEmail(normalizedEmail);
      if (existingUser) {
        return {
          success: false,
          field: 'email',
          message:
            'An account with this email already exists. Please sign in instead.',
        };
      }

      // 2. Create the user record in db.json (never storing passwords in db.json).
      createdUser = await post('/users', {
        id: `usr_${Date.now()}`,
        name: trimmedName,
        email: normalizedEmail,
        title: 'HourX Student Member',
        avatar: '',
        bio: '',
        location: '',
      });

      // 3. Create exactly one matching wallet record in db.json.
      try {
        await post('/wallets', {
          id: `wal_${Date.now()}`,
          userId: createdUser.id,
          credits: 4.5,
          transactions: [],
        });
      } catch (walletError) {
        let cleanupFailed = false;
        try {
          await remove(`/users/${createdUser.id}`);
        } catch {
          cleanupFailed = true;
        }

        if (cleanupFailed) {
          return {
            success: false,
            message: `Wallet setup failed (${walletError.message}), and automatic user cleanup also failed for user ID ${createdUser.id}.`,
          };
        }

        return {
          success: false,
          message:
            walletError.message ||
            'Could not create your wallet. Signup was cancelled.',
        };
      }

      // 4. Only after both user and wallet succeed, store demo credentials locally.
      localStorage.setItem(
        'user',
        JSON.stringify({ ...createdUser, password: userData.password })
      );
      return { success: true };
    } catch (error) {
      console.error('Error saving user data during signup:', error);
      return {
        success: false,
        message: error.message || 'Failed to save account details.',
      };
    }
  }

  function logout() {
    localStorage.removeItem('isLoggedIn');
    setIsAuthenticated(false);
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated,
    login,
    logout,
    signup,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export default AuthContext;
