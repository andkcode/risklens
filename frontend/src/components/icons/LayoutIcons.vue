<script setup lang="ts">
defineProps<{
  name: 'dashboard' | 'portfolio' | 'risks' | 'settings' | 'logo' | 'chevron-down' | 'logout';
  size?: number;
}>();
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    :width="size || 18"
    :height="size || 18"
    aria-hidden="true"
    focusable="false"
  >
    <!-- Dashboard / Grid -->
    <g v-if="name === 'dashboard'">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </g>

    <!-- Portfolio / Briefcase -->
    <g v-else-if="name === 'portfolio'">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </g>

    <!-- Risks / Chart -->
    <g v-else-if="name === 'risks'">
      <path d="M18 20V10M12 20V4M6 20v-6" />
    </g>

    <!-- Settings / Gear -->
    <g v-else-if="name === 'settings'">
      <circle cx="12" cy="12" r="3" />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
      />
    </g>

    <!-- Logo -->

    <g v-else-if="name === 'logo'" transform="translate(0 0.75)" stroke="none">
      <!-- Three candlesticks climbing left to right in risk-light colours: red, amber, green -->
      <g stroke-width="1.8" stroke-linecap="round">
        <line x1="5.5" y1="10.5" x2="5.5" y2="20" stroke="#ee7b86" />
        <line x1="12" y1="6.5" x2="12" y2="17.5" stroke="#eccb6b" />
        <line x1="18.5" y1="2.5" x2="18.5" y2="14.5" stroke="var(--color-state-success)" />
      </g>
      <rect x="3.5" y="12.5" width="4" height="5.5" rx="1.2" fill="#ee7b86" />
      <rect x="10" y="8.5" width="4" height="6.5" rx="1.2" fill="#eccb6b" />
      <rect x="16.5" y="4" width="4" height="7.5" rx="1.2" fill="var(--color-state-success)" />
    </g>

    <!-- Chevron down -->
    <g v-else-if="name === 'chevron-down'">
      <path d="m6 9 6 6 6-6" />
    </g>

    <!-- Log out / Door with arrow -->
    <g v-else-if="name === 'logout'">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </g>
  </svg>
</template>
