/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo } from "react";
import html2pdf from "html2pdf.js";
import { NEUMOLOGOS } from "../../data/medicos";
import { fetchAsBase64 } from "../../utils/reportUtils";
import {
  calcularIMC,
  calcularStopBang,
  calcularAriscat,
  stopBangDerivados,
  STOP_BANG_ITEMS,
  INCISIONES,
  DURACIONES,
  MMRC_OPCIONES,
} from "./scores";
import NeumoReportTemplate from "./NeumoReportTemplate";
import "../../styles/neumonologia.css";

const STORAGE_KEY = "evaluacionNeumologicaForm";
const hoy = () => new Date().toISOString().split("T")[0];

const crearEstadoInicial = () => ({
  fecha: hoy(),
  paciente: "",
  documento: "",
  edad: "",
  sexo: "",
  obraSocial: "",
  obraSocialNumero: "",
  peso: "",
  talla: "",
  cirugia: {
    procedimiento: "",
    incision: "",
    duracion: "",
    urgencia: false,
    hepatico: false,
  },
  antecedentes: {
    tabaquismo: false,
    tabaquismoEstado: "",
    paquetesAnio: "",
    exposiciones: false,
    exposicionesDetalle: "",
    asma: false,
    epoc: false,
    tep: false,
    tbc: false,
    otros: "",
  },
  clinica: {
    disnea: false,
    tos: false,
    platipnea: false,
    auscultacion: false,
    auscultacionDetalle: "",
    derrame: false,
    mmrc: "",
    spo2: "",
    oxigeno: "aire",
    o2Litros: "",
  },
  stopBang: {
    ronquido: false,
    cansancio: false,
    apneas: false,
    presion: false,
    imc: false,
    edad: false,
    cuello: false,
    sexo: false,
  },
  imagen: {
    rx: false,
    tc: false,
    resultado: "",
    hallazgos: "",
  },
  hepatopulmonar: {
    ecoBurbujas: false,
    ecoResultado: "",
    gasometria: false,
    pao2: "",
    paco2: "",
    fio2: "21",
    gradiente: "",
    estado: "",
  },
  portopulmonar: {
    ecocardiograma: false,
    psvd: "",
    funcionVD: "",
    cateterismo: false,
    probabilidad: "",
  },
  funcionPulmonar: {
    espirometria: false,
    espirometriaResultado: "",
    dlco: false,
    dlcoResultado: "",
    volumenes: false,
    volumenesResultado: "",
    tm6m: false,
    tm6mResultado: "",
    observaciones: "",
  },
  ariscat: {
    infeccion: false,
    anemia: false,
    hb: "",
  },
  conducta: {
    sinContraindicacion: false,
    optimizacion: false,
    completarEstudios: false,
    observaciones: "",
  },
  medico: {
    nombre: "",
    matricula: "",
  },
});

// Restaura lo guardado completando campos nuevos con valores por defecto
const cargarEstado = () => {
  const inicial = crearEstadoInicial();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return inicial;
    const merged = { ...inicial, ...saved, fecha: hoy() };
    Object.keys(inicial).forEach((k) => {
      if (inicial[k] && typeof inicial[k] === "object") {
        merged[k] = { ...inicial[k], ...(saved[k] || {}) };
      }
    });
    return merged;
  } catch {
    return inicial;
  }
};

// ---------- Controles reutilizables ----------
const Seccion = ({ titulo, subtitulo, children, className = "" }) => (
  <section className={`card neumo-card mb-3 ${className}`}>
    <div className="card-header">
      <h5 className="mb-0">{titulo}</h5>
      {subtitulo && <small className="text-muted">{subtitulo}</small>}
    </div>
    <div className="card-body">{children}</div>
  </section>
);

