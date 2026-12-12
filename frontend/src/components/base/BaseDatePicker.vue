<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useId } from 'vue';
import { useAnchoredPopover } from '../../composables/shared/useAnchoredPopover';

const props = defineProps<{
  modelValue: string;
  id?: string;
  label?: string;
  ariaLabel?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
  required?: boolean;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: string): void;
}>();

type CalendarDay = {
  date: Date;
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  disabled: boolean;
  selected: boolean;
  today: boolean;
};

const pickerId = useId();
const inputId = computed(() => props.id ?? `${pickerId}-input`);
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLInputElement | null>(null);
const calendar = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const dateText = ref(formatDisplayDate(props.modelValue));
// The calendar is teleported to <body> so no overflow or sticky element can hide it
const { style: popoverStyle } = useAnchoredPopover(root, isOpen, {
  width: 288,
  height: 340,
  align: 'start',
});
const isDateTextInvalid = computed(() => {
  if (!dateText.value) return Boolean(props.required);
  const iso = parseDisplayDate(dateText.value);
  return (
    !iso ||
    (props.min !== undefined && iso < props.min) ||
    (props.max !== undefined && iso > props.max)
  );
});

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) &&
    date.getMonth() === Number(match[2]) - 1 &&
    date.getDate() === Number(match[3])
    ? date
    : null;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(value: string): string {
  const date = parseIsoDate(value);
  return date
    ? `${`${date.getDate()}`.padStart(2, '0')}.${`${date.getMonth() + 1}`.padStart(2, '0')}.${date.getFullYear()}`
    : '';
}

function parseDisplayDate(value: string): string | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const iso = `${match[3]}-${match[2]}-${match[1]}`;
  return parseIsoDate(iso) ? iso : null;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

const todayIso = toIsoDate(new Date());
const selectedDate = computed(() => parseIsoDate(props.modelValue));
const initialDate = selectedDate.value ?? new Date();
const visibleMonth = ref(startOfMonth(initialDate));
const focusedIso = ref(props.modelValue || todayIso);
const monthLabel = computed(() =>
  new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(visibleMonth.value),
);
const canGoToPreviousMonth = computed(() => {
  if (!props.min) return true;
  const minDate = parseIsoDate(props.min);
  if (!minDate) return true;
  return new Date(visibleMonth.value.getFullYear(), visibleMonth.value.getMonth(), 0) >= minDate;
});
const canGoToNextMonth = computed(() => {
  if (!props.max) return true;
  const maxDate = parseIsoDate(props.max);
  if (!maxDate) return true;
  return (
    new Date(visibleMonth.value.getFullYear(), visibleMonth.value.getMonth() + 1, 1) <= maxDate
  );
});
/*
 * Quick navigation: the header title opens a month grid for the visible year, and the year
 * in that grid opens a page of twelve years. Picking a year returns to the months, picking a
 * month returns to the days.
 */
type PickerView = 'days' | 'months' | 'years';
const YEARS_PER_PAGE = 12;
const CURRENT_MONTH_TARGET = '[data-month-selected="true"], [data-month-current="true"]';
const view = ref<PickerView>('days');
const browseYear = ref(initialDate.getFullYear());
const yearPageStart = ref(0);
const monthNames = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(2000, month, 1)),
);

const monthsOfBrowseYear = computed(() => {
  const now = new Date();
  return monthNames.map((name, month) => {
    const first = toIsoDate(new Date(browseYear.value, month, 1));
    const last = toIsoDate(new Date(browseYear.value, month + 1, 0));
    return {
      month,
      name,
      disabled:
        (props.min !== undefined && last < props.min) ||
        (props.max !== undefined && first > props.max),
      selected:
        selectedDate.value?.getFullYear() === browseYear.value &&
        selectedDate.value.getMonth() === month,
      current: now.getFullYear() === browseYear.value && now.getMonth() === month,
    };
  });
});

function isYearDisabled(year: number): boolean {
  const pad = String(year).padStart(4, '0');
  return (
    (props.min !== undefined && `${pad}-12-31` < props.min) ||
    (props.max !== undefined && `${pad}-01-01` > props.max)
  );
}

const yearsOfPage = computed(() =>
  Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
    const year = yearPageStart.value + index;
    return {
      year,
      disabled: isYearDisabled(year),
      selected: selectedDate.value?.getFullYear() === year,
      current: new Date().getFullYear() === year,
    };
  }),
);

