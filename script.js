/**
 * ADA LOVELACE — SCRIPT INTERACTIVO
 * Fundamentos de Género · Historia de la Computación
 * ============================================================
 * Funcionalidades:
 *  1. Barra de progreso de scroll
 *  2. Navbar con cambio en scroll
 *  3. Animaciones de entrada con IntersectionObserver
 *  4. Animación de las barras del gráfico
 *  5. Simulación del algoritmo (terminal de escritura)
 *  6. Contador de años hacia atrás
 *  7. Menú móvil
 */

/* ─── 1. PROGRESO DE SCROLL ─── */
/**
 * Actualiza la variable CSS --scroll-progress que controla
 * la barra de progreso de lectura en la parte superior.
 */
function updateScrollProgress() {
  const scrollTop    = window.scrollY;
  const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
  const progress     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(2) + '%');
}

/* ─── 2. NAVBAR DINÁMICO ─── */
/**
 * Agrega la clase .is-scrolled al navbar cuando el usuario
 * baja más de 80px, activando el fondo translúcido.
 */
const navbar = document.getElementById('navbar');
function updateNavbar() {
  if (window.scrollY > 80) {
    navbar.classList.add('is-scrolled');
  } else {
    navbar.classList.remove('is-scrolled');
  }
}

/* Listener combinado para scroll */
window.addEventListener('scroll', () => {
  updateScrollProgress();
  updateNavbar();
}, { passive: true });

/* ─── 3. ANIMACIONES DE ENTRADA (IntersectionObserver) ─── */
/**
 * Observa todos los elementos con [data-animate] y les agrega
 * la clase .is-visible cuando entran en el viewport,
 * disparando las transiciones CSS de fadeSlideUp.
 */
const animateObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Una vez visible, dejar de observar
        animateObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,    // 12% del elemento visible
    rootMargin: '0px 0px -40px 0px'
  }
);

// Registrar todos los elementos animables
document.querySelectorAll('[data-animate]').forEach(el => {
  animateObserver.observe(el);
});

/* ─── 4. ANIMACIÓN DE BARRAS DEL GRÁFICO ─── */
/**
 * Activa la animación CSS de las barras cuando la sección
 * de género entra en el viewport.
 */
const chartObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bars = entry.target.querySelectorAll('.chart__bar');
        bars.forEach((bar, i) => {
          // Retraso escalonado para cada barra
          setTimeout(() => {
            bar.classList.add('is-animated');
          }, i * 200);
        });
        chartObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.3 }
);

const chartEl = document.querySelector('.genero__chart');
if (chartEl) chartObserver.observe(chartEl);

/* ─── 5. SIMULACIÓN DEL ALGORITMO ─── */
/**
 * Simula la ejecución del primer algoritmo de Ada Lovelace
 * (cálculo de números de Bernoulli) en el terminal interactivo.
 *
 * Fases:
 *   A) Escritura de código carácter a carácter (efecto máquina de escribir)
 *   B) Activación visual de los engranajes
 *   C) Aparición escalonada de los resultados (números de Bernoulli)
 */

// ─ Referencias al DOM ─
const runBtn      = document.getElementById('runBtn');
const resetBtn    = document.getElementById('resetBtn');
const termBody    = document.getElementById('terminalBody');
const termStatus  = document.getElementById('termStatus');
const statusText  = document.getElementById('statusText');
const resultsPanel = document.getElementById('resultsPanel');
const resultsGrid  = document.getElementById('resultsGrid');
const machinePanel = document.querySelector('.machine-panel');

// ─ Estado de la simulación ─
let isRunning  = false;
let isPaused   = false;
let currentTimeout = null;

/**
 * Líneas de código del algoritmo a mostrar en el terminal.
 * Cada entrada tiene: { text, type, delay }
 *   text  → contenido a mostrar
 *   type  → clase CSS para colorear
 *   delay → ms a esperar antes de mostrar esta línea
 */
