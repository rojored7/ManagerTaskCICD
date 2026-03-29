const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Replacements for status values
const statusReplacements = [
  { old: '"PENDING"', new: '"TODO"' },
  { old: "'PENDING'", new: "'TODO'" },
  { old: '"COMPLETED"', new: '"DONE"' },
  { old: "'COMPLETED'", new: "'DONE'" },
  { old: '"CANCELLED"', new: '"ARCHIVED"' },
  { old: "'CANCELLED'", new: "'ARCHIVED'" },
  { old: '"BLOCKED"', new: '"IN_PROGRESS"' },
  { old: "'BLOCKED'", new: "'IN_PROGRESS'" },
];

// Replacements for priority values
const priorityReplacements = [
  { old: '"NONE"', new: '"LOW"' },
  { old: "'NONE'", new: "'LOW'" },
];

// Function to replace in file
function replaceInFile(filePath, replacements) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  replacements.forEach(({ old, new: newVal }) => {
    const regex = new RegExp(old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const originalContent = content;
    content = content.replace(regex, newVal);
    if (originalContent !== content) {
      changed = true;
    }
  });

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated: ${filePath}`);
  }
}

// Find all TypeScript/TSX files
const files = glob.sync('src/**/*.{ts,tsx}', {
  cwd: __dirname,
  absolute: true
});

console.log(`Found ${files.length} files to check`);

// Process each file
files.forEach(file => {
  replaceInFile(file, [...statusReplacements, ...priorityReplacements]);
});

console.log('Done fixing types!');