# Camera Onboarding Frontend

Mini proyecto separado para definir el onboarding inicial de camaras y preparar la
configuracion individual antes de integrarlo con el proyecto de despliegue.

## Incluye

- Landing principal para iniciar relevamiento.
- Wizard de preguntas sobre:
  - perfil de camaras,
  - funcion de agentes,
  - alarmas automaticas,
  - integraciones.
- Pantalla de configuracion por camara.
- Export de payload JSON para conectarlo luego al backend.

## Levantar local

```bash
cd camera-onboarding-frontend
npm install
npm run dev
```

## Flujo sugerido para integrar con despliegue

1. Reemplazar `downloadPayload` por POST a endpoint del backend.
2. Validar reachability de cada `streamUrl` desde backend.
3. Persistir resultado en la base del proyecto principal.
4. Redirigir al flujo actual de despliegue cuando la configuracion sea valida.
