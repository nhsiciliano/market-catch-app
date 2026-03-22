# Decision 0002: separacion entre lista personal y listas compartidas

## Estado

Aprobada

## Contexto

La aplicacion usa una sola tabla `products` para almacenar tanto productos personales como productos de listas compartidas. La diferencia funcional entre ambos tipos de producto depende del campo `group_id`:

- producto personal: `group_id = null`
- producto compartido: `group_id = <id del grupo>`

Se detecto un bug en el que un producto agregado dentro de una lista compartida tambien aparecia en la lista personal del usuario que lo creo.

La causa era que `useProducts` filtraba solo por `user_id`, sin excluir productos con `group_id` no nulo.

## Decision

Se define de forma explicita que la lista personal solo debe operar sobre productos sin grupo.

Esto implica:

1. los fetches de la lista personal deben incluir `group_id IS NULL`
2. las inserciones de la lista personal deben guardar `group_id: null`
3. los updates y deletes de la lista personal deben limitarse a productos del usuario con `group_id IS NULL`
4. las listas compartidas siguen funcionando por `group_id`

## Implementacion aplicada

En `hooks/use-products.ts` se ajusto lo siguiente:

- query principal con filtro `is('group_id', null)`
- insercion personal con `group_id: null`
- `toggleProduct` limitado por `id`, `user_id` y `group_id IS NULL`
- `deleteProduct` limitado por `id`, `user_id` y `group_id IS NULL`

## Consecuencias

### Positivas

- la lista personal y la lista compartida quedan aisladas a nivel de comportamiento
- se evita que un producto compartido aparezca o se manipule desde el flujo personal
- se reduce el riesgo de borrado o marcado accidental desde la pantalla incorrecta

### Trade-offs

- la tabla `products` sigue siendo multiproposito
- la separacion depende de disciplina en queries y mutaciones

## Alternativas consideradas

### Separar productos en dos tablas distintas

No se aplica por ahora porque el bug puede resolverse de forma segura con filtros correctos y el dominio actual todavia no exige una separacion fisica de tablas.

### Mantener una sola consulta por `user_id`

Se descarta porque mezcla dos conceptos de negocio distintos y rompe la experiencia esperada de la app.
