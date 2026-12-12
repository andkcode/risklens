<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { PortfolioSummary } from '../../../types/portfolios';
import { parseTrend } from '../../../utils/parseTrend';
import BaseButton from '../../base/BaseButton.vue';
import EmptyState from '../../feedback/EmptyState.vue';
import ErrorState from '../../feedback/ErrorState.vue';
import SkeletonBlock from '../../feedback/SkeletonBlock.vue';
import TrendValue from '../../ui/TrendValue.vue';
import KpiSegmentBar from '../../kpi/KpiSegmentBar.vue';
import MeterBar from '../../ui/MeterBar.vue';
import { KPI_TONE_VAR, riskLevelTone } from '../../kpi/kpiTone';
import BaseIcon from '../../icons/PortfolioIcons.vue';
import { usePortfolioSidebar } from '../../../composables/portfolio/usePortfolioSidebar';

const { close: closeSidebar } = usePortfolioSidebar();

// Hide the panel, then hand focus to the toggle that reopens it (details toolbar).
async function closeList() {
  closeSidebar();
  await nextTick();
  const toggle = Array.from(
    document.querySelectorAll<HTMLElement>('[data-portfolio-list-toggle]'),
  ).find((el) => el.offsetParent !== null);
  toggle?.focus();
}

const props = defineProps<{
  portfolios: PortfolioSummary[];
  activeCount: number;
  combinedValue: string;
  combinedChange: string;
  selectedId: string | number;
  isLoading?: boolean;
  error?: string | null;
  currentPage: number;
  totalPages: number;
}>();

const emit = defineEmits<{
  (e: 'select', id: string | number): void;
  (e: 'create'): void;
  (e: 'delete', item: PortfolioSummary): void;
  (e: 'page-change', page: number): void;
  (e: 'retry'): void;
}>();

// Only the first rows cascade in; later rows appear at once so long lists stay quick.
const CASCADE_ROWS = 6;
const CASCADE_STEP_MS = 30;

// Row actions menu: one menu open at a time, keyed by portfolio id.
const openMenuId = ref<string | null>(null);
const listRoot = ref<HTMLElement | null>(null);
const triggerEls = new Map<string, HTMLElement>();

// Risk mix of the portfolios on the current page, one segment per risk level.
const RISK_SEGMENTS = [
  { label: 'Low', tone: 'low' },
  { label: 'Medium', tone: 'medium' },
  { label: 'High', tone: 'high' },
] as const;

const riskMix = computed(() =>
  RISK_SEGMENTS.map((segment) => ({
    ...segment,
    value: props.portfolios.filter((item) => riskLevelTone(item.riskLevel) === segment.tone).length,
  })),
);

function formatCount(value: number) {
  return String(value);
}

function setTrigger(id: string, el: unknown) {
  if (el instanceof HTMLElement) triggerEls.set(id, el);
  else triggerEls.delete(id);
}

function isSelected(id: string | number) {
  return String(props.selectedId) === String(id);
}

function closeMenu(restoreFocus = false) {
  const id = openMenuId.value;
  openMenuId.value = null;
  if (restoreFocus && id) triggerEls.get(id)?.focus();
}

async function toggleMenu(id: string) {
  if (openMenuId.value === id) {
    closeMenu();
    return;
  }
  openMenuId.value = id;
  await nextTick();
  listRoot.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
}

function onRowFocusOut(event: FocusEvent, id: string) {
  if (openMenuId.value !== id) return;
  const next = event.relatedTarget;
  if (next instanceof Node && (event.currentTarget as HTMLElement).contains(next)) return;
  closeMenu();
}

function onDocumentPointerDown(event: PointerEvent) {
  if (!openMenuId.value) return;
  const target = event.target instanceof Element ? event.target : null;
  const menu = target?.closest<HTMLElement>('[data-row-menu]');
  if (menu?.dataset.rowMenu !== openMenuId.value) closeMenu();
}

function onDelete(item: PortfolioSummary) {
  closeMenu();
  emit('delete', item);
}

function trendOf(item: PortfolioSummary) {
  return parseTrend(item.change);
}

// Trigger is hidden on fine pointers until the row is hovered or focused; selected or open rows keep it visible.
function triggerClass(id: string | number) {
  const key = String(id);
  const alwaysVisible = isSelected(id) || openMenuId.value === key;
  return {
    'opacity-100': alwaysVisible,
    'pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100':
      !alwaysVisible,
  };
}

