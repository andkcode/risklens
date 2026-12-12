<!-- frontend/src/components/ToastContainer.vue -->
<script setup lang="ts">
import { useToastContainer } from '../../composables/ui/useToastContainer';

const { toasts, getToastClass, removeToast } = useToastContainer();
</script>

<template>
  <aside
    aria-label="Notifications"
    class="toast-container fixed z-50 flex flex-col gap-3 pointer-events-none"
  >
    <transition-group
      enter-active-class="transform transition duration-300 ease-out"
      enter-from-class="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enter-to-class="translate-y-0 opacity-100 sm:translate-x-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0 translate-x-2"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex items-start justify-between rounded-xl border p-4 shadow-lg backdrop-blur-md"
        :class="getToastClass(toast.type)"
      >
        <div class="space-y-1 pr-3">
          <p
            v-if="toast.title"
            class="text-sm font-semibold uppercase tracking-wider text-brand-secondary"
          >
            {{ toast.title }}
          </p>
          <p class="text-base font-medium text-brand-primary">
            {{ toast.message }}
          </p>
        </div>

        <button
          type="button"
          class="text-brand-secondary hover:text-brand-primary transition-colors text-xl leading-none"
          aria-label="Close notification"
          @click="removeToast(toast.id)"
        >
          &times;
        </button>
      </div>
    </transition-group>
  </aside>
</template>

<style src="./ToastContainer.css"></style>
