<script setup lang="ts">
import AuthIcon from '../icons/AuthIcons.vue';

defineProps<{
  /** True while the password is shown as plain text */
  visible: boolean;
}>();

defineEmits<{ (event: 'toggle'): void }>();
</script>

<template>
  <!--
    A 2rem hit area inside the field, so the icon never touches the border. mousedown is
    cancelled to keep focus in the input (the password hints stay open while toggling).
  -->
  <button
    type="button"
    class="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-md text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-focus"
    :aria-label="visible ? 'Hide password' : 'Show password'"
    :aria-pressed="visible"
    :title="visible ? 'Hide password' : 'Show password'"
    @mousedown.prevent
    @click="$emit('toggle')"
  >
    <AuthIcon :name="visible ? 'eye-off' : 'eye'" :size="18" />
  </button>
</template>
