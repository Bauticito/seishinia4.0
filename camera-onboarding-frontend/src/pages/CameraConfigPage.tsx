import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AGENT_FUNCTION_LABELS,
  INTEGRATION_LABELS,
  type AgentFunction,
  type ConnectionMethod,
  type IntegrationOption,
  type ModuleKey,
  type ValidationStatus,
} from "../types";
import { useOnboarding } from "../state/OnboardingContext";

function toggleArrayValue<T>(collection: T[], value: T): T[] {
  if (collection.includes(value)) {
    return collection.filter((item) => item !== value);
  }
  return [...collection, value];
}

function nextCheckStatus(current: ValidationStatus): ValidationStatus {
  if (current === "pending") return "pass";
  if (current === "pass") return "fail";
  return "pending";
}

function getStatusLabel(value: ValidationStatus): string {
  if (value === "pass") return "PASS";
  if (value === "fail") return "FAIL";
  return "PENDING";
}

function CameraConfigPage(): JSX.Element {
  const { state, updateCamera } = useOnboarding();
  const [showPayload, setShowPayload] = useState(false);

  const moduleList = useMemo(
    () =>
      (Object.keys(state.modules) as ModuleKey[])
        .filter((key) => state.modules[key])
        .sort(),
    [state.modules]
  );

  if (!state.wizardCompleted) {
    return (
      <section className="panel-card stack-md">
        <h2>Primero completa el relevamiento</h2>
        <p>Necesitamos respuestas del wizard para preconfigurar cada camara.</p>
        <Link className="btn btn-primary" to="/preguntas">
          Ir al cuestionario
        </Link>
      </section>
    );
  }

  const payload = {
    projectName: state.projectName,
    onboarding: {
      cameraCount: state.cameraCount,
      environment: state.environment,
      selectedFunctions: state.selectedFunctions,
      incidentImpact: state.incidentImpact,
      monitoringSchedule: state.monitoringSchedule,
      autoAlarms: state.autoAlarms,
      alarmEscalation: state.alarmEscalation,
      responseOwner: state.responseOwner,
      responseSlaMinutes: state.responseSlaMinutes,
      protocolKnowledge: state.protocolKnowledge,
      currentViewMethod: state.currentViewMethod,
      cameraBrand: state.cameraBrand,
      cameraModel: state.cameraModel,
      hasCredentials: state.hasCredentials,
      sameNetworkAsThor: state.sameNetworkAsThor,
      modules: state.modules,
      integrations: state.integrations,
      webhookUrl: state.webhookUrl,
      cameraContext: state.cameraContext,
    },
    cameras: state.cameras,
  };

  const downloadPayload = (): void => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "camera-onboarding-config.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="stack-lg">
      <article className="panel-card">
        <h2>Configuracion individual por camara</h2>
        <p>
          Aqui aterrizamos lo comercial en un checklist tecnico para conectar AGX Thor
          con cada camara de forma guiada.
        </p>
        <div className="summary-grid">
          <div>
            <span className="summary-label">Proyecto</span>
            <strong>{state.projectName || "Sin nombre"}</strong>
          </div>
          <div>
            <span className="summary-label">Camaras</span>
            <strong>{state.cameraCount}</strong>
          </div>
          <div>
            <span className="summary-label">Funciones</span>
            <strong>
              {state.selectedFunctions.length
                ? state.selectedFunctions.map((item) => AGENT_FUNCTION_LABELS[item].title).join(", ")
                : "Sin definir"}
            </strong>
          </div>
          <div>
            <span className="summary-label">Modulos runtime</span>
            <strong>{moduleList.length ? moduleList.join(", ") : "Sin modulos"}</strong>
          </div>
          <div>
            <span className="summary-label">Integraciones</span>
            <strong>
              {state.integrations.length
                ? state.integrations.map((item) => INTEGRATION_LABELS[item].title).join(", ")
                : "Sin definir"}
            </strong>
          </div>
          <div>
            <span className="summary-label">SLA respuesta</span>
            <strong>{state.responseOwner} / {state.responseSlaMinutes} min</strong>
          </div>
        </div>
      </article>

      <article className="panel-card stack-md">
        {state.cameras.map((camera, cameraIndex) => (
          <div key={camera.id} className="camera-card stack-md">
            <h3>Camara {camera.id}</h3>

            <div className="two-col-grid">
              <label className="field-block">
                <span>Nombre</span>
                <input
                  value={camera.name}
                  onChange={(event) => updateCamera(cameraIndex, { name: event.target.value })}
                />
              </label>

              <label className="field-block">
                <span>Ubicacion</span>
                <input
                  value={camera.location}
                  onChange={(event) =>
                    updateCamera(cameraIndex, { location: event.target.value })
                  }
                  placeholder="Ej: Entrada principal"
                />
              </label>
            </div>

            <div className="two-col-grid">
              <label className="field-block">
                <span>Como la vamos a conectar</span>
                <select
                  value={camera.connectionMethod}
                  onChange={(event) =>
                    updateCamera(cameraIndex, {
                      connectionMethod: event.target.value as ConnectionMethod,
                    })
                  }
                >
                  <option value="auto_discovery">Auto descubrimiento guiado</option>
                  <option value="manual_url">URL manual</option>
                  <option value="nvr_channel">Canal de NVR/DVR</option>
                </select>
              </label>

              <label className="field-block">
                <span>Tipo de fuente</span>
                <select
                  value={camera.sourceType}
                  onChange={(event) =>
                    updateCamera(cameraIndex, {
                      sourceType: event.target.value as
                        | "unknown"
                        | "rtsp"
                        | "onvif"
                        | "usb_uvc"
                        | "gstreamer",
                    })
                  }
                >
                  <option value="unknown">Aun no definido</option>
                  <option value="rtsp">RTSP</option>
                  <option value="onvif">ONVIF</option>
                  <option value="usb_uvc">USB/UVC</option>
                  <option value="gstreamer">GStreamer</option>
                </select>
              </label>
            </div>

            <label className="field-block">
              <span>Pista de conexion (app, canal NVR, URL parcial)</span>
              <input
                value={camera.sourceHint}
                onChange={(event) => updateCamera(cameraIndex, { sourceHint: event.target.value })}
                placeholder="Ej: NVR canal 3 / Hik-Connect / IP de camara"
              />
            </label>

            <label className="field-block">
              <span>URL de stream (si ya la tienes)</span>
              <input
                value={camera.streamUrl}
                onChange={(event) => updateCamera(cameraIndex, { streamUrl: event.target.value })}
                placeholder="rtsp://usuario:pass@ip:554/stream"
              />
            </label>

            <div className="stack-sm">
              <span className="field-title">Funciones activas</span>
              <div className="checkbox-grid">
                {(Object.keys(AGENT_FUNCTION_LABELS) as AgentFunction[]).map((functionKey) => (
                  <label key={functionKey} className="check-inline">
                    <input
                      type="checkbox"
                      checked={camera.roles.includes(functionKey)}
                      onChange={() =>
                        updateCamera(cameraIndex, {
                          roles: toggleArrayValue(camera.roles, functionKey),
                        })
                      }
                    />
                    {AGENT_FUNCTION_LABELS[functionKey].title}
                  </label>
                ))}
              </div>
            </div>

            <label className="check-inline">
              <input
                type="checkbox"
                checked={camera.alarmEnabled}
                onChange={(event) =>
                  updateCamera(cameraIndex, {
                    alarmEnabled: event.target.checked,
                  })
                }
              />
              Alarmas automaticas activas
            </label>

            <div className="stack-sm">
              <span className="field-title">Integraciones por camara</span>
              <div className="checkbox-grid">
                {(Object.keys(INTEGRATION_LABELS) as IntegrationOption[]).map((integrationKey) => (
                  <label key={integrationKey} className="check-inline">
                    <input
                      type="checkbox"
                      checked={camera.integrations.includes(integrationKey)}
                      onChange={() =>
                        updateCamera(cameraIndex, {
                          integrations: toggleArrayValue(camera.integrations, integrationKey),
                        })
                      }
                    />
                    {INTEGRATION_LABELS[integrationKey].title}
                  </label>
                ))}
              </div>
            </div>

            <label className="field-block">
              <span>Prioridad de zona para alertas</span>
              <select
                value={camera.zonePriority}
                onChange={(event) =>
                  updateCamera(cameraIndex, {
                    zonePriority: event.target.value as "low" | "medium" | "high" | "critical",
                  })
                }
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
                <option value="critical">Critica</option>
              </select>
            </label>

            <div className="stack-sm">
              <span className="field-title">Checklist de certificacion tecnica</span>
              <div className="checklist-grid">
                {(
                  [
                    ["reachability", "Reachability"],
                    ["auth", "Auth"],
                    ["stream", "Stream Open"],
                    ["fpsLatency", "FPS/Latencia"],
                    ["nvdec", "NVDEC"],
                  ] as const
                ).map(([key, label]) => {
                  const current = camera.checks[key];
                  return (
                    <button
                      key={key}
                      className={`status-pill status-${current}`}
                      type="button"
                      onClick={() =>
                        updateCamera(cameraIndex, {
                          checks: {
                            ...camera.checks,
                            [key]: nextCheckStatus(current),
                          },
                        })
                      }
                    >
                      {label}: {getStatusLabel(current)}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="field-block">
              <span>Notas</span>
              <textarea
                rows={3}
                value={camera.notes}
                onChange={(event) => updateCamera(cameraIndex, { notes: event.target.value })}
                placeholder="Ej: camara con jitter en horario pico, revisar substream."
              />
            </label>
          </div>
        ))}
      </article>

      <article className="panel-card stack-sm">
        <div className="actions-row">
          <button className="btn btn-secondary" type="button" onClick={downloadPayload}>
            Exportar JSON
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => setShowPayload((value) => !value)}
          >
            {showPayload ? "Ocultar payload" : "Ver payload"}
          </button>
        </div>

        {showPayload ? <pre className="payload-box">{JSON.stringify(payload, null, 2)}</pre> : null}
      </article>
    </section>
  );
}

export default CameraConfigPage;
