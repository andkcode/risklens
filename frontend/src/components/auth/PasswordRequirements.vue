<script setup lang="ts">
defineProps<{
  hasMinLength: boolean;
  hasUpperCase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}>();
</script>

<template>
  <div class="rounded-lg border border-brand-border bg-brand-surface p-3">
    <p class="mb-2 text-xs font-medium text-brand-secondary">Password must contain</p>
    <ul class="grid gap-x-4 gap-y-1.5 text-sm min-[26rem]:grid-cols-2">
      <li
        v-for="(rule, index) in [
          { label: '8+ characters', met: hasMinLength },
          { label: 'One uppercase letter', met: hasUpperCase },
          { label: 'One number', met: hasNumber },
          { label: 'One special character', met: hasSpecialChar },
        ]"
        :key="index"
        class="flex items-center gap-2 transition-colors"
        :class="rule.met ? 'text-market-success' : 'text-brand-secondary'"
      >
        <svg
          viewBox="0 0 20 20"
          class="size-3.5 shrink-0"
          :class="rule.met ? 'opacity-100' : 'opacity-40'"
          fill="currentColor"
          aria-hidden="true"
        >
          <path v-if="rule.met" d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4-7.9 7.9Z" />
          <circle v-else cx="10" cy="10" r="3" />
        </svg>
        <span>{{ rule.label }}</span>
        <span v-if="rule.met" class="sr-only">(met)</span>
      </li>
    </ul>
  </div>
</template>
