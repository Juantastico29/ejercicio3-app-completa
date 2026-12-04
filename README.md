# Examen - Programación de Componentes (Ejercicio 3)

Aplicación web desarrollada con **React + Bootstrap**, integrada con **Firebase Authentication**, **Firebase Storage** y **Cloud Firestore**, empaquetada como **APK firmado** con **Apache Cordova** y desplegada en **Netlify**.

## Enlaces

| Recurso | Enlace |
|---|---|
| Repositorio (rama única `main`) | https://github.com/Juantastico29/ejercicio3-app-completa |
| Web desplegada | https://ejercicio3-app-completa.netlify.app |
| APK firmado (copia en el repo) | `apk/ejercicio3-release.apk` |

## Tecnologías

- React 19 (Create React App) + Bootstrap 5
- Firebase Auth / Storage / Firestore (SDK 13)
- simple-react-validator
- Apache Cordova 15 + cordova-android 15 (target SDK 36)
- Gradle 8.14.2 + Android Gradle Plugin 8.10.1, Java JDK 17
- Node 24 en Netlify (`netlify.toml`)

## Estructura

```
ejercicio3-app-completa/
├── public/                      # index.html, manifest, iconos
├── scripts/
│   └── sync-cordova.ps1         # copia build/ → cordova/www
├── src/
│   ├── components/
│   │   ├── AuthPanel.js         # registro, login y logout (Firebase Auth)
│   │   ├── AuthPanel.test.js
│   │   ├── FormularioStorage.js # validación + Storage + Firestore
│   │   └── FormularioStorage.test.js
│   ├── firebase/config.js       # credenciales y servicios Firebase
│   ├── App.js                   # única suscripción a onAuthStateChanged
│   ├── App.test.js
│   └── index.js                 # punto de entrada + Bootstrap
├── build/                       # salida compilada (publicada en Netlify)
├── apk/
│   └── ejercicio3-release.apk   # APK firmado, copia del de Cordova
├── cordova/
│   ├── config.xml
│   ├── build.json               # firma release (NO versionado)
│   ├── ejercicio3-release.jks   # keystore (NO versionado)
│   ├── www/                     # build copiado por sync-cordova.ps1
│   └── platforms/               # proyecto Android generado
├── firestore.rules
├── storage.rules
├── firebase.json
├── netlify.toml
└── .firebaserc                  # proyecto por defecto: examen-ejercicio2
```

> `node_modules/` **no está en el repo** (se instala con `npm install`). Versionarlo desde Windows rompía el build de Netlify: `sh: 1: react-scripts: Permission denied`.

---

## Paso 1 — Bootstrap ✅

- `src/index.js` importa `bootstrap/dist/css/bootstrap.min.css`.
- Clases usadas: `card`, `card-body`, `form-label`, `form-control`, `btn btn-primary`, `btn btn-success w-100`, `btn btn-outline-danger`, `alert alert-danger/success`, `badge bg-success`, `img-fluid`, `container`, `bg-light min-vh-100 py-4`, `d-flex flex-wrap gap-2`.

## Paso 2 — Firebase Auth, Storage y Firestore ✅

### Configuración en consola (ya realizada)

1. Proyecto `examen-ejercicio2`, plan **Blaze** (Storage lo requiere; incluye $300 de crédito gratuito).
2. **Authentication → Método de acceso → Correo electrónico/contraseña → Habilitada**.
3. **Authentication → Dominios autorizados**: `localhost`, `examen-ejercicio2.firebaseapp.com`, `examen-ejercicio2.web.app` y `ejercicio3-app-completa.netlify.app`.
4. **Storage → Comenzar**: bucket `examen-ejercicio2.firebasestorage.app` creado en modo producción.
5. CORS del bucket configurado para permitir `GET, POST, PUT, DELETE, HEAD` desde cualquier origen (necesario para subir desde Netlify).
6. **Firestore Database** creada.
7. Reglas desplegadas:

```powershell
firebase login
firebase deploy --only firestore:rules,storage
```

### Código

