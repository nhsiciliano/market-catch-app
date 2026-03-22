# Datos, hooks y sincronizacion en tiempo real

## Enfoque de datos

La aplicacion no tiene una capa intermedia compleja entre UI y backend. Los hooks hablan directamente con Supabase y exponen a las pantallas:

- datos listos para renderizar
- estado de carga
- metodos de mutacion
- sincronizacion realtime

Este enfoque simplifica mucho la base de codigo, aunque tambien concentra bastante responsabilidad en cada hook.

## Entidades principales

Por el codigo actual, el modelo funcional gira alrededor de:

- `products`
- `groups`
- `group_members`
- RPC `join_group_by_code`

## Tipos de dominio

La aplicacion transforma filas de base de datos a modelos TypeScript propios en:

- `types/product.ts`
- `types/group.ts`

Esto mantiene la UI en camelCase aunque la base de datos use snake_case.

## Hook de productos personales

`hooks/use-products.ts` controla la lista personal.

Responsabilidades:

- obtener el usuario autenticado
- consultar `products` por `user_id`
- mapear filas a `Product`
- insertar productos personales
- hacer toggle optimista de `in_cart`
- eliminar productos con rollback si falla
- escuchar cambios realtime y volver a consultar

La pantalla `app/(tabs)/index.tsx` consume este hook y divide los productos en dos grupos de UI:

- `pendientes`
- `enCanasta`

## Hook de grupos

`hooks/use-groups.ts` controla membresias y metadatos de listas colaborativas.

Responsabilidades:

- consultar membresias del usuario en `group_members`
- recuperar los grupos asociados desde `groups`
- calcular `memberCount` por grupo
- crear grupos y registrar al owner como miembro
- unirse a un grupo por RPC con codigo de invitacion
- salir de un grupo
- suscribirse a cambios en `groups` y `group_members`

La pantalla `app/(tabs)/groups.tsx` consume este hook para crear, unirse, listar y abrir grupos.

## Hook de productos por grupo

`hooks/use-group-products.ts` controla productos asociados a un `group_id`.

Responsabilidades:

- consultar productos por `group_id`
- insertar productos colaborativos con `user_id` y `group_id`
- hacer toggle optimista dentro del grupo
- eliminar productos dentro del grupo
- escuchar cambios realtime filtrados por `group_id`

La pantalla `app/group/[id].tsx` consume este hook para renderizar y manipular una lista colaborativa concreta.

## Estrategia de realtime

La sincronizacion en tiempo real usa canales de Supabase con `postgres_changes`.

Patron general:

- abrir un canal
- escuchar cambios
- refetch completo de la coleccion afectada
- cerrar el canal al desmontar

Esta estrategia favorece simplicidad sobre eficiencia. Hoy funciona bien para el tamano del proyecto, pero tiene algunas implicaciones.

## Limitaciones actuales del enfoque realtime

- `useProducts` escucha cambios amplios en `products` y luego hace refetch de la lista del usuario
- `useGroups` escucha cambios amplios en `groups` y `group_members`
- la pantalla `app/group/[id].tsx` usa `useGroups` y `useGroupProducts`, lo que puede generar fetches y suscripciones superpuestas

Si la app crece en volumen o concurrencia, valdria la pena:

- acotar mejor los filtros de suscripcion
- aplicar cambios incrementales en vez de refetch completo
- introducir una capa de datos mas explicita
