
import { OrderFormData } from '../types';

const CLOUD_PREFIX = 'ALFA_SYNC_V15_'; 
const API_BASE = 'https://kvdb.io/AnUuC9Jc7mJ8m5J8m5J8m5/'; 

export interface SyncEnvelope {
  orders: OrderFormData[];
  lastGlobalUpdate: number;
}

export const syncService = {
  async saveToCloud(workspaceId: string, orders: OrderFormData[]): Promise<boolean> {
    if (!workspaceId) return false;
    const cleanId = workspaceId.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    
    const envelope: SyncEnvelope = {
      orders,
      lastGlobalUpdate: Date.now()
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const response = await fetch(`${API_BASE}${CLOUD_PREFIX}${cleanId}`, {
        method: 'PUT',
        mode: 'cors',
        headers: { 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store'
        },
        body: JSON.stringify(envelope),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      console.error('ALFAFLOW Cloud Error:', error);
      return false;
    }
  },

  async loadFromCloud(workspaceId: string): Promise<SyncEnvelope | null> {
    if (!workspaceId) return null;
    const cleanId = workspaceId.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      // Usamos timestamp aleatório para ignorar caches de firewall da empresa
      const bust = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const response = await fetch(`${API_BASE}${CLOUD_PREFIX}${cleanId}?v=${bust}`, {
        method: 'GET',
        mode: 'cors',
        headers: { 
          'Accept': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (response.status === 404) return { orders: [], lastGlobalUpdate: 0 };
      if (!response.ok) return null;
      
      const data = await response.json();
      return (data && Array.isArray(data.orders)) ? data as SyncEnvelope : null;
    } catch (error) {
      return null;
    }
  }
};