function rowMotion(index: number) {
  return index < CASCADE_ROWS
    ? { class: 'ui-enter', style: { '--enter-delay': `${index * CASCADE_STEP_MS}ms` } }
    : { class: undefined, style: undefined };
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown));
</script>

<template>
  <aside
    aria-label="Portfolio list"
    class="flex h-full min-h-0 w-full min-w-0 flex-col gap-3 border-r border-brand-border bg-brand-sidebar p-3"
  >
    <!-- Container query: the button drops its visible label when the panel is narrower than 288px -->
    <header class="ui-enter @container flex min-w-0 items-center justify-between gap-3 px-3">
      <h2 class="flex min-w-0 items-baseline gap-2 text-base font-semibold text-brand-primary">
        Portfolios
        <span class="font-mono text-sm font-medium tabular-nums text-brand-muted-2">
          {{ activeCount }}<span class="sr-only"> active</span>
        </span>
      </h2>
      <div class="flex shrink-0 items-center gap-1">
        <BaseButton
          variant="ghost"
          size="icon"
          class="text-brand-accent"
          title="New portfolio"
          aria-label="New portfolio"
          @click="emit('create')"
        >
          <BaseIcon name="plus" />
        </BaseButton>
        <!-- md and up: the list is a side panel that can be hidden (reopened from the details toolbar) -->
        <div class="hidden md:block">
          <BaseButton
            variant="ghost"
            size="icon"
            title="Hide portfolio list"
            aria-label="Hide portfolio list"
            aria-controls="portfolio-list-pane"
            aria-expanded="true"
            @click="closeList"
          >
            <BaseIcon name="panel" />
          </BaseButton>
        </div>
      </div>
    </header>

    <ErrorState v-if="error" :message="error" @retry="emit('retry')" />

    <div v-if="isLoading && !portfolios.length" class="flex flex-col" role="status">
      <span class="sr-only">Loading portfolios…</span>
      <div v-for="row in 4" :key="row" class="flex items-start justify-between gap-3 px-3 py-3.5">
        <div class="flex flex-1 flex-col gap-2">
          <SkeletonBlock width="60%" height="0.875rem" />
          <SkeletonBlock width="40%" height="0.75rem" />
        </div>
        <div class="flex flex-col items-end gap-2">
          <SkeletonBlock width="4.5rem" height="0.875rem" />
          <SkeletonBlock width="3rem" height="0.75rem" />
        </div>
      </div>
    </div>

    <div v-else-if="portfolios.length" ref="listRoot" class="min-h-0 overflow-y-auto">
      <ul
        class="flex flex-col gap-2"
        aria-label="Portfolios"
        :aria-busy="isLoading ? 'true' : undefined"
      >
        <li
          v-for="(item, index) in portfolios"
          :key="item.id"
          class="relative"
          :class="rowMotion(index).class"
          :style="rowMotion(index).style"
        >
          <div
            class="group relative flex items-start rounded-xl border transition-colors duration-150 ease-out"
            :class="
              isSelected(item.id)
                ? 'border-brand-accent/70 bg-brand-accent-soft'
                : 'border-brand-border bg-brand-surface/50 hover:border-brand-border-light hover:bg-brand-surface focus-within:bg-brand-surface'
            "
            @focusout="onRowFocusOut($event, String(item.id))"
          >
            <button
              type="button"
              class="flex min-h-14 min-w-0 flex-1 flex-col gap-2.5 rounded-xl p-3 pr-1 text-left focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-accent"
              :aria-current="isSelected(item.id) ? 'true' : undefined"
              @click="emit('select', item.id)"
            >
              <!-- Name and value -->
              <span class="flex min-w-0 items-start justify-between gap-3">
                <span class="min-w-0">
                  <span
                    class="line-clamp-2 text-sm leading-5 font-semibold break-words text-brand-primary"
                    :title="item.name"
                  >
                    {{ item.name }}
                  </span>
                  <span class="mt-0.5 block truncate text-xs text-brand-secondary">
                    {{ item.assetsCount }} {{ item.assetsCount === 1 ? 'asset' : 'assets' }} ·
                    {{ item.baseCurrency }}
                  </span>
                </span>
                <span class="flex shrink-0 flex-col items-end gap-0.5">
                  <span class="font-mono text-sm font-semibold tabular-nums text-brand-primary">
                    {{ item.totalValue }}
                  </span>
                  <span class="text-xs">
                    <TrendValue v-if="trendOf(item)" v-bind="trendOf(item)!" />
                    <span v-else class="text-brand-muted-2">
                      <span class="sr-only">No change data</span>
                      <span aria-hidden="true">—</span>
                    </span>
                  </span>
                </span>
              </span>

              <!-- Risk: a thin meter, the level and the score -->
              <span class="flex items-center gap-2.5">
                <span class="min-w-0 flex-1">
                  <MeterBar
                    :value="item.riskScore"
                    :tone="riskLevelTone(item.riskLevel)"
                    :label="`${item.name} risk score`"
                    size="xs"
                  />
                </span>
                <span
                  class="flex shrink-0 items-baseline gap-1.5 text-xs"
                  :style="{ color: KPI_TONE_VAR[riskLevelTone(item.riskLevel)] }"
                >
                  <span class="font-semibold">{{ item.riskLevel }}</span>
                  <span class="font-mono tabular-nums">{{ item.riskScore }}</span>
                </span>
              </span>
            </button>

            <div class="flex shrink-0 items-center pt-2 pr-1.5">
              <div class="relative" :data-row-menu="String(item.id)">
                <button
                  :ref="(el) => setTrigger(String(item.id), el)"
                  type="button"
                  class="inline-flex size-7 items-center justify-center rounded-md text-brand-secondary transition-[color,background-color,opacity] duration-150 hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  :class="triggerClass(item.id)"
                  aria-haspopup="menu"
                  :aria-expanded="openMenuId === String(item.id) ? 'true' : 'false'"
                  :aria-label="`Actions for ${item.name}`"
                  @click="toggleMenu(String(item.id))"
                >
                  <BaseIcon name="more" />
                </button>
                <Transition name="pop">
                  <div
                    v-if="openMenuId === String(item.id)"
                    role="menu"
                    :aria-label="`Actions for ${item.name}`"
                    class="absolute top-full right-0 z-20 mt-1 min-w-36 origin-top-right rounded-lg border border-brand-border-light bg-brand-surface-raised p-1 shadow-card"
                    @keydown.esc.stop="closeMenu(true)"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      class="flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-left text-sm font-medium text-market-danger hover:bg-market-danger/10 sm:min-h-8"
                      @click="onDelete(item)"
                    >
                      <BaseIcon name="trash" />
                      Delete
                    </button>
                  </div>
                </Transition>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <template v-else-if="!isLoading && !error">
      <!-- Desktop shows the same message in the details pane. -->
      <EmptyState
        class="md:hidden"
        title="No portfolios yet"
        description="Create your first portfolio to start tracking its value, risk and positions."
        action-label="Create portfolio"
        @action="emit('create')"
      />
    </template>

    <nav
      v-if="totalPages > 1"
      aria-label="Portfolio pages"
      class="flex items-center justify-between gap-2 border-t border-brand-border pt-3 text-sm text-brand-secondary"
    >
      <span>
        Page <span class="font-mono tabular-nums text-brand-primary">{{ currentPage }}</span> of
        <span class="font-mono tabular-nums text-brand-primary">{{ totalPages }}</span>
      </span>
      <div class="flex gap-2">
        <BaseButton
          variant="outline"
          size="icon"
          aria-label="Previous page"
          :disabled="currentPage <= 1 || isLoading"
          @click="emit('page-change', currentPage - 1)"
        >
          <BaseIcon name="chevron-left" />
        </BaseButton>
        <BaseButton
          variant="outline"
          size="icon"
          aria-label="Next page"
          :disabled="currentPage >= totalPages || isLoading"
          @click="emit('page-change', currentPage + 1)"
        >
          <BaseIcon name="chevron-right" />
        </BaseButton>
      </div>
    </nav>

    <!-- Summary pinned to the bottom of the panel: a hairline, the combined value, then the risk mix -->
    <section
      aria-labelledby="portfolio-combined-value-label"
      class="ui-enter @container mt-auto flex min-w-0 shrink-0 flex-col gap-4 border-t border-brand-border px-3 pt-4"
      style="--enter-delay: 120ms"
    >
      <div class="flex min-w-0 flex-col gap-1">
        <h3 id="portfolio-combined-value-label" class="text-xs text-brand-secondary">
          Combined value
        </h3>
        <p
          class="min-w-0 font-mono text-2xl font-semibold tracking-tight tabular-nums break-words text-brand-primary"
        >
          {{ combinedValue }}
        </p>
        <p class="text-xs text-brand-secondary">{{ combinedChange }}</p>
      </div>

      <!-- Below md the panel is the whole screen: keep the summary short so the list has room -->
      <div v-if="portfolios.length" class="hidden md:block">
        <KpiSegmentBar label="Risk mix" :segments="riskMix" :format="formatCount" />
      </div>
    </section>
  </aside>
</template>
