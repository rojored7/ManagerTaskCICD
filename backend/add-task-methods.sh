#!/bin/bash

# Add the missing tag methods to Task entity
sed -i 's/^}$/  \/\/ Tag management methods\n  addTag(tag: string): void {\n    if (!this._tags.includes(tag)) {\n      this._tags.push(tag);\n      this._updatedAt = new Date();\n    }\n  }\n\n  removeTag(tag: string): void {\n    const index = this._tags.indexOf(tag);\n    if (index > -1) {\n      this._tags.splice(index, 1);\n      this._updatedAt = new Date();\n    }\n  }\n}/' src/modules/task/domain/entities/task.entity.ts

echo "Added tag methods to Task entity"