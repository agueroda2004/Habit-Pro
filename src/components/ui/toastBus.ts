let listeners: Array<(toast: ToastItem) => void> = [];

export type ToastKind = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
}

export function pushToast(kind: ToastKind, message: string): void {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  listeners.forEach((l) => l({ id, kind, message }));
}

export function subscribeToToasts(handler: (toast: ToastItem) => void): () => void {
  listeners.push(handler);
  return () => {
    listeners = listeners.filter((l) => l !== handler);
  };
}
