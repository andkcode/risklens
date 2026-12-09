<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useId } from 'vue';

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
const popoverAlignment = ref<'left' | 'right'>('left');
const popoverPlacement = ref<'below' | 'above'>('below');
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

  const bounds = root.value?.getBoundingClientRect();
  popoverAlignment.value = bounds && bounds.right + 288 > window.innerWidth ? 'right' : 'left';
  popoverPlacement.value = bounds && window.innerHeight - bounds.bottom < 320 ? 'above' : 'below';
  const minDate = props.min ? parseIsoDate(props.min) : null;
  const maxDate = props.max ? parseIsoDate(props.max) : null;
  const date = selectedDate.value ?? new Date();
  if (minDate && date < minDate) date.setTime(minDate.getTime());
  if (maxDate && date > maxDate) date.setTime(maxDate.getTime());
  focusedIso.value = toIsoDate(date);
  visibleMonth.value = startOfMonth(date);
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
    closePicker(true);
    return;
  }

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
  if (event.target instanceof Node && !root.value?.contains(event.target)) closePicker();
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
    <label
      v-if="label"
      :id="`${pickerId}-label`"
      :for="inputId"
      class="text-xs font-medium text-brand-secondary uppercase tracking-wider"
    >
      {{ label }}
    </label>

    <div ref="root" class="relative" :class="isOpen ? 'z-50' : ''">
      <div
        class="base-date-picker-control flex h-11 items-center gap-2 rounded-md border border-brand-border bg-brand-surface px-3 transition-colors focus-within:border-brand-accent"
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
          class="base-input-control min-w-0 flex-1 bg-transparent text-left text-xs text-brand-primary outline-none placeholder:text-brand-muted-2 disabled:cursor-not-allowed disabled:opacity-60"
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

      <div
        v-if="isOpen"
        :id="`${pickerId}-calendar`"
        ref="calendar"
        role="dialog"
        aria-modal="false"
        :aria-label="`Choose date, ${monthLabel}`"
        class="date-picker-popover absolute z-50 w-72 rounded-lg border border-brand-border bg-brand-sidebar p-3 shadow-card"
        :class="[
          popoverAlignment === 'right' ? 'right-0' : 'left-0',
          popoverPlacement === 'above' ? 'bottom-full mb-2' : 'top-full mt-2',
        ]"
        @keydown="handleCalendarKeydown"
        @focusout="handleFocusout"
      >
        <div class="mb-3 flex items-center justify-between">
          <button
            type="button"
            :disabled="!canGoToPreviousMonth"
            class="grid size-8 place-items-center rounded-md text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:bg-brand-surface-hover"
            aria-label="Previous month"
            @click="changeMonth(-1)"
          >
            <svg viewBox="0 0 20 20" class="size-4" fill="currentColor" aria-hidden="true">
              <path d="m12.5 4-6 6 6 6 1.4-1.4L9.3 10l4.6-4.6L12.5 4Z" />
            </svg>
          </button>
          <div class="text-sm font-semibold text-brand-primary" aria-live="polite">
            {{ monthLabel }}
          </div>
          <button
            type="button"
            :disabled="!canGoToNextMonth"
            class="grid size-8 place-items-center rounded-md text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:bg-brand-surface-hover"
            aria-label="Next month"
            @click="changeMonth(1)"
          >
            <svg viewBox="0 0 20 20" class="size-4" fill="currentColor" aria-hidden="true">
              <path d="m7.5 16 6-6-6-6-1.4 1.4 4.6 4.6-4.6 4.6L7.5 16Z" />
            </svg>
          </button>
        </div>

        <div role="grid" :aria-label="monthLabel">
          <div role="row" class="mb-1 grid grid-cols-7">
            <div
              v-for="weekday in weekdays"
              :key="weekday"
              role="columnheader"
              class="grid h-8 place-items-center text-[10px] font-medium text-brand-muted-2"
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
                class="date-picker-day grid size-full place-items-center rounded-md text-xs tabular-nums outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-30"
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
    </div>

    <span v-if="error" :id="`${pickerId}-error`" class="text-[9px] text-market-danger" role="alert">
      {{ error }}
    </span>
  </div>
</template>

<style src="./BaseDatePicker.css"></style>
