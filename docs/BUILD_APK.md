# Hướng Dẫn Build APK Bằng CMD

## Yêu Cầu

| Công cụ | Phiên bản | Link tải |
|---------|----------|----------|
| Node.js | 18+ | https://nodejs.org |
| JDK | 17+ | https://adoptium.net |
| Android SDK | API 33+ | https://developer.android.com/studio |
| Android Build Tools | 33.0.0+ | Cài qua Android Studio SDK Manager |

### Thiết lập biến môi trường (Windows)

```cmd
set ANDROID_HOME=C:\Users\<USER>\AppData\Local\Android\Sdk
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot
set PATH=%PATH%;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools;%JAVA_HOME%\bin
```

Hoặc thiết lập vĩnh viễn qua System Properties > Environment Variables.

---

## Build APK (Từng Bước)

### Bước 1: Cài đặt dependencies

```cmd
cd "d:\AI Agent Projects\Exercises Pro\Fantastic_Swing"
npm install
```

### Bước 2: Build web app

```cmd
npm run build
```

Output ra thư mục `dist/`.

### Bước 3: Sync web build sang Android

```cmd
npx cap sync android
```

### Bước 4: Build APK Debug

```cmd
cd android
.\gradlew assembleDebug
```

> **Lưu ý:** Trong PowerShell phải dùng `.\gradlew`. Trong CMD có thể dùng `gradlew` trực tiếp.

APK output tại:
```
android\app\build\outputs\apk\debug\app-debug.apk
```

### Bước 5 (Tùy chọn): Build APK Release

```cmd
cd android
.\gradlew assembleRelease
```

APK output tại:
```
android\app\build\outputs\apk\release\app-release-unsigned.apk
```

---

## Build Nhanh (1 lệnh)

### Debug APK

```cmd
cd "d:\AI Agent Projects\Exercises Pro\Fantastic_Swing"
npm run build; npx cap sync android; cd android; .\gradlew assembleDebug; cd ..
```

### Release APK

```cmd
cd "d:\AI Agent Projects\Exercises Pro\Fantastic_Swing"
npm run build; npx cap sync android; cd android; .\gradlew assembleRelease; cd ..
```

---

## Ký (Sign) APK cho Play Store

### Tạo Keystore (chạy 1 lần)

```cmd
keytool -genkey -v -keystore fantastic-swing.keystore -alias fantasticswing -keyalg RSA -keysize 2048 -validity 10000
```

### Ký APK

```cmd
cd android
.\gradlew assembleRelease

jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore ..\fantastic-swing.keystore app\build\outputs\apk\release\app-release-unsigned.apk fantasticswing

zipalign -v 4 app\build\outputs\apk\release\app-release-unsigned.apk app\build\outputs\apk\release\fantastic-swing-signed.apk
```

---

## Cài APK lên điện thoại

### Qua USB (ADB)

```cmd
adb install android\app\build\outputs\apk\debug\app-debug.apk
```

### Qua file manager
Copy file `.apk` sang điện thoại và mở để cài đặt (cần bật "Install from Unknown Sources").

---

## Khắc Phục Sự Cố

| Lỗi | Giải pháp |
|-----|-----------|
| `ANDROID_HOME not set` | Set biến môi trường ANDROID_HOME đến thư mục Android SDK |
| `JAVA_HOME not set` | Set biến môi trường JAVA_HOME đến thư mục JDK |
| `gradlew not recognized` | PowerShell yêu cầu `.\gradlew` (có dấu `.\`). CMD dùng `gradlew` trực tiếp |
| `SDK not found` | Mở Android Studio > SDK Manager > cài Android API 33+ |
| `Build tools missing` | SDK Manager > SDK Tools > cài Android Build Tools |
| `License not accepted` | Chạy `%ANDROID_HOME%\tools\bin\sdkmanager --licenses` |
| Màn hình trắng trên APK | Chạy `npx cap sync android` lại sau khi `npm run build` |

---

## Cấu Trúc Dự Án Android

```
android/
├── app/
│   ├── src/main/
│   │   ├── assets/public/     ← Web build (dist/) được copy vào đây
│   │   ├── java/.../          ← MainActivity.java
│   │   └── AndroidManifest.xml
│   └── build.gradle
├── gradle/
├── gradlew                    ← Gradle wrapper (dùng để build)
└── gradlew.bat
```

---

## Thông Tin APK

| Thuộc tính | Giá trị |
|-----------|---------|
| App ID | `com.phuocit95.fantasticswing` |
| App Name | Fantastic Swing |
| Orientation | Landscape |
| Fullscreen | Yes |
| Min SDK | API 22 (Android 5.1) |
| Target SDK | API 34 |
| Web Engine | Android WebView (Capacitor) |
