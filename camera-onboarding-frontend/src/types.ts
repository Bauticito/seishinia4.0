export type EnvironmentType = "indoor" | "outdoor" | "mixed";

export type AgentFunction =
  | "security"
  | "emergency"
  | "operations"
  | "analytics";

export type ImpactLevel = "low" | "medium" | "high";

export type MonitoringSchedule =
  | "always"
  | "business_hours"
  | "night_and_weekend"
  | "custom";

export type ProtocolKnowledge =
  | "dont_know"
  | "know_with_help"
  | "know_exact";

export type CurrentViewMethod =
  | "nvr"
  | "vendor_app"
  | "vms"
  | "browser_link"
  | "unknown";

export type ModuleKey = "inference" | "alerts" | "contention" | "overlays" | "stream";

export type IntegrationOption =
  | "internal_dashboard"
  | "webhook"
  | "vms"
  | "siem"
  | "email"
  | "slack"
  | "whatsapp";

export type ConnectionMethod = "auto_discovery" | "manual_url" | "nvr_channel";

export type CameraSourceType = "unknown" | "rtsp" | "onvif" | "usb_uvc" | "gstreamer";

export type ValidationStatus = "pending" | "pass" | "fail";

export interface CameraConfig {
  id: number;
  name: string;
  location: string;
  connectionMethod: ConnectionMethod;
  sourceType: CameraSourceType;
  sourceHint: string;
  streamUrl: string;
  roles: AgentFunction[];
  alarmEnabled: boolean;
  integrations: IntegrationOption[];
  zonePriority: "low" | "medium" | "high" | "critical";
  notes: string;
  checks: {
    reachability: ValidationStatus;
    auth: ValidationStatus;
    stream: ValidationStatus;
    fpsLatency: ValidationStatus;
    nvdec: ValidationStatus;
  };
}

export interface OnboardingState {
  projectName: string;
  cameraCount: number;
  environment: EnvironmentType;
  cameraContext: string;

  selectedFunctions: AgentFunction[];
  incidentImpact: ImpactLevel;
  monitoringSchedule: MonitoringSchedule;

  autoAlarms: boolean;
  alarmEscalation: "low" | "medium" | "high";
  responseOwner: string;
  responseSlaMinutes: number;

  protocolKnowledge: ProtocolKnowledge;
  currentViewMethod: CurrentViewMethod;
  cameraBrand: string;
  cameraModel: string;
  hasCredentials: boolean;
  sameNetworkAsThor: boolean;

  modules: Record<ModuleKey, boolean>;

  integrations: IntegrationOption[];
  webhookUrl: string;

  wizardCompleted: boolean;
  cameras: CameraConfig[];
}

export const AGENT_FUNCTION_LABELS: Record<
  AgentFunction,
  { title: string; description: string }
> = {
  security: {
    title: "Seguridad",
    description: "Intrusiones, accesos no autorizados y zonas restringidas.",
  },
  emergency: {
    title: "Emergencias",
    description: "Escalamiento rapido ante eventos de alto riesgo.",
  },
  operations: {
    title: "Operacion",
    description: "Supervision de procesos y cumplimiento operativo.",
  },
  analytics: {
    title: "Analitica",
    description: "Metricas de ocupacion, patrones y reportes.",
  },
};

export const MODULE_LABELS: Record<ModuleKey, { title: string; description: string }> = {
  inference: {
    title: "Deteccion (inference)",
    description: "Ejecuta el modelo de vision sobre cada frame.",
  },
  alerts: {
    title: "Alertas",
    description: "Genera eventos y capturas cuando se cumplen reglas.",
  },
  contention: {
    title: "Semaforo de riesgo",
    description: "Muestra estados verde/amarillo/rojo segun permanencia.",
  },
  overlays: {
    title: "Superposiciones visuales",
    description: "Dibuja cajas, zonas y estado del sistema sobre video.",
  },
  stream: {
    title: "Stream para consola",
    description: "Publica el stream MJPEG para visualizacion remota.",
  },
};

export const INTEGRATION_LABELS: Record<
  IntegrationOption,
  { title: string; availability: "available" | "planned" }
> = {
  internal_dashboard: { title: "Dashboard interno Jarvis", availability: "available" },
  webhook: { title: "Webhook/API", availability: "available" },
  vms: { title: "VMS/NVR existente", availability: "planned" },
  siem: { title: "SIEM/SOC", availability: "planned" },
  email: { title: "Email", availability: "planned" },
  slack: { title: "Slack", availability: "planned" },
  whatsapp: { title: "WhatsApp", availability: "planned" },
};

export const PROTOCOL_GUIDE: Record<ProtocolKnowledge, string> = {
  dont_know:
    "No pasa nada: en implementacion hacemos descubrimiento guiado con marca/app y pruebas automáticas.",
  know_with_help:
    "Perfecto: tomamos tu info y certificamos conectividad en el asistente tecnico.",
  know_exact:
    "Excelente: cargamos la URL/protocolo y pasamos directo a validacion.",
};
