# UI, theming y rendimiento

## Sistema visual

`constants/theme.ts` es la fuente principal de tokens visuales. Define:

- `BrandColors`
- `Colors`
- `Fonts`
- `Spacing`
- `BorderRadius`
- `Shadows`

La identidad visual real del producto usa una paleta mint y neutra. La mayoria de las pantallas activas consumen estos tokens de forma directa.

## Estado real del soporte de tema

Aunque el proyecto tiene `ThemeProvider` y `useColorScheme`, el soporte de dark mode es parcial.

En la practica:

- el provider existe a nivel de navegacion
- muchas pantallas activas siguen apoyandose en colores pensados para el modo claro

Por eso el proyecto tiene base tecnica para theming, pero no una implementacion completamente consistente en todos los flujos.

## Componentes reutilizables relevantes

Los componentes mas importantes para el producto actual son:

- `components/product-card.tsx`: fila de producto memoizada con animacion de presion
- `components/add-product-modal.tsx`: modal para crear productos
- `components/haptic-tab.tsx`: feedback haptico en tabs
- `components/ui/icon-symbol.tsx`: abstraccion de iconos

Tambien existen componentes heredados del template de Expo, como `components/themed-*`, `components/parallax-scroll-view.tsx` y `app/(tabs)/explore.tsx`, que hoy no forman parte central de la experiencia principal del producto.

## Responsabilidad por pantallas

### `app/welcome.tsx`

- pantalla publica de entrada
- navega a login o registro
- usa animaciones ligeras

### `app/login.tsx`

- autenticacion OTP para usuarios existentes
- layout scrollable y seguro para teclado/safe area

### `app/register.tsx`

- onboarding de nuevos usuarios
- replica el flujo de dos pasos de login

### `app/(tabs)/index.tsx`

- lista personal
- filtro entre pendientes y productos en canasta
- usa `FlashList`
- abre `AddProductModal`

### `app/(tabs)/groups.tsx`

- crea listas colaborativas
- permite unirse por codigo
- lista grupos del usuario
- abre el detalle del grupo
- usa `FlashList`

### `app/group/[id].tsx`

- detalle de una lista colaborativa
- comparte codigo de invitacion
- agrega, elimina y marca productos

### `app/(tabs)/history.tsx`

- placeholder sin integracion real de datos

### `app/(tabs)/settings.tsx`

- pantalla simple de ajustes
- hoy solo contiene logout

## Decisiones recientes de rendimiento

La arquitectura actual incorpora varias mejoras importantes para la experiencia principal de listas:

- `FlashList` reemplaza `ScrollView + map` en vistas de listas importantes
- `ProductCard` esta memoizado para reducir renders innecesarios
- `renderItem` y `keyExtractor` se estabilizan en las pantallas padre
- Reanimated usa `.get()` y `.set()` para compatibilidad con React Compiler
- `Pressable` se prioriza sobre `TouchableOpacity`

Estas decisiones son relevantes porque la aplicacion esta centrada en listas que cambian con frecuencia y deben sentirse fluidas en dispositivos moviles.
