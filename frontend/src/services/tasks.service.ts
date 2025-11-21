import api from './api';
import { Task, ApiResponse } from '../types';

export const tasksService = {
  async getTasks(): Promise<Task[]> {
    const response = await api.get<ApiResponse<{ tasks: Task[] }>>('/api/tasks');
    return response.data.data!.tasks;
  },

  async getTaskById(id: string): Promise<Task> {
    const response = await api.get<ApiResponse<{ task: Task }>>(`/api/tasks/${id}`);
    return response.data.data!.task;
  },

  async createTask(taskData: Partial<Task>): Promise<Task> {
    const response = await api.post<ApiResponse<{ task: Task }>>('/api/tasks', taskData);
    return response.data.data!.task;
  },

  async updateTask(id: string, taskData: Partial<Task>): Promise<Task> {
    const response = await api.put<ApiResponse<{ task: Task }>>(`/api/tasks/${id}`, taskData);
    return response.data.data!.task;
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/api/tasks/${id}`);
  },

  async startTask(id: string, location?: { latitude_inicio: number; longitude_inicio: number }): Promise<Task> {
    const response = await api.post<ApiResponse<{ task: Task }>>(`/api/tasks/${id}/start`, location);
    return response.data.data!.task;
  },

  async completeTask(id: string, location?: { latitude_fin: number; longitude_fin: number }): Promise<Task> {
    const response = await api.post<ApiResponse<{ task: Task }>>(`/api/tasks/${id}/complete`, location);
    return response.data.data!.task;
  },
};
