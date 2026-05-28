import { 
  LayoutDashboard, 
  Package, 
  DollarSign, 
  Link2, 
  Settings,
  Plane,
  Hotel,
  Car,
  MapPin,
  ChevronDown,
  CalendarCheck,
  Users,
  Wallet,
  Building2,
  Shield,
  BarChart3,
  FileText,
  Star,
  User,
  Route,
  LogOut,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth, Permission } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useSidebarLayout } from "./SidebarLayoutContext";
import { API_BASE_URL } from "@/lib/apiClient";

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  path?: string;
  active?: boolean;
  onClick?: () => void;
  children?: { label: string; path?: string; active?: boolean }[];
  requiredPermissions?: Permission[];
}

/** Renders section title + children only if at least one item in the group would be visible (same rules as NavItem). */
function NavGroup({
  title,
  itemPermissions,
  children,
}: {
  title: string;
  itemPermissions: (Permission[] | undefined)[];
  children: React.ReactNode;
}) {
  const { hasAnyPermission } = useAuth();
  const sectionVisible = itemPermissions.some(
    (perms) => !perms || (perms.length > 0 && hasAnyPermission(perms))
  );
  if (!sectionVisible) return null;
  return (
    <>
      <div className="pt-4 pb-2">
        <span className="px-3 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/40">
          {title}
        </span>
      </div>
      {children}
    </>
  );
}

