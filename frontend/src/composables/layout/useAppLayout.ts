import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { usePortfolioSidebar } from '../portfolio/usePortfolioSidebar';

export function useAppLayout() {
  const auth = useAuthStore();
  const router = useRouter();
  const route = useRoute();
  const {
    open: openPortfolioSidebar,
    close: closePortfolioSidebar,
    isOpen: isPortfolioSidebarOpen,
    selectedPortfolioId,
  } = usePortfolioSidebar();

  const isMobileMenuOpen = ref(false);
  const searchQuery = ref('');
  const userDisplayName = computed(() => auth.user?.fullName || 'User');
  const userInitials = computed(() =>
    auth.user?.fullName ? auth.user.fullName.slice(0, 2).toUpperCase() : 'Us',
  );
  const userEmail = computed(() => auth.user?.email || 'no data');

  // Check if current route requires full-width layout (e.g., portfolios master-detail view)
  const isFullWidth = computed(() => {
    return route.path.startsWith('/portfolios') || Boolean(route.meta.fullWidth);
  });

  const toggleMobileMenu = () => {
    const willOpenMenu = !isMobileMenuOpen.value;
    if (
      willOpenMenu &&
      route.path.startsWith('/portfolios') &&
      window.matchMedia('(min-width: 768px) and (max-width: 1439px)').matches &&
      isPortfolioSidebarOpen.value
    ) {
      closePortfolioSidebar();
    }
    isMobileMenuOpen.value = willOpenMenu;
  };

  const closeMobileMenu = () => {
    isMobileMenuOpen.value = false;
  };

  const openPortfolios = () => {
    openPortfolioSidebar();
    closeMobileMenu();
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
    auth.logout();
    void router.push({ name: 'login' });
  };

  return {
    auth,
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
  };
}
