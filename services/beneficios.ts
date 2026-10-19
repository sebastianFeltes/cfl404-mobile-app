import { apiRequest } from '@/lib/api';
import type { BenefitItem } from '@/services/types';

export function getBeneficios() {
  return apiRequest<{ beneficios: BenefitItem[] }>('/api/mobile/beneficios');
}