const algorithmLines = [
  { text: '',                                                                   type: 'blank',   delay: 0    },
  { text: '// ═══════════════════════════════════════════════════════',         type: 'comment', delay: 200  },
  { text: '// ANALYTICAL ENGINE ALGORITHM — Ada Lovelace, 1843',               type: 'comment', delay: 100  },
  { text: '// Cálculo de los Números de Bernoulli — Nota G',                   type: 'comment', delay: 100  },
  { text: '// ═══════════════════════════════════════════════════════',         type: 'comment', delay: 200  },
  { text: '',                                                                   type: 'blank',   delay: 300  },
  { text: 'ALGORITHM BernoulliNumbers',                                         type: 'keyword', delay: 400  },
  { text: '',                                                                   type: 'blank',   delay: 100  },
  { text: '  // Fase I: Inicializar variables en las columnas de almacén',      type: 'comment', delay: 300  },
  { text: '  STORE V(1) ← 1                  // B₀ = 1',                       type: 'value',   delay: 350  },
  { text: '  STORE V(2) ← -1/2               // B₁ = -1/2',                    type: 'value',   delay: 350  },
  { text: '  STORE V(3) ← 0                  // Acumulador parcial',            type: 'value',   delay: 300  },
  { text: '',                                                                   type: 'blank',   delay: 200  },
  { text: '  // Fase II: Ciclo principal de cálculo (bucle)',                   type: 'comment', delay: 400  },
  { text: '  FOR n ← 2 TO N_MAX DO',                                           type: 'keyword', delay: 400  },
  { text: '    STORE V(4) ← n                // Cargar índice en molino',       type: 'value',   delay: 300  },
  { text: '    STORE V(5) ← n + 1            // Preparar denominador',          type: 'value',   delay: 300  },
  { text: '',                                                                   type: 'blank',   delay: 150  },
  { text: '    // Subrutina: Coeficientes binomiales C(n+1, k)',                type: 'comment', delay: 400  },
  { text: '    FOR k ← 0 TO n-1 DO',                                           type: 'keyword', delay: 350  },
  { text: '      LOAD  V(k)                  // Recuperar B(k) del almacén',   type: 'value',   delay: 280  },
  { text: '      MULT  C(n+1, k)             // Multiplicar por coeficiente',  type: 'value',   delay: 280  },
  { text: '      ADD   V(3)                  // Acumular en V(3)',              type: 'value',   delay: 280  },
  { text: '    END_FOR',                                                        type: 'keyword', delay: 280  },
  { text: '',                                                                   type: 'blank',   delay: 150  },
  { text: '    // Fase III: Calcular B(n) y almacenar resultado',               type: 'comment', delay: 350  },
  { text: '    STORE V(n) ← -V(3) / V(5)    // B(n) = -Σ / (n+1)',           type: 'value',   delay: 400  },
  { text: '    RESET V(3) ← 0               // Limpiar acumulador',            type: 'value',   delay: 300  },
  { text: '  END_FOR',                                                          type: 'keyword', delay: 300  },
  { text: '',                                                                   type: 'blank',   delay: 200  },
  { text: '  // Fase IV: Imprimir resultados en la impresora',                  type: 'comment', delay: 400  },
  { text: '  PRINT "Bernoulli Sequence computed."',                             type: 'result',  delay: 500  },
  { text: 'END ALGORITHM',                                                      type: 'keyword', delay: 400  },
  { text: '',                                                                   type: 'blank',   delay: 200  },
  { text: '✓ Execution complete — 0 errors detected',                          type: 'result',  delay: 600  },
];

/**
 * Números de Bernoulli precalculados para mostrar en los resultados.
 * (Fórmula real, expresados como fracciones)
 */
const bernoulliResults = [
  { index: 'B₀', value: '1',           fraction: '1/1'         },
  { index: 'B₁', value: '−½',          fraction: '−1/2'        },
  { index: 'B₂', value: '⅙',           fraction: '1/6'         },
  { index: 'B₃', value: '0',           fraction: '0'           },
  { index: 'B₄', value: '−¹⁄₃₀',      fraction: '−1/30'       },
  { index: 'B₅', value: '0',           fraction: '0'           },
  { index: 'B₆', value: '¹⁄₄₂',       fraction: '1/42'        },
  { index: 'B₇', value: '0',           fraction: '0'           },
  { index: 'B₈', value: '−¹⁄₃₀',      fraction: '−1/30'       },
  { index: 'B₉', value: '0',           fraction: '0'           },
  { index: 'B₁₀', value: '⁵⁄₆₆',      fraction: '5/66'        },
  { index: 'B₁₁', value: '0',          fraction: '0'           },
];

