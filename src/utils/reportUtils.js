// Formatea fecha de YYYY-MM-DD a DD/MM/YYYY
export const formatearFecha = (fechaISO) => {
  if (!fechaISO) return "";
  const [año, mes, dia] = fechaISO.split("-");
  return `${dia}/${mes}/${año}`;
};

// Descarga una imagen y la devuelve como data URL (base64) para que
// html2canvas la capture en el PDF. Devuelve "" si el archivo no existe
// o no es una imagen (Vite / GitHub Pages pueden devolver HTML en un 404).
export const fetchAsBase64 = async (path) => {
  try {
    const response = await fetch(path);
    if (!response.ok) return "";
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return "";
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error("Error cargando imagen:", path, error);
    return "";
  }
};
