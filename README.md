# Examen - Programación de Componentes (Ejercicio 3)

Aplicación web desarrollada con **React + Bootstrap**, integrada con **Firebase Authentication**, **Firebase Storage** y **Cloud Firestore**, y preparada para empaquetarse como **APK firmado** con **Apache Cordova**, **Android Studio** y **Gradle**.

## Tecnologías

- React 19 (Create React App)
- Bootstrap 5
- Firebase Auth / Storage / Firestore (SDK 13)
- simple-react-validator
- Apache Cordova 15 + cordova-android 15 (target SDK 36)
- Gradle 8.14.2 + Android Gradle Plugin 8.10.1
- Java JDK 17

## Estructura

```
ejercicio3-app-completa/
├── public/
│   ├── index.html
│   └── manifest.json
├── scripts/
│   └── sync-cordova.ps1        # copia build/ → cordova/www
├── src/
│   ├── components/
│   │   ├── AuthPanel.js        # registro, login y logout (Firebase Auth)
│   │   └── FormularioStorage.js# formulario validado + subida a Storage + Firestore
│   ├── firebase/config.js      # credenciales y servicios Firebase
│   ├── App.js                  # estado de sesión y composición
│   ├── App.test.js             # test del formulario de acceso
│   └── index.js                # punto de entrada + import de Bootstrap
├── cordova/                    # proyecto Cordova (config.xml, www/, platforms/)
│   ├── build.json              # configuración de firma release
│   └── ejercicio3-release.jks  # keystore (NO subir a repositorios)
├── .firebaserc                 # proyecto por defecto: examen-ejercicio2
├── firebase.json
├── firestore.rules
├── storage.rules
└── package.json
```

---

## Paso 1 — Estilizar el formulario y los componentes con Bootstrap

1. Instalar la dependencia (ya incluida en `package.json`):
   ```powershell
   npm install bootstrap
   ```
2. Importar el CSS en `src/index.js`:
   ```js
   import "bootstrap/dist/css/bootstrap.min.css";
   ```
3. Aplicar clases responsivas en los componentes:
   - `AuthPanel.js`: `card`, `card-body`, `form-label`, `form-control`, `btn btn-primary`, `btn btn-outline-danger`, `alert alert-danger`, `badge bg-success`, `d-flex flex-wrap gap-2`.
   - `FormularioStorage.js`: `card shadow-sm`, `mb-3`, `textarea.form-control`, `btn btn-success w-100`, `alert alert-success/danger`, `img-fluid`.
   - `App.js`: `container`, `bg-light min-vh-100 py-4`, `text-center mb-4`.
4. Verificar en el navegador:
   ```powershell
   npm start
   ```
   Abrir http://localhost:3000 → se ve el panel "Crear cuenta (Firebase Auth)".

✅ **Hecho y verificado.**

---

## Paso 2 — Implementar Firebase Auth y Firebase Storage

### 2.1 Configurar Firebase en la consola (paso manual imprescindible)

1. Entrar en https://console.firebase.google.com/project/examen-ejercicio2
2. **Authentication → Get started** (si es la primera vez).
3. **Sign-in method → Correo electrónico/Contraseña → Activar → Guardar**.
   > Si no se hace, la app devuelve `400 CONFIGURATION_NOT_FOUND` al registrar.
4. **Storage → Get Started** y crear el bucket (esto activa `firebasestorage.googleapis.com`).
5. **Firestore Database → Crear base de datos** (modo producción o prueba).
6. En **Authentication → Dominios autorizados**, comprobar que está `localhost`.

### 2.2 Configurar el SDK en el proyecto

`src/firebase/config.js` contiene las credenciales reales del proyecto `examen-ejercicio2` y exporta:

```js
export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);
```

### 2.3 Autenticación (`src/components/AuthPanel.js`)

- `createUserWithEmailAndPassword` para registrarse.
- `signInWithEmailAndPassword` para entrar.
- `signOut` para cerrar sesión (con `try/catch`).
- Recibe el usuario autenticado como prop desde `App` (no mantiene su propia suscripción).

`App.js` es la única fuente de verdad: escucha `onAuthStateChanged`, mantiene un estado `cargando` para evitar el parpadeo del login y solo muestra `FormularioStorage` cuando hay usuario.

