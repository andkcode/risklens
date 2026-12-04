import { storeToRefs } from 'pinia';
import { useToastStore, type ToastType } from '../../stores/toast';

export function useToastContainer() {
  const toastStore = useToastStore();
  const { toasts } = storeToRefs(toastStore);

  const getToastClass = (type: ToastType): string => {
    switch (type) {
      case 'success':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500';
      case 'error':
        return 'border-rose-500/30 bg-rose-500/10 text-rose-500';
      case 'warning':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-500';
      default:
        return 'border-brand-border bg-brand-card text-brand-primary';
    }
  };

  const removeToast = (id: string) => toastStore.removeToast(id);

  return { toasts, getToastClass, removeToast };
}
