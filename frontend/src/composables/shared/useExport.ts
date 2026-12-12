import { ref } from 'vue';
import { useToastStore } from '../../stores/toast';
import { getApiErrorMessage } from '../../utils/apiError';

interface ExportMessages {
  /** Used when the task fails without an error message of its own */
  failure: string;
  /** Toast title, e.g. "Export" */
  title?: string;
}

/**
 * Shared state for the export buttons: one export at a time, a loading flag for the
 * button, and a toast for the result. The task returns the name of the saved file.
 */
export function useExport() {
  const toast = useToastStore();
  const isExporting = ref(false);

  async function runExport(
    task: () => string | void | Promise<string | void>,
    messages: ExportMessages,
  ): Promise<boolean> {
    if (isExporting.value) return false;
    isExporting.value = true;
    const title = messages.title ?? 'Export';
    try {
      const filename = await task();
      toast.success(filename ? `${filename} was downloaded.` : 'Export finished.', title);
      return true;
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, messages.failure), title);
      return false;
    } finally {
      isExporting.value = false;
    }
  }

  return { isExporting, runExport };
}
