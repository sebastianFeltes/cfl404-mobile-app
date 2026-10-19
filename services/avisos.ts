import { apiRequest } from '@/lib/api';
import type { CourseNotification } from '@/services/types';

export function getAvisos() {
  return apiRequest<{ avisos: CourseNotification[] }>('/api/mobile/avisos');
}
