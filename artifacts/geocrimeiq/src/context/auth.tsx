import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

interface AuthUser {
  id: string;
  name: string;
  role: string;
  station: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (officerId: string, pin: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const DEMO_ACCOUNTS: Array<AuthUser & { pin: string }> = [
  { id: "ZRP-ADM-001", name: "Sup. M. Kunaka", role: "Admin", station: "Provincial HQ", pin: "2601" },
  { id: "ZRP-CMD-042", name: "Insp. T. Ncube",  role: "District Commander", station: "Harare Central", pin: "1984" },
  { id: "ZRP-ANL-007", name: "Sgt. R. Moyo",   role: "Analyst", station: "Provincial HQ", pin: "4471" },
];

const SESSION_KEY = "geocrimeiq_auth";

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => false,
  logout: () => {},
  isAuthenticated: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      return stored ? (JSON.parse(stored) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((officerId: string, pin: string): boolean => {
    const account = DEMO_ACCOUNTS.find(
      (a) => a.id.toLowerCase() === officerId.trim().toLowerCase() && a.pin === pin.trim()
    );
    if (!account) return false;
    const { pin: _pin, ...authUser } = account;
    setUser(authUser);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(authUser));
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
