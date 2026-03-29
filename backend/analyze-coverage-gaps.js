#!/usr/bin/env node
/**
 * Coverage Gap Analyzer
 * Identifies all uncovered lines/branches/functions in the codebase
 * to systematically achieve 100% coverage
 */

const fs = require('fs');
const path = require('path');

// Read coverage summary
const coverageFile = path.join(__dirname, 'coverage', 'coverage-summary.json');

if (!fs.existsSync(coverageFile)) {
  console.error('❌ Coverage file not found. Run: npm test -- --coverage');
  process.exit(1);
}

const coverage = JSON.parse(fs.readFileSync(coverageFile, 'utf8'));

// Analyze gaps
const gaps = [];
let totalUncoveredLines = 0;
let totalUncoveredBranches = 0;
let totalUncoveredFunctions = 0;

for (const [file, metrics] of Object.entries(coverage)) {
  if (file === 'total') continue;

  const statements = metrics.statements.pct;
  const branches = metrics.branches.pct;
  const functions = metrics.functions.pct;
  const lines = metrics.lines.pct;

  // Skip if 100% covered
  if (statements === 100 && branches === 100 && functions === 100 && lines === 100) {
    continue;
  }

  // Calculate uncovered counts
  const uncoveredStatements = metrics.statements.total - metrics.statements.covered;
  const uncoveredBranches = metrics.branches.total - metrics.branches.covered;
  const uncoveredFunctions = metrics.functions.total - metrics.functions.covered;
  const uncoveredLines = metrics.lines.total - metrics.lines.covered;

  totalUncoveredLines += uncoveredLines;
  totalUncoveredBranches += uncoveredBranches;
  totalUncoveredFunctions += uncoveredFunctions;

  gaps.push({
    file: file.replace(/^src[\\\/]/, ''),
    statements: { pct: statements, uncovered: uncoveredStatements },
    branches: { pct: branches, uncovered: uncoveredBranches },
    functions: { pct: functions, uncovered: uncoveredFunctions },
    lines: { pct: lines, uncovered: uncoveredLines },
    priority: uncoveredLines + (uncoveredBranches * 0.5) + (uncoveredFunctions * 2),
  });
}

// Sort by priority (most impactful first)
gaps.sort((a, b) => b.priority - a.priority);

// Generate report
console.log('\n' + '='.repeat(80));
console.log('📊 COVERAGE GAP ANALYSIS');
console.log('='.repeat(80) + '\n');

console.log(`Total Uncovered:`);
console.log(`  Lines: ${totalUncoveredLines}`);
console.log(`  Branches: ${totalUncoveredBranches}`);
console.log(`  Functions: ${totalUncoveredFunctions}`);
console.log(`\nFiles with <100% Coverage: ${gaps.length}\n`);

console.log('=' + '='.repeat(78));
console.log('Priority | File | Statements | Branches | Functions | Lines');
console.log('-'.repeat(80));

gaps.forEach((gap, index) => {
  const priority = (index + 1).toString().padStart(3);
  const file = gap.file.length > 40 ? '...' + gap.file.slice(-37) : gap.file.padEnd(40);
  const stmts = `${gap.statements.pct.toFixed(0)}% (${gap.statements.uncovered})`.padStart(12);
  const branches = `${gap.branches.pct.toFixed(0)}% (${gap.branches.uncovered})`.padStart(10);
  const funcs = `${gap.functions.pct.toFixed(0)}% (${gap.functions.uncovered})`.padStart(11);
  const linesDisplay = `${gap.lines.pct.toFixed(0)}% (${gap.lines.uncovered})`.padStart(9);

  console.log(`${priority} | ${file} | ${stmts} | ${branches} | ${funcs} | ${linesDisplay}`);
});

console.log('=' + '='.repeat(78) + '\n');

// Save detailed report
const reportPath = path.join(__dirname, 'coverage-gaps-detailed.json');
fs.writeFileSync(reportPath, JSON.stringify(gaps, null, 2));
console.log(`\n✅ Detailed report saved to: ${reportPath}\n`);

// Check if 100% achieved
if (gaps.length === 0) {
  console.log('🎉🎉🎉 100% COVERAGE ACHIEVED! 🎉🎉🎉\n');
  process.exit(0);
} else {
  console.log(`⚠️  ${gaps.length} files need attention to reach 100% coverage\n`);
  process.exit(1);
}
