# Guia de deployment con EAS

## Objetivo

Esta guia describe como preparar, construir y distribuir `market-catch` usando Expo Application Services (EAS) para iOS y Android.

Aplica a este proyecto tal como existe hoy:

- app Expo con `expo-router`
- configuracion principal en `app.json`
- variables publicas de Supabase en `.env`
- sin `eas.json` versionado todavia

## Estado actual del proyecto

Hoy el proyecto ya tiene varios prerrequisitos utiles para EAS:

- `expo` y `react-native` en versiones compatibles con Expo SDK 54
- `main: expo-router/entry` en `package.json`
- `scheme: marketcatch` en `app.json`
- `newArchEnabled: true` en `app.json`
- soporte para iOS y Android definido en `app.json`

Tambien hay dos variables requeridas por la app:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Requisitos previos

Antes de hacer deployment, asegurate de tener:

- una cuenta de Expo
- acceso al proyecto en Expo
- Apple Developer Program activo para iOS
- cuenta de Google Play Console para Android
- `npm install` ejecutado
- `eas-cli` disponible localmente o via `npx`

Instalacion recomendada del CLI:

```bash
npm install -g eas-cli
```

O sin instalacion global:

```bash
npx eas-cli --version
```

## Variables de entorno

La app depende de Supabase. Antes de construir, confirma que existen valores validos para:

```bash
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY
```

Recomendaciones:

- no hardcodear secretos dentro de `app.json`
- mantener las variables publicas en `.env` para desarrollo local
- replicarlas en EAS como variables de entorno del proyecto para builds remotos

Ejemplo de configuracion en Expo/EAS:

```bash
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://tu-proyecto.supabase.co" --environment production
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "tu-anon-key" --environment production
```

Si tambien quieres un entorno de preview:

```bash
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://tu-proyecto.supabase.co" --environment preview
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "tu-anon-key" --environment preview
```

## Validaciones antes de desplegar

Ejecuta siempre estas validaciones antes de lanzar un build:

```bash
npm run lint
npx tsc --noEmit
```

Tambien conviene validar manualmente:

- login por OTP
- registro por OTP
- carga de listas personales
- creacion y union a grupos
- sincronizacion realtime de productos

## Inicializar EAS en el proyecto

Si todavia no se inicializo EAS para este repositorio:

```bash
eas init
```

o:

```bash
eas project:init
```

Esto vincula el proyecto local con Expo y normalmente crea o prepara la configuracion necesaria para builds remotos.

## Archivo recomendado `eas.json`

Este proyecto no tiene `eas.json` versionado todavia. La recomendacion es agregar uno con perfiles separados para preview y produccion.

Ejemplo recomendado:

```json
{
  "cli": {
    "version": ">= 16.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "APP_ENV": "development"
      }
    },
    "preview": {
      "distribution": "internal",
      "env": {
        "APP_ENV": "preview"
      }
    },
    "production": {
      "autoIncrement": true,
      "env": {
        "APP_ENV": "production"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

Notas sobre estos perfiles:

- `development`: util para development build si luego se quiere testear con cliente de desarrollo
- `preview`: ideal para distribuir internamente a QA o stakeholders
- `production`: pensado para App Store / Play Store

## Credenciales

Antes del primer build productivo, configura credenciales para ambas plataformas.

### Android

```bash
eas credentials:configure-build -p android -e production
```

### iOS

```bash
eas credentials:configure-build -p ios -e production
```

Recomendacion:

- deja que EAS administre las credenciales salvo que el equipo ya tenga certificados y perfiles gestionados manualmente

## Build de preview

Usa preview para distribuir internamente sin enviar todavia a tiendas.

### Android preview

```bash
eas build -p android -e preview
```

### iOS preview

```bash
eas build -p ios -e preview
```

Si quieres esperar a que termine el proceso desde la terminal:

```bash
eas build -p ios -e preview --wait
```

## Build de produccion

Cuando el cambio ya esta validado:

### Android production

```bash
eas build -p android -e production
```

### iOS production

```bash
eas build -p ios -e production
```

Tambien puedes construir ambas plataformas:

```bash
eas build -p all -e production
```

## Submission a tiendas

Una vez generado el binario de produccion, puedes enviarlo a las tiendas con EAS Submit.

### Enviar el ultimo build a Google Play

```bash
eas build:submit -p android -e production --latest
```

### Enviar el ultimo build a App Store Connect

```bash
eas build:submit -p ios -e production --latest
```

Tambien se puede encadenar build + submit automaticamente:

```bash
eas build -p ios -e production --auto-submit
eas build -p android -e production --auto-submit
```

## Actualizaciones OTA con EAS Update

Para cambios JavaScript o assets que no requieran recompilar nativo, puedes usar OTA updates.

Primero configura updates si aun no estan preparados:

```bash
eas update:configure
```

Luego publica una actualizacion, por ejemplo para produccion:

```bash
eas update --branch production --message "Ajustes de UI y correcciones menores"
```

Para preview:

```bash
eas update --branch preview --message "Build candidata para revision interna"
```

Buenas practicas para OTA:

- usar OTA solo para cambios compatibles con el runtime nativo ya publicado
- si cambian dependencias nativas, plugins, permisos o configuracion nativa, hacer un nuevo build
- usar mensajes claros que expliquen el motivo del update

## Flujo recomendado para este proyecto

### Preview interno

1. actualizar rama de trabajo
2. correr `npm run lint`
3. correr `npx tsc --noEmit`
4. validar flujos manuales importantes
5. lanzar `eas build -p all -e preview`
6. compartir build interno con QA o stakeholders

### Release a tiendas

1. confirmar variables de entorno de produccion
2. confirmar version y estrategia de incremento
3. correr lint y type-check
4. construir con `eas build -p all -e production`
5. enviar con `eas build:submit -p all -e production --latest`
6. monitorear estado en App Store Connect y Play Console

## Checklist de release

- variables EAS configuradas
- credenciales de iOS configuradas
- credenciales de Android configuradas
- `npm run lint` en verde
- `npx tsc --noEmit` en verde
- login y registro probados
- listas personales probadas
- grupos y realtime probados
- numero de version revisado
- perfil correcto seleccionado en `eas.json`

## Problemas comunes

### Falta de variables de entorno

Sintomas:

- build exitoso pero la app falla al autenticar o consultar Supabase

Accion:

- verificar `.env` local
- verificar variables configuradas en EAS para el entorno correcto

### Cambios nativos no reflejados en OTA

Sintoma:

- una OTA no corrige el problema aunque el codigo JavaScript si cambio

Accion:

- revisar si el cambio toca plugins, dependencias nativas, permisos o configuracion de `app.json`
- si es asi, generar un nuevo build nativo

### Errores de credenciales

Sintoma:

- fallo durante build o submit en iOS/Android

Accion:

- volver a ejecutar `eas credentials:configure-build`
- revisar acceso a Apple Developer o Google Play Console

## Comandos utiles

```bash
eas whoami
eas init
eas build -p ios -e preview
eas build -p android -e production
eas build:submit -p ios -e production --latest
eas build:submit -p android -e production --latest
eas update --branch production --message "Descripcion del cambio"
```

## Recomendaciones finales para Market Catch

- versionar `eas.json` en el repositorio
- definir al menos perfiles `preview` y `production`
- guardar variables de Supabase en EAS por entorno
- usar preview para validar autenticacion y realtime antes de cada release productivo
- reservar `eas update` para cambios que no rompan compatibilidad nativa
