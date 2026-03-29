# 🚀 New Project Quick Start - 100% Enforcement System

**Time to complete**: 5 minutes
**Requirements**: Bash, Git

---

## Option 1: Fastest Way (Copy-Paste Installation)

### Step 1: Copy the installer

```bash
# From your template project
cd /path/to/PruebaAgents
cp scripts/setup-enforcement-system.sh /tmp/

# Go to your new project
cd /path/to/your-new-project

# Copy installer
cp /tmp/setup-enforcement-system.sh .
chmod +x setup-enforcement-system.sh
```

### Step 2: Run the installer

```bash
./setup-enforcement-system.sh
```

**Expected output**:
```
🚀 INSTALLING 100% ENFORCEMENT SYSTEM
======================================
✅ Detected: Backend (NestJS/Node.js)
✅ Detected: Frontend (React/Vue/etc)
...
🎉 INSTALLATION COMPLETE!
```

### Step 3: Verify installation

```bash
./scripts/verify-enforcement.sh
```

**Expected output**:
```
✅✅✅ ENFORCEMENT SYSTEM PERFECTLY INSTALLED ✅✅✅
```

### Step 4: Test it works

```bash
# Test global validation
./scripts/validate-all.sh

# Test backend enforcement
cd backend && ./scripts/enforce-100.sh

# Test frontend enforcement
cd ../frontend && ./scripts/enforce-100.sh
```

### Step 5: Commit to git

```bash
git add .claude/ scripts/ backend/CLAUDE.md backend/scripts/ frontend/CLAUDE.md frontend/scripts/
git commit -m "feat: add 100% enforcement system"
git push
```

**✅ DONE! Your project now enforces 100% quality.**

---

## Option 2: Using Git Clone (For Template Repos)

### Step 1: Create enforcement template repo (one-time setup)

```bash
# In your template project
cd /path/to/PruebaAgents
mkdir enforcement-template
cd enforcement-template

# Copy all enforcement files
cp -r ../scripts .
cp -r ../backend/scripts ../backend/CLAUDE.md backend/
cp -r ../frontend/scripts ../frontend/CLAUDE.md frontend/
cp -r ../.claude .
cp ../docs/ENFORCEMENT_SYSTEM_GUIDE.md .
cp ../docs/NEW_PROJECT_QUICK_START.md .

# Initialize git
git init
git add .
git commit -m "feat: initial enforcement system template"
git remote add origin https://github.com/yourorg/enforcement-template.git
git push -u origin main
```

### Step 2: Use template in new projects

```bash
# Clone template into your new project
cd /path/to/your-new-project
git clone https://github.com/yourorg/enforcement-template.git .enforcement

# Run installer
./.enforcement/scripts/setup-enforcement-system.sh

# Verify
./scripts/verify-enforcement.sh

# Commit
git add .claude/ scripts/ backend/ frontend/
git commit -m "feat: add 100% enforcement system from template"
```

**Benefits**:
- Single source of truth
- Easy updates: `git pull` in `.enforcement/` and re-run installer
- Version-controlled enforcement system

---

## Option 3: Manual Installation (Full Control)

### Step 1: Create directory structure

```bash
cd /path/to/your-new-project

mkdir -p scripts
mkdir -p backend/scripts
mkdir -p frontend/scripts
mkdir -p .claude
mkdir -p docs
```

### Step 2: Copy files individually

```bash
# From template project
TEMPLATE="/path/to/PruebaAgents"

# Global scripts
cp $TEMPLATE/scripts/validate-all.sh scripts/
cp $TEMPLATE/scripts/validate-owasp.sh scripts/
cp $TEMPLATE/scripts/verify-enforcement.sh scripts/

# Backend
cp $TEMPLATE/backend/scripts/enforce-100.sh backend/scripts/
cp $TEMPLATE/backend/CLAUDE.md backend/

# Frontend
cp $TEMPLATE/frontend/scripts/enforce-100.sh frontend/scripts/
cp $TEMPLATE/frontend/CLAUDE.md frontend/

# Agent configuration
cp $TEMPLATE/.claude/agent-config.md .claude/

# Documentation
cp $TEMPLATE/docs/ENFORCEMENT_SYSTEM_GUIDE.md docs/
cp $TEMPLATE/docs/NEW_PROJECT_QUICK_START.md docs/
```

### Step 3: Make scripts executable

```bash
chmod +x scripts/*.sh
chmod +x backend/scripts/*.sh
chmod +x frontend/scripts/*.sh
```

### Step 4: Verify

```bash
./scripts/verify-enforcement.sh
```

---

## Common Scenarios

### Scenario 1: Backend-Only Project

```bash
./setup-enforcement-system.sh

# Remove frontend files (optional)
rm -rf frontend/

# Edit scripts/validate-all.sh to skip frontend validation
# (Or just let it skip automatically if frontend/ doesn't exist)
```

### Scenario 2: Frontend-Only Project

```bash
./setup-enforcement-system.sh

# Remove backend files (optional)
rm -rf backend/

# Edit scripts/validate-all.sh to skip backend validation
# (Or just let it skip automatically if backend/ doesn't exist)
```

### Scenario 3: Monorepo with Multiple Services

```bash
# Install in root
./setup-enforcement-system.sh

# Copy enforcement to each service
cp backend/scripts/enforce-100.sh service-a/scripts/
cp backend/scripts/enforce-100.sh service-b/scripts/
cp backend/CLAUDE.md service-a/
cp backend/CLAUDE.md service-b/

# Update validate-all.sh to check all services
# (Add service-a, service-b validation steps)
```

### Scenario 4: Different Project Structure

If your project uses different folder names:

