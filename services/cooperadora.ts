import { apiRequest } from '@/lib/api';
import type { CooperadoraPayload } from '@/services/types';

export function getCooperadora(year?: number) {
  const query = year ? `?year=${year}` : '';
  return apiRequest<CooperadoraPayload>(`/api/mobile/cooperadora${query}`);
}
