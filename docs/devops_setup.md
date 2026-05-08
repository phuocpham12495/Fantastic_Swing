# Hướng Dẫn Cài Đặt và Triển Khai - Fantastic Swing

## Yêu Cầu Hệ Thống

| Thành phần | Phiên bản tối thiểu | Ghi chú |
|-----------|---------------------|---------|
| Node.js | 18.x trở lên | Khuyến nghị 20.x LTS |
| npm | 9.x trở lên | Đi kèm Node.js |
| Trình duyệt | Chrome 99+ / Firefox 112+ / Edge 99+ | Cần hỗ trợ Canvas 2D, ES Modules, roundRect |

## Cài Đặt Dự Án

### 1. Clone Repository

```bash
git clone <repository-url>
cd Fantastic_Swing
```

### 2. Cài Đặt Dependencies

```bash
npm install
```

Dự án chỉ có 1 devDependency: **Vite 8** (bundler).

### 3. Chạy Development Server

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`

### 4. Build Production

```bash
npm run build
```

Output tại thư mục `dist/`:
- `dist/index.html` (~0.82 KB)
- `dist/assets/index-[hash].js` (~33.76 KB, ~10.03 KB gzip)

### 5. Preview Production Build

```bash
npm run preview
```

## Cấu Trúc Thư Mục

```
Fantastic_Swing/
├── index.html              # HTML shell với canvas element
├── package.json            # npm metadata, scripts, dependencies
├── src/
│   ├── main.js             # Entry point
│   ├── Game.js             # Game orchestrator, FSM 8 states
│   ├── config/
│   │   └── index.js        # Tất cả constants (GAME, PLAYER, GRAPPLE, LEVEL, HAZARD, ENDLESS)
│   ├── entities/
│   │   ├── Player.js       # Player entity (data only)
│   │   ├── GrapplePoint.js # Grapple anchor entity
│   │   └── Enemy.js        # Enemy entity - waypoint path following AI
│   ├── systems/
│   │   ├── InputSystem.js  # Keyboard + Mouse input
│   │   ├── PhysicsSystem.js # Gravity, friction, integration
│   │   ├── GrappleSystem.js # Rope attach/swing/detach
│   │   ├── CollisionSystem.js # AABB collision + hazard checks
│   │   └── RenderSystem.js # Camera, drawing, UI, hazard visuals
│   ├── endless/
│   │   └── EndlessMode.js  # Flappy Bird-style endless mode
│   ├── levels/
│   │   └── levelData.js    # Procedural generator: 3 difficulties x 10 levels
│   └── utils/
│       └── GameMath.js     # Vector2, math helpers
├── docs/                   # Tài liệu dự án (9 files)
└── dist/                   # Production build output
```

## Chế Độ Chơi

### Normal Mode - 3 Difficulty Levels

#### Easy (Dễ)
- 10 maps với platforming + grappling hook thuần túy
- Không có hazards - tập trung vào skill grapple
- World width: 1500px → 4020px

#### Medium (Trung bình)
- 10 maps với **death walls (tường đỏ)** 
- Chạm tường đỏ = chết ngay lập tức
- Death walls: 2 → 11 walls mỗi level
- Tường có hiệu ứng glow đỏ + hazard stripes

#### Hard (Khó)
- 10 maps với death walls + **moving enemies**
- Enemies di chuyển theo loop path cố định
- 3 loại patrol: oval, horizontal sweep, vertical
- Chạm enemy = chết ngay lập tức
- Enemies: 1 → 7 mỗi level

### Endless Mode
- Flappy Bird-style endless runner
- Click/Space để bay lên
- Tránh pipes, mỗi pipe = 1 điểm
- Tốc độ tăng dần mỗi 5 điểm

## Navigation Flow

```
MENU → MODE_SELECT → ┬─ [Normal] → DIFFICULTY_SELECT → ┬─ Easy  ──→ PLAYING (10 levels)
                      │                                  ├─ Medium ──→ PLAYING (10 levels)  
                      │                                  └─ Hard   ──→ PLAYING (10 levels)
                      └─ [Endless] → ENDLESS mode

Esc key: quay lại 1 bước trong navigation chain
```

## Điều Chỉnh Game Balance

### Difficulty Scaling (src/levels/levelData.js)

| Tham số | Level 1 | Level 10 |
|---------|---------|----------|
| World Width | 1500px | 4020px |
| Platforms | 4 | 13 |
| Grapple Points | 3 | 9+ |
| Death Walls (Medium) | 2 | 11 |
| Enemies (Hard) | 1 | 7 |
| Enemy Speed | 60-140 px/s | 60-140 px/s |

### Hazard Config (src/config/index.js)

- **ENEMY_BASE_SPEED**: 80 px/s (default speed khi không chỉ định)
- **ENEMY_WIDTH/HEIGHT**: 28x28 px (hitbox size)
- **DEATH_WALL colors**: Có thể thay đổi để phù hợp theme

## Biến Môi Trường

Dự án **không sử dụng biến môi trường**. Tất cả cấu hình nằm trong `src/config/index.js`.

## Triển Khai (Deployment)

### Vercel
```bash
npx vercel --prod
```

### Netlify
```bash
npx netlify deploy --prod --dir=dist
```

### GitHub Pages
```bash
npm run build
# Push thư mục dist/ lên branch gh-pages
```

## Khắc Phục Sự Cố

| Vấn đề | Giải pháp |
|--------|-----------|
| Canvas trắng | Kiểm tra console errors, đảm bảo `id="gameCanvas"` |
| roundRect lỗi | Cập nhật trình duyệt (Chrome 99+ / Firefox 112+) |
| Level quá khó | Giảm PIPE_GAP, ENEMY_BASE_SPEED trong config |
| Enemy không hiển thị | Verify difficulty = HARD (2) trong level generator |
| Levels giống nhau | Seeded RNG - cùng seed = cùng output, đây là expected behavior |