const Check = ({ id, label, checked, onChange, disabled, nota }) => (
  <div className="form-check">
    <input
      className="form-check-input"
      type="checkbox"
      id={id}
      checked={!!checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
    />
    <label className="form-check-label" htmlFor={id}>
      {label}
      {nota && <small className="text-muted ms-1">{nota}</small>}
    </label>
  </div>
);

const Radios = ({ name, opciones, value, onChange, inline = true }) => (
  <div>
    {opciones.map((op) => (
      <div
        key={op.value}
        className={`form-check ${inline ? "form-check-inline" : ""}`}
      >
        <input
          className="form-check-input"
          type="radio"
          name={name}
          id={`${name}-${op.value}`}
          value={op.value}
          checked={value === op.value}
          onChange={() => onChange(op.value)}
        />
        <label className="form-check-label" htmlFor={`${name}-${op.value}`}>
          {op.label}
        </label>
      </div>
    ))}
  </div>
);

const Detalle = ({ children }) => <div className="neumo-detalle">{children}</div>;

const riesgoClase = (riesgo) =>
  riesgo === "Alto"
    ? "bg-danger"
    : riesgo === "Intermedio"
    ? "bg-warning text-dark"
    : "bg-success";

// ---------- Formulario ----------
const EvaluacionNeumologicaForm = () => {
  const [formData, setFormData] = useState(cargarEstado);
  const [logoBase64, setLogoBase64] = useState("");
  const [rubricaBase64, setRubricaBase64] = useState("");
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    fetchAsBase64(`${import.meta.env.BASE_URL}images/Logo_HC.png`).then(
      setLogoBase64
    );
  }, []);

  useEffect(() => {
    const medico = NEUMOLOGOS.find((m) => m.nombre === formData.medico.nombre);
    if (!medico) {
      setRubricaBase64("");
      return;
    }
    let activo = true;
    fetchAsBase64(medico.rubrica).then((b64) => activo && setRubricaBase64(b64));
    return () => {
      activo = false;
    };
  }, [formData.medico.nombre]);

  // Campo de primer nivel
  const setCampo = (field, value) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  // Campo dentro de una sección
  const set = (section, field, value) =>
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));

  const inputTop = (field) => ({
    value: formData[field],
    onChange: (e) => setCampo(field, e.target.value),
  });

  const input = (section, field) => ({
    value: formData[section][field],
    onChange: (e) => set(section, field, e.target.value),
  });

  const check = (section, field) => ({
    id: `${section}-${field}`,
    checked: formData[section][field],
    onChange: (v) => set(section, field, v),
  });

  // Conducta: "sin contraindicación" excluye las otras dos opciones
  const setConducta = (field, value) =>
    setFormData((prev) => {
      const conducta = { ...prev.conducta, [field]: value };
      if (value && field === "sinContraindicacion") {
        conducta.optimizacion = false;
        conducta.completarEstudios = false;
      } else if (value) {
        conducta.sinContraindicacion = false;
      }
      return { ...prev, conducta };
    });

  const handleMedicoChange = (e) => {
    const medico = NEUMOLOGOS.find((m) => m.nombre === e.target.value);
    setCampo(
      "medico",
      medico
        ? { nombre: medico.nombre, matricula: medico.matricula }
        : { nombre: "", matricula: "" }
    );
  };

  // ---------- Puntajes derivados ----------
  const imc = useMemo(
    () => calcularIMC(formData.peso, formData.talla),
    [formData.peso, formData.talla]
  );

  const derivados = useMemo(
    () => stopBangDerivados({ edad: formData.edad, sexo: formData.sexo, imc }),
    [formData.edad, formData.sexo, imc]
  );

  const stopBang = useMemo(
    () => calcularStopBang(formData.stopBang, derivados),
    [formData.stopBang, derivados]
  );

  const ariscat = useMemo(
    () =>
      calcularAriscat({
        edad: formData.edad,
        spo2: formData.clinica.spo2,
        infeccion: formData.ariscat.infeccion,
        anemia: formData.ariscat.anemia,
        incision: formData.cirugia.incision,
        duracion: formData.cirugia.duracion,
        urgencia: formData.cirugia.urgencia,
      }),
    [
      formData.edad,
      formData.clinica.spo2,
      formData.ariscat,
      formData.cirugia.incision,
      formData.cirugia.duracion,
      formData.cirugia.urgencia,
    ]
  );

  const resetForm = () => {
    if (!window.confirm("¿Borrar todos los datos de la ficha?")) return;
    setFormData(crearEstadoInicial());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const generatePDF = async () => {
    if (!formData.paciente || !formData.documento || !formData.medico.matricula) {
      alert(
        "Por favor complete al menos el nombre del paciente, documento y médico evaluador"
      );
      return;
    }
    const element = document.getElementById("neumo-report-template");
    element.classList.remove("d-none");
    setGenerando(true);
    const opt = {
      margin: [6, 8, 8, 8],
      filename: `EvalNeumo_${formData.paciente}_${formData.documento}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      pagebreak: {
        mode: ["css", "legacy"],
        avoid: ["tr", ".neumo-pdf-firma", ".neumo-pdf-bloque"],
      },
    };
    try {
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("Error generando PDF:", error);
    } finally {
      element.classList.add("d-none");
      setGenerando(false);
    }
  };

  const { antecedentes, clinica, imagen, hepatopulmonar, portopulmonar } =
    formData;
  const fp = formData.funcionPulmonar;

  return (
    <div className="container neumo-form">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Evaluación neumológica prequirúrgica</h2>
        <button type="button" className="btn btn-outline-danger" onClick={resetForm}>
          Limpiar formulario
        </button>
      </div>

      <form onSubmit={(e) => e.preventDefault()}>
        {/* 1. Paciente */}
        <Seccion titulo="Datos del paciente">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Fecha</label>
              <input type="date" className="form-control" {...inputTop("fecha")} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Paciente</label>
              <input
                type="text"
                className="form-control"
                placeholder="Apellido, Nombre"
                {...inputTop("paciente")}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Documento</label>
              <input type="text" className="form-control" {...inputTop("documento")} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label">Edad</label>
              <input type="number" min="0" className="form-control" {...inputTop("edad")} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label d-block">Sexo</label>
              <Radios
                name="sexo"
                value={formData.sexo}
                onChange={(v) => setCampo("sexo", v)}
                opciones={[
                  { value: "M", label: "M" },
                  { value: "F", label: "F" },
                ]}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Obra social</label>
              <input type="text" className="form-control" {...inputTop("obraSocial")} />
            </div>
            <div className="col-md-4">
              <label className="form-label">Nº de afiliado</label>
              <input type="text" className="form-control" {...inputTop("obraSocialNumero")} />
            </div>
            <div className="col-4 col-md-2">
              <label className="form-label">Peso (kg)</label>
              <input type="number" min="0" step="0.1" className="form-control" {...inputTop("peso")} />
            </div>
            <div className="col-4 col-md-2">
              <label className="form-label">Talla (cm)</label>
              <input type="number" min="0" className="form-control" {...inputTop("talla")} />
            </div>
            <div className="col-4 col-md-2">
              <label className="form-label">IMC</label>
              <input
                type="text"
                className="form-control"
                value={imc ?? ""}
                placeholder="auto"
                readOnly
                disabled
              />
            </div>
          </div>
        </Seccion>

        {/* 2. Cirugía */}
        <Seccion titulo="Cirugía propuesta">
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label">Procedimiento quirúrgico</label>
              <input type="text" className="form-control" {...input("cirugia", "procedimiento")} />
            </div>
            <div className="col-12">
              <div className="form-check form-switch neumo-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="cirugia-hepatico"
                  checked={formData.cirugia.hepatico}
                  onChange={(e) => set("cirugia", "hepatico", e.target.checked)}
                />
                <label className="form-check-label fw-semibold" htmlFor="cirugia-hepatico">
                  Candidato a cirugía hepática / trasplante
                </label>
                <small className="text-muted d-block">
                  Habilita las secciones de síndrome hepatopulmonar e hipertensión portopulmonar
                </small>
              </div>
            </div>
          </div>
        </Seccion>

        {/* 3. Antecedentes */}
        <Seccion titulo="Antecedentes">
          <div className="row g-2">
            <div className="col-md-6">
              <Check {...check("antecedentes", "tabaquismo")} label="Tabaquismo" />
              {antecedentes.tabaquismo && (
                <Detalle>
                  <div className="row g-2 align-items-end">
                    <div className="col-7">
                      <Radios
                        name="tabaquismoEstado"
                        value={antecedentes.tabaquismoEstado}
                        onChange={(v) => set("antecedentes", "tabaquismoEstado", v)}
                        opciones={[
                          { value: "actual", label: "Actual" },
                          { value: "ex", label: "Ex tabaquista" },
                        ]}
                      />
                    </div>
                    <div className="col-5">
                      <label className="form-label small mb-0">Paquetes/año</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        {...input("antecedentes", "paquetesAnio")}
                      />
                    </div>
                  </div>
                </Detalle>
              )}
              <Check {...check("antecedentes", "exposiciones")} label="Exposiciones" />
              {antecedentes.exposiciones && (
                <Detalle>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Laborales, biomasa, aves, asbesto…"
                    {...input("antecedentes", "exposicionesDetalle")}
                  />
                </Detalle>
              )}
            </div>
            <div className="col-md-6">
              <Check {...check("antecedentes", "asma")} label="Asma" />
              <Check {...check("antecedentes", "epoc")} label="EPOC" />
              <Check {...check("antecedentes", "tep")} label="TEP" />
              <Check {...check("antecedentes", "tbc")} label="TBC" />
            </div>
            <div className="col-12">
              <label className="form-label">Otros antecedentes</label>
              <input type="text" className="form-control" {...input("antecedentes", "otros")} />
            </div>
          </div>
        </Seccion>

        {/* 4. Clínica */}
        <Seccion titulo="Clínica y examen físico">
          <div className="row g-3">
            <div className="col-md-6">
              <Check {...check("clinica", "disnea")} label="Disnea" />
              <Check {...check("clinica", "tos")} label="Tos / expectoración" />
              <Check {...check("clinica", "platipnea")} label="Platipnea" />
              <Check {...check("clinica", "auscultacion")} label="Auscultación patológica" />
              {clinica.auscultacion && (
                <Detalle>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Describir hallazgo"
                    {...input("clinica", "auscultacionDetalle")}
                  />
                </Detalle>
              )}
              <Check {...check("clinica", "derrame")} label="Signos de derrame pleural" />
            </div>
            <div className="col-md-6">
              <label className="form-label">Disnea mMRC</label>
              <select className="form-select mb-3" {...input("clinica", "mmrc")}>
                <option value="">—</option>
                {MMRC_OPCIONES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <div className="row g-2 align-items-end">
                <div className="col-4">
                  <label className="form-label">SpO₂ (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    step="1"
                    className="form-control"
                    {...input("clinica", "spo2")}
                  />
                </div>
                <div className="col-8">
                  <Radios
                    name="oxigeno"
                    value={clinica.oxigeno}
                    onChange={(v) => set("clinica", "oxigeno", v)}
                    opciones={[
                      { value: "aire", label: "Aire ambiente" },
                      { value: "o2", label: "Con O₂" },
                    ]}
                  />
                  {clinica.oxigeno === "o2" && (
                    <div className="input-group input-group-sm mt-1">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        className="form-control"
                        {...input("clinica", "o2Litros")}
                      />
                      <span className="input-group-text">L/min</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Seccion>

        {/* 5. STOP-Bang */}
        <Seccion
          titulo="Sueño – STOP-Bang"
          subtitulo="Edad, sexo e IMC se completan solos a partir de los datos del paciente"
        >
          <div className="row">
            <div className="col-md-8">
              <div className="row">
                {STOP_BANG_ITEMS.map((item) => {
                  const derivado = derivados[item.key];
                  const auto = derivado !== null && derivado !== undefined;
                  return (
                    <div className="col-sm-6" key={item.key}>
                      <Check
                        id={`stopbang-${item.key}`}
                        label={item.label}
                        checked={stopBang.valores[item.key]}
                        disabled={auto}
                        nota={auto ? "(auto)" : null}
                        onChange={(v) => set("stopBang", item.key, v)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="col-md-4">
              <div className="neumo-score">
                <div className="neumo-score-valor">{stopBang.total} / 8</div>
                <span className={`badge ${riesgoClase(stopBang.riesgo)}`}>
                  Riesgo {stopBang.riesgo.toLowerCase()} de AOS
                </span>
              </div>
            </div>
          </div>
        </Seccion>

        {/* 6. Imagen */}
        <Seccion titulo="Imagen de tórax">
          <div className="row g-3">
            <div className="col-md-4">
              <Check {...check("imagen", "rx")} label="Radiografía" />
              <Check {...check("imagen", "tc")} label="Tomografía computada" />
            </div>
            <div className="col-md-8">
              <Radios
                name="imagenResultado"
                value={imagen.resultado}
                onChange={(v) => set("imagen", "resultado", v)}
                opciones={[
                  { value: "normal", label: "Sin alteraciones relevantes" },
                  { value: "hallazgos", label: "Con hallazgos" },
                ]}
              />
              {imagen.resultado === "hallazgos" && (
                <textarea
                  className="form-control mt-2"
                  rows="2"
                  placeholder="Describir hallazgos"
                  {...input("imagen", "hallazgos")}
                />
              )}
            </div>
          </div>
        </Seccion>

        {formData.cirugia.hepatico && (
          <>
            {/* 7. Síndrome hepatopulmonar */}
            <Seccion titulo="Síndrome hepatopulmonar" className="neumo-card-hepatico">
              <div className="row g-3">
                <div className="col-md-6">
                  <Check {...check("hepatopulmonar", "ecoBurbujas")} label="Ecocardiograma con burbujas" />
                  {hepatopulmonar.ecoBurbujas && (
                    <Detalle>
                      <Radios
                        name="ecoResultado"
                        value={hepatopulmonar.ecoResultado}
                        onChange={(v) => set("hepatopulmonar", "ecoResultado", v)}
                        opciones={[
                          { value: "negativo", label: "Negativo" },
                          { value: "positivo", label: "Positivo (shunt intrapulmonar)" },
                        ]}
                      />
                    </Detalle>
                  )}
                  <Check
                    {...check("hepatopulmonar", "gasometria")}
                    label="Gasometría arterial y gradiente A–a"
                  />
                  {hepatopulmonar.gasometria && (
                    <Detalle>
                      <div className="row g-2">
                        {[
                          ["pao2", "PaO₂ (mmHg)"],
                          ["paco2", "PaCO₂ (mmHg)"],
                          ["fio2", "FiO₂ (%)"],
                          ["gradiente", "Grad. A–a (mmHg)"],
                        ].map(([f, l]) => (
                          <div className="col-6" key={f}>
                            <label className="form-label small mb-0">{l}</label>
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              {...input("hepatopulmonar", f)}
                            />
                          </div>
                        ))}
                      </div>
                    </Detalle>
                  )}
                </div>
                <div className="col-md-6">
                  <label className="form-label d-block">Estado</label>
                  <Radios
                    name="shpEstado"
                    inline={false}
                    value={hepatopulmonar.estado}
                    onChange={(v) => set("hepatopulmonar", "estado", v)}
                    opciones={[
                      { value: "noEvaluado", label: "No evaluado" },
                      { value: "enEstudio", label: "En estudio" },
                      { value: "confirmado", label: "Confirmado" },
                      { value: "descartado", label: "Descartado" },
                    ]}
                  />
                </div>
              </div>
            </Seccion>

            {/* 8. HTP / portopulmonar */}
            <Seccion
              titulo="Hipertensión pulmonar / portopulmonar"
              className="neumo-card-hepatico"
            >
              <div className="row g-3">
                <div className="col-md-6">
                  <Check
                    {...check("portopulmonar", "ecocardiograma")}
                    label="Ecocardiograma Doppler y función del VD"
                  />
                  {portopulmonar.ecocardiograma && (
                    <Detalle>
                      <div className="row g-2">
                        <div className="col-5">
                          <label className="form-label small mb-0">PSVD (mmHg)</label>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            {...input("portopulmonar", "psvd")}
                          />
                        </div>
                        <div className="col-7">
                          <label className="form-label small mb-0">Función VD</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Ej: conservada, TAPSE 22 mm"
                            {...input("portopulmonar", "funcionVD")}
                          />
                        </div>
                      </div>
                    </Detalle>
                  )}
                  <Check
                    {...check("portopulmonar", "cateterismo")}
                    label="Considerar cateterismo derecho"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label d-block">Probabilidad</label>
                  <Radios
                    name="htpProbabilidad"
                    inline={false}
                    value={portopulmonar.probabilidad}
                    onChange={(v) => set("portopulmonar", "probabilidad", v)}
                    opciones={[
                      { value: "baja", label: "Baja probabilidad" },
                      { value: "requiereEstudio", label: "Requiere estudio" },
                    ]}
                  />
                </div>
              </div>
            </Seccion>
          </>
        )}

        {/* 9. Función pulmonar */}
        <Seccion titulo="Función pulmonar" subtitulo="Según indicación">
          <div className="row g-2">
            {[
              ["espirometria", "Espirometría", "FEV1, FVC, FEV1/FVC…"],
              ["dlco", "DLCO", "% del predicho"],
              ["volumenes", "Volúmenes pulmonares", "CPT, VR…"],
              ["tm6m", "Test de marcha 6 min", "Metros, SpO₂ mínima…"],
            ].map(([f, l, ph]) => (
              <div className="col-md-6" key={f}>
                <Check {...check("funcionPulmonar", f)} label={l} />
                {fp[f] && (
                  <Detalle>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder={ph}
                      {...input("funcionPulmonar", `${f}Resultado`)}
                    />
                  </Detalle>
                )}
              </div>
            ))}
            <div className="col-12">
              <label className="form-label">Observaciones</label>
              <textarea
                className="form-control"
                rows="2"
                {...input("funcionPulmonar", "observaciones")}
              />
            </div>
          </div>
        </Seccion>

        {/* 10. ARISCAT */}
        <Seccion
          titulo="Riesgo de complicaciones pulmonares posoperatorias – ARISCAT"
          subtitulo="Edad y SpO₂ se toman de las secciones anteriores"
        >
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label d-block mb-1">Incisión</label>
              <Radios
                name="incision"
                value={formData.cirugia.incision}
                onChange={(v) => set("cirugia", "incision", v)}
                opciones={INCISIONES}
              />
              <label className="form-label d-block mb-1 mt-2">Duración estimada</label>
              <Radios
                name="duracion"
                value={formData.cirugia.duracion}
                onChange={(v) => set("cirugia", "duracion", v)}
                opciones={DURACIONES}
              />
              <div className="mt-2">
                <Check {...check("cirugia", "urgencia")} label="Cirugía de urgencia" />
                <Check {...check("ariscat", "infeccion")} label="Infección respiratoria en el último mes" />
                <Check {...check("ariscat", "anemia")} label="Anemia preoperatoria (Hb ≤ 10 g/dL)" />
              </div>
              {clinica.oxigeno === "o2" && (
                <div className="alert alert-warning py-1 px-2 mt-2 small mb-0">
                  ARISCAT usa la SpO₂ respirando aire ambiente; la registrada es con O₂.
                </div>
              )}
            </div>
            <div className="col-md-5">
              <table className="table table-sm mb-0 neumo-ariscat-tabla">
                <tbody>
                  {ariscat.items.map((i) => (
                    <tr key={i.label}>
                      <td>{i.label}</td>
                      <td className={i.puntos === null ? "text-danger" : ""}>{i.valor}</td>
                      <td className="text-end">{i.puntos ?? "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="col-md-3">
              <div className="neumo-score">
                <div className="neumo-score-valor">{ariscat.total}</div>
                <span className={`badge ${riesgoClase(ariscat.riesgo)}`}>
                  Riesgo {ariscat.riesgo.toLowerCase()}
                </span>
                {!ariscat.completo && (
                  <small className="text-danger d-block mt-1">Faltan datos</small>
                )}
              </div>
            </div>
          </div>
        </Seccion>

        {/* 11. Conducta */}
        <Seccion titulo="Conducta">
          <Check
            id="conducta-sin"
            label="Sin contraindicación respiratoria identificada"
            checked={formData.conducta.sinContraindicacion}
            onChange={(v) => setConducta("sinContraindicacion", v)}
          />
          <Check
            id="conducta-opt"
            label="Requiere optimización"
            checked={formData.conducta.optimizacion}
            onChange={(v) => setConducta("optimizacion", v)}
          />
          <Check
            id="conducta-est"
            label="Completar estudios / discusión multidisciplinaria"
            checked={formData.conducta.completarEstudios}
            onChange={(v) => setConducta("completarEstudios", v)}
          />
          <label className="form-label mt-3">Indicaciones / observaciones</label>
          <textarea className="form-control" rows="3" {...input("conducta", "observaciones")} />
        </Seccion>

        {/* 12. Médico */}
        <Seccion titulo="Médico evaluador">
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label">Neumonólogo/a</label>
              <select
                className="form-select"
                value={formData.medico.nombre}
                onChange={handleMedicoChange}
              >
                <option value="">Seleccione un médico</option>
                {NEUMOLOGOS.map((m) => (
                  <option key={m.matricula} value={m.nombre}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Matrícula</label>
              <input
                type="text"
                className="form-control"
                value={formData.medico.matricula}
                readOnly
                disabled
              />
            </div>
          </div>
        </Seccion>

        <div className="text-center my-4">
          <button
            type="button"
            className="btn btn-primary btn-lg px-5"
            onClick={generatePDF}
            disabled={generando}
          >
            {generando ? "Generando…" : "Generar PDF"}
          </button>
        </div>
      </form>

      <NeumoReportTemplate
        formData={formData}
        imc={imc}
        stopBang={stopBang}
        ariscat={ariscat}
        logoBase64={logoBase64}
        rubricaBase64={rubricaBase64}
      />
    </div>
  );
};

export default EvaluacionNeumologicaForm;
