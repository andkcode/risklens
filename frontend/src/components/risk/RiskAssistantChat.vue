<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useRiskAssistantChat } from '../../composables/risk/useRiskAssistantChat';
import type { ChatMessage } from '../../types/risk';
import BaseCard from '../base/BaseCard.vue';
import BaseInput from '../base/BaseInput.vue';
import RiskIcons from '../icons/RiskIcons.vue';
import UiBadge from '../ui/UiBadge.vue';

const props = defineProps<{
  messages: ChatMessage[];
}>();

const emit = defineEmits<{
  (e: 'send', text: string): void;
  (e: 'suggest-click', suggestion: string): void;
}>();

const suggestions = ['How can I lower my VaR?', 'Model a 20% crash'];

const { inputMessage, handleSend } = useRiskAssistantChat((text) => emit('send', text));
const canSend = computed(() => inputMessage.value.trim().length > 0);

const messageList = ref<HTMLElement | null>(null);

// Keep the newest message in view; the list itself scrolls, the card does not.
watch(
  () => props.messages.length,
  async () => {
    await nextTick();
    const list = messageList.value;
    if (list) list.scrollTop = list.scrollHeight;
  },
);
</script>

<template>
  <BaseCard
    as="section"
    title="Risk assistant"
    subtitle="Sample conversation. No AI analysis is connected."
    aria-label="Risk assistant"
    class="min-h-0 min-w-0"
  >
    <template #icon>
      <RiskIcons name="message" :size="16" aria-hidden="true" />
    </template>
    <template #header-actions>
      <UiBadge tone="accent" dot>Demo</UiBadge>
    </template>

    <div class="flex min-h-0 flex-1 flex-col gap-3">
      <div
        ref="messageList"
        class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-1 [&>:first-child]:mt-auto"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Conversation"
        tabindex="0"
      >
        <div
          v-if="!messages.length"
          class="m-auto flex max-w-56 flex-col items-center gap-2 py-6 text-center"
        >
          <RiskIcons name="sparkles" :size="16" class="text-brand-muted-2" aria-hidden="true" />
          <p class="text-sm text-brand-secondary">Ask a question about this portfolio's risk.</p>
        </div>

        <!-- Flat bubbles: the assistant on a raised surface, you in the action colour -->
        <p
          v-for="msg in messages"
          :key="msg.id"
          class="ui-enter max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
          :class="
            msg.sender === 'user'
              ? 'self-end rounded-br-md bg-brand-action text-brand-on-accent'
              : 'self-start rounded-bl-md bg-brand-surface-raised text-brand-primary'
          "
        >
          <span class="sr-only">{{ msg.sender === 'user' ? 'You: ' : 'Assistant: ' }}</span>
          {{ msg.text }}
        </p>
      </div>

      <!-- One horizontal row; bleeds to the card edges so chips scroll under the padding -->
      <div
        class="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-0.5 md:-mx-5 md:px-5"
        role="group"
        aria-label="Suggested questions"
      >
        <button
          v-for="suggestion in suggestions"
          :key="suggestion"
          type="button"
          class="shrink-0 snap-start whitespace-nowrap rounded-full bg-brand-surface-raised px-3 py-1.5 text-xs text-brand-secondary transition-colors hover:bg-brand-surface-hover hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent pointer-coarse:min-h-11 pointer-coarse:text-sm"
          @click="emit('suggest-click', suggestion)"
        >
          {{ suggestion }}
        </button>
      </div>

      <!-- The send button lives inside the field, so it shares its radius, border and focus ring -->
      <form class="mt-auto" @submit.prevent="handleSend">
        <BaseInput
          v-model="inputMessage"
          type="text"
          placeholder="Ask about risk..."
          aria-label="Ask about portfolio risk"
          auto-complete="off"
        >
          <template #suffix>
            <button
              type="submit"
              :disabled="!canSend"
              aria-label="Send message"
              class="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-accent pointer-coarse:size-9"
              :class="
                canSend
                  ? 'bg-brand-action text-brand-on-accent hover:bg-brand-action-hover'
                  : 'cursor-not-allowed text-brand-muted-2'
              "
            >
              <RiskIcons name="send" :size="16" aria-hidden="true" />
            </button>
          </template>
        </BaseInput>
      </form>
    </div>
  </BaseCard>
</template>
