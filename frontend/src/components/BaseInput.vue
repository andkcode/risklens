<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { computed, useId } from 'vue';

const props = defineProps<{
  modelValue: string | number | boolean;
  id?: string;
  label?: string;
  ariaLabel?: string;
  error?: string;
  placeholder?: string;
  type?: string;
  mono?: boolean;
  disabled?: boolean;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  autoComplete?: string;
  required?: boolean;
  maxLength?: string | number;
  inputClass?: string;
}>();

const emit = defineEmits<{
  (event: 'update:modelValue', value: string | boolean): void;
}>();

const generatedId = useId();
const inputId = computed(() => props.id ?? generatedId);
const isNumber = computed(() => props.type === 'number');

function formatDecimalValue(value: string | number | boolean): string {
  const text = String(value);
  const match = text.match(/^([+-]?)(\d*)(?:\.(\d*))?[eE]([+-]?\d+)$/);
  if (!match) return text;

  const [, sign, integer, fraction = '', exponentText] = match;
  const digits = `${integer}${fraction}`;
  const decimalPosition = integer.length + Number(exponentText);

  if (decimalPosition <= 0) {
    return `${sign}0.${'0'.repeat(-decimalPosition)}${digits}`;
  }
  if (decimalPosition >= digits.length) {
    return `${sign}${digits}${'0'.repeat(decimalPosition - digits.length)}`;
  }
  return `${sign}${digits.slice(0, decimalPosition)}.${digits.slice(decimalPosition)}`;
}

function emitValue(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
}

function emitNumberValue(event: Event) {
  const input = event.target as HTMLInputElement;
  const normalizedValue = input.value.replace(',', '.');
  if (!/^-?\d*(?:\.\d*)?$/.test(normalizedValue)) {
    input.value = formatDecimalValue(props.modelValue);
    return;
  }

  input.value = normalizedValue;
  emit('update:modelValue', normalizedValue);
}

function getStep(): number {
  return 1;
}

function getDecimalPlaces(value: number): number {
  const [coefficient, exponentText] = String(value).toLowerCase().split('e');
  const fractionLength = coefficient.split('.')[1]?.length ?? 0;
  return Math.max(0, fractionLength - Number(exponentText ?? 0));
}

function adjustNumber(direction: -1 | 1) {
  if (props.disabled) return;

  const currentValue = Number(props.modelValue);
  const minimum = props.min === undefined ? Number.NEGATIVE_INFINITY : Number(props.min);
  const maximum = props.max === undefined ? Number.POSITIVE_INFINITY : Number(props.max);
  const step = getStep();
  const baseValue = Number.isFinite(currentValue)
    ? currentValue
    : direction > 0
      ? minimum - step
      : maximum + step;
  const safeBase = Number.isFinite(baseValue) ? baseValue : 0;
  const decimals = Math.min(12, Math.max(getDecimalPlaces(step), getDecimalPlaces(safeBase)));
  const nextValue = Number((safeBase + direction * step).toFixed(decimals));
  const boundedValue = Math.min(maximum, Math.max(minimum, nextValue));

  if (Number.isFinite(boundedValue)) {
    emit('update:modelValue', formatDecimalValue(boundedValue));
  }
}

function handleNumberKeydown(event: KeyboardEvent) {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  adjustNumber(event.key === 'ArrowUp' ? 1 : -1);
}
</script>

