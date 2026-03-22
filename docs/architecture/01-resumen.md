# Resumen de la arquitectura

## Vision general

Market Catch es una aplicacion mobile-first construida con Expo, React Native, TypeScript y `expo-router`. El producto gira alrededor de dos experiencias principales:

- listas de compras personales para un usuario autenticado
- listas colaborativas respaldadas por grupos y codigos de invitacion

La arquitectura actual busca simplicidad operativa:

- el enrutamiento es file-based con Expo Router
- el estado de cada feature vive cerca de las pantallas mediante hooks custom
- la persistencia y la sincronizacion en tiempo real se conectan directo a un cliente compartido de Supabase
- la identidad visual se centraliza en tokens dentro de `constants/theme.ts`

No existe una libreria global de estado, ni una capa formal de servicios, ni una abstraccion tipo React Query. Las pantallas consumen hooks, los hooks hablan con Supabase y luego transforman filas crudas de base de datos en modelos TypeScript orientados a la UI.

## Stack tecnologico

- Runtime: Expo SDK 54, React 19, React Native 0.81
- Routing: `expo-router` con typed routes habilitado
- Backend: Supabase
- Autenticacion: email OTP sin contrasena
- Persistencia de sesion: AsyncStorage a traves del cliente de Supabase
- UI: React Native, `expo-image`, `react-native-reanimated`, `react-native-safe-area-context`
- Listas: `@shopify/flash-list`
- Tooling: TypeScript strict mode y Expo ESLint

## Arquitectura de alto nivel

```text
Pantallas (app/)
  -> Hooks de feature (hooks/)
    -> Cliente compartido de Supabase (constants/supabase.ts)
      -> Auth / Postgres / Realtime / RPC

Componentes compartidos (components/)
  -> Tokens visuales (constants/theme.ts)
  -> Tipos de dominio (types/)
```

Esto significa que la aplicacion esta organizada mas por flujo funcional que por capas estrictas. La mayor parte de la logica vive en hooks, mientras las pantallas se encargan del estado local de UI, layout e interacciones.

## Estructura principal del repositorio

- `app/`: rutas y composicion de pantallas
- `components/`: piezas reutilizables de UI
- `hooks/`: logica de datos y mutaciones por feature
- `constants/`: infraestructura compartida y tokens visuales
- `types/`: modelos TypeScript del dominio
- `assets/`: imagenes y recursos embebidos
- `docs/`: documentacion del proyecto

## Rutas y pantallas mas importantes

- `app/_layout.tsx`: shell raiz, tema y redireccion por auth
- `app/welcome.tsx`: entrada publica
- `app/login.tsx`: login por OTP
- `app/register.tsx`: registro por OTP
- `app/(tabs)/_layout.tsx`: shell autenticado con tabs
- `app/(tabs)/index.tsx`: lista personal
- `app/(tabs)/groups.tsx`: grupos y acceso a listas colaborativas
- `app/group/[id].tsx`: detalle de una lista colaborativa
- `app/(tabs)/history.tsx`: placeholder
- `app/(tabs)/settings.tsx`: ajustes y logout
