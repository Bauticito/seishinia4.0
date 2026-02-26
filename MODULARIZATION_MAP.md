# Modularization Map (Menu-driven cleanup)

## Goal
Separar bloques mezclados y mock del frontend/backend en módulos claros del menú, manteniendo funcionalidad actual.

## High-priority findings
1. `console-frontend/src/pages/CamerasPage.tsx` (907 líneas)
- Mezcla 6 dominios en una sola página:
  - onboarding de cámara
  - pruebas automáticas
  - inventario/telemetría
  - historial de jobs
  - tarjetas de seguridad/compatibilidad
  - delimitador de zonas (nuevo)
- Recomendación: dividir en módulos/rutas independientes.

2. `console-frontend/src/pages/ModulesPage.tsx`
- 100% catálogo mock hardcoded (`initialModules`).
- Recomendación: mover a data source real (agent registry + backend endpoints) o marcar explícitamente como sandbox/demo.

3. `console-frontend/src/pages/ModelsPage.tsx`
- Usa `mockModels` en estado local.
- Recomendación: convertir a módulo real o aislar como demo.

4. `console-frontend/src/context/AuditContext.tsx`
- Tiene histórico precargado mock.
- Recomendación: migrar a backend audit endpoint y mantener mock solo en modo dev.

5. Backend legacy/backup mezclado:
- `jarvis-backend/jarvis_legacy.py`
- `jarvis-backend/jarviscopy.py.backup`
- Recomendación: mover fuera del runtime (carpeta `archive/`) para evitar confusión operativa.

## Proposed menu modules
1. `Cámaras > Inventario`
- Estado por cámara, endpoint, FPS, latencia, pérdida.
- Mover desde `CamerasPage` tabla principal.

2. `Cámaras > Validación`
- Wizard onboarding + pruebas automáticas + jobs.
- Mover `vendorTemplates`, `testJobs`, diagnóstico y acciones de test.

3. `Cámaras > Delimitador`
- Dejar aquí todo el editor de zonas y flujo de importación/reemplazo.
- Código ya funcional; solo extraer de `CamerasPage`.

4. `Módulos > Runtime`
- Estado de módulos reales (Jarvis/agents/endpoints).
- Reemplazar `initialModules` mock gradualmente.

5. `Logs > Runtime`
- Ya conectado a backend (`/runtime-logs`).
- Próximo paso: agregar source selector (frontend/backend/docker).

## Route split proposal
1. Mantener `/cameras` como hub simple (cards de acceso).
2. Agregar:
- `/cameras/inventory`
- `/cameras/validation`
- `/cameras/delimiter`
3. Sidebar:
- mantener ítem “Cámaras” y usar sub-nav interna en esa sección.

## Execution order (safe)
1. Extraer delimitador a `CamerasDelimiterPage` (sin cambiar lógica).
2. Extraer validación/onboarding a `CamerasValidationPage`.
3. Reducir `CamerasPage` a hub + métricas de alto nivel.
4. Reemplazar mocks de `ModulesPage`/`ModelsPage` por servicios.
5. Mover archivos backend legacy a `jarvis-backend/archive/`.

## Done already (context)
1. Delimitador funcional con:
- dibujo por click
- import JSON
- confirmación para reemplazar coordenadas
2. Logs runtime reales en `LogsPage`.
3. Alertas por cualquier zona (no solo `principal`) en backend.
