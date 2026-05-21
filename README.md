# Solution Culture · Sistema de Cotizaciones

Maqueta funcional Vite + React para Solution Culture (paisajismo). Sistema interno de costos y cotizaciones que reemplaza el actual Windows app con una experiencia moderna, rápida y replicable.

> Cliente demo de **AXON** · Mark Trachtman Goldman

---

## 🚀 Cómo correrlo

```bash
npm install
npm run dev
```

Abre http://localhost:5173

```bash
npm run build    # build de producción
npm run preview  # ver el build
```

---

## 🧩 Stack

- **Vite 5** + **React 18** + **React Router 6**
- **Tailwind CSS 3** con paleta custom Solution Culture (verde olivo + azul marino)
- **lucide-react** para iconografía
- **localStorage** para persistencia (cotización en curso + historial)
- Sin backend — todo es mock data + estado local. Listo para conectar a una API real.

---

## 📁 Estructura

```
src/
├── App.jsx                       # Router principal
├── main.jsx
├── index.css                     # Tailwind + estilos globales
├── components/
│   ├── Logo.jsx                  # Flor estilizada SC
│   ├── Layout.jsx                # Sidebar + nav
│   └── ArregloModal.jsx          # Wizard 5 pasos para crear arreglos
├── pages/
│   ├── Home.jsx                  # Dashboard
│   ├── Productos.jsx             # Catálogo (Macetas/Plantas/Sustratos/Acabados)
│   ├── Clientes.jsx
│   ├── CotizacionesList.jsx      # Listado con filtros
│   ├── NuevaCotizacion.jsx       # Flujo principal de creación
│   └── VistaPDF.jsx              # Salida formato Solution Culture
├── context/CotizacionContext.jsx # Estado global + localStorage
├── data/catalog.js               # Mock data extraído del sistema actual
└── utils/calc.js                 # Lógica de cálculo (costo, utilidad, totales, IVA)
```

---

## 🎨 Sistema de diseño

| Token         | Valor      | Uso                                  |
|---------------|------------|--------------------------------------|
| `olive-600`   | `#637735`  | Verde olivo principal (CTAs, brand)  |
| `navy-700`    | `#1e3a5f`  | Azul marino (texto, secundario)      |
| `cream`       | `#faf8f3`  | Background principal                 |
| `Fraunces`    | display    | Headings, números grandes            |
| `Plus Jakarta`| sans       | Body, UI                             |
| `JetBrains`   | mono       | Precios, SKUs                        |

---

## ✨ Funcionalidad clave

### 1. Dashboard (`/`)
KPIs en vivo, cotizaciones recientes, overview del catálogo, sugerencia AXON IA.

### 2. Catálogo (`/productos`)
4 tabs: Macetas, Plantas, Sustratos, Acabados. Búsqueda + filtros. Réplica del modelo de datos del sistema actual (SKU, material, volumen, medida, costo, proveedores).

### 3. Crear cotización (`/cotizaciones/nueva`) — la pieza grande
- **Datos generales** sticky en columna izquierda
- **Espacios** (SALA, COCINA, TERRAZA, etc.) — chips sugeridos + custom
- Cada espacio tiene **arreglos** (combinaciones)
- **Wizard de 5 pasos** para crear un arreglo:
  1. Tipo (maceta+planta / solo planta / maceta existente)
  2. Maceta
  3. Sustratos (con porcentajes que suman 100%)
  4. Planta + acabado opcional
  5. Resumen con cálculo en vivo, cantidad, slider de utilidad
- **Logística** (Transporte + Instalación) con utilidad pre-configurada al 30%
- **Sticky footer** con totales en tiempo real (piezas, logística, subtotal, descuento editable, IVA, total)
- Persistencia automática en `localStorage`

### 4. Vista PDF (`/cotizaciones/:id/pdf`)
Réplica fiel del formato actual de Solution Culture:
- Header con logo + flor decorativa + datos de contacto
- Bloque de cliente con border verde olivo
- Tabla con header verde olivo (ZONA / TIPO / FORMA / MATERIAL / MEDIDA / VEGETACIÓN / P.U. / TOTAL)
- Bloque de totales formato exacto (PIEZAS / LOGÍSTICA / SUBTOTAL / DESCUENTO / IVA / TOTAL)
- Footer azul marino con redes
- **Botón Imprimir** con `@media print` ya configurado

---

## 🧮 Lógica de cálculo

Replica la fórmula del sistema actual:

```
costo_arreglo = maceta + sustratos(con %) + planta + acabado
precio_unitario = costo × (1 + utilidad)         // utilidad default = 95%
total_pieza = precio_unitario × cantidad
total_logistica = monto × (1 + utilidad_log)     // utilidad log = 30%
subtotal = total_piezas + total_logistica
total = (subtotal − descuento) × (1 + IVA)
```

Configurable por arreglo via slider visual.

---

## 🔌 Para conectar a backend

1. Reemplazar `data/catalog.js` por fetch a tu API.
2. En `context/CotizacionContext.jsx`, reemplazar `localStorage` con calls al backend (`POST /cotizaciones`, `PATCH /cotizaciones/:id`, etc).
3. La estructura de datos ya está alineada con un esquema típico (cliente, vendedor, espacios[], arreglos[], extras[]).

---

## 📝 Notas

- La cotización en curso se guarda automáticamente en `localStorage` (key `sc_cotizacion_actual`).
- El historial guardado vive en `sc_cotizaciones_guardadas`.
- Para limpiar el estado: `localStorage.clear()` en consola del navegador.
- Las fotos del sistema actual fueron usadas para fielmente replicar la lógica de productos, proveedores, espacios y formato de salida PDF.

---

**Powered by AXON** · `info@axonb2b.ai`
