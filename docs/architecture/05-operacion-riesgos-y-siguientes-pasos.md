# Operacion, riesgos y siguientes pasos

## Filosofia de manejo de estado

El proyecto favorece estado local de UI y hooks por feature sobre soluciones globales.

### Estado local de UI

Se usa para controlar cosas como:

- pasos de autenticacion
- tab activo entre `pendientes` y `canasta`
- visibilidad de modales
- formularios
- grupo seleccionado

### Hooks como frontera de estado

Cada hook actua como un mini contenedor del feature correspondiente y agrupa:

- fetch inicial
- estado de carga
- mutaciones
- actualizaciones optimistas
- suscripciones realtime

Este modelo funciona bien para una app pequena o mediana. Si el dominio crece mucho, podria ser conveniente introducir:

- una capa de servicios o repositorios
- tipos generados desde Supabase
- una capa de cache y orquestacion de queries
- separaciones mas explicitas entre pantalla, estado y dominio

## Configuracion y entorno

Variables publicas requeridas:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Detalles importantes de configuracion:

- `app.json` habilita typed routes
- `app.json` habilita `reactCompiler`
- `app.json` habilita la new architecture
- `package.json` no tiene un script formal de build de produccion

## Estado actual de calidad

Los chequeos actuales del proyecto son ligeros:

- lint: `npm run lint`
- type-check: `npx tsc --noEmit`

Todavia no hay un framework de testing automatizado configurado en el proyecto.

Esto implica que hoy la confianza depende sobre todo de:

- lint
- tipado estricto
- validacion manual en la app

## Fortalezas arquitectonicas

- flujo funcional facil de seguir
- bajo costo de onboarding para nuevos contribuidores
- los hooks evitan mezclar Supabase directo dentro de componentes puramente visuales
- el file-based routing encaja bien con el tamano del producto
- los tokens visuales dan consistencia de UI
- la colaboracion en tiempo real se logra sin mucha infraestructura adicional

## Riesgos y huecos actuales

- no hay tipos generados desde la base de datos
- las suscripciones realtime privilegian refetch amplio en lugar de actualizaciones puntuales
- dark mode sigue siendo parcial
- quedan archivos heredados del template que meten ruido arquitectonico
- `history` todavia no tiene un modelo funcional definido
- `firebase` aparece en dependencias pero no forma parte activa de la arquitectura
- no hay tests automatizados

## Mejoras recomendadas

Si la aplicacion sigue creciendo, las mejoras con mas retorno serian:

1. generar tipos de Supabase y usarlos en las fronteras de datos
2. acotar suscripciones realtime y reducir refetches completos
3. introducir una capa de datos mas clara para queries y mutaciones
4. separar por completo el codigo activo del producto del legado del template de Expo
5. definir el modelo de la feature `history` antes de expandir esa pantalla
6. agregar tests automaticos para hooks y flujos principales

## Indice de archivos clave

- `app/_layout.tsx`
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/index.tsx`
- `app/(tabs)/groups.tsx`
- `app/group/[id].tsx`
- `app/login.tsx`
- `app/register.tsx`
- `app/welcome.tsx`
- `hooks/use-products.ts`
- `hooks/use-groups.ts`
- `hooks/use-group-products.ts`
- `components/product-card.tsx`
- `components/add-product-modal.tsx`
- `constants/supabase.ts`
- `constants/theme.ts`
- `types/product.ts`
- `types/group.ts`
- `package.json`
- `app.json`