const NavItem = ({ icon, label, path, active, onClick, children, requiredPermissions }: NavItemProps) => {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = children && children.length > 0;
  const navigate = useNavigate();
  const { hasAnyPermission } = useAuth();

  if (requiredPermissions && !hasAnyPermission(requiredPermissions)) {
    return null;
  }

  const handleClick = () => {
    if (hasChildren) {
      setExpanded(!expanded);
      onClick?.();
      return;
    }

    if (onClick) {
      onClick();
    } else if (path) {
      navigate(path);
    }
  };

  return (
    <div>
      <button
        onClick={handleClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        )}
      >
        <span className={cn("flex-shrink-0", active && "text-sidebar-primary")}>
          {icon}
        </span>
        <span className="flex-1 text-left">{label}</span>
        {hasChildren && (
          <ChevronDown className={cn("w-4 h-4 transition-transform duration-200", expanded && "rotate-180")} />
        )}
      </button>
      {hasChildren && expanded && (
        <div className="ml-9 mt-1 space-y-1">
          {children.map((child) => (
            <button
              key={child.label}
              onClick={() => child.path && navigate(child.path)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                child.active ? "text-sidebar-primary font-medium" : "text-sidebar-foreground/60 hover:text-sidebar-foreground"
              )}
            >
              {child.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const Sidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const navigate = useNavigate();
  const { currentRole, currentUser, getRoleName, logout, me } = useAuth();
  const { isMobile, isSidebarOpen, closeSidebar } = useSidebarLayout();

  const avatarSrc = useMemo(() => {
    const profile = (me?.profile ?? {}) as Record<string, unknown>;
    const avatarUrl = typeof profile.avatarUrl === "string" ? profile.avatarUrl : null;
    if (!avatarUrl) return null;
    const origin = API_BASE_URL.replace(/\/api\/v1\/?$/i, "");
    return `${origin}${avatarUrl}`;
  }, [me]);

  const roleColors = {
    admin: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    agent: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    client: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    if (isMobile) {
      closeSidebar();
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Sessão terminada");
    navigate("/portal", { replace: true });
    closeSidebar();
  };

  const sidebarContent = (
    <aside className="w-64 flex h-full flex-col gradient-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
              <Plane className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h1 className="font-display font-bold text-sidebar-foreground">Sistur</h1>
              <p className="text-xs text-sidebar-foreground/50">Gestão de Turismo</p>
            </div>
          </div>
          {isMobile && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              onClick={closeSidebar}
              aria-label="Fechar menu lateral"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <NavItem
          icon={<LayoutDashboard className="w-5 h-5" />}
          label="Dashboard"
          path="/"
          active={currentPath === "/"}
          onClick={() => handleNavigate("/")}
          requiredPermissions={['view_dashboard']}
        />
        
        <NavGroup
          title="Viagens"
          itemPermissions={[
            ['search_bookings', 'create_booking'],
            ['manage_own_bookings'],
            ['create_booking'],
            ['submit_feedback'],
          ]}
        >
          <NavItem
            icon={<CalendarCheck className="w-5 h-5" />}
            label="Motor de Reservas"
            path="/bookings"
            active={currentPath === "/bookings"}
            onClick={() => handleNavigate("/bookings")}
            requiredPermissions={['search_bookings', 'create_booking']}
          />

          <NavItem
            icon={<FileText className="w-5 h-5" />}
            label="Minhas Reservas"
            path="/my-bookings"
            active={currentPath === "/my-bookings"}
            onClick={() => handleNavigate("/my-bookings")}
            requiredPermissions={['manage_own_bookings']}
          />

          <NavItem
            icon={<Route className="w-5 h-5" />}
            label="Roteiro Pessoal"
            path="/trip-builder"
            active={currentPath === "/trip-builder"}
            onClick={() => handleNavigate("/trip-builder")}
            requiredPermissions={['create_booking']}
          />

          <NavItem
            icon={<Star className="w-5 h-5" />}
            label="Avaliações"
            path="/reviews"
            active={currentPath === "/reviews"}
            onClick={() => handleNavigate("/reviews")}
            requiredPermissions={['submit_feedback']}
          />
        </NavGroup>

        <NavGroup title="Serviços" itemPermissions={[['view_inventory']]}>
          <NavItem
            icon={<Package className="w-5 h-5" />}
            label="Todos os Serviços"
            path="/products"
            active={currentPath === "/products"}
            onClick={() => handleNavigate("/products")}
            requiredPermissions={['view_inventory']}
          />
        </NavGroup>

        <NavGroup
          title="Clientes"
          itemPermissions={[['view_customers'], ['view_financial'], ['view_suppliers']]}
        >
          <NavItem
            icon={<Users className="w-5 h-5" />}
            label="Clientes (CRM)"
            path="/customers"
            active={currentPath === "/customers"}
            onClick={() => handleNavigate("/customers")}
            requiredPermissions={['view_customers']}
          />

          <NavItem
            icon={<Wallet className="w-5 h-5" />}
            label="Gestão Financeira"
            path="/financial"
            active={currentPath === "/financial"}
            onClick={() => handleNavigate("/financial")}
            requiredPermissions={['view_financial']}
          />

          <NavItem
            icon={<Building2 className="w-5 h-5" />}
            label="Fornecedores"
            path="/suppliers"
            active={currentPath === "/suppliers"}
            onClick={() => handleNavigate("/suppliers")}
            requiredPermissions={['view_suppliers']}
          />
        </NavGroup>

        <NavGroup
          title="Gestão"
          itemPermissions={[['view_users'], ['view_reports', 'view_sales_reports']]}
        >
          <NavItem
            icon={<Shield className="w-5 h-5" />}
            label="Utilizadores"
            path="/users"
            active={currentPath === "/users"}
            onClick={() => handleNavigate("/users")}
            requiredPermissions={['view_users']}
          />

          <NavItem
            icon={<BarChart3 className="w-5 h-5" />}
            label="Relatórios"
            path="/reports"
            active={currentPath === "/reports"}
            onClick={() => handleNavigate("/reports")}
            requiredPermissions={['view_reports', 'view_sales_reports']}
          />
        </NavGroup>

        <NavGroup title="Conta" itemPermissions={[['manage_profile']]}>
          <NavItem
            icon={<User className="w-5 h-5" />}
            label="Meu Perfil"
            path="/profile"
            active={currentPath === "/profile"}
            onClick={() => handleNavigate("/profile")}
            requiredPermissions={['manage_profile']}
          />
        </NavGroup>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center overflow-hidden">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Foto de perfil"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "";
                }}
              />
            ) : (
              <span className="text-sm font-medium text-sidebar-foreground">
                {currentUser?.name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {currentUser?.name || 'Utilizador'}
            </p>
            <Badge className={cn("text-[10px] px-1.5 py-0", roleColors[currentRole])}>
              {getRoleName()}
            </Badge>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          className="w-full justify-start gap-2 mt-2 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          Sair
        </Button>
      </div>
    </aside>
  );

  if (isMobile) {
    return (
      <Sheet open={isSidebarOpen} onOpenChange={(open) => !open && closeSidebar()}>
        <SheetContent
          side="left"
          className="w-64 max-w-none border-r-0 bg-transparent p-0 shadow-none"
        >
          <SheetTitle className="sr-only">Menu lateral</SheetTitle>
          {sidebarContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className={cn("relative flex-shrink-0 transition-all duration-300 ease-in-out", isSidebarOpen ? "w-64" : "w-0")}>
      <div
        className={cn(
          "absolute inset-y-0 left-0 overflow-hidden transition-transform duration-300 ease-in-out",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </div>
    </div>
  );
};