### 2.4 Formulario, Storage y Firestore (`src/components/FormularioStorage.js`)

1. Validar `titulo` (`required|min:3`) y `descripcion` (`required|min:8`) con `SimpleReactValidator`.
2. Validar el archivo seleccionado (máx. 5 MB) y detectar si es imagen para la vista previa.
3. Subir el binario:
   ```js
   const ruta = `uploads/${Date.now()}_${archivo.name}`;
   await uploadBytes(ref(storage, ruta), archivo);
   const url = await getDownloadURL(ref(storage, ruta));
   ```
4. Guardar metadatos en Firestore (colección `publicaciones_storage`):
   ```js
   await addDoc(collection(db, "publicaciones_storage"), {
     titulo, descripcion, imagenUrl: url,
     usuarioEmail: usuario.email,
     creadoEn: serverTimestamp()
   });
   ```

### 2.5 Reglas de seguridad

Archivos creados: `firestore.rules`, `storage.rules`, `firebase.json` y `.firebaserc` (proyecto por defecto `examen-ejercicio2`).

```powershell
firebase login
firebase deploy --only firestore:rules,storage
```

- ✅ Reglas de **Firestore desplegadas**.
- ⚠️ Reglas de **Storage pendientes**: requieren pulsar *Get Started* en la consola (paso 2.1.4).

### 2.6 Tests

```powershell
$env:CI='true'; npm test -- --watchAll=false
```
✅ Tests de `App`, `AuthPanel` y `FormularioStorage`: sesión, autenticación, validación, rechazo de archivos > 5 MB y subida a Storage/Firestore.

---

## Paso 3 — Configurar Android Studio, Gradle y Cordova

1. Instalar Cordova CLI:
   ```powershell
   npm install -g cordova
   ```
2. Crear el proyecto Cordova **dentro** del proyecto React:
   ```powershell
   cordova create cordova com.ejemplo.examen3 "Examen Ejercicio 3"
   cd cordova
   cordova platform add android
   ```
   Resultado: `cordova-android@15.1.0`, target SDK 36, paquete `com.ejemplo.examen3`.

3. Configurar `cordova/config.xml` (nombre, descripción, `<access origin="*" />`, `<allow-navigation href="https://*/*" />`, preferencias de orientación y `AndroidLaunchMode`).

4. Instalar/verificar en Android Studio:
   - SDK Platform **Android 36** y Build Tools **36.0.0** (ya presentes).
   - **Android SDK Command-line Tools** (falta).
   - **Gradle 8.14.2** (falta).
   - Variables de entorno:
     ```powershell
     $env:ANDROID_HOME = "C:\Users\EQUIPO\AppData\Local\Android\sdk"
     $env:JAVA_HOME = "C:\Program Files\Amazon Corretto\jdk17.0.19_10"
     ```
5. Comprobar requisitos:
   ```powershell
   cd cordova
   cordova requirements android
   ```
6. Generar la clave de firma (ya creada):
   ```powershell
   keytool -genkeypair -v -keystore ejercicio3-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias ejercicio3-key
   ```
   La configuración de firma está en `cordova/build.json` (alias `ejercicio3-key`, password `Examen2026`, `"packageType": "apk"` para que genere APK en vez de AAB). **Cambiar la contraseña y no subir el keystore a un repo público.**

7. El script `scripts/sync-cordova.ps1` copia el contenido de `build/` a `cordova/www/`; los comandos npm lo hacen automáticamente:
   - `npm run cordova:sync`
   - `npm run cordova:build` (debug)
   - `npm run cordova:release` (firmado)

✅ Gradle 8.14.2 se descargó automáticamente mediante el wrapper del proyecto. Para usar la CLI de Cordova desde una terminal nueva hay que tener **algún Gradle en el `PATH`**; desde Android Studio no hace falta. En esta máquina se usó:

```powershell
$env:PATH = "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.14.2-bin\2pb3mgt1p815evrl3weanttgr\gradle-8.14.2\bin;$env:PATH"
cordova requirements android   # Java JDK, Android SDK, target y Gradle: OK
```

Con eso `npm run cordova:release` funciona y genera el APK firmado.

---

## Paso 4 — Exportar el proyecto a APK

Una vez instalado Gradle:

```powershell
npm run cordova:release
```