```bash
# Example: api/ instead of backend/, web/ instead of frontend/
./setup-enforcement-system.sh

# Move files to match your structure
mv backend/scripts api/scripts
mv backend/CLAUDE.md api/
mv frontend/scripts web/scripts
mv frontend/CLAUDE.md web/

# Update scripts/validate-all.sh:
# Replace "backend" with "api"
# Replace "frontend" with "web"

sed -i 's/backend/api/g' scripts/validate-all.sh
sed -i 's/frontend/web/g' scripts/validate-all.sh
```

---

## Integration with CI/CD

### GitHub Actions

Create `.github/workflows/quality.yml`:

```yaml
name: 100% Quality Enforcement

on: [push, pull_request]

jobs:
  enforce-quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: |
          cd backend && npm ci
          cd ../frontend && npm ci

      - name: Enforce 100% Quality
        run: ./scripts/validate-all.sh

      - name: Upload coverage
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: coverage
          path: |
            backend/coverage/
            frontend/coverage/
```

### GitLab CI

Create `.gitlab-ci.yml`:

```yaml
stages:
  - quality

enforce-quality:
  stage: quality
  image: node:18
  script:
    - cd backend && npm ci
    - cd ../frontend && npm ci
    - cd .. && ./scripts/validate-all.sh
  artifacts:
    when: always
    paths:
      - backend/coverage/
      - frontend/coverage/
```

### Pre-commit Hook

Automatically validate before every commit:

```bash
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
echo "🔍 Running quality enforcement..."
if ./scripts/validate-all.sh; then
  echo "✅ Quality gates passed"
  exit 0
else
  echo "❌ Quality gates failed - commit blocked"
  exit 1
fi
EOF

chmod +x .git/hooks/pre-commit
```

**To bypass** (use sparingly):
```bash
git commit --no-verify
```

---

## Verification Checklist

After installation, verify everything works:

- [ ] `./scripts/verify-enforcement.sh` → All checks passed
- [ ] `./scripts/validate-all.sh` → Runs (may fail if code isn't 100% yet)
- [ ] `cd backend && ./scripts/enforce-100.sh` → Runs
- [ ] `cd frontend && ./scripts/enforce-100.sh` → Runs
- [ ] `.claude/agent-config.md` → Contains "100% QUALITY ENFORCEMENT"
- [ ] `backend/CLAUDE.md` → Contains "100% Quality Requirements"
- [ ] `frontend/CLAUDE.md` → Contains "100% Quality Requirements"
- [ ] All scripts are executable: `ls -la scripts/*.sh` shows `-rwxr-xr-x`

---

## Troubleshooting

### Issue: Permission Denied

```bash
# Solution: Make scripts executable
chmod +x scripts/*.sh
chmod +x backend/scripts/*.sh
chmod +x frontend/scripts/*.sh
```

### Issue: Script Not Found

```bash
# Solution: Check you're in project root
pwd  # Should show /path/to/your-project

# Navigate to root if needed
cd /path/to/your-project
```

### Issue: npm Command Not Found

```bash
# Solution: Ensure Node.js is installed
node --version  # Should show v18.x.x or similar
npm --version   # Should show 9.x.x or similar

# If not installed, install Node.js first
```

### Issue: Agent Not Following Rules

```bash
# Solution: Verify agent configuration exists
cat .claude/agent-config.md | grep "100% QUALITY"

# If missing, re-run installer:
./setup-enforcement-system.sh
```

---

## What You Get

After installation, your project will have:

### ✅ Automated Quality Gates

- **Backend**: 5 gates (compilation, tests, coverage, linting, OWASP)
- **Frontend**: 5 gates (TypeScript, build, tests, coverage, linting)
- **Global**: OWASP Top 10 compliance validation

### ✅ AI Agent Configuration

- Agents MUST achieve 100% before reporting "complete"
- Agents MUST execute validation scripts
- Agents MUST include evidence in reports

### ✅ Documentation

- Backend development guide with examples
- Frontend development guide with examples
- Enforcement system maintenance guide

### ✅ Executable Validators

- `scripts/validate-all.sh` - Validates entire project
- `scripts/validate-owasp.sh` - Security compliance check
- `backend/scripts/enforce-100.sh` - Backend quality gates
- `frontend/scripts/enforce-100.sh` - Frontend quality gates
- `scripts/verify-enforcement.sh` - Verify system installation

---

## Next Steps

After installation:

1. **Test the system**:
   ```bash
   ./scripts/validate-all.sh
   ```

2. **Review what failed** (if code isn't 100% yet):
   - Fix compilation errors
   - Fix failing tests
   - Increase coverage to 100%
   - Fix linting errors
   - Address OWASP issues

3. **Integrate with CI/CD**:
   - Add validation to your pipeline
   - Block merges if validation fails

4. **Share with team**:
   - Send them this guide
   - Explain the 100% requirement
   - Show them how to run validations

5. **Keep updated**:
   - Review quarterly
   - Update for new threats
   - Improve detection accuracy

---

## Summary

```bash
# 🚀 The fastest way to get started:

# 1. Copy installer
cp /path/to/template/scripts/setup-enforcement-system.sh .

# 2. Run installer
chmod +x setup-enforcement-system.sh
./setup-enforcement-system.sh

# 3. Verify
./scripts/verify-enforcement.sh

# 4. Test
./scripts/validate-all.sh

# 5. Commit
git add .claude/ scripts/ backend/ frontend/
git commit -m "feat: add 100% enforcement system"

# ✅ Done! Your project now enforces 100% quality.
```

---

**Need help?** See `docs/ENFORCEMENT_SYSTEM_GUIDE.md` for detailed documentation.

**Questions?** Check the troubleshooting section above.

**Updates?** Pull latest template and re-run installer.
