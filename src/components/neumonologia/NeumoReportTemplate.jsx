/* eslint-disable react/prop-types */
import { formatearFecha } from "../../utils/reportUtils";
import { STOP_BANG_ITEMS } from "./scores";

// Casilla dibujada con CSS (evita depender de glifos ☐/☒ en html2canvas)
const Box = ({ checked, children }) => (
  <span className="neumo-pdf-item">
    <span className={`neumo-pdf-box ${checked ? "checked" : ""}`}>
      {checked ? "X" : ""}
    </span>
    {children}
  </span>
);

const Items = ({ items }) =>
  items.map(([checked, label]) => (
    <Box key={label} checked={checked}>
      {label}
    </Box>
  ));

// Línea "Etiqueta: valor" que solo se muestra si hay valor
const Dato = ({ label, value, unit }) =>
  value === "" || value === null || value === undefined ? null : (
    <div>
      <strong>{label}:</strong> {value}
      {unit ? ` ${unit}` : ""}
    </div>
  );

const NeumoReportTemplate = ({
  formData,
  imc,
  stopBang,
  ariscat,
  logoBase64,
  rubricaBase64,
}) => {
  const {
    cirugia,
    antecedentes: a,
    clinica: c,
    imagen,
    hepatopulmonar: shp,
    portopulmonar: htp,
    funcionPulmonar: fp,
    conducta,
  } = formData;

  const tabaquismo = [
    a.tabaquismoEstado === "actual" && "actual",
    a.tabaquismoEstado === "ex" && "ex tabaquista",
    a.paquetesAnio && `${a.paquetesAnio} paquetes/año`,
  ]
    .filter(Boolean)
    .join(", ");

  const spo2 = c.spo2
    ? `${c.spo2} % ${
        c.oxigeno === "o2"
          ? `con O₂${c.o2Litros ? ` ${c.o2Litros} L/min` : ""}`
          : "aire ambiente"
      }`
    : "";

  const shpEstado = {
    noEvaluado: "No evaluado",
    enEstudio: "En estudio",
    confirmado: "Confirmado",
    descartado: "Descartado",
  }[shp.estado];

  return (
    <div id="neumo-report-template" className="d-none">
      <div className="neumo-pdf">
        <div className="header-grid">
          <div className="header-logo">
            <img
              src={logoBase64 || `${import.meta.env.BASE_URL}images/Logo_HC.png`}
              alt="Hospital_Central"
              style={{ maxWidth: "110px" }}
            />
          </div>
          <div className="header-info text-center">
            <h2 className="mb-0">HOSPITAL CENTRAL</h2>
            <p className="mb-0">L. N. Alem & Salta, Ciudad Mendoza</p>
            <h3 className="mb-0 fw-bold servicio-neumo">Servicio de Neumonología</h3>
          </div>
          <div className="header-date text-end">
            <p className="mb-0">Fecha: {formatearFecha(formData.fecha)}</p>
          </div>
        </div>

        <h1 className="neumo-pdf-titulo">EVALUACIÓN NEUMOLÓGICA PREQUIRÚRGICA</h1>

        <table className="neumo-pdf-datos">
          <tbody>
            <tr>
              <th>Paciente:</th>
              <td>
                {formData.paciente} (Doc: {formData.documento})
                {formData.edad && <span className="ms-3">Edad: {formData.edad} años</span>}
                {formData.sexo && <span className="ms-3">Sexo: {formData.sexo}</span>}
              </td>
            </tr>
            {(formData.obraSocial || formData.obraSocialNumero) && (
              <tr>
                <th>Obra social:</th>
                <td>
                  {formData.obraSocial}
                  {formData.obraSocialNumero && ` – Nº ${formData.obraSocialNumero}`}
                </td>
              </tr>
            )}
            {(formData.peso || formData.talla) && (
              <tr>
                <th>Antropometría:</th>
                <td>
                  {formData.peso && `Peso ${formData.peso} kg`}
                  {formData.talla && ` · Talla ${formData.talla} cm`}
                  {imc !== null && ` · IMC ${imc} kg/m²`}
                </td>
              </tr>
            )}
            <tr>
              <th>Cirugía propuesta:</th>
              <td>
                {cirugia.procedimiento || "—"}
                {cirugia.hepatico && (
                  <div>
                    <strong>Candidato a cirugía hepática / trasplante</strong>
                  </div>
                )}
              </td>
            </tr>
          </tbody>
        </table>

        <table className="neumo-pdf-tabla">
          <thead>
            <tr>
              <th style={{ width: "22%" }}>Área</th>
              <th style={{ width: "40%" }}>Ítems evaluados</th>
              <th style={{ width: "38%" }}>Hallazgos / resultados</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Antecedentes</th>
              <td>
                <Items
                  items={[
                    [a.tabaquismo, "Tabaquismo"],
                    [a.exposiciones, "Exposiciones"],
                    [a.asma, "Asma"],
                    [a.epoc, "EPOC"],
                    [a.tep, "TEP"],
                    [a.tbc, "TBC"],
                  ]}
                />
              </td>
              <td>
                <>
                  {a.tabaquismo && tabaquismo && <Dato label="Tabaquismo" value={tabaquismo} />}
                  {a.exposiciones && (
                    <Dato label="Exposiciones" value={a.exposicionesDetalle} />
                  )}
                  <Dato label="Otros" value={a.otros} />
                </>
              </td>
            </tr>

            <tr>
              <th>Clínica y examen</th>
              <td>
                <Items
                  items={[
                    [c.disnea, "Disnea"],
                    [c.tos, "Tos/expectoración"],
                    [c.platipnea, "Platipnea"],
                    [c.auscultacion, "Auscultación patológica"],
                    [c.derrame, "Signos de derrame pleural"],
                  ]}
                />
              </td>
              <td>
                <>
                  <Dato label="mMRC" value={c.mmrc} />
                  <Dato label="SpO₂" value={spo2} />
                  {c.auscultacion && (
                    <Dato label="Auscultación" value={c.auscultacionDetalle} />
                  )}
                </>
              </td>
            </tr>

            <tr>
              <th>Sueño (STOP-Bang)</th>
              <td>
                <Items
                  items={STOP_BANG_ITEMS.map((i) => [
                    stopBang.valores[i.key],
                    i.label.replace(/^\w – /, ""),
                  ])}
                />
              </td>
              <td>
                <strong>{stopBang.total} / 8</strong> – Riesgo {stopBang.riesgo.toLowerCase()} de AOS
              </td>
            </tr>

            <tr>
              <th>Imagen de tórax</th>
              <td>
                <Items
                  items={[
                    [imagen.rx, "Rx"],
                    [imagen.tc, "TC"],
                  ]}
                />
              </td>
              <td>
                <Items
                  items={[
                    [imagen.resultado === "normal", "Sin alteraciones relevantes"],
                    [imagen.resultado === "hallazgos", "Hallazgos"],
                  ]}
                />
                {imagen.resultado === "hallazgos" && imagen.hallazgos && (
                  <div className="neumo-pdf-texto">{imagen.hallazgos}</div>
                )}
              </td>
            </tr>

            {cirugia.hepatico && (
              <>
                <tr>
                  <th>Síndrome hepatopulmonar</th>
                  <td>
                    <Items
                      items={[
                        [shp.ecoBurbujas, "Eco con burbujas"],
                        [shp.gasometria, "Gasometría y gradiente A–a"],
                      ]}
                    />
                  </td>
                  <td>
                    <>
                      {shp.ecoBurbujas && (
                        <Dato
                          label="Eco"
                          value={
                            { negativo: "Negativo", positivo: "Positivo" }[shp.ecoResultado]
                          }
                        />
                      )}
                      {shp.gasometria && (
                        <>
                          <Dato label="PaO₂" value={shp.pao2} unit="mmHg" />
                          <Dato label="PaCO₂" value={shp.paco2} unit="mmHg" />
                          <Dato label="FiO₂" value={shp.fio2} unit="%" />
                          <Dato label="Gradiente A–a" value={shp.gradiente} unit="mmHg" />
                        </>
                      )}
                      <Dato label="Estado" value={shpEstado} />
                    </>
                  </td>
                </tr>

                <tr>
                  <th>Hipertensión pulmonar / portopulmonar</th>
                  <td>
                    <Items
                      items={[
                        [htp.ecocardiograma, "Ecocardiograma Doppler y función del VD"],
                        [htp.cateterismo, "Considerar cateterismo derecho"],
                      ]}
                    />
                  </td>
                  <td>
                    {htp.ecocardiograma && (
                      <>
                        <Dato label="PSVD" value={htp.psvd} unit="mmHg" />
                        <Dato label="VD" value={htp.funcionVD} />
                      </>
                    )}
                    <Items
                      items={[
                        [htp.probabilidad === "baja", "Baja probabilidad"],
                        [htp.probabilidad === "requiereEstudio", "Requiere estudio"],
                      ]}
                    />
                  </td>
                </tr>
              </>
            )}

            <tr>
              <th>Función pulmonar</th>
              <td>
                <Items
                  items={[
                    [fp.espirometria, "Espirometría"],
                    [fp.dlco, "DLCO"],
                    [fp.volumenes, "Volúmenes"],
                    [fp.tm6m, "TM6M"],
                  ]}
                />
              </td>
              <td>
                <>
                  {fp.espirometria && <Dato label="Espirometría" value={fp.espirometriaResultado} />}
                  {fp.dlco && <Dato label="DLCO" value={fp.dlcoResultado} />}
                  {fp.volumenes && <Dato label="Volúmenes" value={fp.volumenesResultado} />}
                  {fp.tm6m && <Dato label="TM6M" value={fp.tm6mResultado} />}
                  {fp.observaciones && (
                    <div className="neumo-pdf-texto">
                      <strong>Observaciones:</strong> {fp.observaciones}
                    </div>
                  )}
                </>
              </td>
            </tr>

            <tr>
              <th>Riesgo de complicaciones pulmonares posoperatorias (ARISCAT)</th>
              <td className="neumo-pdf-ariscat">
                {ariscat.items.map((i) => (
                  <div key={i.label}>
                    {i.label}: {i.valor} <strong>({i.puntos ?? "–"})</strong>
                  </div>
                ))}
              </td>
              <td>
                <strong>Puntaje: {ariscat.total}</strong> – Riesgo {ariscat.riesgo.toLowerCase()}
                {!ariscat.completo && (
                  <div className="text-muted small">(datos incompletos)</div>
                )}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="neumo-pdf-bloque neumo-pdf-conducta">
          <h4>CONDUCTA</h4>
          <Items
            items={[
              [conducta.sinContraindicacion, "Sin contraindicación respiratoria identificada"],
              [conducta.optimizacion, "Requiere optimización"],
              [conducta.completarEstudios, "Completar estudios / discusión multidisciplinaria"],
            ]}
          />
          {conducta.observaciones && (
            <div className="neumo-pdf-texto mt-2">
              <strong>Indicaciones / observaciones:</strong> {conducta.observaciones}
            </div>
          )}
        </div>

        <div className="neumo-pdf-firma">
          {rubricaBase64 && (
            <img src={rubricaBase64} alt="Firma médico" className="signature-image" />
          )}
          <div className="signature-line"></div>
          <p className="mb-0">{formData.medico.nombre}</p>
          <p className="mb-0">Mat. {formData.medico.matricula}</p>
          <p className="mb-0 small">Servicio de Neumonología</p>
        </div>
      </div>
    </div>
  );
};

export default NeumoReportTemplate;
