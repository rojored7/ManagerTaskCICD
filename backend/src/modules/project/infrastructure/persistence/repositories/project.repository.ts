import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectEntity } from '../entities/project.entity';
import { Project } from '../../../domain/entities/project.entity';
import type { IProjectRepository } from '../../../domain/repositories/project.repository.interface';

@Injectable()
export class ProjectRepository implements IProjectRepository {
  constructor(
    @InjectRepository(ProjectEntity)
    private readonly repository: Repository<ProjectEntity>,
  ) {}

  async save(project: Project): Promise<Project> {
    // Stub implementation - will be completed in infrastructure wave
    const entity = this.toEntity(project);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<Project | null> {
    // Stub implementation - will be completed in infrastructure wave
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByUserId(userId: string): Promise<Project[]> {
    // Stub implementation - will be completed in infrastructure wave
    const entities = await this.repository.find({ where: { userId } });
    return entities.map((entity) => this.toDomain(entity));
  }

  async findByUserIdAndName(
    userId: string,
    name: string,
  ): Promise<Project | null> {
    // Stub implementation - will be completed in infrastructure wave
    const entity = await this.repository.findOne({
      where: { userId, name },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async delete(id: string): Promise<boolean> {
    // Stub implementation - will be completed in infrastructure wave
    const result = await this.repository.delete(id);
    return result.affected !== 0;
  }

  async countByUserId(userId: string): Promise<number> {
    // Stub implementation - will be completed in infrastructure wave
    return await this.repository.count({ where: { userId } });
  }

  async findArchivedByUserId(userId: string): Promise<Project[]> {
    // Stub implementation - will be completed in infrastructure wave
    const entities = await this.repository.find({
      where: { userId, isArchived: true },
    });
    return entities.map((entity) => this.toDomain(entity));
  }

  async findActiveByUserId(userId: string): Promise<Project[]> {
    // Stub implementation - will be completed in infrastructure wave
    const entities = await this.repository.find({
      where: { userId, isArchived: false },
    });
    return entities.map((entity) => this.toDomain(entity));
  }

  private toEntity(project: Project): ProjectEntity {
    // Stub mapping - will be completed in infrastructure wave
    const entity = new ProjectEntity();
    entity.id = project.id;
    entity.name = project.name;
    entity.description = project.description || '';
    entity.color = project.color;
    entity.icon = project.icon || '';
    entity.userId = project.userId;
    entity.isArchived = project.isArchived;
    entity.settings = project.settings ? project.settings.toJSON() : null;
    return entity;
  }

  private toDomain(entity: ProjectEntity): Project {
    // Stub mapping - will be completed in infrastructure wave
    return Project.create({
      id: entity.id,
      name: entity.name,
      description: entity.description || null,
      color: entity.color,
      icon: entity.icon || null,
      userId: entity.userId,
      isArchived: entity.isArchived,
      settings: entity.settings,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
