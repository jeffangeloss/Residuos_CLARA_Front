# 📱 Frontend Technical Specifications — Residuos_CLARA_Front

> **Proyecto**: App Web & PWA Mobile-First para Clasificación y Declaración de Residuos Peligrosos (ULima)  
> **Framework**: Next.js (App Router) + React + TypeScript + Tailwind CSS / Vanilla CSS  
> **Diseño**: Figma AI Specification (390 px Mobile-First / 1440 px Desktop)

---

## 🎨 1. Sistema de Diseño y Design Tokens

- **Naranja Institucional**: `#EE7623` (Acento principal, botones primarios).
- **Naranja Claro Destacado**: `#FDF0E6` (Fondo de bloque *"Sobre este residuo"*).
- **Azul Marino**: `#1F3B5B` (Títulos de pantalla y encabezados).
- **Gris Cuerpo**: `#3F4A5A` / **Gris Bordes**: `#E2E6EC` / **Fondo Superficie**: `#F7F8FA`.
- **Peligro**: `#C0392B` (Fondo al 8%: `#FADBD8`).
- **Advertencia**: `#D68910` (Fondo al 8%: `#FCF3CF`).
- **Correcto**: `#1E8449` (Fondo al 8%: `#D4EFDF`).
- **Tipografía**: Inter (Títulos 28/34, Sección 20/28, Etiqueta 14/20, Cuerpo 16/24).
- **Radios**: 10px tarjetas/campos, 8px botones, 999px chips.

---

## 📱 2. Las 7 Pantallas Requeridas

1. **Pantalla 1 — Inicio ("Mis declaraciones")**:
   - Tarjetas métricas: *"Residuos este mes — 12"*, *"Pendientes de recojo — 3"*.
   - Botón principal a todo ancho **"Declarar un residuo"**.
   - Tarjetas de declaraciones recientes y accesos a punto de acopio y guía rápida.

2. **Pantalla 2 — Asistente de 4 Pasos (Captura Mobile-First)**:
   - Stepper: **Actividad $\rightarrow$ Composición $\rightarrow$ Cantidad/Envase $\rightarrow$ Revisión**.
   - Selector dinámico de Dependencia y Laboratorio (32 laboratorios ULima).
   - Insumos convertidos en **fichas eliminables** con autocompletado.
   - Unidad `kg` fija no editable. Cálculo automático con tara.
   - Botón de cámara para adjuntar foto del envase.
   - Switch de contingencia *"No sé qué contiene"*.

3. **Pantalla 3 — Resultado de la Clasificación (Corazón del App)**:
   - Nombre normalizado + Medidor de confianza (Alto/Medio/Bajo).
   - Bloque *"Sobre este residuo"* sobre `#FDF0E6`.
   - Bloque destacado de Incompatibilidad *"No mezclar con"* en rojo.
   - Tabla de valores para la declaración con botones "Copiar fila" y "Copiar todo".
   - Variante de riesgo para residuo no identificado con banda superior en ámbar.

4. **Pantalla 4 — Etiqueta Imprimible (10×15 cm vertical)**:
   - Vista previa con franja naranja "RESIDUO PELIGROSO".
   - Campos subrayados institucionales y código QR en esquina inferior.
   - Pictogramas GHS en rombo (Corrosión, Calavera, Medio Ambiente).
   - Botón "Imprimir" con estilos `@media print` optimizados en blanco y negro.

5. **Pantalla 5 — Punto de Acopio (Verificador de Compatibilidad)**:
   - Selección de residuos con casillas.
   - Panel de veredicto: Verde (Compatibles), Ámbar (Segregar), Rojo (NUNCA juntos + motivo).
   - Matriz 11×11 interactiva desplegable con desplazamiento horizontal en móvil.

6. **Pantalla 6 — Declaración del Período**:
   - Tabla de acumulados con filtros y totalizadores en kg.
   - Botones "Generar Excel oficial" y "Generar formato de traslado".

7. **Pantalla 7 — Panel CSBQR**:
   - Tarjetas de indicador, tabla de escalamientos y gráfico de barras por categoría.
