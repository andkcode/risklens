import { ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { usePortfolioSidebar } from '../portfolio/usePortfolioSidebar';
import { useMediaQuery } from './useMediaQuery';

export type NavIconName = 'dashboard' | 'portfolio' | 'risks' | 'settings';

export interface AppNavItem {
  key: 'dashboard' | 'portfolios' | 'risk' | 'settings';
  label: string;
  icon: NavIconName;
  to: string;
  /** Route path prefix that marks the item as active */
  matchPrefix: string;
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    to: '/dashboard',
    matchPrefix: '/dashboard',
  },
  {
    key: 'portfolios',
    label: 'Portfolios',
    icon: 'portfolio',
    to: '/portfolios',
    matchPrefix: '/portfolios',
  },
  { key: 'risk', label: 'Risk', icon: 'risks', to: '/risk/', matchPrefix: '/risk' },
];

/** Utility destination shown apart from the main sections (bottom of the sidebar, last tab) */
export const SETTINGS_NAV_ITEM: AppNavItem = {
  key: 'settings',
  label: 'Settings',
  icon: 'settings',
  to: '/settings',
  matchPrefix: '/settings',
};

/** Initials from the first two words of a name ("Ada Lovelace" -> "AL"); fallback "U". */
export function getInitials(fullName?: string | null): string {
  const words = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'U';
  const letters =
    words.length >= 2
      ? `${Array.from(words[0])[0]}${Array.from(words[1])[0]}`
      : Array.from(words[0]).slice(0, 2).join('');
  return letters.toUpperCase();
}

export type AccountOverlay = 'sheet' | 'menu' | null;

export function useAppLayout() {
  const auth = useAuthStore();
  void auth.fetchCurrentUser();
  const router = useRouter();
  const route = useRoute();
  const { open: openPortfolioSidebar, selectedPortfolioId } = usePortfolioSidebar();

  /** md and up: account dropdown instead of the bottom sheet */
  const isMdUp = useMediaQuery('(min-width: 48rem)');

  const userDisplayName = computed(() => auth.user?.fullName || 'User');
  const userInitials = computed(() => getInitials(auth.user?.fullName));
  const userEmail = computed(() => auth.user?.email || 'no data');

  // Check if current route requires full-width layout (e.g., portfolios master-detail view)
  const isFullWidth = computed(() => {
    return route.path.startsWith('/portfolios') || Boolean(route.meta.fullWidth);
  });

  const isNavItemActive = (item: AppNavItem) => route.path.startsWith(item.matchPrefix);

  /** The nav item (section or Settings) that matches the current route, shown in the top bar */
  const currentSection = computed<AppNavItem | null>(
    () => [...APP_NAV_ITEMS, SETTINGS_NAV_ITEM].find((item) => isNavItemActive(item)) ?? null,
  );

  // Account sheet (< md) / account dropdown (md and up). Only one is open at a time.
  const activeOverlay = ref<AccountOverlay>(null);
  let overlayTrigger: HTMLElement | null = null;

  const openOverlay = (overlay: Exclude<AccountOverlay, null>, trigger: HTMLElement | null) => {
    overlayTrigger = trigger;
    activeOverlay.value = overlay;
  };

  /** Closes the open overlay. Focus returns to the trigger unless the route changed. */
  const closeOverlay = ({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
    const trigger = overlayTrigger;
    overlayTrigger = null;
    activeOverlay.value = null;
    if (restoreFocus) trigger?.focus();
  };

  // Navigation closes the account overlay
  watch(
    () => route.fullPath,
    () => closeOverlay({ restoreFocus: false }),
  );
  // The sheet and the dropdown are different layouts: switch breakpoints, drop the open one
  watch(isMdUp, () => closeOverlay({ restoreFocus: false }));

  const openPortfolios = () => {
    openPortfolioSidebar();
    if (!route.path.startsWith('/portfolios')) {
      if (selectedPortfolioId.value) {
        void router.push({
          name: 'portfolio-detail',
          params: { id: selectedPortfolioId.value },
        });
      } else {
        void router.push({ name: 'portfolios' });
      }
    }
  };

  const handleLogout = () => {
    closeOverlay({ restoreFocus: false });
    auth.logout();
    void router.push({ name: 'login' });
  };

  return {
    auth,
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
  };
}