/**
 * Crea una nueva línea de texto en el terminal.
 * @param {string} text  - Contenido de la línea
 * @param {string} type  - Tipo CSS (keyword, value, result, comment, blank)
 */
function addTerminalLine(text, type) {
  // Eliminar cursor temporal
  const oldCursor = termBody.querySelector('.terminal__cursor');
  if (oldCursor) oldCursor.remove();

  if (type === 'blank') {
    const blank = document.createElement('div');
    blank.className = 'terminal__line terminal__line--blank';
    termBody.appendChild(blank);
  } else {
    const line = document.createElement('div');
    line.className = `terminal__line terminal__line--${type}`;
    termBody.appendChild(line);

    // Efecto de escritura carácter a carácter
    typeText(line, text);
  }

  // Re-agregar cursor
  const cursor = document.createElement('div');
  cursor.className = 'terminal__cursor';
  cursor.id = 'termCursor';
  cursor.textContent = '█';
  termBody.appendChild(cursor);

  // Auto-scroll al fondo
  termBody.scrollTop = termBody.scrollHeight;
}

/**
 * Animación de escritura de texto carácter por carácter.
 * @param {HTMLElement} element  - Elemento donde escribir
 * @param {string}      text     - Texto completo a escribir
 * @param {number}      speed    - ms entre caracteres (default: 18)
 */
function typeText(element, text, speed = 18) {
  let i = 0;
  function writeChar() {
    if (i < text.length) {
      element.textContent += text[i];
      i++;
      termBody.scrollTop = termBody.scrollHeight;
      currentTimeout = setTimeout(writeChar, speed + (Math.random() * 12));
    }
  }
  writeChar();
}

/**
 * Ejecuta las líneas del algoritmo de forma secuencial,
 * esperando el delay de cada línea antes de pasar a la siguiente.
 */
function runAlgorithmLines(index = 0) {
  if (index >= algorithmLines.length) {
    // Algoritmo completado: mostrar resultados
    setTimeout(() => {
      showResults();
    }, 800);
    return;
  }

  const line = algorithmLines[index];
  currentTimeout = setTimeout(() => {
    addTerminalLine(line.text, line.type);
    runAlgorithmLines(index + 1);
  }, line.delay);
}

/**
 * Muestra los resultados (números de Bernoulli) en el panel
 * de resultados con aparición escalonada.
 */
function showResults() {
  // Mostrar panel
  resultsPanel.classList.add('is-visible');

  // Limpiar placeholder
  resultsGrid.innerHTML = '';

  // Agregar cada resultado con retraso
  bernoulliResults.forEach((result, i) => {
    setTimeout(() => {
      const cell = document.createElement('div');
      cell.className = 'result__cell';
      cell.innerHTML = `
        <span class="cell__label">${result.index}</span>
        <span class="cell__value">${result.value}</span>
        <span class="cell__label" style="opacity:0.6">${result.fraction}</span>
      `;
      resultsGrid.appendChild(cell);

      // Pequeño retraso para la animación de entrada
      requestAnimationFrame(() => {
        setTimeout(() => cell.classList.add('is-visible'), 50);
      });
    }, i * 180);
  });

  // Actualizar estado
  setTimeout(() => {
    setStatus('Completado ✓', false);
    isRunning = false;
    runBtn.disabled = false;
    runBtn.textContent = '✓ Ejecutado';
  }, bernoulliResults.length * 180 + 500);
}

/**
 * Actualiza el indicador de estado del terminal.
 * @param {string}  text     - Texto del estado
 * @param {boolean} running  - Si está en ejecución (muestra punto verde)
 */
