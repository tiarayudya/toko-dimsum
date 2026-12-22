import { createContext, useContext, useState } from 'react';
import { ROLES } from '../lib/constants.js';
import { getMockDb } from '../lib/mockDb.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = ({ username, password, expectedRole }) => {
    const cleanUser = String(username || '').trim().toLowerCase();
    if (!cleanUser || !password) {
      throw new Error('Username dan password wajib diisi');
    }

    const db = getMockDb();
    const found = (db.users || []).find(
      (u) => u.username.toLowerCase() === cleanUser
    );
    if (!found || !found.isActive) {
      throw new Error('Username atau password salah, atau akun nonaktif');
    }
    if (expectedRole && found.role !== expectedRole) {
      throw new Error(
        `Akun ini bukan role ${expectedRole === ROLES.ADMIN ? 'Admin' : 'Staff'}`
      );
    }

    setUser(found);
    return found;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
