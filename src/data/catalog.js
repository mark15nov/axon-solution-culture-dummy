// Datos mock basados en el sistema actual de Solution Culture

export const PROVEEDORES_SEED = [
  { id: 'p1', nombre: 'FABIO', categoria: 'Macetas / Sustratos', contacto: 'Fabio Ramírez', email: 'ventas@fabio.mx', telefono: '55 1234 5678', direccion: 'Naucalpan, Edo. Mex.', leadDias: 7, rating: 4.8 },
  { id: 'p2', nombre: 'FLOR DE LIMA', categoria: 'Macetas barro/cerámica', contacto: 'Lima Alfaro', email: 'pedidos@flordelima.mx', telefono: '55 2233 4455', direccion: 'Texcoco', leadDias: 10, rating: 4.6 },
  { id: 'p3', nombre: 'CERAMICA ROLAND', categoria: 'Macetas plástico', contacto: 'Roland Pérez', email: 'roland@ceramicaroland.com', telefono: '55 8899 7766', direccion: 'CDMX', leadDias: 5, rating: 4.4 },
  { id: 'p4', nombre: 'AGUIAR Y SEIJAS', categoria: 'Macetas premium', contacto: 'Mariana Aguiar', email: 'm.aguiar@aysmx.com', telefono: '55 5544 1100', direccion: 'Polanco, CDMX', leadDias: 14, rating: 4.9 },
  { id: 'p5', nombre: 'Alex Hugo', categoria: 'Plantas / Acabados', contacto: 'Alex Hugo Mtz', email: 'alex@viverohugo.mx', telefono: '55 6677 8899', direccion: 'Xochimilco', leadDias: 3, rating: 4.7 },
  { id: 'p6', nombre: 'Arturo Jardinero', categoria: 'Plantas', contacto: 'Arturo Vargas', email: 'arturo@jardinero.mx', telefono: '55 1199 2244', direccion: 'Cuernavaca', leadDias: 4, rating: 4.5 },
  { id: 'p7', nombre: 'DIMETRIA', categoria: 'Mobiliario / Diseño', contacto: 'Diana Méndez', email: 'hola@dimetria.studio', telefono: '55 3322 1100', direccion: 'Roma Norte', leadDias: 12, rating: 4.3 },
  { id: 'p8', nombre: 'ECOIRRIGACION', categoria: 'Riego', contacto: 'Eco Servicios', email: 'contacto@ecoirrigacion.mx', telefono: '55 7788 9900', direccion: 'CDMX', leadDias: 6, rating: 4.2 },
  { id: 'p9', nombre: 'EN CONCRETO', categoria: 'Macetas concreto', contacto: 'Sergio Acosta', email: 'sergio@enconcreto.mx', telefono: '55 1010 2020', direccion: 'Tlalnepantla', leadDias: 9, rating: 4.4 },
  { id: 'p10', nombre: 'EN SITIO', categoria: 'Instalación', contacto: 'Equipo En Sitio', email: 'obra@ensitio.mx', telefono: '55 5566 4433', direccion: 'CDMX', leadDias: 2, rating: 4.6 },
  { id: 'p11', nombre: 'FLORYPLANT', categoria: 'Plantas', contacto: 'Flora Pliego', email: 'flora@floryplant.mx', telefono: '55 9988 7766', direccion: 'Morelos', leadDias: 5, rating: 4.5 },
];

export const MATERIALES_MACETA = [
  'BARRO', 'CERAMICA', 'CONCRETO', 'FIBRA DE VIDRIO', 
  'METAL', 'PLASTICO RECICLADO', 'PLASTICO', 'TERRAZO'
];

export const VOLUMENES_MACETA = ['CILINDRO', 'PRISMA RECTANGULAR', 'TRIANGULAR', 'ESFERA'];

export const TIPOS_PLANTA = ['ORNAMENTAL', 'COMESTIBLE', 'SINTÉTICA'];

export const MATERIALES_ACABADO = ['HERRERIA', 'METAL', 'ALAMBRE', 'JJJ'];