function setStatus(text, running = false) {
  statusText.textContent = text;
  if (running) {
    termStatus.classList.add('is-running');
  } else {
    termStatus.classList.remove('is-running');
  }
}

/**
 * Activa la animación de los engranajes de la máquina.
 * @param {boolean} active - true para acelerar, false para volver a normal
 */
function activateGears(active) {
  if (active) {
    machinePanel.classList.add('is-running');
    // Acelerar los engranajes durante la ejecución
    document.querySelectorAll('.gear--machine').forEach(gear => {
      gear.style.animationDuration = '1.5s';
    });
  } else {
    machinePanel.classList.remove('is-running');
    document.querySelectorAll('.gear--machine').forEach(gear => {
      gear.style.animationDuration = '';
    });
  }
}

/**
 * Handler principal: ejecuta el algoritmo completo.
 */
function handleRunAlgorithm() {
  if (isRunning) return;
  isRunning = true;

  // Deshabilitar botón durante ejecución
  runBtn.disabled = true;
  setStatus('Ejecutando...', true);

  // Activar engranajes
  activateGears(true);

  // Limpiar terminal y mostrar encabezado
  const oldLines = termBody.querySelectorAll('.terminal__line:not(.terminal__line--prompt):not(.terminal__line--comment):not(.terminal__line--blank)');
  // Mantener las 2 primeras líneas del terminal
  const allLines = Array.from(termBody.querySelectorAll('.terminal__line'));
  // Remover todo excepto las líneas iniciales (prompt y comentarios)
  allLines.slice(3).forEach(l => l.remove());
  const cursor = termBody.querySelector('.terminal__cursor');
  if (cursor) cursor.remove();

  // Línea separadora
  setTimeout(() => {
    addTerminalLine('', 'blank');
    addTerminalLine('❯ Cargando Máquina Analítica...', 'prompt');
    addTerminalLine('', 'blank');

    // Comenzar algoritmo después de un breve delay
    setTimeout(() => {
      runAlgorithmLines(0);
    }, 800);

  }, 200);
}

/**
 * Handler de reset: limpia el terminal y restaura el estado inicial.
 */
function handleReset() {
  // Cancelar cualquier timeout pendiente
  if (currentTimeout) {
    clearTimeout(currentTimeout);
    currentTimeout = null;
  }

  isRunning = false;

  // Restaurar terminal
  termBody.innerHTML = `
    <div class="terminal__line terminal__line--prompt">
      <span class="prompt__symbol">❯</span>
      <span class="prompt__text">Analytical Engine v1843.0 — Ada Lovelace, Countess of Lovelace</span>
    </div>
    <div class="terminal__line terminal__line--comment">
      <span>// Listo para ejecutar el primer algoritmo de la historia</span>
    </div>
    <div class="terminal__line terminal__line--comment">
      <span>// Presione "Ejecutar algoritmo" para comenzar la simulación</span>
    </div>
    <div class="terminal__line terminal__line--blank"></div>
    <div class="terminal__cursor" id="termCursor">█</div>
  `;

  // Restaurar resultados
  resultsPanel.classList.remove('is-visible');
  resultsGrid.innerHTML = '<div class="results__placeholder">Los resultados aparecerán aquí al ejecutar el algoritmo</div>';

  // Restaurar estado
  setStatus('En espera', false);
  activateGears(false);

  // Restaurar botón
  runBtn.disabled = false;
  runBtn.innerHTML = `
    <svg class="gear gear--btn gear--spin-fast" viewBox="0 0 100 100" width="16" height="16">
      <use href="#gear-icon" />
    </svg>
    Ejecutar algoritmo
  `;
}

// ─ Registrar event listeners del terminal ─
runBtn.addEventListener('click', handleRunAlgorithm);
resetBtn.addEventListener('click', handleReset);

/* ─── 6. CONTADOR ANIMADO DE AÑOS ─── */
/**
 * Anima el contador desde 0 hasta el valor objetivo (102 años:
 * desde 1843 hasta 1945, año del primer computador electrónico ENIAC).
 * Se activa cuando el elemento entra en el viewport.
 */
const TARGET_YEARS = 102; // 1843 → 1945 (ENIAC)

