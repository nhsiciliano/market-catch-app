# Decision 0004: bootstrap de inicio y experiencia de splash

## Estado

Aprobada

## Contexto

Durante el arranque de la app en development build aparecian dos problemas:

- un warning de animacion: `Sending onAnimatedValueUpdate with no listeners registered`
- una percepcion de demora entre el splash nativo y la pantalla inicial de autenticacion

El layout raiz estaba ejecutando una pantalla de carga con animaciones continuas mientras resolvia la sesion inicial. Ademas, cuando no habia sesion, hacia una redireccion explicita a `/welcome` aunque esa ya era la ruta inicial natural.

## Decision

Se simplifica el bootstrap de inicio con dos cambios principales:

1. cuando no existe sesion valida, no se fuerza `router.replace('/welcome')`
2. se usa `expo-splash-screen` para mantener visible el splash nativo hasta que termine la verificacion minima de auth

Tambien se reemplaza la animacion repetitiva de la pantalla de carga por una version estatica y mas ligera.

## Implementacion aplicada

- `app/_layout.tsx` ahora controla explicitamente `SplashScreen.preventAutoHideAsync()` y `SplashScreen.hideAsync()`
- la verificacion inicial sigue restaurando sesion, pero evita navegacion innecesaria cuando el usuario no esta autenticado
- el loading interno se mantiene visualmente consistente con la marca, pero sin animaciones continuas que agreguen ruido en desarrollo
- `app.json` y `assets/images/splash-icon.png` se ajustan para un splash mas consistente con la identidad visual actual

## Consecuencias

### Positivas

- menor friccion visual al abrir la app
- arranque mas directo hacia `welcome` cuando no hay sesion
- menor probabilidad de warnings relacionados con animaciones del loading inicial
- mejor continuidad entre splash nativo y experiencia de marca

### Trade-offs

- el layout raiz asume mas responsabilidad sobre el momento exacto en que se oculta el splash nativo
- la pantalla de carga intermedia sacrifica algo de movimiento a cambio de estabilidad y limpieza
