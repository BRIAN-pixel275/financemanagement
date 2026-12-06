import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';

export const AuthContext = createContext(null);

function toAppUser(authUser) {
  if (!authUser) return null;

  return {
    id: authUser.id,
    email: authUser.email,
    username: authUser.email?.split('@')[0] || 'user',
    role: authUser.app_metadata?.role,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(toAppUser(session?.user));
      setReady(true);
    });

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!active) return;
      if (error) console.error('Could not restore the sign-in session:', error.message);
      setUser(toAppUser(session?.user));
      setReady(true);
    }).catch((error) => {
      if (!active) return;
      console.error('Could not restore the sign-in session:', error.message);
      setUser(null);
      setReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };

    const role = data.user?.app_metadata?.role;
    if (!['admin', 'viewer'].includes(role)) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: 'This account has no authorized ClubVault role. Contact your administrator.',
      };
    }

    return { ok: true };
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Could not sign out:', error.message);
  };

  const isAdmin = user?.role === 'admin';
  const isViewer = user?.role === 'viewer';
  const canEdit = isAdmin;

  return (
    <AuthContext.Provider value={{ user, ready, login, logout, isAdmin, isViewer, canEdit }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
