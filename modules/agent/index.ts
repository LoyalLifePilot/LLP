import { registry } from '@/modules/core/registry';
import { useInbox } from './store';

/** Agent inbox: messages from the builder agent, phone notifications, and spoken alerts. */
registry.register({
  id: 'agent',
  name: 'Agent inbox',
  version: '1.0.0',
  description: 'Shows messages from your builder agent and sends you phone notifications.',
  enabled: true,
  capabilities: ['agent.inbox', 'agent.notify'],
  dispose: () => useInbox.getState().reset(),
});

export { useInbox, unreadCount } from './store';
export { registerPush, setupNotifications, replyToCoder, type AgentMessage } from './service';
