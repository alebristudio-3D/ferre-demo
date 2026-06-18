# Ferretería Industrial — sitio demostrativo

Sitio estático, responsive y listo para GitHub Pages. Presenta un catálogo de 18 productos de demostración y permite preparar solicitudes individuales o múltiples por WhatsApp.

## Publicación rápida

No requiere instalación, compilación ni backend.

1. Abre `index.html` para probarlo localmente.
2. Sube todos los archivos a un repositorio de GitHub.
3. En **Settings → Pages**, selecciona **Deploy from a branch**.
4. Elige la rama principal y la carpeta `/ (root)`.

Todas las rutas son relativas, por lo que también funciona como GitHub Project Page.

Opcionalmente, si tienes Node.js instalado, puedes levantar una vista local con:

```powershell
node tools/serve.cjs
```

Después abre `http://localhost:4173`.

## Configuración del negocio

Edita el objeto `siteConfig` al inicio de `script.js`:

```js
const siteConfig = {
  isDemo: true,
  businessName: "Ferretería Industrial",
  tagline: "Herramientas y suministros para que tu operación no se detenga.",
  whatsappNumber: "5212220000000",
  phoneDisplay: "222 000 0000",
  email: "ventas@ferreteriaindustrial.mx",
  address: "Puebla, Puebla",
  businessHours: "Lun–Vie 8:30–18:00 · Sáb 9:00–14:00",
  facebookUrl: "#",
  instagramUrl: "#",
  canonicalUrl: "https://example.com/"
};
```

- `whatsappNumber` debe incluir código de país y solo dígitos. Para México: `52` + número a 10 dígitos.
- Cambia `isDemo` a `false` únicamente cuando los datos sean reales. Esto habilita el JSON-LD de tipo `HardwareStore`.
- Sustituye también el dominio placeholder en las etiquetas Open Graph de `index.html`, `robots.txt` y `sitemap.xml`.
- Reemplaza el enlace placeholder del aviso de privacidad por el documento real.

## Productos

El catálogo está en `data/products.js`. Cada elemento admite:

- `id` y `sku` únicos.
- `name`, `category`, `brand`.
- Descripciones corta y extendida.
- Ruta de imagen relativa.
- Etiqueta de precio sin precio fijo.
- Disponibilidad.
- Estado destacado.
- Especificaciones y etiquetas de búsqueda.

Para agregar una categoría nueva:

1. Agrégala a los productos correspondientes.
2. Añade su opción visual en la sección `#categorias` de `index.html`.
3. Si lo deseas, crea un SVG propio dentro de `assets/products/`.

## Imágenes y marcas

Los gráficos incluidos son ilustraciones SVG originales creadas para esta demostración. Sustitúyelos por fotografías propias o recursos con licencia válida, conservando dimensiones definidas y texto alternativo descriptivo.

Las marcas del catálogo y la banda `MARCA 01–06` son ficticias. Deben reemplazarse únicamente por marcas que el negocio comercialice realmente.

## Cotización por WhatsApp

La lista:

- Evita duplicados e incrementa cantidades.
- Permite editar o eliminar productos.
- Se guarda en `localStorage`.
- Genera un mensaje único con nombre, SKU y cantidad.

El formulario de contacto también convierte los datos en un mensaje de WhatsApp; no envía información a un servidor.

## Analítica

`trackEvent()` envía eventos a `window.dataLayer` cuando Google Tag Manager está instalado y falla silenciosamente cuando no existe. Los eventos preparados son:

- `click_whatsapp_general`
- `view_product`
- `click_whatsapp_product`
- `add_to_quote`
- `remove_from_quote`
- `send_quote_whatsapp`
- `catalog_search`
- `catalog_filter`
- `submit_contact_whatsapp`

## Archivos principales

```text
.
├── index.html
├── 404.html
├── styles.css
├── script.js
├── data/
│   └── products.js
├── assets/
│   ├── favicon.svg
│   ├── logo-demo.svg
│   ├── hero-industrial.svg
│   └── products/
├── robots.txt
├── sitemap.xml
├── tools/
│   └── serve.cjs
└── .nojekyll
```

## Revisión antes de publicar

- Sustituir teléfono, WhatsApp, correo, dirección, horario y dominio.
- Verificar las categorías, marcas, servicios y disponibilidad reales.
- Sustituir imágenes demo y añadir el aviso de privacidad.
- Probar el mensaje de WhatsApp en un teléfono.
- Confirmar que el número de WhatsApp tenga entre 10 y 15 dígitos.
- Revisar el sitio en móvil, tablet y escritorio.

## Nota

Este proyecto no incluye pagos, checkout, inventario, usuarios ni backend. Su objetivo es presentar productos y generar solicitudes comerciales.
