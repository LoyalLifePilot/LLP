import { registry } from '@/modules/core/registry';
import { useAdvisor } from './store';

/** Advisor module: profile-aware AI chat (Gemini via Edge Function). */
registry.register({
  id: 'advisor',
  name: 'Advisor chat',
  version: '1.0.0',
  description: 'Chat with an AI advisor that remembers your profile.',
  enabled: true,
  capabilities: ['chat.send', 'chat.history'],
  dispose: () => useAdvisor.getState().reset(),
});

export { useAdvisor } from './store';
export type { ChatMessage } from './service';