// Catálogo de MACETAS
export const MACETAS_SEED = [
  { id: 'm728', sku: 728, nombre: 'JARDINERA RECTANGULAR 100X30X30', material: 'FIBRA DE VIDRIO', volumen: 'PRISMA RECTANGULAR', medida: '100x30x30', costo: 1380, proveedores: ['p1', 'p4'], precios: [{ proveedorId: 'p1', costo: 1450 }, { proveedorId: 'p4', costo: 1380 }] },
  { id: 'm727', sku: 727, nombre: 'JARDINERA RECTANGULAR 30X30', material: 'FIBRA DE VIDRIO', volumen: 'PRISMA RECTANGULAR', medida: '30x30', costo: 980, proveedores: ['p1'] },
  { id: 'm726', sku: 726, nombre: 'CILINDRO 40X40 - EXISTENTE', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '40x40', costo: 820, proveedores: ['p1', 'p4'], precios: [{ proveedorId: 'p1', costo: 850 }, { proveedorId: 'p4', costo: 820 }] },
  { id: 'm714', sku: 714, nombre: 'ESFERA 40X50 BARRO AVEGE', material: 'FIBRA DE VIDRIO', volumen: 'ESFERA', medida: '40x50', costo: 1180, proveedores: ['p1'] },
  { id: 'm713', sku: 713, nombre: 'CUENCO 45X30 ACABADO BARRO', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '45x30', costo: 880, proveedores: ['p1', 'p2'], precios: [{ proveedorId: 'p1', costo: 920 }, { proveedorId: 'p2', costo: 880 }] },
  { id: 'm712', sku: 712, nombre: 'BALA 40X60 ACABADO BARRO A', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '40x60', costo: 1335, proveedores: ['p1', 'p4'] },
  { id: 'm711', sku: 711, nombre: 'BALA 60X50 ACABADO BARRO A', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '60x50', costo: 1420, proveedores: ['p1'] },
  { id: 'm710', sku: 710, nombre: 'JARDÍN', material: 'PLASTICO', volumen: 'PRISMA RECTANGULAR', medida: '50x40', costo: 380, proveedores: ['p3'] },
  { id: 'm708', sku: 708, nombre: 'BALA 40X60', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '40x60', costo: 1335, proveedores: ['p1', 'p4'] },
  { id: 'm707', sku: 707, nombre: 'BALA 60X50', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '60x50', costo: 1410, proveedores: ['p1'] },
  { id: 'm706', sku: 706, nombre: 'JARDINERA 60X40X40', material: 'FIBRA DE VIDRIO', volumen: 'PRISMA RECTANGULAR', medida: '60x40x40', costo: 1180, proveedores: ['p1'] },
  { id: 'm702', sku: 702, nombre: 'BOWL 60X25', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '60x25', costo: 720, proveedores: ['p1'] },
  { id: 'm701', sku: 701, nombre: 'CILINDRO 20X20', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '20x20', costo: 168, proveedores: ['p1'] },
  { id: 'm700', sku: 700, nombre: 'BALA 30X40', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '30x40', costo: 560, proveedores: ['p1'] },
  { id: 'm699', sku: 699, nombre: 'BALA 35X50', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '35x50', costo: 720, proveedores: ['p1'] },
  { id: 'm698', sku: 698, nombre: 'BALA 40X70', material: 'FIBRA DE VIDRIO', volumen: 'CILINDRO', medida: '40x70', costo: 1450, proveedores: ['p1'] },
  { id: 'm697', sku: 697, nombre: 'OASIS-JARDIN', material: 'PLASTICO', volumen: 'PRISMA RECTANGULAR', medida: '40x40', costo: 280, proveedores: ['p3'] },
  { id: 'm696', sku: 696, nombre: 'JARDINERA 125X50X50', material: 'FIBRA DE VIDRIO', volumen: 'PRISMA RECTANGULAR', medida: '125x50x50', costo: 2380, proveedores: ['p1'] },
  { id: 'm695', sku: 695, nombre: 'JARDINERA 120X50X50', material: 'FIBRA DE VIDRIO', volumen: 'PRISMA RECTANGULAR', medida: '120x50x50', costo: 2280, proveedores: ['p1'] },
  { id: 'm690', sku: 690, nombre: 'TINAMACE', material: 'BARRO', volumen: 'CILINDRO', medida: '50x40', costo: 480, proveedores: ['p2'] },
  { id: 'm689', sku: 689, nombre: 'TINA BLANCA 40X15', material: 'CERAMICA', volumen: 'PRISMA RECTANGULAR', medida: '40x15', costo: 366, proveedores: ['p2'] },
];

