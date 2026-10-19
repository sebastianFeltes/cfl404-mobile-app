import { apiRequest } from '@/lib/api';
import type { ContactInfo } from '@/services/types';

export function getContacto() {
  return apiRequest<ContactInfo>('/api/mobile/contacto');
}
