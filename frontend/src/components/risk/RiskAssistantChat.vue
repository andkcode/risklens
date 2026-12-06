<script setup lang="ts">
import { useRiskAssistantChat } from '../../composables/risk/useRiskAssistantChat';
import type { ChatMessage } from '../../types/risk';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';
import BaseInput from '../BaseInput.vue';
import RiskIcons from '../icons/RiskIcons.vue';

defineProps<{
  messages: ChatMessage[];
}>();

const emit = defineEmits<{
  (e: 'send', text: string): void;
  (e: 'suggest-click', suggestion: string): void;
}>();

const { inputMessage, handleSend } = useRiskAssistantChat((text) => emit('send', text));
</script>

<template>
  <BaseCard variant="standard" class="risk-assistant-card flex flex-col justify-between h-full">
    <!-- Header -->
    <div class="risk-chat-conversation">
      <div
        class="risk-module-item-enter risk-chat-header flex items-center justify-between mb-3"
        style="--risk-item-delay: 0ms"
      >
        <div>
          <h2 class="text-sm font-bold text-white tracking-tight">Risk Assistant Demo</h2>
          <p class="text-[11px] text-brand-secondary mt-0.5">
            Sample conversation only; no AI analysis is connected.
          </p>
        </div>
        <div class="flex items-center gap-1.5 text-xs text-brand-secondary">
          <span class="size-2 rounded-full bg-market-success inline-block"></span>
          <span class="text-[10px] uppercase font-semibold">Demo</span>
        </div>
      </div>

      <!-- Messages History Container -->
      <div class="risk-chat-messages space-y-3 my-4 max-h-70 overflow-y-auto pr-1">
        <div
          v-for="(msg, index) in messages"
          :key="msg.id"
          class="risk-module-item-enter flex flex-col"
          :style="{ '--risk-item-delay': `${100 + Math.min(index, 6) * 55}ms` }"
          :class="msg.sender === 'user' ? 'items-end' : 'items-start'"
        >
          <div
            class="max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
            :class="
              msg.sender === 'user'
                ? 'bg-brand-action text-white rounded-br-none'
                : 'bg-brand-sidebar border border-brand-border text-brand-secondary rounded-bl-none'
            "
          >
            <div
              v-if="msg.sender === 'ai'"
              class="flex items-center gap-1 text-[10px] font-bold text-brand-accent uppercase mb-1"
            >
              <span>AI</span>
            </div>
            <p :class="msg.sender === 'ai' ? 'text-white font-medium' : ''">{{ msg.text }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Suggested & Input Area -->
    <div class="risk-chat-footer pt-3 border-t border-brand-border">
      <div
        class="risk-module-item-enter risk-chat-suggestions flex items-center gap-2 mt-3 flex-wrap"
        style="--risk-item-delay: 300ms"
      >
        <span class="text-[10px] text-brand-secondary uppercase font-semibold mr-1">Suggested</span>
        <button
          v-for="suggestion in ['How can I lower my VaR?', 'Model a 20% crash']"
          :key="suggestion"
          class="text-[11px] px-2.5 py-1 bg-brand-sidebar border border-brand-border rounded-lg text-brand-secondary hover:text-white hover:border-brand-accent transition-colors"
          @click="emit('suggest-click', suggestion)"
        >
          {{ suggestion }}
        </button>
      </div>

      <div
        class="risk-module-item-enter risk-chat-composer flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap"
        style="--risk-item-delay: 380ms"
      >
        <BaseInput
          v-model="inputMessage"
          type="text"
          placeholder="Ask about risk..."
          aria-label="Ask about portfolio risk"
          class="min-w-0 flex-1"
          @keyup.enter="handleSend"
        >
          <template #suffix>
            <BaseButton
              variant="primary"
              size="icon"
              class="risk-chat-send-button ml-2 shrink-0"
              aria-label="Send message"
              @click="handleSend"
            >
              <RiskIcons name="send" :size="18" />
            </BaseButton>
          </template>

        </BaseInput>
      </div>
    </div>
  </BaseCard>
</template>

<style src="./RiskAssistantChat.css"></style>
