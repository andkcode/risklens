<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name:
      | 'export'
      | 'analysis'
      | 'search'
      | 'stock'
      | 'crypto'
      | 'plus'
      | 'warning'
      | 'more'
      | 'back'
      | 'chevron-left'
      | 'chevron-right'
      | 'panel'
      | 'close'
      | 'edit'
      | 'trash'
      | 'wallet'
      | 'trend'
      | 'shield'
      | 'clock'
      | 'pie'
      | 'bars'
      | 'layers';
    /** sm 16px (inline), md 18px (card and dialog tiles), lg 24px (dialog hero) */
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { size: 'sm' },
);

const sizeClass = {
  sm: 'size-4',
  md: 'size-4.5',
  lg: 'size-6',
} as const;
</script>

<template>
  <svg
    class="shrink-0"
    :class="sizeClass[props.size]"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    stroke-width="2"
    aria-hidden="true"
  >
    <!-- Export -->
    <path
      v-if="name === 'export'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
    />

    <!-- Run analysis -->
    <template v-else-if="name === 'analysis'">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
      />
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </template>

    <!-- Search -->
    <path
      v-else-if="name === 'search'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />

    <!-- Stock / equity -->
    <path
      v-else-if="name === 'stock'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
    />

    <!-- Cryptocurrency -->
    <path
      v-else-if="name === 'crypto'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
    />

    <!-- Plus -->
    <path
      v-else-if="name === 'plus'"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2.5"
      d="M12 4v16m8-8H4"
    />

    <!-- Warning -->
    <path
      v-else-if="name === 'warning'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M12 9v4m0 4h.01M10.3 3.9 1.8 18.6A1.6 1.6 0 0 0 3.2 21h17.6a1.6 1.6 0 0 0 1.4-2.4L13.7 3.9a2 2 0 0 0-3.4 0Z"
    />

    <!-- More (row menu) -->
    <path
      v-else-if="name === 'more'"
      stroke-linecap="round"
      stroke-width="3"
      d="M12 5h.01M12 12h.01M12 19h.01"
    />

    <!-- Back -->
    <path
      v-else-if="name === 'back'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M15 18l-6-6 6-6"
    />

    <!-- Chevron left (previous page) -->
    <path
      v-else-if="name === 'chevron-left'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M15 18l-6-6 6-6"
    />

    <!-- Chevron right (next page) -->
    <path
      v-else-if="name === 'chevron-right'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M9 18l6-6-6-6"
    />

    <!-- Panel (list toggle) -->
    <path
      v-else-if="name === 'panel'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M4 6h16M4 12h10M4 18h16"
    />

    <!-- Close -->
    <path
      v-else-if="name === 'close'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M6 6l12 12M18 6L6 18"
    />

    <!-- Edit -->
    <path
      v-else-if="name === 'edit'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M15.232 5.232l3.536 3.536M4 20h4l10.5-10.5a2.5 2.5 0 00-3.536-3.536L4 16.464V20z"
    />

    <!-- Trash -->
    <path
      v-else-if="name === 'trash'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />

    <!-- Wallet (total value) -->
    <template v-else-if="name === 'wallet'">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M3 7.5A2.5 2.5 0 015.5 5H19a1 1 0 011 1v3M3 7.5v9A2.5 2.5 0 005.5 19H20a1 1 0 001-1v-3"
      />
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12h-4a2 2 0 000 4h4v-4z" />
    </template>

    <!-- Trend (performance) -->
    <path
      v-else-if="name === 'trend'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M3 17l6-6 4 4 8-8M14 7h7v7"
    />

    <!-- Shield (risk) -->
    <path
      v-else-if="name === 'shield'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z"
    />

    <!-- Clock (last analyzed) -->
    <template v-else-if="name === 'clock'">
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 7v5l3 2" />
    </template>

    <!-- Pie (allocation) -->
    <template v-else-if="name === 'pie'">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M11 3.055A9 9 0 1020.945 13H11V3.055z"
      />
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
      />
    </template>

    <!-- Bars (returns) -->
    <path
      v-else-if="name === 'bars'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M3 3v18h18M7 16v-4M12 16V8M17 16v-6"
    />

    <!-- Layers (positions) -->
    <path
      v-else-if="name === 'layers'"
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5"
    />
  </svg>
</template>
