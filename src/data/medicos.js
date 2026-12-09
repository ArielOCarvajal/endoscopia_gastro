const rubrica = (archivo) =>
  `${import.meta.env.BASE_URL}images/rubricas/${archivo}`;

// Médicos del informe endoscópico (Gastroenterología y Cirugía)
export const MEDICOS = [
  { nombre: "Campoy, Daniel", matricula: "5249", rubrica: rubrica("Campoy.png"), servicio: "Gastroenterología" },
  { nombre: "Richardi, Ana", matricula: "11110", rubrica: rubrica("Richardi.png"), servicio: "Gastroenterología" },
  { nombre: "Suárez Pellegrino, Andrea", matricula: "8588", rubrica: rubrica("Suarez.png"), servicio: "Gastroenterología" },
  { nombre: "La Salvia, Daniela", matricula: "10439", rubrica: rubrica("Lasalvia.png"), servicio: "Gastroenterología" },
  { nombre: "Martínez, Francisco", matricula: "12214", rubrica: rubrica("Martinez.png"), servicio: "Gastroenterología" },
  { nombre: "Cabrera, Marisol", matricula: "10778", rubrica: rubrica("Cabrera.png"), servicio: "Gastroenterología" },
  { nombre: "Casbarien, Octavio", matricula: "13496", rubrica: rubrica("Casbarien.png"), servicio: "Gastroenterología" },
  { nombre: "Daffra, Pamela", matricula: "9834", rubrica: rubrica("Daffra.png"), servicio: "Gastroenterología" },
  { nombre: "Alcaraz, Patricia", matricula: "10097", rubrica: rubrica("Alcaraz.png"), servicio: "Gastroenterología" },
  { nombre: "Velazco, Gonzalo", matricula: "13524", rubrica: rubrica("Velazco.png"), servicio: "Gastroenterología" },
  { nombre: "Riveros, Damian", matricula: "13827", rubrica: rubrica("Riveros.png"), servicio: "Gastroenterología" },
  { nombre: "Carvajal, Ariel O.", matricula: "10934", rubrica: rubrica("carvajal.png"), servicio: "Cirugia" },
  { nombre: "Soler, Anibal", matricula: "5185", rubrica: rubrica("soler.png"), servicio: "Cirugia" },
  { nombre: "Palmili, Gonzalo", matricula: "9808", rubrica: rubrica("palmili.png"), servicio: "Cirugia" },
  { nombre: "Paz, Tarek", matricula: "14218", rubrica: rubrica("paz.png"), servicio: "Cirugia" },
  // Puedes agregar más médicos aquí
];

// Médicos del Servicio de Neumonología (fuente: SERVICIO_NEUMONOLOGIA.xlsx).
// Las rúbricas se copian a public/images/rubricas/ con el nombre indicado.
export const NEUMOLOGOS = [
  { nombre: "Abdala, Javier Roberto", matricula: "7001", rubrica: rubrica("Abdala.png"), servicio: "Neumonología" },
  { nombre: "Alvarez, Sabrina Soledad", matricula: "9594", rubrica: rubrica("Alvarez.png"), servicio: "Neumonología" },
  { nombre: "Barimboim, Enrique Mauricio", matricula: "5088", rubrica: rubrica("Barimboim.png"), servicio: "Neumonología" },
  { nombre: "Cieri, Claudia Sol Angel", matricula: "13532", rubrica: rubrica("Cieri.png"), servicio: "Neumonología" },
  { nombre: "Frisson, Carolina", matricula: "13785", rubrica: rubrica("Frisson.png"), servicio: "Neumonología" },
  { nombre: "Riveros, Yasmin María Cecilia", matricula: "10960", rubrica: rubrica("RiverosY.png"), servicio: "Neumonología" },
  { nombre: "Villegas, Pablo Daniel", matricula: "7110", rubrica: rubrica("Villegas.png"), servicio: "Neumonología" },
  { nombre: "Weber, Guillermo Gastón", matricula: "9895", rubrica: rubrica("Weber.png"), servicio: "Neumonología" },
];
