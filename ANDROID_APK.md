# Pacto Sombrio — Compilação Nativa Android (APK)

O aplicativo está configurado como **PWA offline** e pronto para empacotamento nativo em `.apk` via **Capacitor**.

## Gerar APK localmente após exportar o projeto

1. Instale as dependências e gere o build de produção:
   ```bash
   npm install
   npm run build
   ```
2. Adicione o Capacitor e a plataforma Android:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap sync android
   ```
3. Abra no Android Studio ou gere o APK via Gradle:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   O arquivo gerado ficará em `android/app/build/outputs/apk/release/`.
