export class TaskResponseDto {
  id: string;
  title: string;
  description: string | null;
  userId: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;

  static fromDomain(task: any): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description ?? null,
      userId: task.userId,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      tags: task.tags ?? [],
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }
}
