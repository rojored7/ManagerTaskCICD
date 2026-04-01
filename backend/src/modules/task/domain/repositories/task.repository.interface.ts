import { Task } from '../entities/task.entity';

export interface ITaskRepository {
  /**
   * Find a task by its ID
   * @param id Task ID
   * @returns Task if found, null otherwise
   */
  findById(id: string): Promise<Task | null>;

  /**
   * Find all tasks for a specific user
   * @param userId User ID
   * @returns Array of tasks
   */
  findByUserId(userId: string): Promise<Task[]>;

  /**
   * Find all tasks for a user with pagination
   * @param userId User ID
   * @param skip Number of tasks to skip
   * @param take Number of tasks to take
   * @returns Array of tasks
   */
  findByUserIdPaginated(
    userId: string,
    skip: number,
    take: number,
  ): Promise<{ tasks: Task[]; total: number }>;

  /**
   * Save a task (create or update)
   * @param task Task to save
   * @returns Saved task
   */
  save(task: Task): Promise<Task>;

  /**
   * Delete a task by its ID
   * @param id Task ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;

  /**
   * Count tasks for a specific user
   * @param userId User ID
   * @returns Number of tasks
   */
  countByUserId(userId: string): Promise<number>;

  /**
   * Find tasks by user and status
   * @param userId User ID
   * @param status Task status
   * @returns Array of tasks
   */
  findByUserIdAndStatus(userId: string, status: string): Promise<Task[]>;

  /**
   * Search tasks by title or description
   * @param userId User ID
   * @param searchTerm Search term
   * @returns Array of matching tasks
   */
  search(userId: string, searchTerm: string): Promise<Task[]>;

  /**
   * Find tasks with due date before a specific date
   * @param userId User ID
   * @param date Date to compare
   * @returns Array of tasks
   */
  findOverdueTasks(userId: string, date: Date): Promise<Task[]>;

  /**
   * Find tasks by user and tag
   * @param userId User ID
   * @param tag Tag name
   * @returns Array of tasks
   */
  findByUserIdAndTag(userId: string, tag: string): Promise<Task[]>;

  /**
   * Find tasks by project ID
   * @param projectId Project ID
   * @returns Array of tasks
   */
  findByProjectId(projectId: string): Promise<Task[]>;
}
