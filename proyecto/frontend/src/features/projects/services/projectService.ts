/**
 * Project Service
 * Handles all HTTP requests related to project management
 */

import { apiClient } from '@/services/api';
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
  ViewPreferencesDto,
  ProjectListResponse,
  ProjectProgress,
  ProjectTemplate,
  KanbanViewData,
  ListViewData,
  CalendarViewData,
} from '../types';

const PROJECT_API_BASE = '/projects';

export const projectService = {
  /**
   * Get all projects for the current user
   */
  async getAll(): Promise<ProjectListResponse> {
    const response = await apiClient.get<ProjectListResponse>(PROJECT_API_BASE);
    return response.data;
  },

  /**
   * Get a single project by ID
   */
  async getById(id: string): Promise<Project> {
    const response = await apiClient.get<Project>(`${PROJECT_API_BASE}/${id}`);
    return response.data;
  },

  /**
   * Create a new project
   */
  async create(projectData: CreateProjectDto): Promise<Project> {
    const response = await apiClient.post<Project>(PROJECT_API_BASE, projectData);
    return response.data;
  },

  /**
   * Update an existing project
   */
  async update(id: string, projectData: UpdateProjectDto): Promise<Project> {
    const response = await apiClient.put<Project>(`${PROJECT_API_BASE}/${id}`, projectData);
    return response.data;
  },

  /**
   * Delete a project
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`${PROJECT_API_BASE}/${id}`);
  },

  /**
   * Get kanban view data for a project
   */
  async getKanbanView(projectId: string): Promise<KanbanViewData> {
    const response = await apiClient.get<KanbanViewData>(
      `${PROJECT_API_BASE}/${projectId}/views/kanban`
    );
    return response.data;
  },

  /**
   * Get list view data for a project
   */
  async getListView(projectId: string): Promise<ListViewData> {
    const response = await apiClient.get<ListViewData>(
      `${PROJECT_API_BASE}/${projectId}/views/list`
    );
    return response.data;
  },

  /**
   * Get calendar view data for a project
   */
  async getCalendarView(projectId: string): Promise<CalendarViewData> {
    const response = await apiClient.get<CalendarViewData>(
      `${PROJECT_API_BASE}/${projectId}/views/calendar`
    );
    return response.data;
  },

  /**
   * Update view preferences for a project
   */
  async updateViewPreferences(
    projectId: string,
    preferences: ViewPreferencesDto
  ): Promise<Project> {
    const response = await apiClient.put<Project>(
      `${PROJECT_API_BASE}/${projectId}/views/preferences`,
      preferences
    );
    return response.data;
  },

  /**
   * Get project progress statistics
   */
  async getProgress(projectId: string): Promise<ProjectProgress> {
    const response = await apiClient.get<ProjectProgress>(
      `${PROJECT_API_BASE}/${projectId}/progress`
    );
    return response.data;
  },

  /**
   * Get all available project templates
   */
  async getTemplates(): Promise<ProjectTemplate[]> {
    const response = await apiClient.get<ProjectTemplate[]>(`${PROJECT_API_BASE}/templates`);
    return response.data;
  },

  /**
   * Create a project from a template
   */
  async createFromTemplate(templateId: string, name: string): Promise<Project> {
    const response = await apiClient.post<Project>(
      `${PROJECT_API_BASE}/from-template/${templateId}`,
      { name }
    );
    return response.data;
  },
};
