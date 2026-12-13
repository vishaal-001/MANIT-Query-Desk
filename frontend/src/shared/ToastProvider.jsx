import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { remUserData } from "../reduxconfig/UserSlice";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const notify = useCallback((message, type = "info", duration = 4500) => {
    if (!message) return;
    setToasts((current) =>
      current.some((toast) => toast.message === message)
        ? current
        : [
            ...current,
            { id: Date.now() + Math.random(), message, type, duration },
          ],
    );
  }, []);
  const dismiss = useCallback(
    (id) => setToasts((current) => current.filter((toast) => toast.id !== id)),
    [],
  );
  useEffect(() => {
    const onSessionExpired = () => {
      dispatch(remUserData());
      navigate("/login", { replace: true });
      notify(
        "Your session has expired. Please sign in again.",
        "warning",
        7000,
      );
    };
    window.addEventListener("mqd:session-expired", onSessionExpired);
    return () =>
      window.removeEventListener("mqd:session-expired", onSessionExpired);
  }, [dispatch, navigate, notify]);
  const value = useMemo(() => ({ notify }), [notify]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="mqd-toast-region" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div
            className={"mqd-toast mqd-toast--" + toast.type}
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
          >
            <span className="mqd-toast-icon" aria-hidden="true">
              {toast.type === "success"
                ? "✓"
                : toast.type === "error"
                  ? "!"
                  : toast.type === "warning"
                    ? "⚠"
                    : "i"}
            </span>
            <span className="mqd-toast-message">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
            {toast.duration > 0 && (
              <ToastTimer
                duration={toast.duration}
                onDone={() => dismiss(toast.id)}
              />
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastTimer({ duration, onDone }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onDone]);
  return (
    <span
      className="mqd-toast-progress"
      style={{ animationDuration: duration + "ms" }}
      aria-hidden="true"
    />
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used inside ToastProvider");
  return value;
}
