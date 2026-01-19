"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface AdminModeContextType {
  isAdminMode: boolean;
  isImpersonated: boolean;
  toggleAdminMode: () => void;
}

const AdminModeContext = createContext<AdminModeContextType | undefined>(undefined);

export function AdminModeProvider({
  children,
  isImpersonated = false,
}: {
  children: React.ReactNode;
  isImpersonated?: boolean;
}) {
  const [storedIsAdminMode, setStoredIsAdminMode] = useState(() => {
    if (typeof window === "undefined") return false;
    if (isImpersonated) return false;
    return localStorage.getItem("admin-mode") === "true";
  });

  // Se entrar em impersonation, garantir que o localStorage volte ao padrão.
  useEffect(() => {
    if (isImpersonated) {
      localStorage.setItem("admin-mode", "false");
    }
  }, [isImpersonated]);

  const isAdminMode = isImpersonated ? false : storedIsAdminMode;

  const toggleAdminMode = () => {
    if (isImpersonated) return;

    setStoredIsAdminMode((prev) => {
      const next = !prev;
      localStorage.setItem("admin-mode", String(next));
      return next;
    });
  };

  return (
    <AdminModeContext.Provider value={{ isAdminMode, isImpersonated, toggleAdminMode }}>
      {children}
    </AdminModeContext.Provider>
  );
}

export function useAdminMode() {
  const context = useContext(AdminModeContext);
  if (context === undefined) {
    throw new Error("useAdminMode must be used within an AdminModeProvider");
  }
  return context;
}
