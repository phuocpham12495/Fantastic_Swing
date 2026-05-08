# Hướng Dẫn Cài Đặt và Triển Khai - Fantastic Swing

## Yêu Cầu Hệ Thống

### Web Development
| Thành phần | Phiên bản | Ghi chú |
|-----------|----------|---------|
| Node.js | 18+ | Khuyến nghị 20.x LTS |
| npm | 9+ | Đi kèm Node.js |

### Android Build (thêm)
| Thành phần | Phiên bản | Ghi chú |
|-----------|----------|---------|
| JDK | 17+ | https://adoptium.net |
| Android SDK | API 33+ | Cài qua Android Studio |
| Android Build Tools | 33.0.0+ | SDK Manager |

## Cài Đặt

```bash
cd Fantastic_Swing
npm install
```

Dependencies:
- **vite** (devDep): Bundler
- **@capacitor/core**: Runtime bridge
- **@capacitor/cli**: CLI tools
- **@capacitor/android**: Android platform

## Chạy Development

```bash
npm run dev
```

Mở `http://localhost:5173`. Responsive - hoạt động trên cả desktop và mobile browser.

## Build

### Web
```bash
npm run build        # Output: dist/
npm run preview      # Preview production build
```

### Android APK
```bash
npm run build
npx cap sync android
cd android
gradlew assembleDebug    # Debug APK
gradlew assembleRelease  # Release APK
```

Chi tiết: xem **docs/BUILD_APK.md**

## Cấu Trúc Thư Mục

```
Fantastic_Swing/
├── index.html                 # HTML shell (responsive, touch-ready)
├── package.json
├── capacitor.config.json      # Capacitor config
├── src/
│   ├── main.js                # Entry + responsive scaling
│   ├── Game.js                # FSM 8 states + touch back button
│   ├── config/index.js        # All constants
│   ├── entities/
│   │   ├── Player.js
│   │   ├── GrapplePoint.js
│   │   └── Enemy.js           # Waypoint path AI
│   ├── systems/
│   │   ├── InputSystem.js     # Keyboard + Mouse + Touch (unified)
│   │   ├── PhysicsSystem.js
│   │   ├── GrappleSystem.js
│   │   ├── CollisionSystem.js # + death walls + enemies
│   │   └── RenderSystem.js    # + touch buttons + death walls + enemies
│   ├── endless/
│   │   └── EndlessMode.js
│   ├── levels/levelData.js    # Procedural: 3 x 10 levels
│   └── utils/GameMath.js
├── android/                   # Capacitor Android project
│   ├── app/src/main/
│   │   ├── AndroidManifest.xml  (landscape, fullscreen)
│   │   ├── java/.../MainActivity.java
│   │   └── assets/public/       (web build copied here)
│   └── gradlew                # Gradle wrapper
├── docs/                      # Documentation (10 files)
└── dist/                      # Web production build
```

## Mobile Touch Controls

| Button | Vị trí | Chức năng |
|--------|--------|-----------|
| `<` | Bottom-left | Di chuyển trái |
| `>` | Bottom-left (cạnh <) | Di chuyển phải |
| `JMP` | Bottom-right | Nhảy |
| `GRP` | Bottom-right (cạnh JMP) | Grapple attach/detach |
| `BACK` | Top-left | Quay lại menu (thay Esc) |

Touch buttons tự động hiện khi detect touch device. Desktop vẫn dùng keyboard/mouse bình thường.

## Biến Môi Trường

Không sử dụng. Tất cả cấu hình trong `src/config/index.js`.

## Triển Khai

### Web
```bash
npx vercel --prod          # Vercel
npx netlify deploy --prod --dir=dist  # Netlify
```

### Android
Xem **docs/BUILD_APK.md** cho hướng dẫn chi tiết.