const counterEl = document.getElementById('yearsCounter');
let counterStarted = false;

/**
 * Anima el contador de 0 al objetivo.
 * @param {number} target    - Número final
 * @param {number} duration  - Duración total en ms
 */
function animateCounter(target, duration = 2500) {
  const start = performance.now();

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);

    // Easing: ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);

    counterEl.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counterEl.textContent = target;
      // Efecto de pulso al terminar
      counterEl.style.animation = 'counterPulse 0.5s ease';
      setTimeout(() => { counterEl.style.animation = ''; }, 500);
    }
  }

  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !counterStarted) {
        counterStarted = true;
        animateCounter(TARGET_YEARS);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

if (counterEl) counterObserver.observe(counterEl.parentElement);

/* ─── 7. MENÚ MÓVIL ─── */
/**
 * Toggle del menú de navegación en dispositivos móviles.
 */
const navToggle = document.getElementById('navToggle');
const navLinks  = document.querySelector('.nav__links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('is-open');
    // Cambiar ícono del toggle
    const isOpen = navLinks.classList.contains('is-open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  // Cerrar menú al hacer clic en un enlace
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
    });
  });

  // Cerrar menú al hacer clic fuera
  document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('is-open');
    }
  });
}

/* ─── 8. EFECTOS ADICIONALES DE INTERACTIVIDAD ─── */

/**
 * Paralaje suave para los engranajes del Hero.
 * Los engranajes de fondo se mueven a velocidades distintas
 * creando profundidad al hacer scroll.
 */
function updateParallax() {
  const scrollY = window.scrollY;
  const gears   = document.querySelectorAll('.gears-bg .gear');

  gears.forEach((gear, i) => {
    const speed  = (i + 1) * 0.08;
    const offset = scrollY * speed;
    gear.style.transform = `translateY(${offset}px)`;
  });
}

window.addEventListener('scroll', updateParallax, { passive: true });

/**
 * Efecto de tipeo dinámico para el cursor del terminal.
 * El cursor parpadea continuamente mientras espera input.
 */
// (ya manejado por CSS animation: blink)

/**
 * Inicialización: asegura que el estado inicial sea correcto.
 */
function init() {
  // Actualizar scroll progress al cargar
  updateScrollProgress();
  updateNavbar();

  // Asegurar que los elementos animables comiencen ocultos
  // (ya manejado por CSS [data-animate] { opacity: 0 })

  // Forzar visibilidad del Hero inmediatamente
  const heroAnimates = document.querySelectorAll('.hero [data-animate]');
  heroAnimates.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('is-visible');
    }, 300 + i * 150);
  });

  // Log de bienvenida en consola (Easter egg para desarrolladores)
  console.log('%c✦ Ada Lovelace — 1843 ✦', 'color: #c9a84c; font-size: 18px; font-family: serif; font-style: italic;');
  console.log('%cEl primer algoritmo de la historia fue escrito por una mujer.', 'color: #e8d5b0; font-size: 12px; font-family: monospace;');
  console.log('%c"She is the enchantress of numbers." — Charles Babbage', 'color: #9a7030; font-size: 11px; font-style: italic;');
}

// Ejecutar al cargar el DOM
document.addEventListener('DOMContentLoaded', init);

/* ─── 9. NAVEGACIÓN SUAVE CON OFFSET ─── */
/**
 * Compensar el offset del navbar fijo al navegar a secciones.
 * La altura del navbar es aprox. 68px.
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const navHeight = navbar.offsetHeight;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    }
  });
});

/* ─── 10. EFECTOS HOVER EN ITEMS DE LA LÍNEA DE TIEMPO ─── */
/**
 * Resalta los items de la línea de tiempo al hacer clic,
 * marcando el año seleccionado como activo.
 */
document.querySelectorAll('.timeline__item').forEach(item => {
  item.addEventListener('click', function() {
    // Quitar activo de todos
    document.querySelectorAll('.timeline__item').forEach(i => i.classList.remove('is-active'));
    // Marcar este como activo
    this.classList.add('is-active');
  });
});