<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, RouterView } from 'vue-router';
import { APP_NAV_ITEMS, SETTINGS_NAV_ITEM, useAppLayout } from '../composables/layout/useAppLayout';
import BaseButton from '../components/base/BaseButton.vue';
import Icon from '../components/icons/LayoutIcons.vue';
import BrandLogo from '../components/layout/BrandLogo.vue';
import AppNavLink from '../components/layout/AppNavLink.vue';
import SidebarSnapshot from '../components/layout/SidebarSnapshot.vue';

const {
  isFullWidth,
  isMdUp,
  isNavItemActive,
  currentSection,
  activeOverlay,
  openOverlay,
  closeOverlay,
  userDisplayName,
  userInitials,
  userEmail,
  openPortfolios,
  handleLogout,
} = useAppLayout();

const accountRef = ref<HTMLElement | null>(null);
const sheetPanelRef = ref<HTMLElement | null>(null);
const menuPanelRef = ref<HTMLElement | null>(null);

// Body scroll is locked while the mobile account sheet covers the page
watch(activeOverlay, (overlay) => {
  document.body.style.overflow = overlay === 'sheet' ? 'hidden' : '';
});

function onAccountToggle(event: MouseEvent) {
  if (activeOverlay.value) {
    closeOverlay();
    return;
  }
  // Below md a bottom sheet; from md a dropdown anchored to the avatar
  openOverlay(isMdUp.value ? 'menu' : 'sheet', event.currentTarget as HTMLElement);
}

// Move focus into a newly opened sheet, or onto the first item of the dropdown
watch(activeOverlay, async (overlay) => {
  if (!overlay) return;
  await nextTick();
  if (overlay === 'sheet') {
    sheetPanelRef.value?.focus();
    return;
  }
  menuPanelRef.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
});

// Settings link in either account overlay: navigate, then close without moving focus back
function followSettings(event: MouseEvent, navigate: (event?: MouseEvent) => unknown) {
  navigate(event);
  closeOverlay({ restoreFocus: false });
}

// Arrow keys move focus between the dropdown's menu items (wraps at both ends)
function onMenuKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const items = Array.from(
    menuPanelRef.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
  );
  if (items.length === 0) return;
  event.preventDefault();
  const step = event.key === 'ArrowDown' ? 1 : -1;
  const current = items.indexOf(document.activeElement as HTMLElement);
  let next: number;
  if (current === -1) {
    next = step > 0 ? 0 : items.length - 1;
  } else {
    next = (current + step + items.length) % items.length;
  }
  items[next]?.focus();
}

function onWindowKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  if (activeOverlay.value) {
    event.preventDefault();
    closeOverlay();
  }
}

// Clicking outside the account dropdown closes it
function onDocumentPointerDown(event: PointerEvent) {
  if (activeOverlay.value !== 'menu') return;
  if (accountRef.value?.contains(event.target as Node)) return;
  closeOverlay({ restoreFocus: false });
}

// Tabbing out of the account dropdown closes it
function onAccountFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  if (activeOverlay.value !== 'menu' || !next) return;
  if (accountRef.value?.contains(next)) return;
  closeOverlay({ restoreFocus: false });
}

// Keep Tab inside the modal account sheet while it is open
function trapTab(event: KeyboardEvent, container: HTMLElement | null) {
  if (event.key !== 'Tab' || !container) return;
  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first || !last) return;
  if (
    event.shiftKey &&
    (document.activeElement === first || document.activeElement === container)
  ) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onWindowKeydown);
  document.addEventListener('pointerdown', onDocumentPointerDown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onWindowKeydown);
  document.removeEventListener('pointerdown', onDocumentPointerDown);
  document.body.style.overflow = '';
});
</script>