// Catálogo de PLANTAS
export const PLANTAS_SEED = [
  { id: 'pl1', nombre: 'Sansiveria', tipo: 'ORNAMENTAL', tamano: '60', alto: 0.60, ancho: 0.40, costo: 280, proveedores: ['p5', 'p6'], precios: [{ proveedorId: 'p5', costo: 300 }, { proveedorId: 'p6', costo: 280 }] },
  { id: 'pl2', nombre: 'Aralia Shefflera', tipo: 'ORNAMENTAL', tamano: '150', alto: 1.50, ancho: 0.80, costo: 320, proveedores: ['p5', 'p11'], precios: [{ proveedorId: 'p5', costo: 340 }, { proveedorId: 'p11', costo: 320 }] },
  { id: 'pl3', nombre: 'Monstera', tipo: 'ORNAMENTAL', tamano: '40', alto: 0.40, ancho: 0.50, costo: 350, proveedores: ['p5'] },
  { id: 'pl4', nombre: 'Dracena verde', tipo: 'ORNAMENTAL', tamano: '120', alto: 1.20, ancho: 0.40, costo: 230, proveedores: ['p5', 'p11'], precios: [{ proveedorId: 'p5', costo: 250 }, { proveedorId: 'p11', costo: 230 }] },
  { id: 'pl5', nombre: 'Amoena reina', tipo: 'ORNAMENTAL', tamano: '80', alto: 0.80, ancho: 0.40, costo: 450, proveedores: ['p5'] },
  { id: 'pl6', nombre: 'Calathea ornata', tipo: 'ORNAMENTAL', tamano: '30', alto: 0.30, ancho: 0.30, costo: 60, proveedores: ['p5', 'p6'] },
  { id: 'pl7', nombre: 'Xanadú', tipo: 'ORNAMENTAL', tamano: '40', alto: 0.40, ancho: 0.40, costo: 150, proveedores: ['p5'] },
  { id: 'pl8', nombre: 'Hoja elegante', tipo: 'ORNAMENTAL', tamano: '80', alto: 0.80, ancho: 0.50, costo: 350, proveedores: ['p5'] },
  { id: 'pl9', nombre: 'Helecho chivo', tipo: 'ORNAMENTAL', tamano: '40', alto: 0.40, ancho: 0.40, costo: 150, proveedores: ['p5'] },
  { id: 'pl10', nombre: 'Pachira aquatica', tipo: 'ORNAMENTAL', tamano: '50', alto: 0.50, ancho: 0.30, costo: 280, proveedores: ['p5', 'p11'] },
  { id: 'pl11', nombre: 'Abelia', tipo: 'ORNAMENTAL', tamano: '100', alto: 1.00, ancho: 0.50, costo: 150, proveedores: ['p6'] },
  { id: 'pl12', nombre: 'Esfera 20x10', tipo: 'SINTÉTICA', tamano: '20', alto: 0.20, ancho: 0.10, costo: 150, proveedores: ['p6'] },
];

// Catálogo de SUSTRATOS
export const SUSTRATOS_SEED = [
  { id: 's692', sku: 692, nombre: 'CORTEZA DE MADERA', unidades_m3: 28, unidad: 'COSTAL', costo: 185, proveedor: 'p1' },
  { id: 's689', sku: 689, nombre: 'TIERRA M3', unidades_m3: 1, unidad: 'COSTAL', costo: 65, proveedor: 'p5' },
  { id: 's688', sku: 688, nombre: 'TEZONTLE M3', unidades_m3: 1, unidad: 'COSTAL', costo: 75, proveedor: 'p5' },
  { id: 's683', sku: 683, nombre: 'HULE', unidades_m3: 60, unidad: 'BOLSA 2KG', costo: 100, proveedor: 'p1' },
  { id: 's682', sku: 682, nombre: 'TEZONTLE', unidades_m3: 28, unidad: 'COSTAL', costo: 75, proveedor: 'p1' },
  { id: 's681', sku: 681, nombre: 'TIERRA', unidades_m3: 13, unidad: 'COSTAL', costo: 65, proveedor: 'p1' },
];

// Catálogo de ACABADOS
export const ACABADOS_SEED = [
  { id: 'a709', sku: 709, nombre: 'PEDESTAL JARDINERA', material: 'HERRERIA', alto: 0.30, ancho: 0.30, costo: 350, proveedores: ['p5'] },
  { id: 'a704', sku: 704, nombre: 'UIJI', material: 'JJJ', alto: 0.20, ancho: 0.20, costo: 180, proveedores: ['p5'] },
  { id: 'a703', sku: 703, nombre: 'PEDESTAL CURVO / METAL / NEGRO', material: 'METAL', alto: 0.40, ancho: 0.40, costo: 350, proveedores: ['p5', 'p9'] },
  { id: 'a686', sku: 686, nombre: 'CANASTA', material: 'ALAMBRE', alto: 0.30, ancho: 0.40, costo: 220, proveedores: ['p5'] },
];

