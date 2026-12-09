// src/App.jsx
import React, { useEffect, useState } from "react";
import MedicalReportForm from "./components/MedicalReportForm";
import EvaluacionNeumologicaForm from "./components/neumonologia/EvaluacionNeumologicaForm";
import "./styles/report.css";

const FORMULARIOS = [
  { id: "endoscopia", label: "Informe endoscópico" },
  { id: "neumonologia", label: "Evaluación neumológica prequirúrgica" },
];

const vistaDesdeHash = () =>
  window.location.hash === "#neumonologia" ? "neumonologia" : "endoscopia";

function App() {
  const [vista, setVista] = useState(vistaDesdeHash);

  useEffect(() => {
    const onHashChange = () => setVista(vistaDesdeHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="container-fluid py-4">
      <header className="text-center mb-4">
        <img
          src={`${import.meta.env.BASE_URL}images/Logo_HC.png`}
          alt="Hospital_Central"
          className="logo d-print-none"
          style={{ maxWidth: "200px" }}
        />
        <h1 className="h3 mt-3">Sistema de Informes Médicos</h1>
      </header>

      <nav className="d-flex justify-content-center mb-4 d-print-none">
        <ul className="nav nav-pills">
          {FORMULARIOS.map((f) => (
            <li className="nav-item" key={f.id}>
              <a
                href={`#${f.id}`}
                className={`nav-link ${vista === f.id ? "active" : ""}`}
                aria-current={vista === f.id ? "page" : undefined}
              >
                {f.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {vista === "neumonologia" ? (
        <EvaluacionNeumologicaForm />
      ) : (
        <MedicalReportForm />
      )}

      <footer className="text-center mt-4 py-3 d-print-none">
        <p className="text-muted">
          © 2025 Hospital Central - Todos los derechos reservados
        </p>
      </footer>
    </div>
  );
}

export default App;
