import { api } from './client';
import type { Road, Signal, SimulationConfig, SimulationResult, SimulationStatus, SummaryRow } from '../types/traffic';

export const trafficApi = {
  getRoads: async () => (await api.get<Road[]>('/roads')).data,
  saveRoad: async (payload: Partial<Road> & { id?: number }) => {
    const { id, ...data } = payload;
    return id ? (await api.put<Road>(`/roads/${id}`, data)).data : (await api.post<Road>('/roads', data)).data;
  },
  deleteRoad: async (id: number) => api.delete(`/roads/${id}`),

  getSignals: async () => (await api.get<Signal[]>('/signals')).data,
  saveSignal: async (payload: Partial<Signal> & { id?: number }) => {
    const { id, ...data } = payload;
    return id ? (await api.put<Signal>(`/signals/${id}`, data)).data : (await api.post<Signal>('/signals', data)).data;
  },
  deleteSignal: async (id: number) => api.delete(`/signals/${id}`),

  getConfigs: async () => (await api.get<SimulationConfig[]>('/configs')).data,
  saveConfig: async (payload: Partial<SimulationConfig> & { id?: number }) => {
    const { id, ...data } = payload;
    return id ? (await api.put<SimulationConfig>(`/configs/${id}`, data)).data : (await api.post<SimulationConfig>('/configs', data)).data;
  },
  deleteConfig: async (id: number) => api.delete(`/configs/${id}`),

  runSimulation: async (configId: number) => (await api.post<SimulationStatus>('/simulation/run', { configId })).data,
  getStatus: async () => (await api.get<SimulationStatus>('/simulation/status')).data,
  getResults: async (configId: number) => (await api.get<SimulationResult[]>('/simulation/results', { params: { configId } })).data,
  getSummary: async (configId: number) => (await api.get<SummaryRow[]>('/analysis/results', { params: { configId } })).data,
};