Este comando hace, en orden:
1. `npm run build` (genera `build/`).
2. `npm run cordova:sync` (copia `build/` → `cordova/www/`).
3. `cordova build android --release` (usa `build.json` para firmar).

APK resultante (✅ **ya generado y firmado**):
```
cordova/platforms/android/app/build/outputs/apk/release/app-release.apk
```

Para una compilación de depuración sin firmar: `npm run cordova:build`.

---

## Paso 5 — Firmar el APK y probarlo en un dispositivo

1. La firma ya está configurada en `cordova/build.json` y **verificada** (`Verified using v2 scheme: true`):
   ```powershell
   apksigner verify --verbose cordova\platforms\android\app\build\outputs\apk\release\app-release.apk
   ```
2. Conectar el dispositivo (depuración USB activada) y comprobar:
   ```powershell
   adb devices
   ```
3. Instalar:
   ```powershell
   adb install -r cordova\platforms\android\app\build\outputs\apk\release\app-release.apk
   ```
4. Pruebas funcionales en el dispositivo:
   - Registrar usuario y ver "Sesión activa".
   - Cerrar sesión y volver a entrar con el mismo correo.
   - Seleccionar una imagen, subirla y comprobar la vista previa y el enlace de descarga.
   - Verificar el documento en Firestore (`publicaciones_storage`) y el archivo en Storage (`uploads/`).
   - Comprobar que un usuario sin sesión **no ve** el formulario.

> Si en el WebView aparece `auth/unauthorized-domain`, añade el origen usado por Cordova a **Authentication → Dominios autorizados** o usa un plugin WebView que sirva la app desde `https://localhost`.

---

## Resumen de estado

| Paso | Estado |
|------|--------|
| 1. Bootstrap | ✅ Completo |
| 2. Firebase Auth + Storage | ✅ Código y reglas listos; ⚠️ activar Storage en consola y desplegar reglas |
| 3. Android Studio/Gradle/Cordova | ✅ Completo (SDK tools + Gradle 8.14.2 instalados) |
| 4. Exportar APK | ✅ APK generado en `cordova/platforms/android/app/build/outputs/apk/release/` |
| 5. Firmar y probar | ✅ Firma verificada con `apksigner` (v2); ⚠️ pendiente instalarlo en un dispositivo |

## Plan B: emuladores locales (sin tarjeta / sin plan Blaze)

Si el proyecto sigue en **Spark**, se puede desarrollar y probar todo en local:

1. `.env.development.local` contiene:
   ```
   REACT_APP_USE_EMULATORS=true
   ```
   Solo afecta a `npm start`; **`npm run build` / el APK siguen usando Firebase real**.
2. Arrancar los emuladores (Auth 9099, Firestore 8080, Storage 9199, UI 4000):
   ```powershell
   npm run emulators
   ```
   > `firebase-tools` exige **Java 21+**. Si el sistema tiene Java 17, usar el JBR de Android Studio:
   > ```powershell
   > $env:JAVA_HOME = 'C:\Program Files\Android\Android Studio2\jbr'
   > $env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
   > npm run emulators
   > ```
3. En otra terminal: `npm start` → http://localhost:3000.
4. Probar registro y subida de imagen; los datos quedan en el emulador, no en la nube.

Para volver a Firebase real, borra `.env.development.local` o pon el valor en `false`.

### Probar también en el emulador Android

El emulador de Android alcanza al host mediante `10.0.2.2` (no `127.0.0.1`). Para generar un **APK de depuración** que use los emuladores:

```powershell
$env:REACT_APP_USE_EMULATORS='true'; $env:REACT_APP_EMULATOR_HOST='10.0.2.2'
npm run build
npm run cordova:sync
cd cordova
cordova build android --debug
adb install -r platforms\android\app\build\outputs\apk\debug\app-debug.apk
```

En `cordova/config.xml` hay dos ajustes necesarios para que esto funcione:
- `<preference name="scheme" value="http" />` (evita *mixed content*: el WebView por defecto usa `https://localhost`).
- `edit-config` con `android:usesCleartextTraffic="true"`.

Este APK debug es **solo para pruebas**; el APK firmado de entrega sigue apuntando a Firebase real.

## Ejecución local

```powershell
npm install
npm start          # http://localhost:3000
npm run build
$env:CI='true'; npm test -- --watchAll=false
```
