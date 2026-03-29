/**
 * API Response Type Definitions for Integration Tests
 *
 * These interfaces define the structure of HTTP responses from the API.
 * Used to replace 'any' types in integration tests with proper TypeScript types.
 *
 * Sprint 2 - FASE 1: Linting Fix
 */

/**
 * Generic API Response wrapper
 * Represents the structure returned by supertest
 */
export interface ApiResponse<T> {
  status: number;
  body: T;
  headers: Record<string, string>;
  error?: boolean;
  text?: string;
}

/**
 * User Data Transfer Object
 * Represents user information in API responses
 */
export interface UserDto {
  id: string;
  email: string;
  name: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  isEmailVerified: boolean;
}

/**
 * Login Response DTO
 * Response structure for POST /api/auth/login
 */
export interface LoginResponseDto {
  accessToken: string;
  refreshToken?: string;
  user: UserDto;
}

/**
 * Register Response DTO
 * Response structure for POST /api/auth/register
 */
export interface RegisterResponseDto {
  id: string;
  email: string;
  name: string;
  isEmailVerified: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

/**
 * Task Data Transfer Object
 * Represents task information in API responses
 */
export interface TaskDto {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  userId: string;
  dueDate: string | Date | null;
  parentTaskId: string | null;
  tags: string[];
  assignedTo: string | null;
  estimatedHours: number | null;
  completedAt: string | Date | null;
  depth: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  subtasks?: TaskDto[];
  comments?: CommentDto[];
  attachments?: FileAttachmentDto[];
}

/**
 * Comment Data Transfer Object
 */
export interface CommentDto {
  id: string;
  content: string;
  userId: string;
  taskId: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

/**
 * File Attachment Data Transfer Object
 */
export interface FileAttachmentDto {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  taskId: string;
  uploadedBy: string;
  createdAt: string | Date;
}

/**
 * Paginated Response
 * Generic structure for paginated API responses
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Error Response DTO
 * Standard error response structure
 */
export interface ErrorResponseDto {
  statusCode: number;
  message: string | string[];
  error?: string;
  timestamp?: string;
  path?: string;
}

/**
 * Task Creation Response
 * Response structure for POST /api/tasks
 */
export interface CreateTaskResponse {
  id: string;
  title: string;
  status: string;
  priority: string;
  userId: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

/**
 * Task Update Response
 * Response structure for PATCH /api/tasks/:id
 */
export type UpdateTaskResponse = TaskDto;

/**
 * Task List Response
 * Response structure for GET /api/tasks
 */
export interface TaskListResponse {
  data: TaskDto[];
  total: number;
  page?: number;
  limit?: number;
}

/**
 * Task Statistics Response
 */
export interface TaskStatisticsResponse {
  total: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  completed: number;
  pending: number;
}

/**
 * Health Check Response
 * Response structure for GET /health
 */
export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  uptime: number;
  database?: {
    status: string;
    responseTime?: number;
  };
  redis?: {
    status: string;
    responseTime?: number;
  };
}

/**
 * Token Refresh Response
 * Response structure for POST /api/auth/refresh
 */
export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken?: string;
}

/**
 * Generic Success Response
 */
export interface SuccessResponse {
  success: boolean;
  message?: string;
}

/**
 * Delete Response
 * Standard response for DELETE operations
 */
export interface DeleteResponse {
  deleted: boolean;
  id?: string;
}

/**
 * Validation Error Response
 * Detailed validation error structure
 */
export interface ValidationErrorResponse {
  statusCode: 400;
  message: string[];
  error: 'Bad Request';
}

/**
 * Unauthorized Error Response
 */
export interface UnauthorizedErrorResponse {
  statusCode: 401;
  message: string;
  error: 'Unauthorized';
}

/**
 * Forbidden Error Response
 */
export interface ForbiddenErrorResponse {
  statusCode: 403;
  message: string;
  error: 'Forbidden';
}

/**
 * Not Found Error Response
 */
export interface NotFoundErrorResponse {
  statusCode: 404;
  message: string;
  error: 'Not Found';
}

/**
 * Conflict Error Response
 */
export interface ConflictErrorResponse {
  statusCode: 409;
  message: string;
  error: 'Conflict';
}
