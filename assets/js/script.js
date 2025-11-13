// Obtener el valor actual de todas las monedas
async function obtenerTipoCambio() {
  try {
    const respuesta = await fetch('https://mindicador.cl/api');
    if (!respuesta.ok) throw new Error('Error en la solicitud de la API');
    const data = await respuesta.json();
    console.log('Datos de la API (actual):', data);
    return data;
  } catch (error) {
    document.getElementById('error').textContent = error;
    console.error(error);
  }
}

// Obtener serie histórica de la moneda
async function obtenerSerie(moneda) {
  try {
    const respuesta = await fetch(`https://mindicador.cl/api/${moneda}`);
    if (!respuesta.ok) throw new Error('Error en la solicitud del historial');
    const data = await respuesta.json();
    console.log(`Historial ${moneda}:`, data);
    return data.serie.slice(0, 10).reverse(); // últimos 10 días
  } catch (error) {
    document.getElementById('error').textContent = error;
    console.error(error);
  }
}

// Graficar el historial con Chart.js
function graficarHistorial(fechas, valores, moneda) {
  const ctx = document.getElementById('grafico').getContext('2d');
  
  // Limpiar el canvas antes de crear un nuevo gráfico
  if (window.graficoActual) window.graficoActual.destroy();

  window.graficoActual = new Chart(ctx, {
    type: 'line',
    data: {
      labels: fechas,
      datasets: [{
        label: `Historial ${moneda}`,
        data: valores,
        borderColor: 'blue',
        fill: false,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      scales: {
        x: {
          ticks: { color: 'black' }
        },
        y: {
          beginAtZero: false,
          ticks: { color: 'black' }
        }
      }
    }
  });
}

// Función principal de conversión
async function convertir() {
  const pesos = Number(document.getElementById('pesos').value);
  const moneda = document.getElementById('moneda').value;
  document.getElementById('error').textContent = '';
  document.getElementById('resultado').textContent = '';

  if (!pesos || pesos <= 0) {
    document.getElementById('error').textContent = 'Ingrese un monto válido.';
    return;
  }

  // Obtener valor actual
  const data = await obtenerTipoCambio();
  if (!data) return;

  let valorMoneda;
  if (moneda === 'dolar') valorMoneda = data.dolar.valor;
  else if (moneda === 'euro') valorMoneda = data.euro.valor;

  const resultado = pesos / valorMoneda;
  document.getElementById('resultado').textContent = 
    `Equivalente: ${resultado.toFixed(2)} ${moneda.toUpperCase()}`;

  // Obtener historial y graficar
  const serie = await obtenerSerie(moneda);
  if (!serie) return;

  const fechas = serie.map(item => item.fecha.substring(0, 10));
  const valores = serie.map(item => item.valor);
  graficarHistorial(fechas, valores, moneda);
}

// Evento del botón
document.getElementById('convertir').addEventListener('click', convertir);
