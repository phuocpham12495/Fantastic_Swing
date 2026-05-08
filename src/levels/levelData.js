function seededRng(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generatePlatforms(rng, count, worldWidth) {
  const platforms = [];
  const segWidth = worldWidth / (count + 1);

  for (let i = 0; i < count; i++) {
    const pw = 100 + rng() * 140;
    const baseX = segWidth * i + 30;
    const x = baseX + rng() * (segWidth - pw - 40);
    const y = 380 + rng() * 140;
    platforms.push({ x: Math.max(0, x), y, width: pw, height: 40 });
  }

  return platforms;
}

function generateGrapplePoints(platforms, rng, extra) {
  const points = [];

  for (let i = 0; i < platforms.length - 1; i++) {
    const p1 = platforms[i];
    const p2 = platforms[i + 1];
    const midX = (p1.x + p1.width + p2.x) / 2;
    const y = 120 + rng() * 160;
    points.push({ x: midX + (rng() - 0.5) * 60, y });
  }

  for (let i = 0; i < extra; i++) {
    const pi = Math.floor(rng() * (platforms.length - 1));
    const p1 = platforms[pi];
    const p2 = platforms[pi + 1] || platforms[pi];
    const x = p1.x + p1.width + rng() * (p2.x - p1.x - p1.width);
    points.push({ x, y: 100 + rng() * 140 });
  }

  return points;
}

function generateDeathWalls(platforms, rng, count, worldWidth) {
  const walls = [];

  for (let i = 0; i < count; i++) {
    const r = rng();
    if (r < 0.4 && platforms.length > 2) {
      const pi = 1 + Math.floor(rng() * (platforms.length - 2));
      const p = platforms[pi];
      const wallW = 20 + rng() * 30;
      const wallH = 60 + rng() * 80;
      const side = rng() > 0.5 ? 1 : -1;
      walls.push({
        x: side > 0 ? p.x + p.width + 10 : p.x - wallW - 10,
        y: p.y - wallH - 10 - rng() * 40,
        width: wallW,
        height: wallH,
      });
    } else if (r < 0.7) {
      const pi = 1 + Math.floor(rng() * (platforms.length - 2));
      const p = platforms[pi];
      const wallW = p.width * (0.4 + rng() * 0.3);
      walls.push({
        x: p.x + rng() * (p.width - wallW),
        y: p.y - 90 - rng() * 80,
        width: wallW,
        height: 18 + rng() * 14,
      });
    } else {
      const x = 300 + rng() * (worldWidth - 600);
      walls.push({
        x,
        y: 200 + rng() * 200,
        width: 20 + rng() * 30,
        height: 80 + rng() * 120,
      });
    }
  }

  return walls;
}

function generateEnemies(platforms, rng, count) {
  const enemies = [];

  for (let i = 0; i < count; i++) {
    const pi = 1 + Math.floor(rng() * Math.max(1, platforms.length - 2));
    const p = platforms[pi];
    const r = rng();
    let path;
    const speed = 60 + rng() * 80;

    if (r < 0.35) {
      const cx = p.x + p.width / 2;
      const cy = p.y - 80 - rng() * 60;
      const rx = 40 + rng() * 80;
      const ry = 30 + rng() * 40;
      path = [];
      const steps = 8;
      for (let s = 0; s < steps; s++) {
        const a = (Math.PI * 2 * s) / steps;
        path.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
      }
    } else if (r < 0.7) {
      const y = p.y - 60 - rng() * 80;
      const x1 = p.x - 40 - rng() * 60;
      const x2 = p.x + p.width + 40 + rng() * 60;
      path = [{ x: x1, y }, { x: x2, y }, { x: x2, y: y - 30 }, { x: x1, y: y - 30 }];
    } else {
      const x = p.x + p.width / 2 + (rng() - 0.5) * 80;
      const y1 = p.y - 40;
      const y2 = p.y - 140 - rng() * 80;
      path = [{ x, y: y1 }, { x, y: y2 }];
    }

    enemies.push({ path, speed });
  }

  return enemies;
}

function buildLevel(difficulty, levelNum) {
  const rng = seededRng(difficulty * 1000 + levelNum * 137 + 42);
  const worldWidth = 1500 + levelNum * 280;
  const platCount = 4 + levelNum;
  const extraGrapple = Math.floor(levelNum / 2);

  const platforms = generatePlatforms(rng, platCount, worldWidth);
  platforms.sort((a, b) => a.x - b.x);

  if (platforms[0].x > 60) {
    platforms[0].x = 0;
  }
  platforms[0].width = Math.max(platforms[0].width, 200);
  platforms[0].y = 460;

  const lastP = platforms[platforms.length - 1];
  lastP.x = Math.max(lastP.x, worldWidth - 300);
  lastP.width = Math.max(lastP.width, 160);

  const grapplePoints = generateGrapplePoints(platforms, rng, extraGrapple);

  const goalPlat = platforms[platforms.length - 1];
  const goal = {
    x: goalPlat.x + goalPlat.width / 2 - 20,
    y: goalPlat.y - 60,
    width: 40,
    height: 60,
  };

  const playerStart = {
    x: platforms[0].x + 80,
    y: platforms[0].y - 50,
  };

  let deathWalls = [];
  let enemies = [];

  if (difficulty >= 1) {
    const wallCount = 2 + levelNum;
    deathWalls = generateDeathWalls(platforms, rng, wallCount, worldWidth);
  }

  if (difficulty >= 2) {
    const enemyCount = 1 + Math.floor(levelNum * 0.7);
    enemies = generateEnemies(platforms, rng, enemyCount);
  }

  const names = {
    0: [
      'Khởi Đầu Nhẹ Nhàng', 'Bước Chân Đầu Tiên', 'Tập Đu Dây',
      'Nhảy Qua Khe Hở', 'Con Đường Gió', 'Hẻm Núi Xanh',
      'Cầu Vồng Treo', 'Bình Minh Xa', 'Vượt Sông Sâu', 'Đỉnh Cao Cuối',
    ],
    1: [
      'Tường Đỏ Xuất Hiện', 'Bẫy Ẩn Giấu', 'Hành Lang Nguy Hiểm',
      'Vùng Cấm Đỏ', 'Mê Cung Chết Chóc', 'Tường Lửa Rực',
      'Vách Đá Đẫm Máu', 'Địa Ngục Đỏ', 'Cổng Tử Thần', 'Pháo Đài Cuối',
    ],
    2: [
      'Kẻ Tuần Tra', 'Bóng Ma Di Động', 'Hành Lang Canh Gác',
      'Vùng Chiến Sự', 'Đội Quân Đỏ', 'Pháo Đài Sống',
      'Cuồng Phong Đỏ', 'Địa Ngục Sống', 'Bão Lửa Cuối', 'Thử Thách Tối Thượng',
    ],
  };

  return {
    name: names[difficulty][levelNum],
    playerStart,
    platforms,
    grapplePoints,
    goal,
    deathWalls,
    enemies,
  };
}

export const DIFFICULTY = {
  EASY: 0,
  MEDIUM: 1,
  HARD: 2,
};

export const DIFFICULTY_NAMES = ['Easy', 'Medium', 'Hard'];

export const LEVELS_BY_DIFFICULTY = {
  [DIFFICULTY.EASY]: Array.from({ length: 10 }, (_, i) => buildLevel(DIFFICULTY.EASY, i)),
  [DIFFICULTY.MEDIUM]: Array.from({ length: 10 }, (_, i) => buildLevel(DIFFICULTY.MEDIUM, i)),
  [DIFFICULTY.HARD]: Array.from({ length: 10 }, (_, i) => buildLevel(DIFFICULTY.HARD, i)),
};

export const LEVELS = LEVELS_BY_DIFFICULTY[DIFFICULTY.EASY];
