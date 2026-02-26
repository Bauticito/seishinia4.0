import { Link } from "react-router-dom";
import { useOnboarding } from "../state/OnboardingContext";

function LandingPage(): JSX.Element {
  const { state, resetAll } = useOnboarding();

  return (
    <section className="stack-lg">
      <article className="hero-card">
        <p className="eyebrow">Onboarding comercial + tecnico</p>
        <h2>Conecta AGX Thor a camaras sin pedirle RTSP al cliente</h2>
        <p>
          Este flujo guia con preguntas simples sobre objetivos, modulos, funciones,
          alarmas e integraciones. Despues aterriza todo en checklist tecnico por camara.
        </p>
        <div className="actions-row">
          <Link className="btn btn-primary" to="/preguntas">
            Empezar cuestionario guiado
          </Link>
          {state.wizardCompleted ? (
            <Link className="btn btn-secondary" to="/config-camaras">
              Continuar configuracion tecnica
            </Link>
          ) : null}
          <button className="btn btn-ghost" type="button" onClick={resetAll}>
            Reiniciar formulario
          </button>
        </div>
      </article>

      <article className="panel-card">
        <h3>Que resuelve este onboarding</h3>
        <ul className="simple-list">
          <li>Traduce necesidades del cliente a modulos reales de Jarvis.</li>
          <li>Captura conectividad aunque el cliente no sepa protocolo.</li>
          <li>Define integraciones por estado: disponible hoy o planificado.</li>
          <li>Genera payload listo para conectar con backend de despliegue.</li>
        </ul>
      </article>
    </section>
  );
}

export default LandingPage;
