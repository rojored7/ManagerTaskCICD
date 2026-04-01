# CLAUDE.md - PruebaAgents Reorganizado Correctamente

**Proyecto**: Task Manager MVP
**Framework**: Quality Enforcement Framework v1.1

---

## Estructura Correcta

```
PruebaAgents/
├── old/                 # Framework ANTIGUO (backup)
├── framework/           # Framework NUEVO v1.1 (usar este)
└── proyecto/            # TODO del proyecto Task Manager
```

---

## old/ - Framework Antiguo (BACKUP)

Contiene el framework VIEJO que había en este proyecto:
- .claude/ (config antigua de framework)
- scripts/ (scripts antiguos de framework)
- 01-05.md (archivos de fase antiguos)

NO modificar. Solo para referencia o recuperación.

---

## framework/ - Framework Nuevo v1.1

Framework COMPLETO importado desde C:\Users\Itac\Proyectos\Framework

Contenido:
- 21 agents (incluye Agent 21 - Learning)
- Scripts de automatización
- Sistema de aprendizaje
- Metodología completa

Usar para ejecutar agents:
lanza el agente 01-product-discovery ...
lanza el agente 21-learning-agent

---

## proyecto/ - Task Manager MVP

TODO lo del proyecto está aquí:

Código:
- backend/ (NestJS)
- frontend/ (React)
- infra/, infrastructure/
- docker-compose.yml, package.json

Planificación del proyecto:
- 06_epics/ (epics del Task Manager)
- 07_user_stories/ (user stories del proyecto)
- 08_implementation_breakdown/ (breakdown técnico)
- 09_sprint_plan/ (sprints del proyecto)

Outputs de agents:
- outputs/ (01-05.md generados para ESTE proyecto)

Docs del proyecto:
- docs/ (deployment, troubleshooting, etc.)

---

## Trabajar

Desarrollo:
cd proyecto/backend && npm run dev
cd proyecto/frontend && npm run dev

Usar agents:
lanza el agente [XX]-[nombre] ...

Ver planificación:
cd proyecto/06_epics/
cd proyecto/07_user_stories/
cd proyecto/09_sprint_plan/

---

Framework v1.1 | Reorganizado correctamente 2026-04-01
