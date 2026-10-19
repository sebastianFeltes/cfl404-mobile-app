import { apiRequest } from '@/lib/api';
import type { HelpTopic } from '@/services/types';

export function getAyuda() {
  return apiRequest<{ topics: HelpTopic[] }>('/api/mobile/ayuda');
}