<template>
  <div
    class="app-shell bg-brand-bg text-brand-primary font-sans antialiased selection:bg-brand-action selection:text-brand-on-accent"
    :class="isFullWidth ? 'h-dvh overflow-clip' : 'min-h-dvh'"
  >
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-brand-action focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-on-accent"
    >
      Skip to content
    </a>

    <!-- TOP BAR (all widths) -->
    <header
      class="app-topbar sticky top-0 z-40 border-b border-brand-border bg-brand-sidebar/90 backdrop-blur"
    >
      <div class="flex h-full items-center justify-between gap-3 px-4 sm:px-6 xl:px-8">
        <div class="flex min-w-0 items-center gap-2">
          <BrandLogo />
          <template v-if="currentSection">
            <span class="hidden text-brand-muted-2 md:block" aria-hidden="true">/</span>
            <span class="hidden truncate text-sm font-medium text-brand-secondary md:block">
              {{ currentSection.label }}
            </span>
          </template>
        </div>

        <div ref="accountRef" class="relative shrink-0" @focusout="onAccountFocusOut">
          <button
            type="button"
            class="group flex size-11 items-center justify-center rounded-full text-brand-primary transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-focus lg:h-10 lg:w-auto lg:justify-start lg:gap-2 lg:border lg:border-brand-border lg:bg-brand-surface lg:pl-1 lg:pr-3 lg:hover:border-brand-border-light"
            :aria-haspopup="isMdUp ? 'menu' : 'dialog'"
            :aria-expanded="activeOverlay !== null"
            :aria-label="`Account menu, ${userDisplayName}`"
            @click="onAccountToggle"
          >
            <span
              class="grid size-10 shrink-0 place-items-center rounded-full bg-brand-accent-soft text-sm font-bold text-brand-accent ring-1 ring-brand-accent/30 transition-shadow duration-150 group-hover:ring-brand-accent/60 lg:size-8 lg:ring-brand-accent/25 lg:group-hover:ring-brand-accent/25"
              aria-hidden="true"
            >
              {{ userInitials }}
            </span>
            <span class="hidden max-w-40 truncate text-sm font-medium lg:block">
              {{ userDisplayName }}
            </span>
            <Icon
              name="chevron-down"
              :size="16"
              class="hidden shrink-0 text-brand-secondary transition-transform duration-150 lg:block"
              :class="activeOverlay !== null && 'rotate-180'"
            />
          </button>

          <!-- Account dropdown (md and up) -->
          <Transition name="pop">
            <div
              v-if="activeOverlay === 'menu'"
              ref="menuPanelRef"
              role="menu"
              aria-label="Account"
              tabindex="-1"
              class="absolute right-0 top-full z-50 mt-2 w-72 origin-top-right rounded-xl border border-brand-border bg-brand-surface p-1.5 shadow-card outline-none"
              @keydown="onMenuKeydown"
            >
              <div class="flex items-center gap-3 px-2.5 py-2">
                <span
                  class="grid size-10 shrink-0 place-items-center rounded-full bg-brand-accent-soft text-base font-bold text-brand-accent ring-1 ring-brand-accent/25"
                  aria-hidden="true"
                >
                  {{ userInitials }}
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-base font-semibold text-brand-primary">
                    {{ userDisplayName }}
                  </p>
                  <p class="truncate text-sm text-brand-secondary" :title="userEmail">
                    {{ userEmail }}
                  </p>
                </div>
              </div>

              <div class="my-1.5 border-t border-brand-border" aria-hidden="true"></div>

              <RouterLink v-slot="{ href, navigate }" :to="SETTINGS_NAV_ITEM.to" custom>
                <a
                  :href="href"
                  role="menuitem"
                  class="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-brand-primary outline-none transition-colors duration-150 hover:bg-brand-surface-hover focus-visible:bg-brand-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-focus"
                  @click="followSettings($event, navigate)"
                >
                  <Icon name="settings" :size="18" class="shrink-0 text-brand-secondary" />
                  <span>Settings</span>
                </a>
              </RouterLink>

              <button
                type="button"
                role="menuitem"
                class="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-market-danger outline-none transition-colors duration-150 hover:bg-market-danger/10 focus-visible:bg-market-danger/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-focus"
                @click="handleLogout"
              >
                <Icon name="logout" :size="18" class="shrink-0" />
                <span>Log out</span>
              </button>
            </div>
          </Transition>
        </div>
      </div>
    </header>

    <!-- ACCOUNT SHEET (< md) -->
    <Transition name="fade">
      <div
        v-if="activeOverlay === 'sheet'"
        class="fixed inset-0 z-50 bg-overlay md:hidden"
        aria-hidden="true"
        @click="closeOverlay()"
      />
    </Transition>
    <Transition name="sheet">
      <div
        v-if="activeOverlay === 'sheet'"
        ref="sheetPanelRef"
        role="dialog"
        aria-modal="true"
        aria-label="Account"
        tabindex="-1"
        class="app-sheet fixed inset-x-0 bottom-0 z-50 rounded-t-xl border-t border-brand-border bg-brand-sidebar px-4 pt-3 outline-none md:hidden"
        @keydown="trapTab($event, sheetPanelRef)"
      >
        <div
          class="mx-auto mb-4 h-1 w-10 rounded-full bg-brand-border-light"
          aria-hidden="true"
        ></div>

        <div class="flex items-center gap-3">
          <span
            class="grid size-12 shrink-0 place-items-center rounded-full bg-brand-accent-soft text-base font-bold text-brand-accent ring-1 ring-brand-accent/25"
            aria-hidden="true"
          >
            {{ userInitials }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-base font-semibold text-brand-primary">{{ userDisplayName }}</p>
            <p class="truncate text-sm text-brand-secondary" :title="userEmail">{{ userEmail }}</p>
          </div>
        </div>

        <div class="mt-4 grid gap-1 border-t border-brand-border pt-2">
          <RouterLink v-slot="{ href, navigate }" :to="SETTINGS_NAV_ITEM.to" custom>
            <a
              :href="href"
              class="flex min-h-12 items-center gap-3 rounded-lg px-3 text-base font-medium text-brand-primary outline-none transition-colors duration-150 hover:bg-brand-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-focus"
              @click="followSettings($event, navigate)"
            >
              <Icon name="settings" :size="20" class="shrink-0 text-brand-secondary" />
              <span>Settings</span>
            </a>
          </RouterLink>

          <button
            type="button"
            class="flex min-h-12 items-center gap-3 rounded-lg px-3 text-left text-base font-medium text-market-danger outline-none transition-colors duration-150 hover:bg-market-danger/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-focus"
            @click="handleLogout"
          >
            <Icon name="logout" :size="20" class="shrink-0" />
            <span>Log out</span>
          </button>
        </div>

        <BaseButton variant="ghost" size="lg" class="mt-3 w-full" @click="closeOverlay()">
          Close
        </BaseButton>
      </div>
    </Transition>

    <!-- RAIL (md to xl) / SIDEBAR (xl and up): fixed, navigation only, below the top bar -->
    <nav
      id="app-navigation"
      aria-label="Main"
      class="app-rail fixed bottom-0 left-0 top-14 z-30 hidden w-20 flex-col gap-1 overflow-y-auto border-r border-brand-border bg-brand-sidebar p-1.5 md:flex xl:w-60"
    >
      <p
        class="hidden px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-brand-muted-2 xl:block"
      >
        Workspace
      </p>

      <AppNavLink
        v-for="item in APP_NAV_ITEMS"
        :key="item.key"
        :to="item.to"
        :label="item.label"
        :icon="item.icon"
        variant="rail"
        expanded
        :active="isNavItemActive(item)"
        :intercept-click="item.key === 'portfolios'"
        @activate="openPortfolios"
      />

      <!-- Settings is an ordinary item of the workspace list -->
      <AppNavLink
        :to="SETTINGS_NAV_ITEM.to"
        :label="SETTINGS_NAV_ITEM.label"
        :icon="SETTINGS_NAV_ITEM.icon"
        variant="rail"
        expanded
        :active="isNavItemActive(SETTINGS_NAV_ITEM)"
      />

      <!-- The overview (xl and up) is pinned to the bottom of the rail -->
      <div class="mt-auto flex flex-col">
        <SidebarSnapshot />
      </div>
    </nav>

    <!-- MAIN CONTENT: the only <main> on the page -->
    <main
      id="main"
      tabindex="-1"
      class="app-main relative min-w-0 focus:outline-none md:pl-20 xl:pl-60"
      :class="isFullWidth ? 'app-main-full' : 'app-main-flow'"
    >
      <div
        :class="
          isFullWidth
            ? 'h-full min-h-0 w-full'
            : 'mx-auto w-full max-w-420 px-4 py-6 sm:px-6 xl:px-8'
        "
      >
        <!-- Keyed by the top-level section, so /portfolios/1 -> /portfolios/2 does not re-animate the list -->
        <RouterView v-slot="{ Component, route }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="route.matched[1]?.path ?? route.path" />
          </Transition>
        </RouterView>
      </div>
    </main>

    <!-- BOTTOM TAB BAR (< md) -->
    <nav
      aria-label="Main"
      class="app-tabbar fixed inset-x-0 bottom-0 z-30 flex border-t border-brand-border bg-brand-sidebar md:hidden"
    >
      <AppNavLink
        v-for="item in APP_NAV_ITEMS"
        :key="item.key"
        :to="item.to"
        :label="item.label"
        :icon="item.icon"
        variant="tab"
        :active="isNavItemActive(item)"
        :intercept-click="item.key === 'portfolios'"
        @activate="openPortfolios"
      />
      <AppNavLink
        :to="SETTINGS_NAV_ITEM.to"
        :label="SETTINGS_NAV_ITEM.label"
        :icon="SETTINGS_NAV_ITEM.icon"
        variant="tab"
        :active="isNavItemActive(SETTINGS_NAV_ITEM)"
      />
    </nav>
  </div>
</template>

<style src="./AppLayout.css"></style>
