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
   * @returns Array of projects (can be empty)
   */
  findByUserId(userId: string): Promise<Project[]>;

  /**
   * Find a project by user ID and name (for uniqueness check)
   * @param userId User ID
   * @param name Project name
   * @returns Project if found, null otherwise
   */
  findByUserIdAndName(userId: string, name: string): Promise<Project | null>;

  /**
   * Save a project (create or update)
   * @param project Project entity to save
   * @returns Saved project
   */
  save(project: Project): Promise<Project>;

  /**
   * Delete a project by its ID
   * @param id Project ID
   */
  delete(id: string): Promise<void>;

  /**
   * Count projects for a user
   * @param userId User ID
   * @returns Number of projects
   */
  countByUserId(userId: string): Promise<number>;

  /**
   * Find active (non-archived) projects for a user
   * @param userId User ID
   * @returns Array of active projects
   */
  findActiveByUserId(userId: string): Promise<Project[]>;

  /**
   * Find archived projects for a user
   * @param userId User ID
   * @returns Array of archived projects
   */
  findArchivedByUserId(userId: string): Promise<Project[]>;

  /**
   * Check if a project exists
   * @param id Project ID
   * @returns True if exists, false otherwise
   */
  exists(id: string): Promise<boolean>;

  /**
   * Check if a project with given name exists for a user
   * @param userId User ID
   * @param name Project name
   * @param excludeId Optional project ID to exclude (for update scenarios)
   * @returns True if exists, false otherwise
   */
  existsByUserIdAndName(
    userId: string,
    name: string,
    excludeId?: string,
  ): Promise<boolean>;
}