const headerTitle = computed(() => {
  if (view.value === 'months') return String(browseYear.value);
  if (view.value === 'years') {
    return `${yearPageStart.value} – ${yearPageStart.value + YEARS_PER_PAGE - 1}`;
  }
  return monthLabel.value;
});
const canGoBack = computed(() => {
  if (view.value === 'days') return canGoToPreviousMonth.value;
  if (view.value === 'months') return !isYearDisabled(browseYear.value - 1);
  return !isYearDisabled(yearPageStart.value - 1);
});
const canGoForward = computed(() => {
  if (view.value === 'days') return canGoToNextMonth.value;
  if (view.value === 'months') return !isYearDisabled(browseYear.value + 1);
  return !isYearDisabled(yearPageStart.value + YEARS_PER_PAGE);
});
const backLabel = computed(
  () => ({ days: 'Previous month', months: 'Previous year', years: 'Previous years' })[view.value],
);
const forwardLabel = computed(
  () => ({ days: 'Next month', months: 'Next year', years: 'Next years' })[view.value],
);

/** Moves focus into the re-rendered grid, so the focusout check never sees a lost focus. */
function focusInCalendar(selector: string) {
  void nextTick(() => {
    const target =
      calendar.value?.querySelector<HTMLButtonElement>(`${selector}:not(:disabled)`) ??
      calendar.value?.querySelector<HTMLButtonElement>('[data-nav-target]:not(:disabled)');
    target?.focus();
  });
}

function stepHeader(direction: 1 | -1) {
  if ((direction < 0 && !canGoBack.value) || (direction > 0 && !canGoForward.value)) return;
  if (view.value === 'days') changeMonth(direction);
  else if (view.value === 'months') browseYear.value += direction;
  else yearPageStart.value += direction * YEARS_PER_PAGE;
}

function openMonths() {
  browseYear.value = visibleMonth.value.getFullYear();
  view.value = 'months';
  focusInCalendar(CURRENT_MONTH_TARGET);
}

function openYears() {
  yearPageStart.value = browseYear.value - (browseYear.value % YEARS_PER_PAGE);
  view.value = 'years';
  focusInCalendar(`[data-year="${browseYear.value}"]`);
}

function handleTitleClick() {
  if (view.value === 'days') openMonths();
  else if (view.value === 'months') openYears();
}

function selectYear(year: number) {
  if (isYearDisabled(year)) return;
  browseYear.value = year;
  view.value = 'months';
  focusInCalendar(CURRENT_MONTH_TARGET);
}

function selectMonth(month: number) {
  let date = new Date(browseYear.value, month, 1);
  const minDate = props.min ? parseIsoDate(props.min) : null;
  const maxDate = props.max ? parseIsoDate(props.max) : null;
  if (minDate && date < minDate) date = minDate;
  if (maxDate && date > maxDate) date = maxDate;
  visibleMonth.value = startOfMonth(date);
  focusedIso.value = toIsoDate(date);
  view.value = 'days';
  focusInCalendar(`[data-date="${focusedIso.value}"]`);
}

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const calendarDays = computed<CalendarDay[]>(() => {
  const firstDay = startOfMonth(visibleMonth.value);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - mondayOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );
    const iso = toIsoDate(date);

    return {
      date,
      iso,
      day: date.getDate(),
      inCurrentMonth: date.getMonth() === visibleMonth.value.getMonth(),
      disabled:
        (props.min !== undefined && iso < props.min) ||
        (props.max !== undefined && iso > props.max),
      selected: iso === props.modelValue,
      today: iso === todayIso,
    };
  });
});

watch(
  () => props.modelValue,
  (value) => {
    dateText.value = formatDisplayDate(value);
    const date = parseIsoDate(value);
    if (date) {
      focusedIso.value = value;
      visibleMonth.value = startOfMonth(date);
    }
  },
);

function handleDateInput(event: Event) {
  const input = event.target as HTMLInputElement;
  dateText.value = input.value.replace(/[,/]/g, '.');
  input.value = dateText.value;
  const iso = parseDisplayDate(dateText.value);
  if (iso && (!props.min || iso >= props.min) && (!props.max || iso <= props.max)) {
    emit('update:modelValue', iso);
  }
}

function resetDateText() {
  const iso = parseDisplayDate(dateText.value);
  const isWithinRange = iso && (!props.min || iso >= props.min) && (!props.max || iso <= props.max);
  if (!isWithinRange) dateText.value = formatDisplayDate(props.modelValue);
}

function focusDate(iso: string) {
  const date = parseIsoDate(iso);
  if (!date) return;

  focusedIso.value = iso;
  visibleMonth.value = startOfMonth(date);
  requestAnimationFrame(() => {
    calendar.value?.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)?.focus();
  });
}

