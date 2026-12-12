export interface SlideMeta {
  id: number;
  eyebrow: string;
  title: string;
  shortTitle: string;
  speakerNotes: string;
}

export function resolveAssetUrl(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const rawBase =
    (typeof import.meta !== 'undefined'
      ? (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL
      : undefined) ?? './';

  if ((rawBase === './' || rawBase === '.') && typeof document !== 'undefined') {
    const bundleScript = document.querySelector<HTMLScriptElement>('script[type="module"][src*="assets/"]');
    if (bundleScript?.src) {
      const assetsIdx = bundleScript.src.lastIndexOf('/assets/');
      if (assetsIdx !== -1) {
        return `${bundleScript.src.slice(0, assetsIdx + 1)}${cleanPath}`;
      }
    }
  }

  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${base}${cleanPath}`;
}

export const IMAGES = {
  portada: resolveAssetUrl('assets/images/portada_eolica_1796937649233.jpg'),
  tecnico: resolveAssetUrl('assets/images/tecnico_altura_1796937649294.jpg'),
  dron: resolveAssetUrl('assets/images/dron_pala_1796937649390.jpg'),
  cierre: resolveAssetUrl('assets/aistudio/Gemini_Generated_Image_7ap2k67ap2k67ap2_8ad2522c.jpeg'),
  logo: resolveAssetUrl('assets/aistudio/Logotipo_moderno_VENTARA_con_emblema_a_reo_b6a5ed49.png'),
  emblema: resolveAssetUrl('assets/aistudio/Logotipo_moderno_VENTARA_con_emblema_a_reo__2__69ceff77.png'),
  dronVideo: resolveAssetUrl('assets/aistudio/gemini_generated_video_aa3a0535_188581c8.mp4'),
} as const;

export const SLIDES_META: SlideMeta[] = [
  {
    id: 1,
    eyebrow: 'Sector Energético',
    title: 'Ventara',
    shortTitle: 'Portada',
    speakerNotes:
      'Buenos días. Presentamos Ventara, un caso práctico de Business Model Canvas centrado en el mantenimiento predictivo de parques eólicos en Castilla y León mediante drones, termografía infrarroja e inteligencia artificial.',
  },
  {
    id: 2,
    eyebrow: 'Contexto del sector en Castilla y León',
    title: 'Liderazgo eólico con parques que superan 15–20 años',
    shortTitle: 'Contexto del sector',
    speakerNotes:
      'Castilla y León supera los 260 parques eólicos y ronda los 7.000 MW de potencia instalada. La antigüedad de muchos parques aumenta la fatiga estructural en las palas y exige inspecciones más precisas o procesos de repotenciación.',
  },
  {
    id: 3,
    eyebrow: 'Problemática actual',
    title: 'La inspección tradicional es lenta, costosa y arriesgada',
    shortTitle: 'El problema',
    speakerNotes:
      'La inspección convencional obliga a parar el aerogenerador horas o días y requiere trabajos en altura por descuelgue a más de 80 o 100 metros. Además, esperar a una avería correctiva multiplica el coste de reparación y la pérdida energética.',
  },
  {
    id: 4,
    eyebrow: 'Nuestra solución tecnológica',
    title: 'Drones RGB + Termografía IR + Visión Artificial',
    shortTitle: 'La solución',
    speakerNotes:
      'Combinamos drones equipados con cámaras ópticas de ultra alta resolución y sensores térmicos junto a algoritmos de visión artificial. En seis pasos ágiles pasamos del vuelo en parque a un informe georreferenciado validado por un técnico.',
  },
  {
    id: 5,
    eyebrow: 'Ventajas competitivas',
    title: 'Parada mínima, cero trabajos en altura y respuesta ágil',
    shortTitle: 'Ventajas clave',
    speakerNotes:
      'Reducimos la parada por unidad de días a menos de 45 minutos, garantizamos tiempos de respuesta inferiores a 48 horas en Castilla y León y eliminamos por completo el trabajo en altura para nuestros técnicos.',
  },
  {
    id: 6,
    eyebrow: 'Visión global del modelo',
    title: 'Business Model Canvas · Los 9 bloques',
    shortTitle: 'Canvas completo',
    speakerNotes:
      'En esta vista general observamos los nueve bloques del Business Model Canvas de Ventara. La propuesta de valor ocupa el centro, conectando a la derecha mercado e ingresos y a la izquierda recursos, alianzas y costes.',
  },
  {
    id: 7,
    eyebrow: 'Canvas · Bloque externo (Mercado)',
    title: 'Segmentos, relación, canales y fuentes de ingresos',
    shortTitle: 'Canvas: lado derecho',
    speakerNotes:
      'Nos enfocamos en parques pequeños y medianos, empresas O&M multimarca, comunidades energéticas y parques veteranos. La monetización combina suscripciones anuales recurrentes con inspecciones puntuales, informes certificados y formación.',
  },
  {
    id: 8,
    eyebrow: 'Canvas · Bloque interno (Operaciones)',
    title: 'Recursos, actividades, socios y estructura de costes',
    shortTitle: 'Canvas: lado izquierdo',
    speakerNotes:
      'Nuestra operativa se apoya en flota de drones RGB y térmicos, software de IA propio, pilotos certificados por AESA y centros tecnológicos como CARTIF y CIDAUT. Equilibramos inversión inicial en equipos con costes cloud, seguros RC y personal.',
  },
  {
    id: 9,
    eyebrow: 'Metodologías aplicadas',
    title: 'Cinco enfoques para diseñar y validar el modelo',
    shortTitle: 'Metodologías',
    speakerNotes:
      'Aplicamos Design Thinking con entrevistas en campo, Lean Startup con un MVP medible, Blue Ocean Strategy para evitar la guerra de precios, Scrum en tres sprints de dos semanas y Six Thinking Hats para fijar tarifas y nuevas líneas.',
  },
  {
    id: 10,
    eyebrow: 'Planificación · Estimación académica',
    title: 'Diagrama de Gantt en 19 semanas',
    shortTitle: 'Diagrama de Gantt',
    speakerNotes:
      'El cronograma abarca 19 semanas desde la identificación de la idea hasta el cierre y lanzamiento, incluyendo tres sprints de dos semanas en la etapa de desarrollo.',
  },
  {
    id: 11,
    eyebrow: 'Gestión de riesgos',
    title: 'Cuatro riesgos críticos y su plan de mitigación',
    shortTitle: 'Riesgos y mitigación',
    speakerNotes:
      'Mitigamos las restricciones aeronáuticas operando bajo registro AESA con permisos anticipados, los falsos positivos de IA mediante revisión técnica obligatoria, la meteorología adversa con ventanas amplias y la competencia OEM enfocándonos en parques multimarca.',
  },
  {
    id: 12,
    eyebrow: 'Conclusiones y cierre',
    title: 'Tres claves de Ventara',
    shortTitle: 'Conclusiones y cierre',
    speakerNotes:
      'En conclusión, Ventara plantea un servicio recurrente que reduce riesgo y tiempos de parada, estructurado en los nueve bloques del Canvas. Al tratarse de un caso académico, un despliegue real exigiría validación técnica y económica en campo. Gracias.',
  },
];

export const SECTOR_KPIS = [
  { id: 'parques', value: '+260', label: 'Parques eólicos', detail: 'En funcionamiento en Castilla y León', pct: 86, color: '#00C2CB' },
  { id: 'mw', value: '≈ 7.000 MW', label: 'Potencia instalada', detail: 'Comunidad líder en energía eólica', pct: 78, color: '#9BE564' },
  { id: 'edad', value: '15–20 años', label: 'Antigüedad media', detail: 'Mayor fatiga estructural en palas', pct: 72, color: '#F2A541' },
];

export interface CylProvinceNode {
  name: string;
  x: number;
  y: number;
  color: string;
  highlight?: boolean;
  labelSide?: 'left' | 'right' | 'top' | 'bottom';
}

// Coordenadas geográficas reales (proyección fiel cos 41.7° en viewBox 320x260) de las 9 provincias de Castilla y León
export const CYL_BORDER_POINTS =
  "19.4,69.8 24.7,70.9 27.1,69 32.9,71 33.4,75.6 31.8,77.1 37.6,80.4 35,87.9 38.1,90.3 34.6,88 34.3,91.1 31.8,89.7 29.5,90.7 21.7,100.6 25.6,103.9 24.3,107.8 26.6,109.9 31.8,110 33.5,106.4 39.5,110.6 46.1,108.7 47.6,110.4 46.3,114.2 49.2,115.1 46.4,124.1 47.5,128.2 50.1,130.2 53,128.3 60.5,129.8 66.5,136.1 58.9,147.7 59.7,149.5 55.9,149.5 56.4,151.5 51.1,156.4 59.7,157.6 50.6,156.4 51.2,157.4 48.9,157.3 46.3,159.9 42.2,159.3 35.9,167.3 36.6,169.6 33.7,174.3 27.2,174.7 34.1,187.6 32.7,188 32.5,194.4 34.5,200.9 31.8,207.7 34.1,208.8 34.4,211.5 31.5,215.7 35.1,222 34.4,224.5 30.8,226.7 32.3,230.3 36.5,230.9 38.5,228.7 40,230.6 45.4,228.6 48.1,223.2 56.9,219.3 58.3,216.4 64.1,213.3 73.1,219.7 70.9,222.5 75.7,223.7 77,226.6 80.9,228.1 82.6,224.7 87.2,222.7 87,226.8 89.4,227.8 93.9,223.1 90.5,227 92.8,227.1 97.2,232.6 101.4,234 104.6,233.1 106.8,229.9 111.3,229.1 110.1,236.2 111.8,239.6 118.2,240.2 119,242 128.1,236.6 128.9,240 132,239.3 133.6,235.8 139.8,231.2 140,228.3 142.2,229.3 145.6,227.8 146.2,232.8 147.9,233.8 152.6,232.4 152.4,229.6 154.5,227 153.6,223.6 158.4,225.2 160.2,219 165.6,218.7 165.2,210 167.3,207.8 167.2,203.3 169.6,205.1 174.1,203.6 174.1,198.9 169.2,198.9 174.8,198.6 178.9,191.5 183.7,192.2 185.9,182 188.4,179.1 194.2,176.9 203.1,166.3 208.3,165.4 212.1,161.6 214.3,161.7 213.6,157.5 222.1,158.5 224.6,155.3 232.3,157.5 241.5,153.8 242.7,157.4 245.1,158.7 250.6,157.3 255.3,161.6 257.4,160.9 255.7,163.5 258,164.2 257.1,166.2 260.2,165.3 266.4,172.8 269.8,170.7 271.5,172.9 276.3,170 279.4,170.9 281.7,168.5 285.7,171.9 285.9,166.5 280.9,163.8 280,151.7 282.5,149.8 283.3,145.2 286.8,146.6 287.1,149.6 292,147.9 289,134.3 292.7,134.4 296.1,129.9 298.9,129.7 300.6,125.4 296.5,120.9 298.3,116.3 296.3,108.3 290.2,111.6 287.1,109.2 282.8,108.9 282.9,105.7 280.1,101.2 281.9,99 274.4,99.6 273.7,96.6 265.3,96.2 263,98.4 261.4,97.8 261.3,101 257.9,106.2 249.1,105.3 251.2,98.6 249.7,97 247.6,97.1 246.3,102.6 241.8,105.2 239.8,104.8 239.3,99.7 233.8,99.8 228.8,91.9 230.9,88.5 229.8,81 232.3,80.6 230,78.5 230.3,76.3 232.6,79.6 233.2,74.3 230.6,71.3 231.8,68.4 228.5,67.4 232.5,64.1 231.2,60.4 238.5,60.5 240.1,61.9 243.2,60.6 241.1,59.4 240.8,56.7 236.7,55.9 233,51.6 227.8,52.2 229.1,49.9 227.2,48.8 229.5,42.8 227,45.1 225.5,44.2 224.7,47.2 220.6,43.8 223.7,38.5 230.7,42.1 236.6,39.2 232.4,34.7 226.2,33.4 228.1,32.8 227.2,29.7 228.5,28 226,26.3 228.1,23.2 223.7,22.9 222.4,21 212.6,25.6 203.6,24.3 201.1,22.1 195.1,29.2 190.7,28.9 190.5,32.1 185.5,34.5 183.3,39.1 186.1,42.1 188.6,38.6 191.1,39.2 191.4,40.7 189.6,42.1 187.5,41 188.3,42.9 186.6,42.8 189,45.5 189.8,42.7 191.8,44.1 192,49.2 189.8,50.1 188.2,48.8 187.3,51.4 184.4,52.1 174.7,49.9 172.9,47.5 175.9,45.3 170.7,45.1 169.9,38 164.1,36.9 161.5,32.5 158.4,30.9 153,33.5 150.5,32.4 143.5,33.6 143.7,31.6 137.5,26 138.1,21.5 135.2,18 129.7,22.6 125.6,22 124.2,27.7 121.7,26.8 114.6,29.4 110,28.2 108.9,31.4 104.2,31 103.4,33.4 92.8,30.9 89.1,37 86.9,37.6 78.8,33.6 77.9,30.3 72.2,29.6 71.4,32.8 69.3,33.4 65.1,31.6 64.5,34.3 57.5,30.7 54.1,35.8 51.2,35.6 53.6,39.2 50.6,40.6 40,40.4 35.6,43.3 35.4,41.9 31.6,41 33.3,44.1 30.3,43.9 32,47.5 30.6,50 21.1,56.6 23.3,60.3 21,61 21.7,64.4";

export const CYL_TREVINO_POINTS =
  "244.8,50 249.9,49.5 254.5,51.6 256.7,51.2 257.4,52.6 259,51.8 258.3,54.4 256.4,56.5 258,58.5 261,57.4 261.2,60 255,59.9 253.7,58.2 247.9,58.6 247.1,56.3 242.6,53.4 244.3,49.4";

export interface CylProvincePolygon {
  code: string;
  name: string;
  d: string;
  highlight?: boolean;
}

export const CYL_PROVINCE_POLYGONS: CylProvincePolygon[] = [
  { code: "05", name: "Ávila", d: "M 128.8,165.2 L 136.8,170.2 L 139.4,169.5 L 140.9,166.7 L 144.3,166.3 L 144.8,172.5 L 148.8,174.7 L 150.4,178.9 L 152.6,180 L 152.9,185 L 154.4,186.9 L 153.1,188.5 L 156.4,188.7 L 157.5,192.9 L 159.7,195.2 L 160.3,202.9 L 169,201.6 L 168.1,199.6 L 169.2,198.9 L 174.1,198.9 L 174.1,203.6 L 169.6,205.1 L 167.2,203.3 L 167.3,207.8 L 165.2,210 L 165.9,214.9 L 164.5,217.4 L 165.6,218.7 L 160.2,219 L 158.4,225.2 L 155.9,225.5 L 153.6,223.6 L 154.5,227 L 152.4,229.6 L 152.6,232.4 L 147.9,233.8 L 146.2,232.8 L 145.6,227.8 L 142.2,229.3 L 140,228.3 L 139.8,231.2 L 133.6,235.8 L 133.5,238.2 L 132,239.3 L 128.9,240 L 128.1,236.6 L 122.1,241.3 L 119,242 L 118.2,240.2 L 111.8,239.6 L 110.1,236.2 L 111.3,229.1 L 106.8,229.9 L 104.6,233.1 L 101.4,234 L 97.2,232.6 L 96.6,230.4 L 92.8,227.1 L 90.5,227 L 93.9,223.1 L 92.9,217.9 L 95.9,215.2 L 99.8,214 L 99.1,216.3 L 101.7,217.9 L 102.5,214.9 L 104.9,214.8 L 106.9,207.8 L 101.8,209.5 L 102.2,206.3 L 105.8,206.7 L 109.3,203.8 L 110.2,201.8 L 109.1,200.2 L 118.2,194.1 L 121,190.1 L 120.9,186.2 L 123.5,183.8 L 122.8,180.1 L 124.8,177.1 L 121.8,173.8 L 121.7,170.3 L 123,167.3 Z" },
  { code: "09", name: "Burgos", d: "M 222.4,21 L 223.7,22.9 L 228.1,23.2 L 226,26.3 L 228.5,28 L 227.2,29.7 L 228.1,32.8 L 226.2,33.4 L 232.4,34.7 L 233.4,37.1 L 236.6,39.2 L 234.6,41.4 L 230.7,42.1 L 227.7,40.8 L 228,39.6 L 223.7,38.5 L 220.6,43.8 L 224.7,47.2 L 223.8,46.4 L 225.5,44.2 L 227,45.1 L 229.5,42.8 L 227.2,48.8 L 229.1,49.9 L 227.8,52.2 L 233,51.6 L 236.7,55.9 L 240.8,56.7 L 241.1,59.4 L 243.2,60.6 L 240.1,61.9 L 238.5,60.5 L 231.2,60.4 L 232.5,64.1 L 228.5,67.4 L 231.8,68.4 L 230.6,71.3 L 233.2,74.3 L 232.6,79.6 L 231.5,76.4 L 230.3,76.3 L 230,78.5 L 232.3,80.6 L 229.8,81 L 230.9,88.5 L 228.8,91.9 L 233.8,99.8 L 239.3,99.7 L 240.2,104.3 L 234.7,113.9 L 230.5,114.3 L 226.5,120.6 L 220.6,114.1 L 221,122.3 L 216.8,124.5 L 216.6,127.7 L 214.8,127.9 L 211.3,135 L 207.6,133.4 L 205.3,136.7 L 200.6,136.7 L 197,140.1 L 196.4,144.9 L 194.8,144.2 L 195,138.7 L 193,139.6 L 193.9,142.4 L 191.9,142.7 L 188.2,137.7 L 180.7,132.8 L 181.2,127.7 L 178.5,124.8 L 180.6,120.8 L 177.8,117.9 L 177.9,115.1 L 183.6,113 L 183.6,110.8 L 188.3,108.9 L 188.4,106.5 L 180.9,109.2 L 184.1,103.5 L 183.6,102.3 L 178.4,103.3 L 177.1,99.7 L 179.6,98.7 L 171.7,96.4 L 172.6,93.4 L 170.3,91.1 L 168.1,78.5 L 165.1,78.2 L 165.8,73.3 L 169.7,73.5 L 169.5,70.8 L 167.4,69.6 L 167.9,67.2 L 166.5,66.5 L 168.2,64.6 L 167,62.9 L 168.6,62 L 167.1,56.9 L 168.5,55.8 L 169,57.1 L 174.9,52.5 L 176.8,53.8 L 178.1,51.7 L 184.4,52.1 L 187.3,51.4 L 188.2,48.8 L 189.8,50.1 L 192,49.2 L 191.8,44.1 L 189.8,42.7 L 189,45.5 L 187.1,44.9 L 188,43.4 L 186.6,42.8 L 188.3,42.9 L 187.5,41 L 189.6,42.1 L 191.4,40.7 L 191.1,39.2 L 188.6,38.6 L 186.1,42.1 L 186.3,41 L 183.9,41.1 L 183.3,39.1 L 185.5,34.5 L 188.4,32 L 190.5,32.1 L 190.7,28.9 L 195.1,29.2 L 201.1,22.1 L 203.6,24.3 L 212.6,25.6 Z" },
  { code: "24", name: "León", d: "M 135.2,18 L 138.1,21.5 L 138.4,27.6 L 143.7,31.6 L 136.7,44.8 L 135,44.6 L 135.1,50.2 L 133,52.2 L 134,54.8 L 136.4,55.7 L 134.9,58.3 L 134,66.5 L 135.5,67.8 L 134.9,73.9 L 133.6,74.9 L 134.7,78.5 L 131,79.3 L 130.4,81.9 L 132.7,81.6 L 132,84.8 L 127.5,84.8 L 126.7,87.6 L 123.6,83.8 L 119.9,87.1 L 117,86.5 L 116.8,90.7 L 114.4,89.6 L 113.3,91.8 L 109,90.2 L 109.6,103 L 106.3,103.7 L 101.6,98.5 L 98.5,102.3 L 98.4,100.4 L 95.9,100.1 L 96.7,98.3 L 94.2,95.8 L 93.1,96.1 L 93.7,97.4 L 90.2,97.9 L 89.5,96.2 L 84.8,98 L 82,94.8 L 79,97.1 L 73.9,94.6 L 68.1,94.1 L 65.3,95.4 L 61,93.3 L 60,91.2 L 50.2,93 L 48.7,91.5 L 38.4,90.8 L 35,87.9 L 37.2,84.7 L 37.6,80.4 L 31.8,77.1 L 33.4,75.6 L 32.9,71 L 27.1,69 L 24.7,70.9 L 19.4,69.8 L 21.7,64.4 L 21,61 L 23.3,60.3 L 21.1,56.6 L 22.9,54.5 L 25,54.4 L 25.7,52.3 L 26.9,53.3 L 30.6,50 L 32,47.5 L 30.3,43.9 L 33.3,44.1 L 31.6,41 L 35.4,41.9 L 35.6,43.3 L 40,40.4 L 50.6,40.6 L 53.6,39.2 L 53.6,37.5 L 51.5,37.2 L 51.2,35.6 L 54.1,35.8 L 57.5,30.7 L 59.2,32.7 L 61.4,32.3 L 64.5,34.3 L 65.1,31.6 L 69.3,33.4 L 71.4,32.8 L 72.2,29.6 L 75.5,31 L 77.9,30.3 L 78.8,33.6 L 86.9,37.6 L 89.1,37 L 91,31.9 L 92.8,30.9 L 103.4,33.4 L 104.2,31 L 108.9,31.4 L 110,28.2 L 114.6,29.4 L 121.7,26.8 L 124.2,27.7 L 125.6,22 L 129.7,22.6 L 131.5,19.8 Z" },
  { code: "42", name: "Soria", d: "M 270.4,95.6 L 273.7,96.6 L 274.4,99.6 L 281.9,99 L 280.1,101.2 L 282.9,105.7 L 282.8,108.9 L 286.7,110.2 L 287.1,109.2 L 290.2,111.6 L 296.3,108.3 L 296.2,112.3 L 298.3,116.3 L 296.5,120.9 L 300.6,125.4 L 298.9,129.7 L 296.1,129.9 L 292.7,134.4 L 289,134.3 L 290.4,138.1 L 289.7,142.4 L 292,147.9 L 287.1,149.6 L 286.8,146.6 L 283.3,145.2 L 282.5,149.8 L 280,151.7 L 279.4,156.4 L 280.9,163.8 L 285.9,166.5 L 285.7,171.9 L 281.7,168.5 L 279.4,170.9 L 276.3,170 L 274.7,172.1 L 271.5,172.9 L 269.8,170.7 L 266.4,172.8 L 263.8,171.3 L 260.2,165.3 L 258.1,167 L 257.1,166.2 L 258,164.2 L 255.7,163.5 L 257.4,160.9 L 255.3,161.6 L 254.4,159.8 L 251,159 L 250.6,157.3 L 248.3,157.4 L 247.5,159.1 L 245.1,158.7 L 242.7,157.4 L 241.5,153.8 L 238.7,154.6 L 238.3,156.1 L 232.3,157.5 L 224.6,155.3 L 217,148.9 L 218.1,144.2 L 213.7,143.1 L 211.7,139 L 210.2,139.9 L 207.1,137.7 L 206.9,133.7 L 211.3,135.1 L 214.8,127.9 L 216.6,127.7 L 216.8,124.5 L 221,122.3 L 220.6,114.1 L 226.5,120.6 L 230.5,114.3 L 234.7,113.9 L 235.7,110.7 L 237.2,110.9 L 239.2,104.6 L 241.8,105.2 L 246.3,102.6 L 247.6,97.1 L 249.7,97 L 251.2,98.6 L 248.5,103.6 L 249.1,105.3 L 257.9,106.2 L 261.3,101 L 261.4,97.8 L 263,98.4 L 265.3,96.2 Z" },
  { code: "34", name: "Palencia", d: "M 158.4,30.9 L 161.5,32.5 L 164.1,36.9 L 169.9,38 L 170.7,45.1 L 172,46 L 175,44.3 L 175.2,47.1 L 174.1,46.5 L 172.9,48.3 L 174.7,49.9 L 177.4,49.7 L 178.3,51.6 L 176.8,53.8 L 174.9,52.5 L 169,57.1 L 168.5,55.8 L 167.1,56.9 L 168.6,62 L 167,62.9 L 168.2,64.6 L 166.5,66.5 L 167.9,67.2 L 167.4,69.6 L 169.5,70.8 L 169.7,73.5 L 165.8,73.3 L 164.8,76.1 L 165.5,78.9 L 168.1,78.5 L 170.3,91.1 L 172.6,93.4 L 171.7,96.4 L 179.6,98.7 L 177.1,99.7 L 178.4,103.3 L 183.6,102.3 L 184.1,103.5 L 180.9,109.2 L 188.4,106.1 L 188.3,108.9 L 183.6,110.8 L 183.6,113 L 177.9,115.1 L 177.8,117.9 L 180.6,120.8 L 180.4,122.3 L 177.3,121.9 L 176.1,119.6 L 170.1,119.1 L 165.8,122.7 L 162,121 L 158.5,123 L 156,122.1 L 156.8,118.7 L 158.1,118.7 L 157.5,117 L 152.6,119.2 L 147.1,113 L 140.7,118.8 L 136.5,110.7 L 133.4,111.9 L 132.2,110.6 L 130.4,112.3 L 129.3,110.3 L 131.4,105.4 L 133,104.6 L 132.4,102 L 134.7,100.3 L 133.4,95.2 L 129.9,95.6 L 127.9,93.6 L 129.5,85.4 L 132,84.8 L 132.6,82.7 L 132.6,81.3 L 130.4,81.9 L 131,79.3 L 134.7,78.5 L 133.6,74.9 L 134.9,73.9 L 135.5,67.8 L 134,66.5 L 134.9,58.3 L 136.4,55.7 L 132.9,53.1 L 135.1,50.2 L 134.9,44.9 L 136.7,44.8 L 142.5,33.8 L 148.8,33.7 L 150.5,32.4 L 153,33.5 Z" },
  { code: "37", name: "Salamanca", d: "M 51.3,156.5 L 59.7,157.6 L 69.4,163.4 L 73.3,161.2 L 76.1,162.6 L 75.4,165.9 L 77.7,164.5 L 79,166.9 L 81.2,164.2 L 80.7,161.4 L 82,159.9 L 88.9,161.6 L 94.7,159.4 L 96.3,161.7 L 98.4,162.5 L 99.6,161.5 L 103.8,164.2 L 103.9,166.5 L 104.3,164.2 L 108,163.7 L 108.4,166.6 L 112.1,168.6 L 113.8,167.9 L 114.3,163 L 116.2,162.7 L 118,165.6 L 120,165 L 123,167.5 L 121.5,172.5 L 124.8,177.1 L 122.8,180.1 L 123.5,183.8 L 120.9,186.2 L 121.2,189.6 L 118.2,194.1 L 109.5,199.7 L 109.3,203.8 L 105.8,206.7 L 102.2,206.3 L 101.8,209.5 L 106.9,207.8 L 104.8,214.9 L 102.5,214.9 L 101.7,217.9 L 99.1,216.3 L 99.8,214 L 95.9,215.2 L 92.9,217.9 L 93.9,223.1 L 89.4,227.8 L 87,226.8 L 88.1,225.7 L 87.2,222.7 L 82.6,224.7 L 80.9,228.1 L 77,226.6 L 75.7,223.7 L 70.9,222.5 L 73.1,219.7 L 69.7,218 L 70.4,216.5 L 68.8,216.9 L 64.1,213.3 L 58.3,216.4 L 56.9,219.3 L 48.1,223.2 L 45.4,228.6 L 40.9,229.2 L 40,230.6 L 38.5,228.7 L 36.5,230.9 L 32.3,230.3 L 30.7,228.6 L 30.8,226.7 L 34.4,224.5 L 35.1,222 L 31.5,215.7 L 34.4,211.5 L 34.1,208.8 L 31.8,207.7 L 34.5,200.9 L 32.5,194.4 L 32.7,188 L 34.1,187.6 L 27.2,174.7 L 33.7,174.3 L 36.6,169.6 L 35.9,167.3 L 42.2,159.3 L 45.2,158.7 L 46.3,159.9 Z" },
  { code: "40", name: "Segovia", d: "M 184.5,135.3 L 189.6,139.1 L 191.9,142.7 L 193.9,142.4 L 193,139.6 L 195,138.7 L 194.8,144.2 L 196.4,144.9 L 197,140.1 L 200,137.1 L 206.7,135.7 L 209,139.3 L 211.3,138.8 L 213.2,140.2 L 213.7,143.1 L 218.1,144.2 L 217,148.9 L 224.6,155.3 L 222.1,158.5 L 221,157.4 L 217.8,158.9 L 213.6,157.5 L 214.3,161.7 L 212.1,161.6 L 208.3,165.4 L 203.1,166.3 L 194.2,176.9 L 188.4,179.1 L 185.9,182 L 183.7,192.2 L 178.9,191.5 L 174.8,198.6 L 169.2,198.9 L 165.8,200.5 L 165,202.6 L 160.3,202.9 L 159.7,195.2 L 157.5,192.9 L 156.4,188.7 L 153.1,188.5 L 154.4,186.9 L 152.9,185 L 152.6,180 L 150.4,178.9 L 148.8,174.7 L 144.8,172.5 L 144.4,165.7 L 146.5,163.7 L 149.3,164.8 L 148.1,161.2 L 152.2,157.3 L 151,154.1 L 152.9,155.4 L 154.6,154.1 L 157.8,155.9 L 155.3,147.8 L 160.8,145.5 L 163.3,145.9 L 163.4,144.9 L 175,143.5 L 182.6,140.2 Z" },
  { code: "47", name: "Valladolid", d: "M 123.6,83.8 L 126.7,87.6 L 127.5,84.8 L 129.5,85.4 L 128.1,95 L 133.4,95.2 L 134.7,100.3 L 132.4,102 L 133,104.6 L 129.3,109.6 L 130.4,112.2 L 132.2,110.6 L 133.4,111.9 L 136.5,110.7 L 140.7,118.8 L 147.4,113 L 152.6,119.2 L 157.5,117 L 158.1,118.7 L 156.8,118.7 L 156,122.1 L 158.7,123.1 L 162,121 L 165.8,122.7 L 170.1,119.1 L 176.1,119.6 L 177.3,121.9 L 180.4,122.3 L 178.6,125.3 L 181.2,127.7 L 180.7,132.8 L 183.4,134.5 L 182.8,139.9 L 175,143.5 L 163.4,144.9 L 163.3,145.9 L 160.8,145.5 L 155.3,147.8 L 157.6,156.2 L 154.6,154.1 L 152.9,155.4 L 151,154.1 L 152.2,157.3 L 148.1,161.2 L 149.3,164.8 L 146.5,163.7 L 144.3,166.3 L 139.9,167.3 L 138.7,169.8 L 136.8,170.2 L 130.1,165.5 L 123,167.5 L 120,165 L 118,165.6 L 116.2,162.7 L 111.9,164.2 L 111.5,163.1 L 114,160.8 L 114.1,157.8 L 111.8,150.6 L 113.3,147.5 L 111.6,146.7 L 112.4,144.6 L 111.3,142.9 L 117.4,139.4 L 114,136.1 L 115.2,134.2 L 112.1,133.2 L 112.2,128.6 L 108.9,123.5 L 114.8,119 L 112.1,117.8 L 114,111.6 L 111.8,110.3 L 116.1,107.3 L 109.6,103.1 L 108.9,90.4 L 110.4,89.9 L 113.3,91.8 L 114.4,89.6 L 116.8,90.7 L 117,86.5 L 119.9,87.1 Z" },
  { code: "49", name: "Zamora", d: "M 36.2,88.9 L 39.2,91 L 48.7,91.5 L 50.2,93 L 60,91.2 L 61,93.3 L 65.3,95.4 L 68.1,94.1 L 73.9,94.6 L 79,97.1 L 82,94.8 L 84.8,98 L 89.5,96.2 L 90.2,97.9 L 93.7,97.4 L 93.1,96.1 L 94.2,95.8 L 96.7,98.3 L 95.9,100.1 L 98.4,100.4 L 98.5,102.3 L 101.7,98.5 L 105,107.6 L 106.3,108.2 L 105.8,104.9 L 109.2,102.9 L 114.7,107.4 L 116.1,107.2 L 111.8,110.3 L 114,111.6 L 112.1,117.8 L 114.8,119 L 108.8,122.9 L 112.2,128.6 L 112.1,133.2 L 115.2,134.2 L 114,136.1 L 117.4,139.4 L 111.3,142.9 L 112.4,144.6 L 111.6,146.7 L 113.3,147.5 L 111.8,150.6 L 114.1,157.8 L 114,160.8 L 111.5,163.1 L 112.1,164.3 L 114.3,164 L 113.8,167.9 L 112.1,168.6 L 110.6,166.9 L 109.1,167.2 L 107.4,163.6 L 104.3,164.2 L 103.9,166.5 L 103.8,164.2 L 99.6,161.5 L 98.4,162.5 L 96.3,161.7 L 94.4,159.4 L 88.9,161.6 L 82,159.9 L 80.7,161.4 L 81.2,164.2 L 79,166.9 L 77.7,164.5 L 75.4,165.9 L 76.1,162.6 L 73.3,161.2 L 69.4,163.4 L 59.7,157.6 L 51.1,156.4 L 56.4,151.5 L 55.9,149.5 L 59.7,149.5 L 58.9,147.7 L 66.5,136.1 L 60.5,129.8 L 53,128.3 L 50.1,130.2 L 47.5,128.2 L 46.4,124.1 L 49.2,115.1 L 46.3,114.2 L 47.6,110.4 L 46.1,108.7 L 39.5,110.6 L 36.7,109.9 L 35.8,107 L 33.5,106.4 L 33,109.7 L 31.8,110 L 26.6,109.9 L 24.3,107.8 L 25.6,103.9 L 24.9,102 L 22.9,102.2 L 21.7,100.6 L 23.4,99.9 L 29.5,90.7 L 31.8,89.7 L 34.3,91.1 L 34.6,88 Z", highlight: true },
];

export const CYL_PROVINCE_LINES: string[] = [
  // León-Zamora
  "M 101.6,98.5 L 98.5,102.3 L 98.4,100.4 L 95.9,100.1 L 96.7,98.3 L 94.2,95.8 L 93.1,96.1 L 93.7,97.4 L 90.2,97.9 L 89.5,96.2 L 84.8,98 L 82,94.8 L 79.3,95.8 L 79,97.1 L 73.9,94.6 L 68.1,94.1 L 65.3,95.4 L 61,93.3 L 60,91.2 L 50.2,93 L 48.7,91.5 L 38.4,90.8",
  // León-Palencia
  "M 143.5,33.6 L 140.5,35.9 L 139.7,39.9 L 136.7,44.8 L 135,44.6 L 135.1,50.2 L 133,52.2 L 134,54.8 L 136.4,55.7 L 134.9,58.3 L 134,66.5 L 135.5,67.8 L 134.9,73.9 L 133.6,74.9 L 134.7,78.5 L 131,79.3 L 130.4,81.9 L 132.7,81.6 L 132,84.8",
  // León-Valladolid
  "M 127.5,84.8 L 126.7,87.6 L 124.6,83.9 L 119.9,87.1 L 117,86.5 L 116.1,88.9 L 117.6,89.8 L 115.5,90.9 L 114.4,89.6 L 113.3,91.8 L 109,90.2 L 109.6,103",
  // Palencia-Burgos
  "M 178.3,51.6 L 176.8,53.8 L 174.9,52.5 L 169,57.1 L 168.5,55.8 L 167.1,56.9 L 168.6,62 L 167,62.9 L 168.2,64.6 L 166.4,65.4 L 166.5,66.5 L 167.9,67.2 L 167.4,69.6 L 169.5,70.8 L 169.7,73.5 L 165.8,73.3 L 164.8,76.1 L 165.8,76.8 L 165.5,78.9 L 168.1,78.5 L 170.3,91.1 L 172.6,93.4 L 171.7,96.4 L 176.2,96.8 L 179.6,98.7 L 177.1,99.7 L 178.4,103.3 L 183.6,102.3 L 184.1,103.5 L 180.9,109.2 L 188.4,106.1 L 188.3,108.9 L 186.4,108.8 L 183.6,110.8 L 183.6,113 L 177.9,115.1 L 177.8,117.9 L 180.6,120.8 L 180.4,122.3",
  // Palencia-Valladolid
  "M 180.6,120.8 L 180.4,122.3 L 177.3,121.9 L 176.1,119.6 L 171.3,120.1 L 170.1,119.1 L 165.8,122.7 L 162,121 L 158.5,123 L 156,122.1 L 156.8,118.7 L 158.1,118.7 L 157.5,117 L 155.4,118.4 L 153.5,117.9 L 152.6,119.2",
  // Burgos-Valladolid
  "M 183.6,135.5 L 182.3,132.9 L 180.7,132.8 L 181.2,127.7 L 178.5,124.8",
  // Burgos-Segovia
  "M 206.4,134.5 L 206.9,135.9 L 200.6,136.7 L 197,140.1 L 196.4,144.9 L 194.8,144.2 L 195,138.7 L 193,139.6 L 193.9,142.4 L 191.9,142.7",
  // Burgos-Soria
  "M 237.2,110.9 L 235.2,111.4 L 234.7,113.9 L 230.5,114.3 L 228.4,119.2 L 226.5,120.6 L 225.3,118 L 220.6,114.1 L 221,122.3 L 216.8,124.5 L 216.6,127.7 L 214.8,127.9 L 211.3,135 L 207.6,133.4 L 206.4,134.5",
  // Soria-Segovia
  "M 224.6,155.3 L 217,148.9 L 218.1,144.2 L 213.7,143.1 L 213.3,140.4 L 211.7,139 L 210.2,139.9 L 207.1,137.7",
  // Zamora-Valladolid
  "M 109.2,102.9 L 114.7,107.4 L 116.1,107.2 L 111.8,110.3 L 114,111.6 L 112.1,117.8 L 114.8,119 L 108.8,122.9 L 112.2,128.6 L 112.1,133.2 L 115.2,134.2 L 114,136.1 L 117.4,139.4 L 111.3,142.9 L 112.4,144.6 L 111.6,146.7 L 113.3,147.5 L 111.8,150.6 L 114.1,157.8 L 114,160.8 L 111.5,163.1 L 112.1,164.3",
  // Zamora-Salamanca
  "M 114.3,164 L 113.8,167.9 L 112.1,168.6 L 110.6,166.9 L 109.1,167.2 L 107.4,163.6 L 104.3,164.2 L 103.9,166.5 L 103.8,164.2 L 99.6,161.5 L 98.4,162.5 L 96.3,161.7 L 94.4,159.4 L 88.9,161.6 L 82,159.9 L 80.7,161.4 L 81.2,164.2 L 79,166.9 L 77.7,164.5 L 75.4,165.9 L 76.1,162.6 L 73.3,161.2 L 69.4,163.4 L 59.7,157.6 L 51.1,156.4",
  // Valladolid-Salamanca
  "M 123,167.5 L 120,165 L 118,165.6 L 116.2,162.7",
  // Valladolid-Ávila
  "M 144.3,166.3 L 139.9,167.3 L 138.7,169.8 L 136.8,170.2 L 130.1,165.5 L 123,167.5",
  // Valladolid-Segovia
  "M 183.4,134.5 L 182.8,139.9 L 175,143.5 L 174.2,142.7 L 168.8,144.9 L 163.4,144.9 L 163.3,145.9 L 160.8,145.5 L 155.3,147.8 L 157.6,156.2 L 154.6,154.1 L 152.9,155.4 L 151,154.1 L 152.2,157.3 L 148.1,161.2 L 149.3,164.8 L 146.5,163.7 L 144.3,166.3",
  // Salamanca-Ávila
  "M 123,167.5 L 121.5,172.5 L 124.8,177.1 L 122.8,180.1 L 123.5,183.8 L 120.9,186.2 L 121.2,189.6 L 118.2,194.1 L 109.5,199.7 L 110.2,201.8 L 109.3,203.8 L 105.8,206.7 L 103.1,206.6 L 103,205.5 L 102.2,206.3 L 101.8,209.5 L 106.9,207.8 L 104.8,214.9 L 102.5,214.9 L 101.7,217.9 L 99.1,216.3 L 99.8,214 L 95.9,215.2 L 92.9,217.9 L 93.9,223.1 L 89.4,227.8",
  // Ávila-Segovia
  "M 144.3,166.3 L 144.8,172.5 L 148.8,174.7 L 150.4,178.9 L 152.6,180 L 152.9,185 L 154.4,186.9 L 153.1,188.5 L 156.4,188.7 L 157.5,192.9 L 159.7,195.2 L 160.3,202.9",
];

export const CYL_RELIEF_PATCHES: string[] = [
  "M 31.5,38.5 L 65.9,31.4 L 108.4,26.4 L 150.8,29.2 L 193.2,27.8 L 225,22.2 L 219.7,45.6 L 177.3,52.7 L 129.6,50.5 L 87.2,54.8 L 52.7,74 L 36.8,98.8 L 26.2,91.7 L 31.5,38.5 Z",
  "M 225,81.1 L 262.1,98.8 L 291.3,116.5 L 298.2,132.9 L 283.3,162.7 L 263.2,159.1 L 256.8,130.7 L 236.7,109.5 L 219.7,91.7 L 225,81.1 Z",
  "M 47.4,220.9 L 84.5,218 L 116.3,230.1 L 150.8,232.2 L 177.3,208.8 L 206.5,169.8 L 190.6,159.1 L 164,189.7 L 129.6,206.7 L 95.1,203.8 L 58,208.8 L 47.4,220.9 Z",
];

export const CYL_RIVER_DUERO =
  "M 242,107.3 C 243.4,108.5 246.9,111.8 250.5,114.4 C 254.1,117.0 261.9,118.2 263.7,122.9 C 265.5,127.6 263.8,139.6 261.1,142.8 C 258.4,146.0 252.6,143.3 247.3,142.1 C 242.0,140.9 235.3,137.7 229.3,135.7 C 223.3,133.7 216.3,131.1 211.2,130 C 206.1,128.9 204.8,128.5 199,129.3 C 193.2,130.1 182.9,134.2 176.2,135 C 169.5,135.8 164.0,133.8 158.7,134.3 C 153.4,134.8 149.3,136.6 144.4,137.8 C 139.6,139.0 135.5,140.9 129.6,141.4 C 123.7,141.9 115.5,140.7 108.9,140.7 C 102.3,140.7 96.3,140.8 89.8,141.4 C 83.3,142.0 74.9,144.0 70.2,144.2 C 65.5,144.4 64.6,141.1 61.7,142.8 C 58.8,144.5 55.4,150.3 52.7,154.2 C 50.1,158.1 46.9,164.2 45.8,166.2";

export const CYL_WIND_CLUSTERS = [
  { name: 'Montes de León / Bierzo', x: 57.5, y: 66.2, color: '#00C2CB', radius: 17 },
  { name: 'Páramos de Burgos', x: 198.5, y: 56.5, color: '#00C2CB', radius: 17 },
  { name: 'Tierra de Campos', x: 123.2, y: 115.8, color: '#9BE564', radius: 16 },
  { name: 'Tierras Altas Soria', x: 274.2, y: 106.5, color: '#F2A541', radius: 14 },
  { name: 'Sierra de Ávila', x: 123.2, y: 201, color: '#00C2CB', radius: 14 },
] as const;

export const SECTOR_NODES: CylProvinceNode[] = [
  { name: 'León', x: 99.5, y: 63.4, color: '#00C2CB', labelSide: 'right' },
  { name: 'Palencia', x: 154.6, y: 105.2, color: '#00C2CB', labelSide: 'top' },
  { name: 'Burgos', x: 198.7, y: 81.5, color: '#00C2CB', labelSide: 'bottom' },
  { name: 'Zamora', x: 90, y: 141.1, color: '#9BE564', highlight: true, labelSide: 'bottom' },
  { name: 'Valladolid', x: 144.2, y: 130.6, color: '#00C2CB', labelSide: 'bottom' },
  { name: 'Soria', x: 263.3, y: 122.5, color: '#F2A541', labelSide: 'bottom' },
  { name: 'Salamanca', x: 94.4, y: 179, color: '#00C2CB', labelSide: 'bottom' },
  { name: 'Ávila', x: 146.5, y: 201.2, color: '#00C2CB', labelSide: 'bottom' },
  { name: 'Segovia', x: 176.8, y: 180.9, color: '#00C2CB', labelSide: 'right' },
];

export const PROBLEMS = [
  {
    id: 'parada',
    icon: 'clock',
    kicker: 'Impacto en generación',
    metric: 'Horas / días',
    severityPct: 88,
    title: 'Parada prolongada',
    desc: 'Detener el aerogenerador horas o días frena la producción eléctrica.',
    accent: '#F2A541',
  },
  {
    id: 'altura',
    icon: 'alert',
    kicker: 'Riesgo laboral crítico',
    metric: '> 80–100 m',
    severityPct: 95,
    title: 'Trabajo en altura (> 80–100 m)',
    desc: 'El descuelgue con cuerdas expone a los técnicos a un alto riesgo.',
    accent: '#FF6B6B',
  },
  {
    id: 'coste',
    icon: 'euro',
    kicker: 'Carga logística',
    metric: 'Alto coste',
    severityPct: 82,
    title: 'Coste operativo elevado',
    desc: 'Medios de acceso vertical, personal especializado y logística compleja.',
    accent: '#00C2CB',
  },
  {
    id: 'correctivo',
    icon: 'bolt',
    kicker: 'Escalada de daños',
    metric: 'Fallo mayor',
    severityPct: 92,
    title: 'Avería correctiva crítica',
    desc: 'Esperar al fallo multiplica el coste de reparación y las pérdidas.',
    accent: '#F2A541',
  },
] as const;

export const SOLUTION_PILLARS = [
  {
    icon: 'drone',
    title: 'Cámaras RGB Ultra HD',
    desc: 'Captura óptica de microgrietas, erosión en borde de ataque e impactos de rayo.',
    accent: '#00C2CB',
  },
  {
    icon: 'flame',
    title: 'Termografía Infrarroja',
    desc: 'Detección térmica de delaminaciones y defectos estructurales internos.',
    accent: '#F2A541',
  },
  {
    icon: 'cpu',
    title: 'IA · Visión Artificial',
    desc: 'Detección automatizada con tipificación de gravedad georreferenciada.',
    accent: '#9BE564',
  },
] as const;

export const FLOW_STEPS = [
  { step: '1', label: 'Vuelo del dron', color: '#00C2CB' },
  { step: '2', label: 'Captura de imágenes', color: '#F2A541' },
  { step: '3', label: 'Análisis con IA', color: '#9BE564' },
  { step: '4', label: 'Informe georref.', color: '#00C2CB' },
  { step: '5', label: 'Revisión técnica', color: '#9BE564' },
  { step: '6', label: 'Cliente', color: '#F2A541' },
] as const;

export const ADVANTAGES = [
  { metric: '< 45 min', label: 'Parada por aerogenerador (antes, días)', color: '#00C2CB' },
  { metric: '< 48 h', label: 'Tiempo de respuesta en Castilla y León', color: '#9BE564' },
  { metric: '0', label: 'Trabajos en altura para los técnicos', color: '#F2A541' },
  { metric: 'Digital', label: 'Informes georreferenciados con gravedad', color: '#00C2CB' },
] as const;

export const DOWNTIME_COMPARISON = [
  { label: 'Inspección tradicional', hours: 36, display: '24–48 h (días)', color: '#FF6B6B' },
  { label: 'Ventara', hours: 0.75, display: '< 45 min (0,75 h)', color: '#00C2CB' },
] as const;

export interface CanvasBlock {
  id: string;
  number: number;
  title: string;
  color: string;
  items: string[];
}

export const CANVAS_BLOCKS: Record<string, CanvasBlock> = {
  partners: {
    id: 'partners',
    number: 8,
    title: 'Socios Clave',
    color: '#F2A541',
    items: [
      'Fabricantes de drones y cámaras térmicas',
      'CARTIF y CIDAUT (I+D regional)',
      'Empresas O&M y fabricantes de turbinas',
      'Aseguradoras del sector renovable',
      'AESA y gestores del espacio aéreo',
    ],
  },
  activities: {
    id: 'activities',
    number: 7,
    title: 'Actividades Clave',
    color: '#00C2CB',
    items: [
      'Ejecución segura de vuelos de inspección',
      'Etiquetado y entrenamiento del modelo IA',
      'Desarrollo y mejora de la plataforma web',
      'Revisión técnica final de informes',
      'Calibración y mantenimiento de drones',
    ],
  },
  resources: {
    id: 'resources',
    number: 6,
    title: 'Recursos Clave',
    color: '#9BE564',
    items: [
      'Flota de drones con cámaras RGB y sensores térmicos',
      'Software propio de IA con histórico de fallos',
      'Pilotos AESA, técnicos eólicos y equipo de IA',
      'Infraestructura cloud para procesado masivo',
    ],
  },
  value: {
    id: 'value',
    number: 2,
    title: 'Propuesta de Valor',
    color: '#00C2CB',
    items: [
      'Detección precoz de grietas y delaminaciones',
      'Reducción de parada a < 45 min por unidad',
      'Eliminación del trabajo en altura',
      'Informes georreferenciados por gravedad',
      'Respuesta regional < 48 h en CyL',
    ],
  },
  relationships: {
    id: 'relationships',
    number: 4,
    title: 'Relación con Clientes',
    color: '#9BE564',
    items: [
      'Técnico de referencia por parque o cliente',
      'Panel web privado con historial por turbina',
      'Contrato anual de mantenimiento preventivo',
      'Servicio prioritario tras tormentas o granizo',
    ],
  },
  channels: {
    id: 'channels',
    number: 3,
    title: 'Canales',
    color: '#F2A541',
    items: [
      'Web corporativa con demos interactivas',
      'Venta directa B2B y visitas técnicas',
      'Ferias, congresos y red LinkedIn O&M',
      'Alianzas con empresas O&M y centros de FP',
    ],
  },
  segments: {
    id: 'segments',
    number: 1,
    title: 'Segmentos de Clientes',
    color: '#9BE564',
    items: [
      'Parques pequeños y medianos sin I+D propio',
      'Empresas O&M con flotas multimarca',
      'Cooperativas y comunidades energéticas',
      'Parques > 15 años previos a repotenciación',
    ],
  },
  costs: {
    id: 'costs',
    number: 9,
    title: 'Estructura de Costes',
    color: '#FF6B6B',
    items: [
      'Drones y sensores de precisión (CAPEX)',
      'Servidores cloud y licencias (OPEX)',
      'Salarios (técnicos, pilotos, ingenieros IA)',
      'Seguro RC aeronáutica y tasa registro AESA',
      'Desplazamientos, marketing y formación',
    ],
  },
  revenue: {
    id: 'revenue',
    number: 5,
    title: 'Fuentes de Ingresos',
    color: '#9BE564',
    items: [
      'Suscripción anual por aerogenerador (1–2/año)',
      'Inspecciones puntuales por clima o SCADA',
      'Informes certificados (aseguradoras/repotenc.)',
      'Cursos de formación para personal O&M',
    ],
  },
};

export const REVENUE_MIX = [
  { label: 'Suscripción anual', pct: 55, color: '#00C2CB' },
  { label: 'Insp. puntuales', pct: 20, color: '#9BE564' },
  { label: 'Inf. certificados', pct: 15, color: '#F2A541' },
  { label: 'Formación O&M', pct: 10, color: '#3B6496' },
] as const;

export const METHODOLOGIES = [
  {
    name: 'Design Thinking',
    desc: 'Entrevistas con técnicos de campo y jefes de parque para validar parada mínima y cero altura.',
    color: '#00C2CB',
  },
  {
    name: 'Lean Startup',
    desc: 'MVP en un parque de CyL midiendo % de grietas detectadas y horas de parada ahorradas.',
    color: '#9BE564',
  },
  {
    name: 'Blue Ocean Strategy',
    desc: 'Nuevo mercado basado en datos digitalizados sin acceso por cuerdas ni guerra de precios.',
    color: '#F2A541',
  },
  {
    name: 'Scrum',
    desc: 'Software de visión artificial y panel web desarrollados en 3 sprints de 2 semanas.',
    color: '#00C2CB',
  },
  {
    name: 'Six Thinking Hats',
    desc: 'Evaluación objetiva del precio por aerogenerador y nuevas vías de negocio.',
    color: '#9BE564',
  },
] as const;

export const GANTT_TASKS = [
  { id: 'e1', name: 'Etapa 1 · Identificación de la idea', startWeek: 1, endWeek: 2, color: '#F2A541', group: 'Definición' },
  { id: 'e2', name: 'Etapa 2 · Análisis y viabilidad', startWeek: 3, endWeek: 5, color: '#F2A541', group: 'Definición' },
  { id: 'e3', name: 'Etapa 3 · Planificación', startWeek: 6, endWeek: 7, color: '#9BE564', group: 'Planificación' },
  { id: 's1', name: 'Etapa 4 · Sprint 1 (Modelo IA)', startWeek: 8, endWeek: 9, color: '#00C2CB', group: 'Scrum' },
  { id: 's2', name: 'Etapa 4 · Sprint 2 (Panel web)', startWeek: 10, endWeek: 11, color: '#00C2CB', group: 'Scrum' },
  { id: 's3', name: 'Etapa 4 · Sprint 3 (Integración)', startWeek: 12, endWeek: 13, color: '#00C2CB', group: 'Scrum' },
  { id: 'e5', name: 'Etapa 5 · Validación y control', startWeek: 14, endWeek: 17, color: '#9BE564', group: 'Validación' },
  { id: 'e6', name: 'Etapa 6 · Cierre y lanzamiento', startWeek: 18, endWeek: 19, color: '#F2A541', group: 'Cierre' },
] as const;

export const RISKS = [
  {
    title: 'Permisos aeronáuticos',
    impact: 'Limitaciones para volar junto a líneas eléctricas o zonas ZEPA.',
    mitigation: 'Operador y pilotos certificados por AESA y solicitud anticipada de permisos.',
    color: '#F2A541',
  },
  {
    title: 'Falsos positivos de la IA',
    impact: 'Suciedad o sombras confundidas con grietas reales.',
    mitigation: 'Revisión técnica obligatoria de cada informe y entrenamiento continuo.',
    color: '#FF6B6B',
  },
  {
    title: 'Meteorología adversa',
    impact: 'Viento > 10–12 m/s, lluvia o niebla impiden el vuelo seguro.',
    mitigation: 'Ventanas de varias semanas en contratos y vuelos con viento moderado.',
    color: '#00C2CB',
  },
  {
    title: 'Competencia de fabricantes',
    impact: 'Grandes OEMs ofrecen servicios propios de diagnóstico avanzado.',
    mitigation: 'Foco en parques multimarca, cercanía en CyL y respuesta < 48 h.',
    color: '#9BE564',
  },
] as const;

export const CONCLUSIONS = [
  {
    num: '01',
    title: 'Servicio recurrente, seguro y ágil',
    desc: 'Elimina los trabajos en altura y recorta la parada del aerogenerador a menos de 45 minutos.',
    color: '#00C2CB',
  },
  {
    num: '02',
    title: 'Modelo completo en 9 bloques',
    desc: 'Estrategia validada con el Business Model Canvas y metodologías ágiles centradas en el parque eólico.',
    color: '#9BE564',
  },
  {
    num: '03',
    title: 'Validación real antes de desplegar',
    desc: 'Caso práctico con fines académicos; en un despliegue real requeriría validación económica y técnica en campo.',
    color: '#F2A541',
  },
] as const;
