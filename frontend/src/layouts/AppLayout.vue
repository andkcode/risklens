<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useAppLayout } from '../composables/layout/useAppLayout';
import Icon from '../components/icons/LayoutIcons.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseInput from '../components/BaseInput.vue';
import BaseCard from '../components/BaseCard.vue';

const {
  isFullWidth,
  isMobileMenuOpen,
  searchQuery,
  userDisplayName,
  userInitials,
  userEmail,
  toggleMobileMenu,
  closeMobileMenu,
  openPortfolios,
  handleLogout,
} = useAppLayout();
const route = useRoute();
</script>

<template>
  <div
    class="bg-brand-bg text-brand-primary font-sans antialiased selection:bg-brand-action selection:text-white"
    :class="isFullWidth ? 'h-dvh overflow-hidden' : 'min-h-dvh'"
  >
    <!-- TOP HEADER BAR -->
    <header
      class="app-header fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-brand-border bg-brand-sidebar px-2 sm:px-4 lg:px-6"
    >
      <div class="app-header-brand flex items-center gap-2 sm:gap-4 max-[425px]:gap-1">
        <BaseButton
          variant="ghost"
          size="icon"
          class="border-transparent bg-transparent shadow-none min-[1440px]:hidden"
          aria-label="Toggle Menu"
          @click="toggleMobileMenu"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            class="size-5 max-[425px]:size-[18px]"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
          </svg>
        </BaseButton>
        <RouterLink
          to="/dashboard"
          class="group flex min-w-0 items-center gap-2 max-[425px]:gap-1.5"
          aria-label="Risk Lens"
        >
          <span
            class="grid size-8 shrink-0 place-items-center rounded-sm bg-brand-action text-white max-[425px]:size-7"
          >
            <Icon name="logo" :size="18" class="max-[425px]:size-4" />
          </span>
          <span
            class="whitespace-nowrap text-base font-bold tracking-tight text-brand-primary max-[425px]:text-sm"
          >
            Risk Lens
          </span>
        </RouterLink>
      </div>

      <div class="app-header-search hidden md:flex items-center">
        <BaseInput
          v-model="searchQuery"
          aria-label="Search ticker, asset, or metric"
          placeholder="Search ticker, asset, or metric..."
          class="w-full"
        >
          <template #prefix>
            <Icon name="search" :size="15" class="text-brand-secondary mr-2 shrink-0" />
          </template>
        </BaseInput>
      </div>
    </header>

    <!-- Mobile Sidebar Backdrop -->
    <div
      v-if="isMobileMenuOpen"
      class="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs min-[1440px]:hidden"
      @click="closeMobileMenu"
    />

    <!-- LEFT SIDEBAR NAVIGATION -->
    <aside
      class="app-sidebar fixed bottom-0 z-40 w-64 border-r border-brand-border bg-brand-sidebar flex flex-col justify-between transition-transform duration-300 min-[1440px]:translate-x-0"
      :class="
        isMobileMenuOpen ? 'left-0 translate-x-0' : '-left-64 -translate-x-full min-[1440px]:left-0'
      "
    >
      <nav class="p-3 space-y-2 overflow-y-auto" @click="closeMobileMenu">
        <div
          class="px-3 pt-2 pb-2 text-[9px] font-semibold uppercase tracking-wider text-brand-muted-2"
        >
          Workspace
        </div>

        <RouterLink
          to="/dashboard"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-brand-secondary transition-all hover:bg-brand-surface-raised hover:text-brand-primary"
          active-class="bg-brand-surface-raised text-brand-accent border border-brand-border"
        >
          <Icon name="dashboard" :size="16" />
          <span>Dashboard</span>
        </RouterLink>

        <RouterLink
          to="/portfolios"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-brand-secondary transition-all hover:bg-brand-surface-raised hover:text-brand-primary"
          active-class="bg-brand-surface-raised text-brand-accent border border-brand-border"
          @click.prevent="openPortfolios"
        >
          <Icon name="portfolio" :size="16" />
          <span>Portfolio</span>
        </RouterLink>

        <RouterLink
          to="/risk/"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-brand-secondary transition-all hover:bg-brand-surface-raised hover:text-brand-primary"
          active-class="bg-brand-surface-raised text-brand-accent border border-brand-border"
        >
          <Icon name="risks" :size="16" />
          <span>Risks</span>
        </RouterLink>

        <RouterLink
          to="/reports"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-brand-secondary transition-all hover:bg-brand-surface-raised hover:text-brand-primary"
          active-class="bg-brand-surface-raised text-brand-accent border border-brand-border"
        >
          <Icon name="reports" :size="16" />
          <span>Reports</span>
        </RouterLink>
      </nav>

      <div class="p-3 border-t border-brand-border space-y-2 bg-brand-sidebar">
        <RouterLink
          to="/settings"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-brand-secondary transition-all hover:bg-brand-surface-raised hover:text-brand-primary"
        >
          <Icon name="settings" :size="16" />
          <span>Account Settings</span>
        </RouterLink>

        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-brand-secondary transition-all hover:bg-brand-surface-raised hover:text-brand-primary"
          @click="closeMobileMenu"
        >
          <span class="relative grid size-4 shrink-0 place-items-center">
            <Icon name="bell" :size="16" />
            <span class="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-brand-accent"></span>
          </span>
          <span>Notifications</span>
        </button>

        <div
          class="flex min-h-11 items-center gap-3 rounded-lg border border-brand-border bg-brand-surface px-3 py-2"
        >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-border-light bg-brand-surface-hover text-xs font-bold"
          >
            {{ userInitials }}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-semibold text-brand-primary">
              {{ userDisplayName }}
            </span>
            <span class="block truncate text-xs text-brand-secondary">{{ userEmail }}</span>
          </span>
          <BaseButton variant="danger" size="sm" aria-label="Log out" @click="handleLogout">
            Log out
          </BaseButton>
        </div>
      </div>
    </aside>

    <!-- MAIN WORKSPACE CONTAINER -->
    <main
      class="app-main transition-all"
      :class="
        isFullWidth
          ? 'app-main-full fixed inset-x-0 top-16 bottom-0 overflow-hidden p-0 min-[1440px]:left-64'
          : 'relative min-h-screen px-0 pb-12 pt-20 min-[425px]:px-4 sm:px-6 min-[1440px]:ml-64 min-[1440px]:px-8 min-[1440px]:pt-20'
      "
    >
      <div :class="isFullWidth ? 'h-full w-full' : 'mx-auto max-w-7xl'">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style src="./AppLayout.css"></style>