function openPicker() {
  if (props.disabled) return;

  const minDate = props.min ? parseIsoDate(props.min) : null;
  const maxDate = props.max ? parseIsoDate(props.max) : null;
  const date = selectedDate.value ?? new Date();
  if (minDate && date < minDate) date.setTime(minDate.getTime());
  if (maxDate && date > maxDate) date.setTime(maxDate.getTime());
  focusedIso.value = toIsoDate(date);
  visibleMonth.value = startOfMonth(date);
  view.value = 'days';
  isOpen.value = true;
  requestAnimationFrame(() => {
    if (!isOpen.value) return;
    const activeDate = calendar.value?.querySelector<HTMLButtonElement>(
      `[data-date="${focusedIso.value}"]:not(:disabled)`,
    );
    const firstAvailable = calendar.value?.querySelector<HTMLButtonElement>(
      'button[data-date]:not(:disabled)',
    );
    const focusTarget = activeDate ?? firstAvailable;
    if (focusTarget?.dataset.date) focusedIso.value = focusTarget.dataset.date;
    focusTarget?.focus();
  });
}

function closePicker(restoreFocus = false) {
  isOpen.value = false;
  view.value = 'days';
  if (restoreFocus) trigger.value?.focus();
}

function selectDate(day: CalendarDay) {
  if (day.disabled) return;
  emit('update:modelValue', day.iso);
  closePicker(true);
}

function changeMonth(offset: number) {
  if ((offset < 0 && !canGoToPreviousMonth.value) || (offset > 0 && !canGoToNextMonth.value))
    return;

  visibleMonth.value = new Date(
    visibleMonth.value.getFullYear(),
    visibleMonth.value.getMonth() + offset,
    1,
  );
  focusedIso.value = toIsoDate(visibleMonth.value);
  requestAnimationFrame(() => {
    const firstAvailable = calendar.value?.querySelector<HTMLButtonElement>(
      'button[data-date]:not(:disabled)',
    );
    if (firstAvailable?.dataset.date) focusedIso.value = firstAvailable.dataset.date;
    firstAvailable?.focus();
  });
}

function clearDate() {
  emit('update:modelValue', '');
  closePicker(true);
}

function handleCalendarKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault();
    if (view.value === 'days') {
      closePicker(true);
    } else if (view.value === 'years') {
      view.value = 'months';
      focusInCalendar(CURRENT_MONTH_TARGET);
    } else {
      view.value = 'days';
      focusInCalendar(`[data-date="${focusedIso.value}"]`);
    }
    return;
  }

  // The month and year grids use plain Tab and Enter
  if (view.value !== 'days') return;

  if (event.key === 'PageUp' || event.key === 'PageDown') {
    event.preventDefault();
    changeMonth(event.key === 'PageUp' ? -1 : 1);
    return;
  }

  const offsets: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  };
  let offset = offsets[event.key];

  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    const current = parseIsoDate(focusedIso.value) ?? new Date();
    const mondayIndex = (current.getDay() + 6) % 7;
    offset = event.key === 'Home' ? -mondayIndex : 6 - mondayIndex;
  } else if (offset === undefined) {
    return;
  } else {
    event.preventDefault();
  }

  const currentDate = parseIsoDate(focusedIso.value) ?? new Date();
  const nextDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate() + offset,
  );
  let nextIso = toIsoDate(nextDate);
  const minDate = props.min ? parseIsoDate(props.min) : null;
  const maxDate = props.max ? parseIsoDate(props.max) : null;

  if (minDate && nextDate < minDate) nextIso = toIsoDate(minDate);
  if (maxDate && nextDate > maxDate) nextIso = toIsoDate(maxDate);
  focusDate(nextIso);
}

function handleOutsidePointer(event: PointerEvent) {
  if (!(event.target instanceof Node)) return;
  if (!root.value?.contains(event.target) && !calendar.value?.contains(event.target)) closePicker();
}

function handleFocusout() {
  window.setTimeout(() => {
    if (calendar.value && !calendar.value.contains(document.activeElement)) closePicker();
  });
}

