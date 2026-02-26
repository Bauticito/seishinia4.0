import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AGENT_FUNCTION_LABELS,
  INTEGRATION_LABELS,
  MODULE_LABELS,
  PROTOCOL_GUIDE,
  type AgentFunction,
  type IntegrationOption,
  type ModuleKey,
} from "../types";
import { useOnboarding } from "../state/OnboardingContext";

function toggleArrayValue<T>(collection: T[], value: T): T[] {
  if (collection.includes(value)) {
    return collection.filter((item) => item !== value);
  }
  return [...collection, value];
}

function WizardPage(): JSX.Element {
  const navigate = useNavigate();
  const { state, updateState, initializeCameras } = useOnboarding();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const lastStep = 5;

  const activeModuleCount = useMemo(
    () => Object.values(state.modules).filter(Boolean).length,
    [state.modules]
  );

  const validateCurrentStep = (): boolean => {
    if (step === 0) {
      if (!state.projectName.trim()) {
        setError("Necesitamos un nombre simple para identificar el proyecto.");
        return false;
      }
      if (state.selectedFunctions.length === 0) {
        setError("Selecciona al menos un objetivo principal.");
        return false;
      }
    }

    if (step === 2 && state.cameraCount < 1) {
      setError("Defini al menos una camara para continuar.");
      return false;
    }

    if (step === 4) {
      if (state.integrations.includes("webhook") && !state.webhookUrl.trim()) {
        setError("Si eliges Webhook/API, necesitamos una URL base.");
        return false;
      }
    }

    setError(null);
    return true;
  };

  const goNext = (): void => {
    if (!validateCurrentStep()) return;

    if (step === lastStep) {
      initializeCameras(state.cameraCount);
      updateState({ wizardCompleted: true });
      navigate("/config-camaras");
      return;
    }

    setStep((previousStep) => previousStep + 1);
  };

  const goBack = (): void => {
    setError(null);
    setStep((previousStep) => Math.max(0, previousStep - 1));
  };

  return (
    <section className="stack-lg">
      <article className="panel-card">
        <p className="eyebrow">Paso {step + 1} de 6</p>
        <h2>Onboarding guiado para cliente no tecnico</h2>
        <p>
          Te hacemos preguntas simples y nosotros traducimos eso a configuracion
          tecnica para Jarvis + AGX Thor.
        </p>
      </article>

      <article className="panel-card">
        {step === 0 ? (
          <div className="stack-md">
            <h3>1) Objetivo del proyecto</h3>
            <label className="field-block">
              <span>Nombre del proyecto</span>
              <input
                value={state.projectName}
                onChange={(event) => updateState({ projectName: event.target.value })}
                placeholder="Ej: Deposito central"
              />
            </label>

            <div className="stack-sm">
              <span className="field-title">Que quieres resolver primero</span>
              <div className="checkbox-grid">
                {(Object.keys(AGENT_FUNCTION_LABELS) as AgentFunction[]).map((functionKey) => (
                  <label key={functionKey} className="check-tile">
                    <input
                      type="checkbox"
                      checked={state.selectedFunctions.includes(functionKey)}
                      onChange={() =>
                        updateState({
                          selectedFunctions: toggleArrayValue(
                            state.selectedFunctions,
                            functionKey
                          ),
                        })
                      }
                    />
                    <div>
                      <strong>{AGENT_FUNCTION_LABELS[functionKey].title}</strong>
                      <p>{AGENT_FUNCTION_LABELS[functionKey].description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <label className="field-block">
              <span>Si falla el sistema, que impacto tendria</span>
              <select
                value={state.incidentImpact}
                onChange={(event) =>
                  updateState({ incidentImpact: event.target.value as "low" | "medium" | "high" })
                }
              >
                <option value="low">Bajo</option>
                <option value="medium">Medio</option>
                <option value="high">Alto</option>
              </select>
            </label>

            <label className="field-block">
              <span>Horario de monitoreo</span>
              <select
                value={state.monitoringSchedule}
                onChange={(event) =>
                  updateState({
                    monitoringSchedule: event.target.value as
                      | "always"
                      | "business_hours"
                      | "night_and_weekend"
                      | "custom",
                  })
                }
              >
                <option value="always">24/7</option>
                <option value="business_hours">Horario laboral</option>
                <option value="night_and_weekend">Noche y fines de semana</option>
                <option value="custom">Personalizado</option>
              </select>
            </label>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="stack-md">
            <h3>2) Alertas y respuesta</h3>
            <label className="check-inline">
              <input
                type="checkbox"
                checked={state.autoAlarms}
                onChange={(event) => updateState({ autoAlarms: event.target.checked })}
              />
              Activar alarmas automaticas
            </label>

            <fieldset className="fieldset-block">
              <legend>Nivel de escalamiento</legend>
              <label className="check-inline">
                <input
                  type="radio"
                  name="alarmEscalation"
                  checked={state.alarmEscalation === "low"}
                  onChange={() => updateState({ alarmEscalation: "low" })}
                />
                Bajo: registrar para auditoria
              </label>
              <label className="check-inline">
                <input
                  type="radio"
                  name="alarmEscalation"
                  checked={state.alarmEscalation === "medium"}
                  onChange={() => updateState({ alarmEscalation: "medium" })}
                />
                Medio: notificar en tiempo real
              </label>
              <label className="check-inline">
                <input
                  type="radio"
                  name="alarmEscalation"
                  checked={state.alarmEscalation === "high"}
                  onChange={() => updateState({ alarmEscalation: "high" })}
                />
                Alto: protocolo critico inmediato
              </label>
            </fieldset>

            <label className="field-block">
              <span>Quien responde primero</span>
              <input
                value={state.responseOwner}
                onChange={(event) => updateState({ responseOwner: event.target.value })}
                placeholder="Ej: Guardia central"
              />
            </label>

            <label className="field-block">
              <span>Tiempo maximo de respuesta (minutos)</span>
              <select
                value={state.responseSlaMinutes}
                onChange={(event) => updateState({ responseSlaMinutes: Number(event.target.value) })}
              >
                <option value={2}>2</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </label>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="stack-md">
            <h3>3) Camaras y conectividad (sin tecnicismos)</h3>
            <label className="field-block">
              <span>Cantidad de camaras para esta etapa</span>
              <input
                type="number"
                min={1}
                value={state.cameraCount}
                onChange={(event) => updateState({ cameraCount: Number(event.target.value) || 0 })}
              />
            </label>

            <label className="field-block">
              <span>Entorno</span>
              <select
                value={state.environment}
                onChange={(event) =>
                  updateState({
                    environment: event.target.value as "indoor" | "outdoor" | "mixed",
                  })
                }
              >
                <option value="indoor">Interior</option>
                <option value="outdoor">Exterior</option>
                <option value="mixed">Mixto</option>
              </select>
            </label>

            <label className="field-block">
              <span>Sabes cual es el protocolo de camara</span>
              <select
                value={state.protocolKnowledge}
                onChange={(event) =>
                  updateState({
                    protocolKnowledge: event.target.value as
                      | "dont_know"
                      | "know_with_help"
                      | "know_exact",
                  })
                }
              >
                <option value="dont_know">No lo se</option>
                <option value="know_with_help">Tengo una idea, necesito ayuda</option>
                <option value="know_exact">Si, lo tengo claro</option>
              </select>
            </label>

            <p className="info-note">{PROTOCOL_GUIDE[state.protocolKnowledge]}</p>

            <label className="field-block">
              <span>Como ves hoy esas camaras</span>
              <select
                value={state.currentViewMethod}
                onChange={(event) =>
                  updateState({
                    currentViewMethod: event.target.value as
                      | "nvr"
                      | "vendor_app"
                      | "vms"
                      | "browser_link"
                      | "unknown",
                  })
                }
              >
                <option value="nvr">NVR/DVR</option>
                <option value="vendor_app">App del fabricante</option>
                <option value="vms">Software VMS</option>
                <option value="browser_link">Link/URL en navegador</option>
                <option value="unknown">No estoy seguro</option>
              </select>
            </label>

            <div className="two-col-grid">
              <label className="field-block">
                <span>Marca (opcional)</span>
                <input
                  value={state.cameraBrand}
                  onChange={(event) => updateState({ cameraBrand: event.target.value })}
                  placeholder="Ej: Hikvision"
                />
              </label>

              <label className="field-block">
                <span>Modelo (opcional)</span>
                <input
                  value={state.cameraModel}
                  onChange={(event) => updateState({ cameraModel: event.target.value })}
                  placeholder="Ej: DS-2CD2143"
                />
              </label>
            </div>

            <label className="check-inline">
              <input
                type="checkbox"
                checked={state.hasCredentials}
                onChange={(event) => updateState({ hasCredentials: event.target.checked })}
              />
              Tenemos usuario/clave para pruebas de conexion
            </label>

            <label className="check-inline">
              <input
                type="checkbox"
                checked={state.sameNetworkAsThor}
                onChange={(event) => updateState({ sameNetworkAsThor: event.target.checked })}
              />
              AGX Thor estara en la misma red que las camaras
            </label>

            <label className="field-block">
              <span>Contexto adicional (opcional)</span>
              <textarea
                value={state.cameraContext}
                onChange={(event) => updateState({ cameraContext: event.target.value })}
                rows={4}
                placeholder="Ubicaciones, prioridad de zonas, restricciones de red..."
              />
            </label>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="stack-md">
            <h3>4) Modulos del sistema</h3>
            <p>
              Selecciona que partes del sistema quieres habilitar desde el arranque.
            </p>
            <div className="checkbox-grid">
              {(Object.keys(MODULE_LABELS) as ModuleKey[]).map((moduleKey) => (
                <label key={moduleKey} className="check-tile">
                  <input
                    type="checkbox"
                    checked={state.modules[moduleKey]}
                    onChange={() =>
                      updateState({
                        modules: {
                          ...state.modules,
                          [moduleKey]: !state.modules[moduleKey],
                        },
                      })
                    }
                  />
                  <div>
                    <strong>{MODULE_LABELS[moduleKey].title}</strong>
                    <p>{MODULE_LABELS[moduleKey].description}</p>
                  </div>
                </label>
              ))}
            </div>
            <p className="info-note">Modulos activos: {activeModuleCount} / 5</p>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="stack-md">
            <h3>5) Integraciones</h3>
            <p>
              Marcamos lo que necesitas hoy y lo que quieres dejar pedido para fase 2.
            </p>
            <div className="checkbox-grid">
              {(Object.keys(INTEGRATION_LABELS) as IntegrationOption[]).map((integrationKey) => (
                <label key={integrationKey} className="check-tile">
                  <input
                    type="checkbox"
                    checked={state.integrations.includes(integrationKey)}
                    onChange={() =>
                      updateState({
                        integrations: toggleArrayValue(state.integrations, integrationKey),
                      })
                    }
                  />
                  <div>
                    <strong>{INTEGRATION_LABELS[integrationKey].title}</strong>
                    <p>
                      Estado: {INTEGRATION_LABELS[integrationKey].availability === "available" ? "Disponible hoy" : "Planificado"}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            {state.integrations.includes("webhook") ? (
              <label className="field-block">
                <span>Webhook base URL</span>
                <input
                  value={state.webhookUrl}
                  placeholder="https://tu-backend/api/jarvis-events"
                  onChange={(event) => updateState({ webhookUrl: event.target.value })}
                />
              </label>
            ) : null}
          </div>
        ) : null}

        {step === 5 ? (
          <div className="stack-md">
            <h3>6) Resumen final</h3>
            <div className="summary-grid">
              <div>
                <span className="summary-label">Proyecto</span>
                <strong>{state.projectName}</strong>
              </div>
              <div>
                <span className="summary-label">Camaras</span>
                <strong>{state.cameraCount}</strong>
              </div>
              <div>
                <span className="summary-label">Objetivo principal</span>
                <strong>
                  {state.selectedFunctions.map((item) => AGENT_FUNCTION_LABELS[item].title).join(", ")}
                </strong>
              </div>
              <div>
                <span className="summary-label">SLA respuesta</span>
                <strong>{state.responseSlaMinutes} min</strong>
              </div>
              <div>
                <span className="summary-label">Conectividad camaras</span>
                <strong>{PROTOCOL_GUIDE[state.protocolKnowledge]}</strong>
              </div>
              <div>
                <span className="summary-label">Integraciones seleccionadas</span>
                <strong>
                  {state.integrations.length
                    ? state.integrations.map((item) => INTEGRATION_LABELS[item].title).join(", ")
                    : "Sin integraciones"}
                </strong>
              </div>
            </div>

            <p className="info-note">
              Al continuar, generamos la configuracion por camara con checklist tecnico
              (reachability, auth, stream, fps/latencia y NVDEC).
            </p>
          </div>
        ) : null}

        {error ? <p className="error-text">{error}</p> : null}

        <div className="actions-row">
          <button className="btn btn-secondary" type="button" onClick={goBack} disabled={step === 0}>
            Atras
          </button>
          <button className="btn btn-primary" type="button" onClick={goNext}>
            {step === lastStep ? "Ir a configuracion por camara" : "Siguiente"}
          </button>
        </div>
      </article>
    </section>
  );
}

export default WizardPage;
