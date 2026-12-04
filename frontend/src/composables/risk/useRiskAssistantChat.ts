import { ref } from 'vue';

export function useRiskAssistantChat(onSend: (text: string) => void) {
  const inputMessage = ref('');

  const handleSend = () => {
    if (!inputMessage.value.trim()) return;

    onSend(inputMessage.value);
    inputMessage.value = '';
  };

  return { inputMessage, handleSend };
}
