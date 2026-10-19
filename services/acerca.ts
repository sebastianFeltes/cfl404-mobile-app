import { apiRequest } from '@/lib/api';
import type { AboutInfo } from '@/services/types';

export function getAcerca() {
  return apiRequest<AboutInfo>('/api/mobile/acerca');
}