// CLIENTES
export const CLIENTES_SEED = [
  { id: 'c1', nombre_comercial: 'ITALIANNIS', razon_social: 'ALSEA', tipo: 'MORAL', rfc: 'ALS960101AB1', creacion: '2023-05-11', contacto: 'Mariana López', email: 'compras@italiannis.mx', telefono: '55 4477 8899', direccion: 'Av. Coyoacán 1456, Del Valle, CDMX', credito_dias: 30, segmento: 'Restaurantes' },
  { id: 'c2', nombre_comercial: 'BGV', razon_social: 'BGV Contract Interior S.', tipo: 'MORAL', rfc: 'BCI170817562', creacion: '2024-02-08', contacto: 'Berta Guerrero', email: 'b.guerrero@bgv.mx', telefono: '55 5566 7700', direccion: 'Polanco, CDMX', credito_dias: 45, segmento: 'Despacho de diseño' },
  { id: 'c3', nombre_comercial: 'CONTRACT workplaces', razon_social: 'CONTRACT workplaces', tipo: 'MORAL', rfc: 'CWP200601XX1', creacion: '2024-11-19', contacto: 'Jorge Sandoval', email: 'jsandoval@contractmx.com', telefono: '55 1199 8800', direccion: 'Santa Fe, CDMX', credito_dias: 30, segmento: 'Corporativo' },
  { id: 'c4', nombre_comercial: 'FONYOU', razon_social: 'FONYOU TELECOM S.', tipo: 'MORAL', rfc: 'FTS150422DJ3', creacion: '2023-01-13', contacto: 'Adriana Ruiz', email: 'a.ruiz@fonyou.mx', telefono: '55 8800 1122', direccion: 'Reforma, CDMX', credito_dias: 60, segmento: 'Telecomunicaciones' },
  { id: 'c5', nombre_comercial: 'HUACAL ESTUDIO', razon_social: 'HUACAL ESTUDIO', tipo: 'MORAL', rfc: 'HUE190101NN0', creacion: '2024-11-19', contacto: 'Pablo Huacal', email: 'p.huacal@huacal.mx', telefono: '55 6633 2244', direccion: 'Roma Norte, CDMX', credito_dias: 30, segmento: 'Despacho de diseño' },
  { id: 'c6', nombre_comercial: 'KARLA ZABLUDOWSKY', razon_social: 'KARLA ZABLUDOWSKY', tipo: 'FISICA', rfc: 'ZAKA850101NA1', creacion: '2024-04-14', contacto: 'Karla Zabludowsky', email: 'karla@kz.mx', telefono: '55 1010 4321', direccion: 'Lomas de Chapultepec, CDMX', credito_dias: 0, segmento: 'Residencial' },
  { id: 'c7', nombre_comercial: 'KUMARU', razon_social: 'KUMARU INTERIORES', tipo: 'MORAL', rfc: 'KIN180323NP3', creacion: '2024-03-13', contacto: 'Kumar Iñesta', email: 'k@kumaru.mx', telefono: '55 7766 3322', direccion: 'Condesa, CDMX', credito_dias: 30, segmento: 'Despacho de diseño' },
  { id: 'c8', nombre_comercial: 'MOLET', razon_social: 'MLT TALLER Y ESTUDIO', tipo: 'MORAL', rfc: 'MTE190412MZ3', creacion: '2024-01-14', contacto: 'Marcos Olet', email: 'molet@mlt.mx', telefono: '55 4422 1100', direccion: 'San Ángel, CDMX', credito_dias: 30, segmento: 'Despacho de diseño' },
  { id: 'c9', nombre_comercial: 'PSYOP', razon_social: 'PSYOP', tipo: 'FISICA', rfc: 'PSY150301NA1', creacion: '2024-05-19', contacto: 'Pamela Sosa', email: 'p.sosa@psyop.mx', telefono: '55 9988 1144', direccion: 'Nápoles, CDMX', credito_dias: 0, segmento: 'Producción' },
  { id: 'c10', nombre_comercial: 'WEWORK MEXICO', razon_social: 'WEWORK MEXICO, S. DE R.L DE C.V.', tipo: 'MORAL', rfc: 'AAS150925V88', creacion: '2024-01-13', contacto: 'Daniela Núñez', email: 'd.nunez@wework.com', telefono: '55 5599 6677', direccion: 'Insurgentes Sur, CDMX', credito_dias: 60, segmento: 'Coworking' },
  { id: 'c11', nombre_comercial: 'TOKS', razon_social: 'RESTAURANTES TOKS', tipo: 'MORAL', rfc: 'RTO840921RE4', creacion: '2024-01-13', contacto: 'Rodrigo Toks', email: 'r.toks@toks.mx', telefono: '55 1100 7766', direccion: 'Periférico Sur, CDMX', credito_dias: 30, segmento: 'Restaurantes' },
];

