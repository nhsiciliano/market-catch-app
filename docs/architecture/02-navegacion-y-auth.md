# Navegacion y autenticacion

## Shell raiz

`app/_layout.tsx` es el punto de entrada principal. Sus responsabilidades actuales son:

1. envolver la app con `ThemeProvider`
2. registrar el stack principal con headers ocultos
3. escuchar cambios de autenticacion en Supabase y redirigir al usuario

Las pantallas del stack actual son:

- `welcome`
- `login`
- `register`
- `(tabs)`
- `group/[id]`

## Estrategia de enrutamiento

El proyecto usa Expo Router de punta a punta. La navegacion depende de la estructura de archivos dentro de `app/`, lo que mantiene bajo el costo mental de agregar nuevas pantallas.

Tambien hay typed routes habilitado en `app.json`, lo que ayuda a detectar errores de rutas en tiempo de desarrollo.

## Control de acceso por autenticacion

El control de acceso esta centralizado en `app/_layout.tsx` usando:

- `supabase.auth.onAuthStateChange(...)`
- `supabase.auth.getSession()` en el arranque

Comportamiento actual:

- si el usuario esta autenticado, se redirige a `/(tabs)`
- si la sesion termina, se redirige a `/welcome`

Esta estrategia es simple y efectiva para el tamano actual del proyecto, aunque hoy la proteccion de rutas depende de redireccionar, no de una capa explicita de guards.

## Arquitectura de tabs

`app/(tabs)/_layout.tsx` define cuatro tabs visibles:

- `index` -> Listas
- `groups` -> Grupos
- `history` -> Historial
- `settings` -> Ajustes

Detalles importantes:

- el tab bar usa `components/haptic-tab.tsx` para feedback haptico
- los iconos pasan por `components/ui/icon-symbol.tsx`
- los estilos del tab bar se apoyan en `constants/theme.ts`
- la ruta `explore` del template de Expo sigue existiendo, pero esta oculta con `href: null`

## Flujo de autenticacion

La autenticacion es completamente passwordless con email OTP a traves de Supabase.

### Cliente compartido

`constants/supabase.ts` crea un unico cliente de Supabase con:

- `AsyncStorage` como storage de auth
- `autoRefreshToken: true`
- `persistSession: true`
- `detectSessionInUrl: false`

### Login

`app/login.tsx` maneja un flujo en dos pasos:

- paso `email`: envia el codigo con `signInWithOtp({ shouldCreateUser: false })`
- paso `otp`: valida el codigo con `verifyOtp(...)`

### Registro

`app/register.tsx` reutiliza el mismo patron, pero permite crear cuenta con:

- `signInWithOtp({ shouldCreateUser: true })`

### Decisiones de UX en auth

- cada pantalla controla `email`, `otp`, `step` y `loading` con `useState`
- los errores tecnicos se registran con `console.error`
- los errores orientados al usuario se muestran con `Alert.alert`
- la navegacion post-login no ocurre desde la pantalla, sino a traves del listener global del layout raiz