<template>
  <!-- 1. Checkbox variant -->
  <div v-if="type === 'checkbox'" class="flex flex-col gap-1.5">
    <label
      :for="inputId"
      class="relative flex min-h-11 items-center gap-2 text-xs text-brand-secondary cursor-pointer select-none has-[:disabled]:cursor-not-allowed"
    >
      <input
        :id="inputId"
        type="checkbox"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${inputId}-error` : undefined"
        class="absolute w-px h-px opacity-0 peer"
        :checked="Boolean(modelValue)"
        :disabled="disabled"
        @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      />
      <span
        class="w-3.5 h-3.5 flex items-center justify-center rounded-[3px] transition-all border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-focus"
        :class="
          modelValue
            ? 'bg-brand-action border-brand-action'
            : 'bg-brand-surface border-brand-border'
        "
      >
        <svg v-if="modelValue" class="w-2 h-1.5 text-white" viewBox="0 0 6 3" fill="none">
          <path
            d="M0.5 1.5L2 3L5.5 0.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span>{{ label }}</span>
    </label>
    <span v-if="error" :id="`${inputId}-error`" class="text-[9px] text-market-danger" role="alert">
      {{ error }}
    </span>
  </div>

  <!-- 2. Standard text/number input variant -->
  <div v-else class="flex flex-col gap-1.5">
    <label
      v-if="label"
      :for="inputId"
      class="text-xs font-medium text-brand-secondary uppercase tracking-wider"
    >
      {{ label }}
    </label>
    <div
      class="base-input-shell relative flex min-h-11 items-center px-3 py-2 bg-brand-surface border rounded-md transition-colors duration-150"
      :class="[
        error ? 'border-market-danger' : 'border-brand-border focus-within:border-brand-accent',
        { 'base-input-shell-number overflow-hidden': isNumber },
      ]"
    >
      <slot name="prefix" />
      <input
        :id="inputId"
        :type="isNumber ? 'text' : type || 'text'"
        :inputmode="isNumber ? 'decimal' : undefined"
        :role="isNumber ? 'spinbutton' : undefined"
        :value="isNumber ? formatDecimalValue(modelValue) : modelValue"
        :aria-label="ariaLabel"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${inputId}-error` : undefined"
        :aria-valuemin="isNumber && min !== undefined ? Number(min) : undefined"
        :aria-valuemax="isNumber && max !== undefined ? Number(max) : undefined"
        :aria-valuenow="
          isNumber && String(modelValue).trim() !== '' && Number.isFinite(Number(modelValue))
            ? Number(modelValue)
            : undefined
        "
        :placeholder="placeholder"
        :disabled="disabled"
        :autocomplete="autoComplete"
        :required="required"
        :maxlength="maxLength"
        class="base-input-control min-w-0 flex-1 bg-transparent border-0 text-xs text-brand-primary placeholder:text-brand-muted-2 disabled:cursor-not-allowed disabled:opacity-60"
        :class="[{ 'font-mono': mono, 'pr-1': isNumber }, inputClass]"
        @input="isNumber ? emitNumberValue($event) : emitValue($event)"
        @keydown="isNumber ? handleNumberKeydown($event) : undefined"
      />
      <div
        v-if="isNumber"
        class="base-input-number-controls flex flex-col border-l border-brand-border pl-1"
      >
        <button
          type="button"
          class="base-input-number-stepper grid size-4 place-items-center rounded text-brand-primary transition-colors hover:bg-brand-surface-hover hover:text-brand-accent focus-visible:bg-brand-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="disabled || (max !== undefined && Number(modelValue) >= Number(max))"
          :aria-label="`Increase ${label || ariaLabel || 'value'}`"
          @click="adjustNumber(1)"
        >
          <svg viewBox="0 0 12 12" class="size-3" fill="currentColor" aria-hidden="true">
            <path d="m2 7.5 4-4 4 4H2Z" />
          </svg>
        </button>
        <button
          type="button"
          class="base-input-number-stepper grid size-4 place-items-center rounded text-brand-primary transition-colors hover:bg-brand-surface-hover hover:text-brand-accent focus-visible:bg-brand-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="disabled || (min !== undefined && Number(modelValue) <= Number(min))"
          :aria-label="`Decrease ${label || ariaLabel || 'value'}`"
          @click="adjustNumber(-1)"
        >
          <svg viewBox="0 0 12 12" class="size-3" fill="currentColor" aria-hidden="true">
            <path d="m10 4.5-4 4-4-4h8Z" />
          </svg>
        </button>
      </div>
      <slot name="suffix" />
    </div>
    <span v-if="error" :id="`${inputId}-error`" class="text-[9px] text-market-danger" role="alert">
      {{ error }}
    </span>
  </div>
</template>

<style src="./BaseInput.css"></style>
