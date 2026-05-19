# QRKEY — Generador de QR para Llaveros

Generador de códigos QR optimizado para impresión en llaveros pequeños (~3×3 cm). Construido con HTML, CSS y JavaScript vanilla — sin frameworks, sin bundlers, sin servidor.

**Abre `index.html` directamente en el navegador y funciona.**

---

## Características

- **Máxima simplicidad** — siempre usa nivel de corrección de errores `L` para producir la menor cantidad de módulos posible, haciendo el QR legible incluso a tamaños de impresión muy pequeños
- **Limpieza automática de URLs** — elimina parámetros de rastreo (`usp`, `utm_*`, `fbclid`, `gclid`, etc.) antes de codificar, acortando la URL y reduciendo la complejidad del QR sin romper el enlace de destino
- **Protocolo automático** — pega cualquier URL con o sin `https://`; se normaliza automáticamente
- **Vista previa a tamaño real** — contenedor de 113×113 px (= 3 cm a 96 DPI) muestra exactamente cómo se verá el QR en el llavero
- **Indicador de versión QR** — muestra la versión y el tamaño de la cuadrícula de módulos con estado por color (verde ≤ v5, amarillo ≤ v10, rojo > v10)
- **Exportar PNG** — lienzo de 354×354 px (= 3 cm a 300 DPI), fondo blanco garantizado, listo para imprimir
- **Exportar SVG** — vector escalable con `viewBox="0 0 100 100"`, listo para cualquier software de impresión
- **100% offline** — toda la generación ocurre en el navegador; no se envía ningún dato a servidores externos

---

## Uso

1. Clona o descarga el repositorio
2. Abre `index.html` en tu navegador
3. Pega cualquier URL (Google Drive, enlaces cortos, dominios personalizados, etc.)
4. Haz clic en **Generar QR** o presiona `Enter`
5. Descarga en **PNG** (para impresión digital) o **SVG** (para imprenta o grabado láser)

---

## Limpieza de URLs

Las URLs largas producen QR más densos y difíciles de escanear. QRKEY elimina automáticamente los parámetros de rastreo conocidos que no afectan el destino:

| Parámetro | Origen |
|-----------|--------|
| `usp` | Google Drive / Gmail |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id` | UTM Analytics |
| `fbclid` | Facebook Ads |
| `gclid`, `dclid`, `gbraid`, `wbraid` | Google Ads |
| `_ga`, `_gl` | Google Analytics |
| `mc_cid`, `mc_eid` | Mailchimp |

Cuando se eliminan parámetros, aparece un aviso verde con la URL exacta que fue codificada en el QR.

**Ejemplo:**
```
Entrada:   https://drive.google.com/file/d/15DZCky.../view?usp=drivesdk
Codificado: https://drive.google.com/file/d/15DZCky.../view
```

---

## Especificaciones de exportación

| Formato | Tamaño | Resolución | Uso recomendado |
|---------|--------|------------|-----------------|
| PNG | 354 × 354 px | 300 DPI (3 cm) | Archivos digitales, WhatsApp, email |
| SVG | Escalable | Vectorial | Grabado láser, imprenta, Illustrator |

---

## Estructura del proyecto

```
├── index.html   # Estructura y layout
├── style.css    # Sistema de diseño (estética industrial oscura)
└── app.js       # Generación de QR, limpieza de URLs, lógica de exportación
```

**Dependencias (CDN, se cargan una sola vez):**
- [`qrcode`](https://github.com/soldair/node-qrcode) via jsDelivr — generación del QR
- [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono), [Outfit](https://fonts.google.com/specimen/Outfit) via Google Fonts

Tras la primera carga, la página funciona completamente offline (las fuentes quedan en caché del navegador).

---

## Notas técnicas

- El nivel de corrección de errores es siempre **L** — mínima redundancia, menos módulos
- La versión del QR se detecta automáticamente según la longitud de la URL codificada
- La zona de silencio (borde blanco) es de **1 módulo** — suficiente para lectores modernos, maximiza el tamaño del QR en el área de impresión
- La exportación PNG dibuja sobre un canvas blanco explícito antes de componer el QR, garantizando que no haya fondo transparente

---

## Licencia

MIT — libre de usar, modificar y distribuir.
