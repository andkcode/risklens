<script setup lang="ts">
import { nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { usePortfolioSidebar } from '../../../composables/portfolio/usePortfolioSidebar';
import BaseButton from '../../base/BaseButton.vue';
import BaseIcon from '../../icons/PortfolioIcons.vue';

// < md: back to the list screen. md and up: show/hide the list side panel on every width.
defineProps<{
  showBack?: boolean;
}>();

const { isOpen, open } = usePortfolioSidebar();
const router = useRouter();

// This button disappears once the list is shown, so focus moves to the list's hide button.
async function showList() {
  open();
  await nextTick();
  document
    .querySelector<HTMLElement>('#portfolio-list-pane [aria-controls="portfolio-list-pane"]')
    ?.focus();
}

function backToList() {
  open();
  void router.push({ name: 'portfolios' });
}
</script>

<template>
  <div v-if="showBack" class="md:hidden">
    <BaseButton variant="ghost" size="sm" @click="backToList">
      <BaseIcon name="back" />
      Portfolios
    </BaseButton>
  </div>
  <!-- Only while the list is hidden: when it is open, its own header has the hide button -->
  <div v-if="!isOpen" class="hidden md:block">
    <BaseButton
      variant="ghost"
      size="sm"
      data-portfolio-list-toggle
      aria-controls="portfolio-list-pane"
      aria-expanded="false"
      title="Show portfolio list"
      @click="showList"
    >
      <BaseIcon name="panel" />
      Portfolios
    </BaseButton>
  </div>
</template>
