# Cuaderno Docente – app Android

<img src="assets/icono-512.png" width="120" alt="Ícono">

Versión instalable en Android del Cuaderno Docente. Funciona **sin internet** y
guarda los datos **en el teléfono**.

## Instalar

1. Desde el celular, abrí **Releases** del repositorio y descargá `CuadernoDocente.apk`
   de la última versión.
2. Abrilo. Si Android lo pide, permití “instalar apps de origen desconocido”.

## Pasar tus datos desde la versión web

En la versión de Claude: menú ☰ → exportar/backup (`asistencia_backup.json`).
En la app: **Importar datos** y elegí ese archivo.

> Los datos quedan sólo en el teléfono. Hacé un backup de vez en cuando:
> si desinstalás la app, se borran.

## Cómo está hecho

- `src/cuaderno.html`: la app tal como está publicada en Claude.
- `scripts/build-web.mjs`: arma `www/` para usar sin internet (Tailwind compilado,
  fuentes incluidas) y agrega `web/native.js`, que hace que descargar Excel/Word y
  compartir backups abra el menú **Compartir** de Android.
- `scripts/make-icons.py`: genera íconos y pantalla de inicio desde `assets/icono-original.png`.
- `android/`: proyecto Capacitor.
- `.github/workflows/cuaderno-android.yml`: compila el APK en GitHub y lo publica en Releases.

### Actualizar la app cuando cambie la versión web

Reemplazá `src/cuaderno.html` por el HTML nuevo y subí el cambio: GitHub compila
un APK nuevo, que se instala encima del anterior sin perder datos (siempre que esté
configurado el secreto `ANDROID_KEYSTORE_B64`).

## Versión iPhone (app web instalable)

`npm run build:iphone` arma la carpeta `docs/` del repositorio, que se publica con
GitHub Pages. En el iPhone: abrir el enlace en **Safari** → **Compartir** →
**Agregar a pantalla de inicio**. Funciona sin internet y guarda los datos en el iPhone.
