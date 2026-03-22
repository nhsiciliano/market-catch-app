# Decision 0003: acciones swipe en listas de productos

## Estado

Aprobada

## Contexto

La experiencia principal de Market Catch gira alrededor de listas de productos en dos contextos:

- lista personal
- listas compartidas por grupo

Se necesitaba una interaccion mas moderna y rapida para acciones frecuentes sobre items, especialmente eliminar y editar productos pendientes.

## Decision

Se adopta una interaccion de swipe hacia la izquierda sobre las filas de productos tanto en la lista personal como en las listas compartidas.

Reglas de interaccion:

- en `Por comprar`: mostrar `Editar` y `Eliminar`
- en `Comprados`: mostrar solo `Eliminar`
- la experiencia debe ser consistente en ambas pantallas principales de listas

## Implementacion aplicada

- se agrego `components/swipeable-product-row.tsx` como wrapper reutilizable para acciones swipe
- se usa `ReanimatedSwipeable` desde `react-native-gesture-handler`
- `ProductCard` queda enfocado en lo visual y en el toggle principal del item
- `AddProductModal` ahora soporta modo creacion y modo edicion
- se agregan mutaciones `updateProduct` para listas personales y compartidas
- se envuelve la app con `GestureHandlerRootView` en `app/_layout.tsx`

## Consecuencias

### Positivas

- mejora la ergonomia movil
- elimina la dependencia de gestos ambiguos como long press para borrar
- mantiene consistencia entre listas personales y compartidas
- deja la edicion disponible solo donde tiene sentido funcional

### Restricciones intencionales

- los productos comprados no se editan por ahora
- solo se permite swipe hacia la izquierda

## Alternativas consideradas

### Mantener long press para eliminar

Se descarta porque es menos visible, menos discoverable y menos consistente con patrones modernos de apps de listas.

### Mostrar acciones inline permanentes

Se descarta porque agrega ruido visual y reduce la claridad de cada fila.
