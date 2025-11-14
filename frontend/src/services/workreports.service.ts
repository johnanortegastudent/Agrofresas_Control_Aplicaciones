import api from './api';
import { WorkReport, ApiResponse, EventType } from '../types';

export const workReportsService = {
  async getWorkReports(tareaId: string): Promise<WorkReport[]> {
    const response = await api.get<ApiResponse<{ reports: WorkReport[] }>>(`/api/work-reports/tarea/${tareaId}`);
    return response.data.data!.reports;
  },

  async createTextReport(data: {
    tarea_id: string;
    contenido: string;
    tipo_evento: EventType;
  }): Promise<WorkReport> {
    const response = await api.post<ApiResponse<{ report: WorkReport }>>('/api/work-reports/text', data);
    return response.data.data!.report;
  },

  async createAudioReport(data: {
    tarea_id: string;
    audio: File;
    tipo_evento: EventType;
  }): Promise<WorkReport> {
    const formData = new FormData();
    formData.append('tarea_id', data.tarea_id);
    formData.append('tipo_evento', data.tipo_evento);
    formData.append('audio', data.audio);

    const response = await api.post<ApiResponse<{ report: WorkReport }>>('/api/work-reports/audio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data!.report;
  },
};
