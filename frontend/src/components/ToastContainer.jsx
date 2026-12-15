import { useToast } from "../context/ToastContext";

export function ToastContainer() {
  const { toasts } = useToast();

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.variant === "warn" ? "alert" : "status"}
          aria-atomic="true"
          className={`toast show${toast.variant === "warn" ? " toast-warn" : ""}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
