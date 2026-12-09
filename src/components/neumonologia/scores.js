const toNum = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

export const calcularIMC = (pesoKg, tallaCm) => {
  const peso = toNum(pesoKg);
  const talla = toNum(tallaCm);
  if (!peso || !talla) return null;
  const m = talla / 100;
  return Math.round((peso / (m * m)) * 10) / 10;
};

// ---------- mMRC ----------
export const MMRC_OPCIONES = [
  { value: "0", label: "0 – Disnea solo con ejercicio intenso" },
  { value: "1", label: "1 – Al caminar rápido o subir una pendiente" },
  { value: "2", label: "2 – Camina más lento que pares o debe detenerse" },
  { value: "3", label: "3 – Se detiene tras ~100 m o pocos minutos" },
  { value: "4", label: "4 – No sale de casa / disnea al vestirse" },
];

// ---------- STOP-Bang ----------
export const STOP_BANG_ITEMS = [
  { key: "ronquido", label: "S – Ronquido fuerte" },
  { key: "cansancio", label: "T – Cansancio / somnolencia diurna" },
  { key: "apneas", label: "O – Apneas observadas" },
  { key: "presion", label: "P – Hipertensión arterial" },
  { key: "imc", label: "B – IMC > 35 kg/m²", auto: true },
  { key: "edad", label: "A – Edad > 50 años", auto: true },
  { key: "cuello", label: "N – Circunferencia de cuello > 40 cm" },
  { key: "sexo", label: "G – Sexo masculino", auto: true },
];

// Devuelve el valor derivado de los datos del paciente, o null si no hay dato.
export const stopBangDerivados = ({ edad, sexo, imc }) => {
  const e = toNum(edad);
  return {
    imc: imc === null ? null : imc > 35,
    edad: e === null ? null : e > 50,
    sexo: sexo ? sexo === "M" : null,
  };
};

export const calcularStopBang = (manual, derivados) => {
  const valores = {};
  STOP_BANG_ITEMS.forEach(({ key }) => {
    const d = derivados[key];
    valores[key] = d === null || d === undefined ? !!manual[key] : d;
  });
  const total = Object.values(valores).filter(Boolean).length;
  const riesgo = total <= 2 ? "Bajo" : total <= 4 ? "Intermedio" : "Alto";
  return { valores, total, riesgo };
};

// ---------- ARISCAT ----------
export const INCISIONES = [
  { value: "periferica", label: "Periférica", puntos: 0 },
  { value: "abdominal", label: "Abdominal superior", puntos: 15 },
  { value: "intratoracica", label: "Intratorácica", puntos: 24 },
];

export const DURACIONES = [
  { value: "<2", label: "< 2 h", puntos: 0 },
  { value: "2-3", label: "2 – 3 h", puntos: 16 },
  { value: ">3", label: "> 3 h", puntos: 23 },
];

export const calcularAriscat = ({
  edad,
  spo2,
  infeccion,
  anemia,
  incision,
  duracion,
  urgencia,
}) => {
  const e = toNum(edad);
  const s = toNum(spo2);
  const items = [
    {
      label: "Edad",
      valor: e === null ? "sin dato" : `${e} años`,
      puntos: e === null ? null : e > 80 ? 16 : e > 50 ? 3 : 0,
    },
    {
      label: "SpO₂ preoperatoria",
      valor: s === null ? "sin dato" : `${s} %`,
      puntos: s === null ? null : s <= 90 ? 24 : s <= 95 ? 8 : 0,
    },
    {
      label: "Infección respiratoria último mes",
      valor: infeccion ? "Sí" : "No",
      puntos: infeccion ? 17 : 0,
    },
    {
      label: "Anemia preoperatoria (Hb ≤ 10 g/dL)",
      valor: anemia ? "Sí" : "No",
      puntos: anemia ? 11 : 0,
    },
    (() => {
      const op = INCISIONES.find((i) => i.value === incision);
      return {
        label: "Incisión quirúrgica",
        valor: op ? op.label : "sin dato",
        puntos: op ? op.puntos : null,
      };
    })(),
    (() => {
      const op = DURACIONES.find((d) => d.value === duracion);
      return {
        label: "Duración de la cirugía",
        valor: op ? op.label : "sin dato",
        puntos: op ? op.puntos : null,
      };
    })(),
    {
      label: "Cirugía de urgencia",
      valor: urgencia ? "Sí" : "No",
      puntos: urgencia ? 8 : 0,
    },
  ];
  const completo = items.every((i) => i.puntos !== null);
  const total = items.reduce((acc, i) => acc + (i.puntos || 0), 0);
  const riesgo = total < 26 ? "Bajo" : total < 45 ? "Intermedio" : "Alto";
  return { items, total, riesgo, completo };
};