export const VENDEDORES = [
  { id: 'v1', nombre: 'Shelly' },
  { id: 'v2', nombre: 'Roberto Méndez' },
  { id: 'v3', nombre: 'Ana Sofía Pérez' },
];

// Cotizaciones de ejemplo (historia) — datos completos editables y aprobables.
// Misma forma que las cotizaciones locales: cliente como ID, espacios + arreglos
// con proveedor elegido, extras, descuento e IVA.
export const COTIZACIONES_HISTORIAL_SEED = [
  // ────────────── BORRADOR — listo para editar y enviar ──────────────
  {
    id: 3574, numero: 3574, cliente: 'c1',
    proyecto: 'ITALIANNIS Coyoacán — propuesta nueva',
    direccion: 'Av. Coyoacán 1456, Del Valle, CDMX',
    vencimiento: '2026-05-20',
    observaciones: 'Pendiente confirmar paleta verde tropical con cliente.',
    estado: 'borrador', vendedor: 'Shelly',
    creacion: '2026-04-20', fechaGuardado: '2026-04-20T10:00:00.000Z',
    descuento: 0, iva: 16, monto: 1532.99,
    espacios: [
      {
        id: 'esp_3574_1', nombre: 'ENTRADA',
        arreglos: [
          { id: 'arr_3574_1', tipo: 'maceta_planta', macetaId: 'm713', plantaId: 'pl3',
            proveedorMacetaId: 'p2', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 70 }, { id: 's682', porcentaje: 30 }],
            cantidad: 1, utilidad: 0.95 },
        ],
      },
    ],
    extras: [{ id: 'ex_3574_1', descripcion: 'Transporte', monto: 350, utilidad: 0.30 }],
  },

  // ────────────── ENVIADAS — esperando aprobación ──────────────
  {
    id: 3547, numero: 3547, cliente: 'c1',
    proyecto: 'ITALIANNIS Pedregal — reposición tras evento',
    direccion: 'Periférico Sur 4690, Pedregal, CDMX',
    vencimiento: '2025-08-31',
    observaciones: 'Reposición tras evento corporativo.',
    estado: 'enviada', vendedor: 'Shelly',
    creacion: '2025-07-31', fechaGuardado: '2025-07-31T09:00:00.000Z',
    descuento: 0, iva: 16, monto: 3632.08,
    espacios: [
      {
        id: 'esp_3547_1', nombre: 'TERRAZA',
        arreglos: [
          { id: 'arr_3547_1', tipo: 'maceta_planta', macetaId: 'm706', plantaId: 'pl4',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p11',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's688', porcentaje: 40 }],
            cantidad: 2, utilidad: 0.95 },
        ],
      },
    ],
    extras: [{ id: 'ex_3547_1', descripcion: 'Transporte', monto: 800, utilidad: 0.30 }],
  },
  {
    id: 3543, numero: 3543, cliente: 'c1',
    proyecto: 'ITALIANNIS Santa Fe — vegetación interior',
    direccion: 'Av. Vasco de Quiroga 3800, Santa Fe',
    vencimiento: '2024-12-31',
    observaciones: 'Cliente solicita esfera barro y plantas tropicales.',
    estado: 'enviada', vendedor: 'Shelly',
    creacion: '2024-11-29', fechaGuardado: '2024-11-29T14:00:00.000Z',
    descuento: 0, iva: 16, monto: 36539.80,
    espacios: [
      {
        id: 'esp_3543_1', nombre: 'LOBBY',
        arreglos: [
          { id: 'arr_3543_1', tipo: 'maceta_planta', macetaId: 'm714', plantaId: 'pl5',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 6, utilidad: 0.95 },
          { id: 'arr_3543_2', tipo: 'maceta_planta', macetaId: 'm701', plantaId: 'pl6',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p6',
            sustratos: [{ id: 's681', porcentaje: 80 }, { id: 's688', porcentaje: 20 }],
            cantidad: 12, utilidad: 0.95 },
        ],
      },
      {
        id: 'esp_3543_2', nombre: 'SALA DE JUNTAS',
        arreglos: [
          { id: 'arr_3543_3', tipo: 'maceta_planta', macetaId: 'm702', plantaId: 'pl3',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 70 }, { id: 's682', porcentaje: 30 }],
            cantidad: 4, utilidad: 0.95 },
        ],
      },
    ],
    extras: [
      { id: 'ex_3543_1', descripcion: 'Transporte', monto: 2400, utilidad: 0.30 },
      { id: 'ex_3543_2', descripcion: 'Instalación', monto: 3800, utilidad: 0.30 },
    ],
  },
  {
    id: 3526, numero: 3526, cliente: 'c6',
    proyecto: 'Karla Zabludowsky — terraza residencia',
    direccion: 'Lomas de Chapultepec, CDMX',
    vencimiento: '2024-05-31',
    observaciones: 'Casa con vista, requiere fibra de vidrio resistente al sol.',
    estado: 'enviada', vendedor: 'Ana Sofía Pérez',
    creacion: '2024-05-14', fechaGuardado: '2024-05-14T11:00:00.000Z',
    descuento: 0, iva: 16, monto: 6069.68,
    espacios: [
      {
        id: 'esp_3526_1', nombre: 'TERRAZA',
        arreglos: [
          { id: 'arr_3526_1', tipo: 'maceta_planta', macetaId: 'm727', plantaId: 'pl1',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p6',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's688', porcentaje: 40 }],
            cantidad: 3, utilidad: 0.95 },
        ],
      },
    ],
    extras: [{ id: 'ex_3526_1', descripcion: 'Transporte', monto: 600, utilidad: 0.30 }],
  },

  // ────────────── APROBADAS — con pedido en seguimiento ──────────────
  {
    id: 3546, numero: 3546, cliente: 'c1',
    proyecto: 'Italiannis Antara — relamping verde',
    direccion: 'C.C. Antara Polanco, CDMX',
    vencimiento: '2025-07-15',
    observaciones: 'Entrega nocturna 22:00 - 06:00.',
    estado: 'aprobada', vendedor: 'Shelly',
    creacion: '2025-06-02', fechaGuardado: '2025-06-02T10:00:00.000Z',
    descuento: 5, iva: 16, monto: 38245.26,
    espacios: [
      {
        id: 'esp_3546_1', nombre: 'TERRAZA EXTERIOR',
        arreglos: [
          { id: 'arr_3546_1', tipo: 'maceta_planta', macetaId: 'm728', plantaId: 'pl2',
            proveedorMacetaId: 'p4', proveedorPlantaId: 'p11',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 8, utilidad: 0.95 },
          { id: 'arr_3546_2', tipo: 'maceta_planta', macetaId: 'm726', plantaId: 'pl1',
            proveedorMacetaId: 'p4', proveedorPlantaId: 'p6',
            sustratos: [{ id: 's681', porcentaje: 50 }, { id: 's688', porcentaje: 50 }],
            cantidad: 12, utilidad: 0.95 },
        ],
      },
      {
        id: 'esp_3546_2', nombre: 'ENTRADA',
        arreglos: [
          { id: 'arr_3546_3', tipo: 'maceta_planta', macetaId: 'm713', plantaId: 'pl3',
            proveedorMacetaId: 'p2', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 4, utilidad: 0.95 },
        ],
      },
    ],
    extras: [
      { id: 'ex_3546_1', descripcion: 'Transporte', monto: 3500, utilidad: 0.30 },
      { id: 'ex_3546_2', descripcion: 'Instalación', monto: 5800, utilidad: 0.30 },
    ],
  },
  {
    id: 3545, numero: 3545, cliente: 'c1',
    proyecto: 'Italiannis Coyoacán — renovación primavera',
    direccion: 'Av. Coyoacán 1456, Del Valle, CDMX',
    vencimiento: '2025-04-01',
    observaciones: 'Cambio de estación, paleta más cálida.',
    estado: 'aprobada', vendedor: 'Shelly',
    creacion: '2025-03-21', fechaGuardado: '2025-03-21T09:00:00.000Z',
    descuento: 0, iva: 16, monto: 41453.86,
    espacios: [
      {
        id: 'esp_3545_1', nombre: 'COMEDOR PRINCIPAL',
        arreglos: [
          { id: 'arr_3545_1', tipo: 'maceta_planta', macetaId: 'm696', plantaId: 'pl5',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 4, utilidad: 0.95 },
          { id: 'arr_3545_2', tipo: 'maceta_planta', macetaId: 'm713', plantaId: 'pl8',
            proveedorMacetaId: 'p2', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 70 }, { id: 's682', porcentaje: 30 }],
            cantidad: 6, utilidad: 0.95 },
        ],
      },
    ],
    extras: [
      { id: 'ex_3545_1', descripcion: 'Transporte', monto: 2200, utilidad: 0.30 },
      { id: 'ex_3545_2', descripcion: 'Instalación', monto: 4500, utilidad: 0.30 },
    ],
  },
  {
    id: 3537, numero: 3537, cliente: 'c5',
    proyecto: 'Casa Roma — terraza verde',
    direccion: 'Roma Norte, CDMX',
    vencimiento: '2024-12-15',
    observaciones: 'Casa de diseño, terminados premium.',
    estado: 'aprobada', vendedor: 'Shelly',
    creacion: '2024-11-20', fechaGuardado: '2024-11-20T16:00:00.000Z',
    descuento: 0, iva: 16, monto: 19908.47,
    espacios: [
      {
        id: 'esp_3537_1', nombre: 'TERRAZA',
        arreglos: [
          { id: 'arr_3537_1', tipo: 'maceta_planta', macetaId: 'm695', plantaId: 'pl4',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p11',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 3, utilidad: 0.95 },
          { id: 'arr_3537_2', tipo: 'maceta_planta', macetaId: 'm699', plantaId: 'pl9',
            acabadoId: 'a703', proveedorMacetaId: 'p1', proveedorPlantaId: 'p5', proveedorAcabadoId: 'p9',
            sustratos: [{ id: 's681', porcentaje: 70 }, { id: 's682', porcentaje: 30 }],
            cantidad: 6, utilidad: 0.95 },
        ],
      },
    ],
    extras: [
      { id: 'ex_3537_1', descripcion: 'Transporte', monto: 1500, utilidad: 0.30 },
      { id: 'ex_3537_2', descripcion: 'Instalación', monto: 1700, utilidad: 0.30 },
    ],
  },
  {
    id: 3534, numero: 3534, cliente: 'c5',
    proyecto: 'Huacal — proyecto residencial Polanco',
    direccion: 'Polanco, CDMX',
    vencimiento: '2024-11-23',
    observaciones: 'Proyecto grande, entrega coordinada.',
    estado: 'aprobada', vendedor: 'Roberto Méndez',
    creacion: '2024-11-19', fechaGuardado: '2024-11-19T08:00:00.000Z',
    descuento: 3, iva: 16, monto: 136934.54,
    espacios: [
      {
        id: 'esp_3534_1', nombre: 'JARDÍN PRINCIPAL',
        arreglos: [
          { id: 'arr_3534_1', tipo: 'maceta_planta', macetaId: 'm728', plantaId: 'pl2',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p11',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 14, utilidad: 0.95 },
          { id: 'arr_3534_2', tipo: 'maceta_planta', macetaId: 'm696', plantaId: 'pl4',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p11',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 8, utilidad: 0.95 },
        ],
      },
      {
        id: 'esp_3534_2', nombre: 'PATIO INTERIOR',
        arreglos: [
          { id: 'arr_3534_3', tipo: 'maceta_planta', macetaId: 'm713', plantaId: 'pl3',
            proveedorMacetaId: 'p2', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 70 }, { id: 's682', porcentaje: 30 }],
            cantidad: 10, utilidad: 0.95 },
        ],
      },
    ],
    extras: [
      { id: 'ex_3534_1', descripcion: 'Transporte', monto: 6500, utilidad: 0.30 },
      { id: 'ex_3534_2', descripcion: 'Instalación', monto: 12000, utilidad: 0.30 },
    ],
  },
  {
    id: 3522, numero: 3522, cliente: 'c2',
    proyecto: 'BGV — corporativo Insurgentes',
    direccion: 'Insurgentes Sur, CDMX',
    vencimiento: '2024-03-30',
    observaciones: 'Proyecto integral lobby + 5 pisos.',
    estado: 'aprobada', vendedor: 'Shelly',
    creacion: '2024-02-08', fechaGuardado: '2024-02-08T10:00:00.000Z',
    descuento: 0, iva: 16, monto: 362460.60,
    espacios: [
      {
        id: 'esp_3522_1', nombre: 'LOBBY',
        arreglos: [
          { id: 'arr_3522_1', tipo: 'maceta_planta', macetaId: 'm728', plantaId: 'pl2',
            proveedorMacetaId: 'p4', proveedorPlantaId: 'p11',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 24, utilidad: 0.95 },
          { id: 'arr_3522_2', tipo: 'maceta_planta', macetaId: 'm696', plantaId: 'pl5',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 60 }, { id: 's682', porcentaje: 40 }],
            cantidad: 12, utilidad: 0.95 },
        ],
      },
      {
        id: 'esp_3522_2', nombre: 'PISO EJECUTIVO',
        arreglos: [
          { id: 'arr_3522_3', tipo: 'maceta_planta', macetaId: 'm713', plantaId: 'pl3',
            proveedorMacetaId: 'p2', proveedorPlantaId: 'p5',
            sustratos: [{ id: 's681', porcentaje: 70 }, { id: 's682', porcentaje: 30 }],
            cantidad: 18, utilidad: 0.95 },
          { id: 'arr_3522_4', tipo: 'maceta_planta', macetaId: 'm701', plantaId: 'pl6',
            proveedorMacetaId: 'p1', proveedorPlantaId: 'p6',
            sustratos: [{ id: 's681', porcentaje: 80 }, { id: 's688', porcentaje: 20 }],
            cantidad: 36, utilidad: 0.95 },
        ],
      },
    ],
    extras: [
      { id: 'ex_3522_1', descripcion: 'Transporte', monto: 18000, utilidad: 0.30 },
      { id: 'ex_3522_2', descripcion: 'Instalación', monto: 22000, utilidad: 0.30 },
      { id: 'ex_3522_3', descripcion: 'Riego automatizado', monto: 38000, utilidad: 0.30 },
    ],
  },
];

