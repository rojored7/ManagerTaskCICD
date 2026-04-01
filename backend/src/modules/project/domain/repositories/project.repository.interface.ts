import { Project } from '../entities/project.entity';

export interface IProjectRepository {
  /**
   * Find a project by its ID
   * @param id Project ID
   * @returns Project if found, null otherwise
   */
  findById(id: string): Promise<Project | null>;

  /**
   * Find all projects for a specific user
   * @param userId User ID
   * @returns Array of projects
   */
  findByUserId(userId: string): Promise<Project[]>;

  /**
   * Find a project by user ID and project name
   * @param userId User ID
   * @param name Project name
   * @returns Project if found, null otherwise
   */
  findByUserIdAndName(userId: string, name: string): Promise<Project | null>;

  /**
   * Save a project (create or update)
   * @param project Project to save
   * @returns Saved project
   */
  save(project: Project): Promise<Project>;

  /**
   * Delete a project by its ID
   * @param id Project ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;

  /**
   * Count projects for a specific user
   * @param userId User ID
   * @returns Number of projects
   */
  countByUserId(userId: string): Promise<number>;

  /**
   * Find archived projects for a specific user
   * @param userId User ID
   * @returns Array of archived projects
   */
  findArchivedByUserId(userId: string): Promise<Project[]>;

  /**
   * Find active (non-archived) projects for a specific user
   * @param userId User ID
   * @returns Array of active projects
   */
  findActiveByUserId(userId: string): Promise<Project[]>;
}
