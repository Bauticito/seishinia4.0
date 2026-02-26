import { Link, Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import WizardPage from "./pages/WizardPage";
import CameraConfigPage from "./pages/CameraConfigPage";

function App(): JSX.Element {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Jetson Ops</p>
          <h1>Onboarding de camaras</h1>
        </div>
        <nav className="header-nav">
          <Link to="/">Inicio</Link>
          <Link to="/preguntas">Preguntas</Link>
          <Link to="/config-camaras">Config por camara</Link>
        </nav>
      </header>

      <main className="page-container">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/preguntas" element={<WizardPage />} />
          <Route path="/config-camaras" element={<CameraConfigPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
