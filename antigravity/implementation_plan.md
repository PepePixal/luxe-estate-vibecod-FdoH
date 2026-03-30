# Funcionalidad de Detalles de Propiedad Automática (Slugs y Mapas Leaflet)

El objetivo es actualizar el modelo de datos para permitir slugs (URLs amigables) y múltiples imágenes por propiedad, e implementar la pantalla individual de cada propiedad basada en el diseño de `code.html`, siguiendo las buenas prácticas de React/Next.js (usando Leaflet para los mapas).

> [!WARNING]
> Este plan requiere de modificaciones (migration/SQL updates) en la base de datos de Supabase porque cambiará el modelo estructural (`image_url` a `images` array, y la adición de `slug`). Esto podría afectar los listados actuales hasta que los componentes se actualicen o los datos se modifiquen.

## User Review Required

1.  **Migración de Base de Datos**: ¿Prefieres que ejecute los scripts SQL correspondientes mediante la integración de Supabase, o que solamente te proporcione el código SQL para que lo corras manualmente en el panel de Supabase Dashboard?
2.  **Imágenes Existententes**: Si existían propiedades creadas en la base de datos, las intentaré migrar para que la actual imagen sea guardada en el primer elemento del arreglo de imágenes. ¿Estás de acuerdo con este enfoque?

## Proposed Changes

---

### Database Layer (Supabase)

#### [MODIFY] Script SQL a ejecutar
Modificaciones directas en la tabla `properties` para cambiar su de un modelo de imagen singular (image_url) a múltiple (images), además de añadir el Slug único.
- Adición de la columna `images` (array de `text`).
- Transformación y copiado del contenido actual `image_url` a `images[0]`.
- Adición de la columna `slug` (texto único) generado a partir del título de la propiedad con un ID random.
- Eliminación de la columna `image_url` original.

---

### Data Fetching & Types

#### [MODIFY] `app/lib/supabase.ts`
- Actualizar el tipo `DbProperty` para admitir `images: string[]` y `slug: string`.
- Remover `image_url`.

#### [MODIFY] `app/lib/properties.ts`
- Actualizar el parseo mapeando `images: row.images` y `slug: row.slug`.
- Añadir la función asíncrona `export async function getPropertyBySlug(slug: string): Promise<Property | null>` para consultas de detalle.

#### [MODIFY] `app/lib/mockData.ts`
- Refactorizar todos los objetos de mock para incluir arreglos de URLs de prueba y slugs, además de asegurar que el app soporte fallback por si acaso falla Supabase o estás desarrollando offline.

---

### UI & Components

#### [NEW] `app/property/[slug]/page.tsx`
- Implementación completa del diseño indicado en `code.html`.
- Obtención de la propiedad de lado del servidor (`Server Component`).
- Modificación del nav/logo y de los links en la interfaz para poder volver al inicio `href="/"`.
- Transformar etiquetas `<img>` a componentes `next/image` de Next.js, como mandan las buenas prácticas (`best-practices.md`).
- Manejo de metadatos estáticos (`generateMetadata()`) con el título y descripción de la propiedad para SEO.

#### [NEW] `components/ui/LeafletMap.tsx`
- Componente especializado cargando `react-leaflet`, ya que un mapa Leaflet no puede prerenderizar en el lado del servidor dada su dependencia de `window`.
- Será importado en la vista a través de `next/dynamic` usando `{ ssr: false }`.

#### [MODIFY] Componente/s de Card (ej. `app/page.tsx` o listados)
- Modificación de cualquier iteración o acceso a la propiedad donde hoy se usaba `imageUrl` por el nuevo acceso `images[0]`.
- Modificar sus envueltas de anclajes `/property/${property.slug}`.

---

## Dependencias

Se va a efectuar primeramente el run del manager de paquetes:
- `npm install leaflet react-leaflet`
- `npm install -D @types/leaflet`

## Open Questions

Dime si debo usar Leaflet para un marcador literal (basado en una latitud/longitud ficticia que añadiremos al mock properties, o si simplemente renderizo unas coordenadas por defecto en caso de no venir en BBDD).

## Verification Plan

### Automated Tests
- Instalación de dependencias por terminal y verificación de compilación del proyecto (build `npm run build`).
- Acceder al frontend a ver las props en forma de rejilla.

### Manual Verification
1.  Hacer un clic a cualquier propiedad en pantalla Main, y verificar que somos llevados a `/property/the-glass-pavilion`.
2.  Verificar que el Navbar del HTML muestra el nuevo logo interrelacionado `LuxeEstate` y funciona correctament para regresar al home.
3.  Revisar que el Leaflet renderiza un marker en el mapa.
