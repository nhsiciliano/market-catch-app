# Decision 0001: bootstrap de auth y persistencia de sesion

## Estado

Aprobada

## Contexto

La aplicacion usa Supabase Auth con persistencia local mediante `AsyncStorage`. Esto permite que el usuario no tenga que iniciar sesion cada vez que abre la app, lo cual es deseable para Market Catch porque no maneja datos especialmente sensibles.

Durante pruebas en desarrollo aparecio un problema: al recompilar o reabrir la app, a veces se restauraba una sesion local incompleta o inconsistente. El layout raiz interpretaba cualquier `session` persistida como valida y redirigia a `/(tabs)`, aunque luego `getUser()` devolviera `null` en hooks y pantallas.

El resultado era un estado intermedio incorrecto:

- la app no mostraba `welcome`
- tampoco restauraba correctamente una sesion de usuario usable
- el usuario quedaba dentro de la app con datos vacios o comportamiento ambiguo

## Decision

Se adopta el siguiente enfoque:

1. mantener persistencia de sesion con Supabase y `AsyncStorage`
2. validar la sesion restaurada en el arranque antes de navegar
3. no considerar valida una sesion si no existe `session.user` o si `supabase.auth.getUser()` falla
4. hacer `signOut()` local cuando se detecte una sesion persistida invalida
5. mostrar un estado de carga de bootstrap mientras se valida auth
6. arrancar y detener `autoRefreshToken` segun el estado de `AppState`

## Implementacion aplicada

### Cliente de Supabase

En `constants/supabase.ts` se mantiene:

- `storage: AsyncStorage`
- `persistSession: true`
- `autoRefreshToken: true`

Ademas se agrega integracion con `AppState` para:

- llamar `startAutoRefresh()` cuando la app esta activa
- llamar `stopAutoRefresh()` cuando pasa a background o estado no activo

Esto sigue el patron recomendado para React Native y mejora la restauracion y mantenimiento de la sesion.

### Bootstrap de auth

En `app/_layout.tsx` se cambia el arranque para:

- consultar la sesion inicial
- validar que la sesion tenga usuario
- confirmar el usuario real con `supabase.auth.getUser()`
- navegar a `/(tabs)` solo cuando la sesion sea utilizable
- navegar a `/welcome` cuando no haya sesion valida
- limpiar sesiones locales invalidas con `signOut()`

Tambien se agrega un estado `isAuthReady` para no renderizar el stack final hasta que termine el chequeo inicial.

## Consecuencias

### Positivas

- el usuario conserva su sesion entre cierres y reaperturas de la app
- se evita entrar a la zona autenticada con una sesion rota o incompleta
- el flujo inicial de navegacion es mas determinista
- mejora la experiencia de desarrollo y pruebas en dev client

### Costos o trade-offs

- el arranque ahora incluye una validacion adicional de auth
- existe una pequena pantalla de carga mientras se confirma el estado inicial
- la navegacion inicial depende un poco mas del layout raiz

## Alternativas consideradas

### Navegar solo con `getSession()`

Se descarta porque fue precisamente la causa del bug: una sesion persistida puede existir localmente pero no ser suficiente para garantizar un usuario valido.

### Desactivar persistencia de sesion

Se descarta porque empeora la experiencia del usuario y no es necesario para el nivel de sensibilidad de datos actual del producto.

### Introducir una capa de auth mas compleja

No se considera necesaria todavia. El proyecto sigue siendo pequeno y el fix en el layout raiz resuelve el problema principal con bajo costo de mantenimiento.
