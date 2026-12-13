import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, type = "success") => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const toast = { success: (m) => push(m, "success"), error: (m) => push(m, "error") };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 left-4 right-4 z-[60] flex flex-col gap-2 sm:left-auto sm:w-96" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id} role={t.type === "error" ? "alert" : "status"}
            className={`slide-in flex items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-xl ${
              t.type === "error" ? "bg-gradient-to-r from-flare to-rose-600" : "bg-gradient-to-r from-emerald-500 to-teal-600"
            }`}
          >
            <span aria-hidden>{t.type === "error" ? "⚠️" : "✅"}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