onMounted(() => document.addEventListener('pointerdown', handleOutsidePointer));
onBeforeUnmount(() => document.removeEventListener('pointerdown', handleOutsidePointer));
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :id="`${pickerId}-label`" :for="inputId" class="ui-field-label">
      {{ label }}
    </label>

    <div ref="root" class="relative" :class="isOpen ? 'z-50' : ''">
      <div
        class="base-date-picker-control ui-field"
        :class="{ 'ui-field-invalid': error || isDateTextInvalid }"
      >
        <input
          :id="inputId"
          ref="trigger"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          spellcheck="false"
          role="combobox"
          :aria-label="ariaLabel || label || 'Choose date'"
          :aria-labelledby="label ? `${pickerId}-label` : undefined"
          :aria-expanded="isOpen"
          :aria-controls="isOpen ? `${pickerId}-calendar` : undefined"
          aria-haspopup="dialog"
          :aria-invalid="error || isDateTextInvalid ? 'true' : undefined"
          :aria-describedby="error ? `${pickerId}-error` : undefined"
          :aria-required="required || undefined"
          :disabled="disabled"
          :required="required"
          :value="dateText"
          :placeholder="placeholder || 'DD.MM.YYYY'"
          class="base-input-control min-h-0 min-w-0 flex-1 bg-transparent p-0 text-left text-sm text-brand-primary outline-none placeholder:text-brand-muted-2 disabled:cursor-not-allowed"
          @input="handleDateInput"
          @blur="resetDateText"
          @keydown.down.prevent="openPicker"
          @keydown.up.prevent="openPicker"
          @keydown.esc.prevent="closePicker"
          @keydown.enter.prevent="openPicker"
        />

        <button
          v-if="modelValue && !disabled"
          type="button"
          class="grid size-6 shrink-0 place-items-center rounded text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:bg-brand-surface-hover"
          aria-label="Clear date"
          @click="clearDate"
        >
          <svg viewBox="0 0 20 20" class="size-3.5" fill="currentColor" aria-hidden="true">
            <path
              d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L8.94 10l-4.72 4.72a.75.75 0 1 0 1.06 1.06L10 11.06l4.72 4.72a.75.75 0 1 0 1.06-1.06L11.06 10l4.72-4.72a.75.75 0 0 0-1.06-1.06L10 8.94 5.28 4.22Z"
            />
          </svg>
        </button>

        <button
          type="button"
          class="grid size-6 shrink-0 place-items-center rounded text-brand-accent transition-colors hover:bg-brand-surface-hover focus-visible:bg-brand-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          :aria-label="isOpen ? 'Close calendar' : 'Open calendar'"
          :disabled="disabled"
          @click="isOpen ? closePicker() : openPicker()"
        >
          <svg
            viewBox="0 0 20 20"
            class="size-4"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <rect x="2.75" y="4.25" width="14.5" height="13" rx="2" stroke-width="1.5" />
            <path d="M6.5 2.75v3M13.5 2.75v3M3 8h14" stroke-width="1.5" stroke-linecap="round" />
            <path
              d="M6.5 11h.01M10 11h.01M13.5 11h.01M6.5 14h.01M10 14h.01"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <Teleport to="body">
        <div
          v-if="isOpen"
          :id="`${pickerId}-calendar`"
          ref="calendar"
          role="dialog"
          aria-modal="false"
          :aria-label="`Choose date, ${monthLabel}`"
          :style="popoverStyle"
          class="date-picker-popover z-[80] overflow-y-auto rounded-lg border border-brand-border bg-brand-sidebar p-3 shadow-card"
          @keydown="handleCalendarKeydown"
          @focusout="handleFocusout"
        >
          <div class="mb-3 flex items-center justify-between gap-1">
            <button
              type="button"
              :disabled="!canGoBack"
              class="grid size-8 shrink-0 place-items-center rounded-md text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:bg-brand-surface-hover disabled:opacity-30"
              :aria-label="backLabel"
              @click="stepHeader(-1)"
            >
              <svg viewBox="0 0 20 20" class="size-4" fill="currentColor" aria-hidden="true">
                <path d="m12.5 4-6 6 6 6 1.4-1.4L9.3 10l4.6-4.6L12.5 4Z" />
              </svg>
            </button>
            <component
              :is="view === 'years' ? 'div' : 'button'"
              :type="view === 'years' ? undefined : 'button'"
              class="inline-flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-base font-semibold text-brand-primary"
              :class="
                view !== 'years' &&
                'transition-colors hover:bg-brand-surface-hover focus-visible:bg-brand-surface-hover'
              "
              :aria-label="
                view === 'days'
                  ? `${headerTitle}, choose month and year`
                  : view === 'months'
                    ? `${headerTitle}, choose year`
                    : undefined
              "
              :aria-expanded="view === 'days' ? false : undefined"
              aria-live="polite"
              @click="handleTitleClick"
            >
              <span class="truncate">{{ headerTitle }}</span>
              <svg
                v-if="view !== 'years'"
                viewBox="0 0 20 20"
                class="size-3.5 shrink-0 text-brand-secondary"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="m5.3 7.8 4.7 4.7 4.7-4.7-1.1-1.1L10 10.3 6.4 6.7 5.3 7.8Z" />
              </svg>
            </component>
            <button
              type="button"
              :disabled="!canGoForward"
              class="grid size-8 shrink-0 place-items-center rounded-md text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:bg-brand-surface-hover disabled:opacity-30"
              :aria-label="forwardLabel"
              @click="stepHeader(1)"
            >
              <svg viewBox="0 0 20 20" class="size-4" fill="currentColor" aria-hidden="true">
                <path d="m7.5 16 6-6-6-6-1.4 1.4 4.6 4.6-4.6 4.6L7.5 16Z" />
              </svg>
            </button>
          </div>

          <!-- Months of the browsed year -->
          <div
            v-if="view === 'months'"
            class="date-picker-quick grid grid-cols-3 gap-1.5"
            role="group"
            :aria-label="`Months of ${browseYear}`"
          >
            <button
              v-for="item in monthsOfBrowseYear"
              :key="item.month"
              type="button"
              data-nav-target
              :data-month-selected="item.selected"
              :data-month-current="item.current"
              :disabled="item.disabled"
              :aria-pressed="item.selected"
              class="rounded-md text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-focus disabled:cursor-not-allowed disabled:opacity-30"
              :class="
                item.selected
                  ? 'bg-brand-action font-semibold text-brand-on-accent'
                  : item.current
                    ? 'border border-brand-accent text-brand-accent hover:bg-brand-surface-hover'
                    : 'text-brand-primary hover:bg-brand-surface-hover'
              "
              @click="selectMonth(item.month)"
            >
              {{ item.name }}
            </button>
          </div>

          <!-- Twelve years at a time -->
          <div
            v-else-if="view === 'years'"
            class="date-picker-quick grid grid-cols-3 gap-1.5"
            role="group"
            aria-label="Years"
          >
            <button
              v-for="item in yearsOfPage"
              :key="item.year"
              type="button"
              data-nav-target
              :data-year="item.year"
              :disabled="item.disabled"
              :aria-pressed="item.selected"
              class="rounded-md text-sm tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-focus disabled:cursor-not-allowed disabled:opacity-30"
              :class="
                item.selected
                  ? 'bg-brand-action font-semibold text-brand-on-accent'
                  : item.current
                    ? 'border border-brand-accent text-brand-accent hover:bg-brand-surface-hover'
                    : 'text-brand-primary hover:bg-brand-surface-hover'
              "
              @click="selectYear(item.year)"
            >
              {{ item.year }}
            </button>
          </div>

          <div v-else role="grid" :aria-label="monthLabel">
            <div role="row" class="mb-1 grid grid-cols-7">
              <div
                v-for="weekday in weekdays"
                :key="weekday"
                role="columnheader"
                class="grid h-8 place-items-center text-sm font-medium text-brand-muted-2"
              >
                {{ weekday }}
              </div>
            </div>
            <div v-for="week in 6" :key="week" role="row" class="grid grid-cols-7">
              <div
                v-for="day in calendarDays.slice((week - 1) * 7, week * 7)"
                :key="day.iso"
                role="gridcell"
                :aria-selected="day.selected"
                class="grid aspect-square place-items-center p-0.5"
              >
                <button
                  type="button"
                  :data-date="day.iso"
                  :aria-label="
                    new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(day.date)
                  "
                  :tabindex="focusedIso === day.iso ? 0 : -1"
                  :disabled="day.disabled"
                  class="date-picker-day grid size-full place-items-center rounded-md text-sm tabular-nums outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-30"
                  :class="[
                    day.selected
                      ? 'bg-brand-action font-semibold text-brand-on-accent'
                      : day.today
                        ? 'border border-brand-accent text-brand-accent'
                        : day.inCurrentMonth
                          ? 'text-brand-primary hover:bg-brand-surface-hover focus:bg-brand-surface-hover'
                          : 'text-brand-muted-2 hover:bg-brand-surface-hover focus:bg-brand-surface-hover',
                  ]"
                  @click="selectDate(day)"
                >
                  {{ day.day }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Teleport>
    </div>

    <span v-if="error" :id="`${pickerId}-error`" class="text-xs text-market-danger" role="alert">
      {{ error }}
    </span>
  </div>
</template>

<style src="./BaseDatePicker.css"></style>
