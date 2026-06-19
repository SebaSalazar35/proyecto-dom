const EMOJIS_POR_DIFICULTAD = {
  facil: ['🍎', '🚀', '🐱', '🌵', '🎲', '🎧'],
  medio: ['🍎', '🚀', '🐱', '🌵', '🎲', '🎧', '⚽', '🍕'],
  dificil: ['🍎', '🚀', '🐱', '🌵', '🎲', '🎧', '⚽', '🍕', '🌟', '🎸'],
};

const RETARDO_OCULTAR = 800;

const state = {
  cartas: [],
  volteadas: [],
  movimientos: 0,
  nombre: '',
  dificultad: 'medio',
  bloqueado: false,
  ganado: false,
  segundos: 0,
  cronometroId: null,
};

const elementos = {
  tablero: document.getElementById('tablero'),
  movimientos: document.getElementById('movimientos'),
  cronometro: document.getElementById('cronometro'),
  mejor: document.getElementById('mejor'),
  mensaje: document.getElementById('mensaje'),
  nombre: document.getElementById('nombre'),
  dificultad: document.getElementById('dificultad'),
  reiniciar: document.getElementById('reiniciar'),
};

function barajar(arreglo) {
  const copia = arreglo.slice();
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function crearMazo(dificultad) {
  const emojis = EMOJIS_POR_DIFICULTAD[dificultad];
  const pares = emojis.flatMap(function (emoji) {
    return [
      { emoji: emoji, encontrada: false, volteada: false },
      { emoji: emoji, encontrada: false, volteada: false },
    ];
  });
  return barajar(pares);
}

function formatearTiempo(segundos) {
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  return min + ':' + String(seg).padStart(2, '0');
}

function claveMejorPuntaje() {
  return 'memoria-mejor-' + state.dificultad;
}

function leerMejorPuntaje() {
  const raw = localStorage.getItem(claveMejorPuntaje());
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function guardarMejorPuntaje() {
  const actual = leerMejorPuntaje();
  const nuevo = {
    movimientos: state.movimientos,
    segundos: state.segundos,
    nombre: state.nombre,
  };

  const esMejor =
    !actual ||
    state.movimientos < actual.movimientos ||
    (state.movimientos === actual.movimientos && state.segundos < actual.segundos);

  if (esMejor) {
    localStorage.setItem(claveMejorPuntaje(), JSON.stringify(nuevo));
  }
}

function detenerCronometro() {
  if (state.cronometroId !== null) {
    clearInterval(state.cronometroId);
    state.cronometroId = null;
  }
}

function iniciarCronometro() {
  detenerCronometro();
  state.segundos = 0;
  state.cronometroId = setInterval(function () {
    state.segundos += 1;
    renderEstadisticas();
  }, 1000);
}

function columnasPorDificultad(dificultad) {
  if (dificultad === 'facil') return 3;
  if (dificultad === 'dificil') return 5;
  return 4;
}

function render() {
  elementos.tablero.replaceChildren();
  elementos.tablero.className =
    'tablero cols-' + columnasPorDificultad(state.dificultad) + (state.bloqueado ? ' bloqueado' : '');

  state.cartas.forEach(function (carta, indice) {
    const div = document.createElement('div');
    div.className = 'carta';
    div.dataset.indice = String(indice);
    div.setAttribute('role', 'gridcell');
    div.setAttribute('aria-label', 'Carta ' + (indice + 1));

    if (carta.encontrada) {
      div.classList.add('encontrada');
      div.textContent = carta.emoji;
    } else if (carta.volteada) {
      div.classList.add('volteada');
      div.textContent = carta.emoji;
    } else {
      div.textContent = '?';
    }

    elementos.tablero.appendChild(div);
  });

  renderEstadisticas();
}

function renderEstadisticas() {
  elementos.movimientos.textContent = 'Movimientos: ' + state.movimientos;
  elementos.cronometro.textContent = 'Tiempo: ' + formatearTiempo(state.segundos);

  const mejor = leerMejorPuntaje();
  if (mejor) {
    elementos.mejor.textContent =
      'Mejor puntaje: ' +
      mejor.movimientos +
      ' mov. en ' +
      formatearTiempo(mejor.segundos) +
      ' (' +
      mejor.nombre +
      ')';
  } else {
    elementos.mejor.textContent = 'Mejor puntaje: —';
  }
}

function reiniciarJuego() {
  detenerCronometro();
  state.nombre = elementos.nombre.value.trim();
  state.dificultad = elementos.dificultad.value;
  state.cartas = crearMazo(state.dificultad);
  state.volteadas = [];
  state.movimientos = 0;
  state.bloqueado = false;
  state.ganado = false;
  state.segundos = 0;
  elementos.mensaje.textContent = '';
  renderEstadisticas();
  render();
  iniciarCronometro();
}

function revisarVictoria() {
  const todasEncontradas = state.cartas.every(function (c) {
    return c.encontrada;
  });

  if (!todasEncontradas) return;

  state.ganado = true;
  detenerCronometro();
  guardarMejorPuntaje();
  renderEstadisticas();

  const saludo = state.nombre ? state.nombre : 'jugador';
  elementos.mensaje.textContent = '¡Ganaste, ' + saludo + '! 🎉';
}

function resolverPar() {
  const a = state.volteadas[0];
  const b = state.volteadas[1];

  state.movimientos += 1;

  if (state.cartas[a].emoji === state.cartas[b].emoji) {
    state.cartas[a].encontrada = true;
    state.cartas[b].encontrada = true;
    state.volteadas = [];
    state.bloqueado = false;
    render();
    revisarVictoria();
    return;
  }

  state.bloqueado = true;
  render();

  setTimeout(function () {
    state.cartas[a].volteada = false;
    state.cartas[b].volteada = false;
    state.volteadas = [];
    state.bloqueado = false;
    render();
  }, RETARDO_OCULTAR);
}

function voltearCarta(indice) {
  if (state.bloqueado || state.ganado) return;

  const carta = state.cartas[indice];
  if (!carta || carta.encontrada || carta.volteada) return;
  if (state.volteadas.includes(indice)) return;

  carta.volteada = true;
  state.volteadas.push(indice);

  if (state.volteadas.length < 2) {
    render();
    return;
  }

  state.bloqueado = true;
  render();
  resolverPar();
}

function manejarClickTablero(evento) {
  const cartaEl = evento.target.closest('.carta');
  if (!cartaEl || !elementos.tablero.contains(cartaEl)) return;

  const indice = Number(cartaEl.dataset.indice);
  if (Number.isNaN(indice)) return;

  voltearCarta(indice);
}

function manejarCambioDificultad() {
  reiniciarJuego();
}

function manejarTeclado(evento) {
  if (evento.key === 'r' || evento.key === 'R') {
    reiniciarJuego();
  }
}

elementos.tablero.addEventListener('click', manejarClickTablero);
elementos.reiniciar.addEventListener('click', reiniciarJuego);
elementos.dificultad.addEventListener('change', manejarCambioDificultad);
document.addEventListener('keydown', manejarTeclado);

reiniciarJuego();
