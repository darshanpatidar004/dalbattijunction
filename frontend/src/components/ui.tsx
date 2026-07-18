import React, { createContext, useContext, useState, useEffect } from "react";

// ==================== TOAST NOTIFICATION SYSTEM ====================
type ToastType = "success" | "error" | "info" | "warning";
interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

const ToastContext = createContext<{
  toasts: Toast[];
  showToast: (message: string, type: ToastType) => void;
  removeToast: (id: string) => void;
} | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: ToastType) => {
    // Disabled toast popups globally per user request
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      {/* Toast Render Area */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            className={`p-4 rounded-xl shadow-xl flex items-center justify-between cursor-pointer border backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300 ${
              t.type === "success"
                ? "bg-green-50/90 dark:bg-green-950/80 border-green-200/50 dark:border-green-800/40 text-green-800 dark:text-green-200"
                : t.type === "error"
                ? "bg-red-50/90 dark:bg-red-950/80 border-red-200/50 dark:border-red-800/40 text-red-800 dark:text-red-200"
                : t.type === "warning"
                ? "bg-amber-50/90 dark:bg-amber-950/80 border-amber-200/50 dark:border-amber-800/40 text-amber-800 dark:text-amber-200"
                : "bg-blue-50/90 dark:bg-blue-950/80 border-blue-200/50 dark:border-blue-800/40 text-blue-800 dark:text-blue-200"
            }`}
          >
            <span className="text-sm font-medium">{t.message}</span>
            <span className="text-xs opacity-50 ml-4">✕</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return {
    success: (msg: string) => context.showToast(msg, "success"),
    error: (msg: string) => context.showToast(msg, "error"),
    warning: (msg: string) => context.showToast(msg, "warning"),
    info: (msg: string) => context.showToast(msg, "info"),
  };
};

// ==================== BUTTON ====================
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", size = "md", isLoading, children, ...props }, ref) => {
    const base = "inline-flex items-center justify-center font-bold tracking-wide rounded-full transition-all duration-300 ease-out transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer hover:-translate-y-0.5 active:translate-y-0";
    
    const variants = {
      primary: "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg hover:shadow-orange-500/20 border border-transparent",
      secondary: "bg-secondary hover:bg-secondary/80 text-secondary-foreground shadow-sm border border-transparent",
      outline: "border border-border bg-transparent hover:bg-muted text-foreground hover:border-foreground/30",
      ghost: "hover:bg-muted text-foreground border border-transparent",
      danger: "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white shadow-md hover:shadow-red-500/20 border border-transparent",
      success: "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-md hover:shadow-green-500/20 border border-transparent",
    };

    const sizes = {
      sm: "h-9 px-4 text-xs",
      md: "h-11 px-6 text-sm",
      lg: "h-12 px-8 text-base",
      icon: "h-10 w-10 p-0 rounded-full",
    };

    return (
      <button
        ref={ref}
        disabled={isLoading}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-2.5 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";

// ==================== CARDS ====================
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = "", children, ...props }) => (
  <div className={`rounded-2xl border border-border bg-card text-card-foreground shadow-sm hover:shadow-md hover:border-border/80 transition-all duration-300 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = "", children, ...props }) => (
  <div className={`flex flex-col space-y-1.5 p-6 border-b border-border/40 bg-muted/5 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className = "", children, ...props }) => (
  <h3 className={`font-black tracking-tight text-lg md:text-xl text-foreground ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className = "", children, ...props }) => (
  <p className={`text-xs md:text-sm text-muted-foreground ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = "", children, ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = "", children, ...props }) => (
  <div className={`flex items-center p-6 border-t border-border/40 bg-muted/10 ${className}`} {...props}>
    {children}
  </div>
);

// ==================== INPUTS ====================
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={`flex h-10 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      className={`flex min-h-[90px] w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className = "", children, ...props }, ref) => (
    <select
      ref={ref}
      className={`flex h-10 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus-visible:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/10 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";

// ==================== BADGE ====================
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "success" | "warning";
}
export const Badge: React.FC<BadgeProps> = ({ className = "", variant = "secondary", children, ...props }) => {
  const variants = {
    primary: "bg-primary/15 text-primary border border-primary/20",
    secondary: "bg-secondary text-secondary-foreground border border-transparent",
    outline: "border border-border text-foreground bg-transparent",
    danger: "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20",
    success: "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] md:text-xs font-bold uppercase tracking-wider ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

// ==================== DIALOG (MODAL) ====================
interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}
export const Dialog: React.FC<DialogProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with elegant blur */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-md transition-opacity duration-300" onClick={onClose} />
      
      {/* Modal Container with scale/in animation */}
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden transform transition-all flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-border bg-muted/5">
          <h2 className="text-lg font-black tracking-tight text-foreground">{title}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-sm p-2 rounded-full hover:bg-muted cursor-pointer transition">
            ✕
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

// ==================== TABLE ====================
export const Table: React.FC<React.HTMLAttributes<HTMLTableElement>> = ({ className = "", ...props }) => (
  <div className="w-full overflow-auto">
    <table className={`w-full caption-bottom text-sm ${className}`} {...props} />
  </div>
);

export const TableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className = "", ...props }) => (
  <thead className={`border-b border-border bg-muted/20 ${className}`} {...props} />
);

export const TableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className = "", ...props }) => (
  <tbody className={`divide-y divide-border/40 ${className}`} {...props} />
);

export const TableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({ className = "", ...props }) => (
  <tr className={`border-b border-border/40 transition-colors hover:bg-muted/15 ${className}`} {...props} />
);

export const TableHead: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ className = "", ...props }) => (
  <th className={`h-10 px-4 text-left align-middle font-bold text-muted-foreground uppercase text-[10px] tracking-wider ${className}`} {...props} />
);

export const TableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ className = "", ...props }) => (
  <td className={`p-4 align-middle text-sm text-foreground ${className}`} {...props} />
);

// ==================== TABS ====================
interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
const TabsContext = createContext<{
  value: string;
  setValue: (value: string) => void;
} | null>(null);

export const Tabs: React.FC<TabsProps> = ({ defaultValue, value, onValueChange, children, className = "", ...props }) => {
  const [activeTab, setActiveTab] = useState(defaultValue);
  const currentTab = value !== undefined ? value : activeTab;
  const setTab = onValueChange || setActiveTab;

  return (
    <TabsContext.Provider value={{ value: currentTab, setValue: setTab }}>
      <div className={`space-y-4 ${className}`} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

export const TabsList: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = "", children, ...props }) => (
  <div className={`inline-flex h-10 items-center justify-center rounded-xl bg-muted/60 p-1 text-muted-foreground border border-border/40 ${className}`} {...props}>
    {children}
  </div>
);

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}
export const TabsTrigger: React.FC<TabsTriggerProps> = ({ value, className = "", children, ...props }) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error("TabsTrigger must be used inside Tabs");
  const isActive = context.value === value;

  return (
    <button
      type="button"
      onClick={() => context.setValue(value)}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-4 py-1.5 text-xs font-bold tracking-wide transition-all duration-200 cursor-pointer disabled:pointer-events-none disabled:opacity-50 ${
        isActive
          ? "bg-card text-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}
export const TabsContent: React.FC<TabsContentProps> = ({ value, className = "", children, ...props }) => {
  const context = useContext(TabsContext);
  if (!context) throw new Error("TabsContent must be used inside Tabs");
  const isActive = context.value === value;

  if (!isActive) return null;

  return (
    <div className={`outline-none animate-in fade-in-40 duration-250 ${className}`} {...props}>
      {children}
    </div>
  );
};
