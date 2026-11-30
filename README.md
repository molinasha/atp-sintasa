# ATP sintasa

Animación molecular de la **ATP sintasa mitocondrial**: el motor de la membrana interna que usa el flujo de protones (H⁺) para fabricar ATP. Una **página interactiva** y un **video de 70 s** salen del mismo código, con los mismos números.

![Vista general de la ATP sintasa en la membrana interna](img/vista_general.jpg)

| Pieza | Qué es | Dónde |
|---|---|---|
| **Página interactiva** | Recorrido guiado de 8 escenas; puedes girar la cámara, cambiar Δp y abrir o cerrar el corte de la membrana | [`index.html`](index.html) |
| **Video** | El recorrido guiado en 1920×1080, 30 fps, 70 s (≈51 MB) | [`video/atp_sintasa.mp4`](video/atp_sintasa.mp4) |
| **Cómo se hizo** | Decisiones, números del modelo y dónde tocar el código | [`COMO_SE_HIZO.md`](COMO_SE_HIZO.md) |

## Lo que cuenta la animación

1. **Dos motores unidos por un eje.** F₀ está en la membrana: un anillo de 8 subunidades c junto a la subunidad a. F₁ es la cabeza α₃β₃, que sobresale hacia la matriz. Los une el eje γ (con ε), y el tallo b + OSCP sujeta la cabeza para que no gire.
2. **Los H⁺ hacen girar el anillo.** Hay más H⁺ en el espacio intermembrana que en la matriz. Cada H⁺ entra por un semicanal de la subunidad a, se queda en una subunidad c durante casi una vuelta y sale por el otro semicanal hacia la matriz.
3. **El eje γ deforma la cabeza.** Al girar, γ va cambiando la forma de los tres sitios β, que pasan por abierto (O), flojo (L) y apretado (T). En L se unen ADP + Pi, en T se forma el ATP y en O se suelta. Es el mecanismo de cambio de unión de Boyer.
4. **El balance.** Por cada vuelta pasan 8 H⁺ y se forman 3 ATP, es decir 8/3 ≈ 2.67 H⁺ por ATP.
5. **Puede ir al revés.** Formar un ATP cuesta ≈ 50 kJ/mol. Si la fuerza protón-motriz baja de **≈ 194 mV**, a los H⁺ ya no les alcanza la energía: la enzima gira al revés, hidroliza ATP y bombea H⁺. En la página se ve moviendo el deslizador de Δp.

![El eje γ girando dentro de la cabeza α₃β₃](img/cabeza_gamma.jpg)

## Ver la página

- **Abrir `index.html` con doble clic.** Carga three.js desde jsDelivr, así que necesita internet. Sin red, usa el video.
- Controles:
  - arrastrar: girar la cámara (y salir del recorrido guiado);
  - rueda: acercar o alejar;
  - deslizador o flechas: cambiar Δp (120–240 mV);
  - barra espaciadora: pausa;
  - **Corte frontal**: abrir o cerrar la cuña de la membrana y el α del frente;
  - **Recorrido guiado**: volver a empezar.

## Regenerar el video

Requisitos: Node.js, ffmpeg y un Chromium con GPU (el que instala Playwright sirve).

```bash
npm install                       # three.js 0.170 y playwright-core
npx playwright install chromium   # si no tienes un Chromium de Playwright
npm run capturas                  # PNG de prueba en shots/ (segundos 4, 14, 30 y 56)
npm run video                     # video completo → out/atp_sintasa.mp4 (CRF 18)
# versión ligera, como la de video/:
ffmpeg -y -i out/atp_sintasa.mp4 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart video/atp_sintasa.mp4
```

`render.mjs` sirve la carpeta en `localhost`. Ahí la página usa la copia local de three.js (`node_modules/three`) y entra en **modo video** con `?video`: sin botones, a 1920×1080 y con el tiempo controlado cuadro a cuadro por `window.renderFrame(n)`. Por eso el resultado es determinista: cada render sale igual.

## Límites

- **Formas aproximadas.** Las subunidades son siluetas con proporciones reales, no la estructura atómica (para eso, PDB 6ZPO).
- **Velocidad lineal en Δp.** Es una simplificación; la cinética real no es lineal. Además el giro va muy lento a propósito: 0.12 vueltas/s a 210 mV, cuando la enzima real da ~100 vueltas/s.
- **La bisagra de β** se nota poco desde lejos; en la toma de la cabeza sí.

## Referencias

- Boyer, P. D. (1997). The ATP synthase—a splendid molecular machine. *Annual Review of Biochemistry*, 66, 717–749.
- Watt, I. N., Montgomery, M. G., Runswick, M. J., Leslie, A. G. W. y Walker, J. E. (2010). Bioenergetic cost of making an adenosine triphosphate molecule in animal mitochondria. *PNAS*, 107(39), 16823–16827.
- Spikes, T. E., Montgomery, M. G. y Walker, J. E. (2020). Structure of the dimeric ATP synthase from bovine mitochondria. *PNAS*, 117(38), 23519–23526.

---

Rodrigo Molina · 2026
