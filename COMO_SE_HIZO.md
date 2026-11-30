# Cómo se hizo

Notas de construcción de la animación: decisiones, números del modelo y dónde tocar el código. Para verla y regenerarla, ver el [README](README.md).

---

## 1. Pasos que seguimos

1. **Elegir la herramienta.** Una primera versión, tipo diagrama mecánico en SVG, se veía demasiado "de máquina". three.js con posproceso da un aspecto más molecular y permite renderizar a MP4 desde el navegador.
2. **Fijar el modelo físico:**
   - anillo c₈ (mamíferos, Watt et al. 2010) y 3 ATP por vuelta, es decir 8/3 ≈ 2.67 H⁺/ATP;
   - ΔG para formar ATP ≈ 50 kJ/mol;
   - energía neta por ATP = 2.67·F·Δp − ΔG, que da un umbral de **≈194 mV**: por encima sintetiza, por debajo gira al revés (hidrólisis) y bombea H⁺;
   - velocidad de giro lineal en esa energía neta: 0.12 vueltas/s a 210 mV (la enzima real da ~100 vueltas/s).
3. **Modelar cada subunidad como una forma matemática (SDF)** y rellenarla con esferas de ~0.4 nm en una rejilla con ruido (`cluster()` en `index.html`). Solo se guarda la "cáscara" para que haya pocas esferas. Proporciones en nm:

   | Pieza | Forma |
   |---|---|
   | Anillo c₈ | 8 horquillas de dos hélices, radio ≈ 2.5 nm, atraviesan la membrana (−2.9 a 2.9) |
   | ε | Disco sobre el anillo |
   | γ | Espiral superenrollada de 10 nm, curvada, con un pie excéntrico: así se nota que gira |
   | α₃β₃ | 6 elipsoides alternos (diámetro total ≈ 10 nm, alto ≈ 8 nm), α al frente |
   | β | Partida en dos: arriba fija; abajo, el dominio de unión con bisagra: abierto 24°, flojo 9°, apretado 0° |
   | Estator | Subunidad a (en la membrana, junto al anillo), tallo b (tubo que sube por fuera) y OSCP (tapa) |

4. **Membrana.** Unos 4 000 lípidos (cabeza + dos colas) en dos capas, como `InstancedMesh`. Un 7 % son rosados y representan cardiolipina. Cada lípido sube, baja y ondula con su propio ritmo. Se dejan huecos para el anillo c y la subunidad a, y una **cuña frontal** que se abre para ver el interior.
5. **Movimiento "vivo".** Cada subunidad tiembla con un ruido suave hecho de sumas de senos (`wobbler`), que se repite igual en cada render.
6. **Protones:**
   - 80 en el espacio intermembrana y 9 en la matriz, con movimiento browniano;
   - cada subunidad c lleva su H⁺ desde que pasa por la subunidad a (ψ = 7°) hasta casi completar la vuelta (ψ = 322°);
   - en cada paso de 45° un H⁺ sube por el semicanal de entrada y otro sale por el de salida.
7. **Nucleótidos y cambio de unión (Boyer).** La fase de cada sitio β decide qué pasa:

   | Fase | Estado | Qué ocurre |
   |---|---|---|
   | 0–⅓ | O (abierto) | Primero sale el ATP; luego llegan ADP + Pi desde lejos |
   | ⅓–⅔ | L (flojo) | ADP + Pi unidos, vibrando mucho |
   | ⅔–1 | T (apretado) | Se forman en ATP (el último fosfato brilla) |

   El ATP liberado queda difundiendo por la matriz y se desvanece. Al girar al revés, el proceso se invierte y los sitios toman ATP de la matriz.
8. **Luz y posproceso:**
   - luz hemisférica, luz principal cálida y contraluz cian;
   - niebla para dar profundidad;
   - **GTAO** (oclusión ambiental: las grietas entre esferas se oscurecen);
   - **Unreal Bloom** (solo brillan los H⁺ y los fosfatos);
   - tono ACES.
9. **Recorrido guiado** (`TOUR`, 70 s): 8 escenas con cámara, corte, Δp, etiquetas y texto:

   | Segundo | Escena |
   |---|---|
   | 0 | Vista general |
   | 9 y 17 | Corte de la membrana: entrada de H⁺ |
   | 25 y 33 | Cabeza sin el α frontal: γ girando y cambio de unión |
   | 43 | Balance 8 H⁺ / 3 ATP |
   | 51 | Δp = 170 mV: reversa |
   | 61 | Recuperación |

10. **Revisión y ajustes.** Revisamos capturas en varios segundos y corregimos:
    - la cámara de la membrana quedaba dentro de los lípidos, así que se ensanchó la cuña;
    - el giro iba muy rápido, así que bajó de 0.22 a 0.12 vueltas/s;
    - los sitios β quedaban ocultos, así que se movieron a la superficie;
    - había demasiado brillo, así que se bajaron el bloom y la luz de relleno.
11. **Render** con `render.mjs` (2 100 cuadros, ~100 s) y una versión ligera con ffmpeg.

---

## 2. Cómo cambiar cosas (dónde tocar en `index.html`)

| Quiero… | Buscar |
|---|---|
| Cambiar textos, tiempos o escenas del recorrido | `const TOUR = [` (y `TOUR_END`) |
| Mover las tomas de cámara | `const SHOTS = {`: `target`, `az` (giro), `el` (altura), `dist` |
| Colores de las subunidades | `const COL = {` (y la leyenda `#legend` en el HTML) |
| Velocidad del motor | `turnsPerSecond` (0.12 vueltas/s a 210 mV) |
| Umbral o costo del ATP | `DG_ATP`, `C_RING` |
| Más o menos protones | `pool(80, …)` (espacio intermembrana) y `pool(9, …)` (matriz) |
| Brillo o grietas | `UnrealBloomPass(…, 0.55, 0.4, 0.85)` y `gtao.updateGtaoMaterial` |
| Duración o resolución del video | `TOUR_END`; `resize()` (1920×1080) y `FPS` en `render.mjs` |

Después de editar: `npm run capturas` (o `node render.mjs --shots …`) para revisar y `npm run video` para el video.

---

## 3. Problemas conocidos y límites

- **Formas aproximadas.** Son siluetas hechas a mano con proporciones reales, no la estructura atómica. Para la estructura atómica real conviene partir de PDB 6ZPO (bovina, Spikes et al. 2020) con Blender + Molecular Nodes.
- **Desde lejos la bisagra de β se nota poco**; en la toma de la cabeza sí.
- **Velocidad lineal en Δp:** es una simplificación. La cinética real no es lineal.
- **Sin internet**, el `index.html` abierto como archivo no carga three.js. Para clase sin red, usar el MP4.
- **Si el render falla con "Target page… closed"**, otro proceso cerró Chromium (por ejemplo un `pkill`). Basta con volver a correr `node render.mjs`.
