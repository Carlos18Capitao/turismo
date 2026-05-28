import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";

type SidebarLayoutContextValue = {
  isMobile: boolean;
  isSidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
};

const SidebarLayoutContext = createContext<SidebarLayoutContextValue | null>(null);

export const SidebarLayoutProvider = ({ children }: { children: React.ReactNode }) => {
  const isMobile = useIsMobile();
  const { isAuthenticated } = useAuth();
  const wasAuthenticatedRef = useRef<boolean>(isAuthenticated);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isMobile) {
      setMobileOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    const wasAuthenticated = wasAuthenticatedRef.current;
    wasAuthenticatedRef.current = isAuthenticated;

    if (!wasAuthenticated && isAuthenticated) {
      // When user logs in, show sidebar immediately (desktop & mobile).
      setDesktopOpen(true);
      setMobileOpen(true);
    }
  }, [isAuthenticated]);

  const value = useMemo<SidebarLayoutContextValue>(
    () => ({
      isMobile,
      isSidebarOpen: isMobile ? mobileOpen : desktopOpen,
      openSidebar: () => (isMobile ? setMobileOpen(true) : setDesktopOpen(true)),
      closeSidebar: () => (isMobile ? setMobileOpen(false) : setDesktopOpen(false)),
      toggleSidebar: () =>
        isMobile ? setMobileOpen((open) => !open) : setDesktopOpen((open) => !open),
    }),
    [desktopOpen, isMobile, mobileOpen]
  );

  return (
    <SidebarLayoutContext.Provider value={value}>
      {children}
    </SidebarLayoutContext.Provider>
  );
};

export const useSidebarLayout = () => {
  const context = useContext(SidebarLayoutContext);

  if (!context) {
    throw new Error("useSidebarLayout must be used within SidebarLayoutProvider");
  }

  return context;
};
