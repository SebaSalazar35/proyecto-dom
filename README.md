# Juego de Memoria — DOM & Eventos

**Asignatura:** Programación Front End · TI3V31  
**Proyecto:** Construye · Audita · Defiende

---

## Parte 3 — Defensa

### Uso de IA

La IA me ayudó a:

- Estructurar el objeto `state` y separar `render()`, handlers y mutaciones.
- Proponer el algoritmo Fisher-Yates para barajar las cartas.
- Redactar comentarios `// BUG:` y `// FIX:` en la Parte 2.

La IA también entregó código que tuve que corregir:

1. **Bloqueo del tablero incompleto:** la primera versión solo deshabilitaba clicks con CSS (`pointer-events`) pero no validaba en la lógica si una carta ya estaba volteada o si `a === b` en un doble click. Agregué `state.bloqueado` y comprobaciones en `voltearCarta()`.
2. **`innerHTML` en el mensaje de victoria:** la IA a veces lo deja porque es más corto; lo reemplacé por `textContent` para evitar XSS.
3. **Listeners por carta:** la IA generó `addEventListener` dentro del `for` de `render()`. Lo cambié por delegación en el contenedor `#tablero`.

---

### Decisiones de diseño

**1. Delegación de eventos en el contenedor**

En lugar de crear un listener por cada carta en cada `render()`, hay un solo `click` en `#tablero` que usa `event.target.closest('.carta')`. Así, al reiniciar el juego no se acumulan listeners ni hay fugas de memoria. Además, la lógica queda centralizada: el handler solo obtiene el índice y delega en `voltearCarta()`.

**2. `textContent` en vez de `innerHTML` para datos del usuario**

El nombre del jugador viene de un `<input>` y se muestra en el mensaje de victoria. Con `innerHTML`, un nombre malicioso podría inyectar etiquetas HTML o scripts. Con `textContent`, el navegador muestra el texto literal sin interpretarlo como HTML.

---

### Mejora futura

Con más tiempo añadiría animaciones de volteo con CSS 3D (`transform: rotateY`) y un modo accesible con navegación por teclado (flechas entre cartas y Enter para voltear), manteniendo la misma arquitectura basada en `state` y delegación.

---

## Estructura del repositorio

```
entrega-proyecto-dom/
├─ index.html              # Parte 1 — juego de memoria
├─ styles.css              # Estilos
├─ app.js                  # Lógica: state, render(), handlers, bloqueo
├─ parte2_corregido.html   # Parte 2 — código auditado y corregido
└─ README.md               # Parte 3 — esta defensa
```

## Cómo ejecutar

Abrir `index.html` con doble clic en el navegador. No requiere instalación ni compilación.

## Atajos y eventos

| Evento    | Acción                          |
|-----------|----------------------------------|
| `click`   | Voltear carta (delegación)       |
| `change`  | Cambiar dificultad y reiniciar   |
| `keydown` | Tecla `R` para reiniciar         |

## Parte 1 — requisitos cumplidos

- Tablero dinámico barajado desde `state`
- Comparación de pares con `setTimeout` para ocultar
- Bloqueo del tablero con `state.bloqueado`
- Contador de movimientos y cronómetro
- Detección de victoria y botón de reinicio
- Tres tipos de evento: `click`, `change`, `keydown`
- Bonus: niveles de dificultad y mejor puntaje en `localStorage`

## Parte 2 — correcciones documentadas

| Categoría      | Problema original                         | Corrección                          |
|----------------|-------------------------------------------|-------------------------------------|
| Bug funcional  | Sin bloqueo; doble click rompía la lógica | `state.bloqueado` + validaciones    |
| Seguridad      | `innerHTML` con nombre del jugador (XSS)  | `textContent`                       |
| Arquitectura   | Listener por carta; comparar desde DOM    | Delegación + comparar desde `state` |