- `src/firebase/config.js`: `initializeApp` + `getAuth`, `getStorage`, `getFirestore`. Solo conecta a emuladores si `REACT_APP_USE_EMULATORS=true` (en `npm start`).
- `AuthPanel.js`: `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`. Recibe `usuario` como prop.
- `App.js`: **única fuente de verdad**; escucha `onAuthStateChanged`, controla `cargando` y muestra `FormularioStorage` solo con sesión.
- `FormularioStorage.js`: valida `titulo` (`required|min:3`) y `descripcion` (`required|min:8`), archivo ≤ 5 MB, sube a `uploads/${Date.now()}_${archivo.name}` y guarda metadatos en `publicaciones_storage`.

### Tests ✅

```powershell
$env:CI='true'; npm test -- --watchAll=false
```

3 suites / 10 tests: sesión, login, registro, logout, error de autenticación, validación, rechazo de >5 MB, subida completa (Storage + Firestore) y vista previa de la imagen tras la subida.

## Paso 3 — Android Studio, Gradle y Cordova ✅

- Cordova CLI instalado; `cordova-android@15.1.0`, paquete `com.ejemplo.examen3`, target SDK 36.
- Java 17.0.19, SDK `android-36`/`android-36.1`, build-tools 35/36/37, command-line tools y Gradle 8.14.2 instalados.
- En una terminal nueva hay que añadir Gradle al `PATH` para la CLI de Cordova:

```powershell
$env:PATH = "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.14.2-bin\2pb3mgt1p815evrl3weanttgr\gradle-8.14.2\bin;$env:PATH"
cordova requirements android   # Java, SDK, target y Gradle: OK
```

- Firma configurada en `cordova/build.json` (alias `ejercicio3-key`, `packageType: apk`). La contraseña real está solo en ese archivo, que no se versiona.

## Paso 4 — Exportar a APK ✅

```powershell
npm run cordova:release
```

Orden: `npm run build` → `npm run cordova:sync` → `cordova build android --release`.

APK generado y firmado:
```
cordova/platforms/android/app/build/outputs/apk/release/app-release.apk
apk/ejercicio3-release.apk          # copia incluida en el repo
```

## Paso 5 — Firma y prueba en dispositivo ✅

- Firma verificada con `apksigner` (esquema v2, 1 firmante, certificado SHA-256 `b36c9dab…c6342`).
- Instalado y abierto en el **emulador Pixel_6** (AVD), comprobándose la pantalla de acceso.
- Capturas incluidas: `apk-release-screen.png` y `apk-release-screen2.png`.
- Si hay conflicto de firma al reinstallar: `adb uninstall com.ejemplo.examen3` antes de `adb install -r ...`.

---

## Despliegue en Netlify ✅

`netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "build"

[build.environment]
  CI = "false"
  NODE_VERSION = "24"
```

El build se dispara automáticamente al pushear a `main`. **No hace falta subir `node_modules`**: Netlify instala las dependencias en Linux. Tras cambiar el nombre del sitio, hay que autorizar el dominio nuevo en Firebase Authentication.

## Verificación final en la web publicada

- ✅ Carga de la página y formulario de acceso.
- ✅ Registro de usuario y sesión activa.
- ✅ Subida de imagen: `POST` 200 a Storage + URL pública con token.
- ✅ Documento guardado en Firestore (`publicaciones_storage`) y mensaje de éxito en pantalla.
- ✅ Vista previa y enlace de descarga visibles.

Datos usados en la prueba (se pueden borrar desde la consola): usuario `verificacion.ej3@ejemplo.com`, archivo `uploads/1796349968484_logo512.png`, registro *"Prueba final Netlify"*.

## Emuladores locales (opcional)

`.env.development.local` contiene `REACT_APP_USE_EMULATORS=true`; solo afecta a `npm start`. Para arrancarlos (Auth 9099, Firestore 8080, Storage 9199, UI 4000), con Java 21+ de Android Studio:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio2\jbr'
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
npm run emulators
```

En otra terminal: `npm start` → http://localhost:3000. Para volver a Firebase real, borra `.env.development.local` o pon el valor en `false`.

## Ejecución local

```powershell
npm install
npm start          # http://localhost:3000
npm run build
$env:CI='true'; npm test -- --watchAll=false
```