// Helpers obsoletos: usar useData() del DataContext en su lugar.
// Conservados con _SEED como respaldo para fallback puntual si fuera necesario.

// Estados posibles de un pedido y de cada subpedido a proveedor
export const ESTADOS_PEDIDO = ['recibido', 'en_proveedor', 'en_transito', 'instalacion', 'entregado'];
export const ESTADOS_SUBPEDIDO = ['pendiente', 'enviado', 'aceptado', 'en_produccion', 'listo', 'entregado'];

// Seed de pedidos activos. Cada pedido nace de una cotización aprobada y
// contiene subpedidos por proveedor (lo que automatizamos al aceptar).
export const PEDIDOS_SEED = [
  {
    id: 'ped_3546',
    cotizacionId: 3546,
    cliente: 'ITALIANNIS',
    proyecto: 'Italiannis Antara — relamping verde',
    monto: 38245.26,
    fechaAceptacion: '2025-06-04',
    fechaEntregaCompromiso: '2025-07-15',
    estado: 'en_transito',
    progreso: 65,
    responsable: 'Shelly',
    direccion: 'Antara Polanco, CDMX',
    subpedidos: [
      { proveedorId: 'p1', items: '12 macetas fibra de vidrio', monto: 14400, estado: 'listo', enviado: '2025-06-04', actualizado: '2025-06-22' },
      { proveedorId: 'p5', items: '24 plantas ornamentales', monto: 7200, estado: 'en_produccion', enviado: '2025-06-04', actualizado: '2025-06-25' },
      { proveedorId: 'p10', items: 'Instalación in situ', monto: 9800, estado: 'aceptado', enviado: '2025-06-04', actualizado: '2025-06-05' },
    ],
  },
  {
    id: 'ped_3537',
    cotizacionId: 3537,
    cliente: 'HUACAL ESTUDIO',
    proyecto: 'Casa Roma — terraza verde',
    monto: 19908.47,
    fechaAceptacion: '2024-11-22',
    fechaEntregaCompromiso: '2024-12-15',
    estado: 'instalacion',
    progreso: 85,
    responsable: 'Shelly',
    direccion: 'Roma Norte, CDMX',
    subpedidos: [
      { proveedorId: 'p1', items: '6 jardineras grandes', monto: 8800, estado: 'entregado', enviado: '2024-11-22', actualizado: '2024-12-02' },
      { proveedorId: 'p5', items: '18 plantas y acabados', monto: 4900, estado: 'entregado', enviado: '2024-11-22', actualizado: '2024-12-04' },
      { proveedorId: 'p10', items: 'Instalación + riego', monto: 3200, estado: 'aceptado', enviado: '2024-11-22', actualizado: '2024-12-10' },
    ],
  },
  {
    id: 'ped_3522',
    cotizacionId: 3522,
    cliente: 'BGV',
    proyecto: 'BGV — corporativo Insurgentes',
    monto: 362460.60,
    fechaAceptacion: '2024-02-10',
    fechaEntregaCompromiso: '2024-03-30',
    estado: 'entregado',
    progreso: 100,
    responsable: 'Shelly',
    direccion: 'Insurgentes Sur, CDMX',
    subpedidos: [
      { proveedorId: 'p1', items: 'Macetas premium x 80', monto: 145000, estado: 'entregado', enviado: '2024-02-10', actualizado: '2024-03-15' },
      { proveedorId: 'p5', items: 'Plantas ornamentales x 240', monto: 84000, estado: 'entregado', enviado: '2024-02-10', actualizado: '2024-03-20' },
      { proveedorId: 'p8', items: 'Sistema de riego', monto: 38000, estado: 'entregado', enviado: '2024-02-10', actualizado: '2024-03-25' },
      { proveedorId: 'p10', items: 'Instalación', monto: 22000, estado: 'entregado', enviado: '2024-02-10', actualizado: '2024-03-28' },
    ],
  },
];
