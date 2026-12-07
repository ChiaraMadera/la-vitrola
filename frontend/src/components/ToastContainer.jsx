import { useToast } from "../context/ToastContext";

export function ToastContainer() {
  const { toasts } = useToast();

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast show${toast.variant === "warn" ? " toast-warn" : ""}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}

