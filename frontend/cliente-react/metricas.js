const axios = require('axios');

// Definir las URLs de los servidores
const cplusplusServerUrl = "http://172.17.42.189:3001/search";
//const expressServerUrl = "http://172.17.42.189:3002/api/search";

// Función para medir el tiempo de respuesta de un servidor
const measureServerPerformance = async (url, query, type) => {
  console.log(`Midiendo rendimiento del servidor en: ${url}`);
  
  // Inicia el temporizador
  console.time(`Tiempo de respuesta - ${url}`);
  
  try {
    // Realiza la solicitud GET y espera la respuesta
    const response = await axios.get(url, { params: { type, query } });
    
    // Finaliza el temporizador
    console.timeEnd(`Tiempo de respuesta - ${url}`);
    
    // Retorna el tiempo de respuesta
    return Date.now();
  } catch (error) {
    console.error(`Error al conectar con el servidor ${url}:`, error.message);
    console.timeEnd(`Tiempo de respuesta - ${url}`);
    return null;
  }
};

// Función para comparar el rendimiento entre los dos servidores
const compareServers = async (query, type) => {
  console.log(`Comparando servidores con la consulta: ${query}`);
  
  let cppTime = null;
  let expressTime = null;

  // Medir el rendimiento del servidor C++ si está disponible
  const cppStartTime = Date.now();
  cppTime = await measureServerPerformance(cplusplusServerUrl, query, type);
  const cppEndTime = Date.now();
  cppTime = cppTime ? cppEndTime - cppStartTime : null;  // Tiempo en milisegundos para el servidor C++

  // Medir el rendimiento del servidor Express si está disponible
  const expressStartTime = Date.now();
  expressTime = await measureServerPerformance(expressServerUrl, query, type);
  const expressEndTime = Date.now();
  expressTime = expressTime ? expressEndTime - expressStartTime : null;  // Tiempo en milisegundos para el servidor Express
  
  // Verificar si ambos servidores fueron medidos
  if (cppTime && expressTime) {
    // Calcular el Speedup (suponemos que C++ es más rápido)
    const speedup = expressTime / cppTime;
    console.log(`Speedup (C++ / Express): ${speedup.toFixed(2)}x`);

    // Para calcular la eficiencia, asumimos que C++ usa 4 núcleos de forma paralelizada
    const coresUsed = 4;
    const efficiency = speedup / coresUsed;
    console.log(`Eficiencia: ${efficiency.toFixed(2)} (en escala de 1, lo ideal sería 1 o más)`);
  } else {
    console.log("No se pudo medir ambos servidores correctamente.");
  }
};

// Ejecuta la comparación con una consulta de ejemplo
const query = "Classical Mythology";  // Puedes cambiar esto por cualquier consulta
const type = "SEARCH_TITLE";  // Puedes cambiar el tipo de búsqueda a "SEARCH_AUTHOR", "SEARCH_YEAR", etc.

compareServers(query, type);