import { LEVEL_CONFIG } from '../config/index.js';

export class CollisionSystem {
  update(player, platforms) {
    player.isGrounded = false;

    for (const platform of platforms) {
      if (this._checkAABB(player.bounds, platform)) {
        this._resolve(player, platform);
      }
    }
  }

  _checkAABB(a, b) {
    return (
      a.left < b.x + b.width &&
      a.right > b.x &&
      a.top < b.y + b.height &&
      a.bottom > b.y
    );
  }

  _resolve(player, platform) {
    const bounds = player.bounds;

    const overlapLeft = bounds.right - platform.x;
    const overlapRight = platform.x + platform.width - bounds.left;
    const overlapTop = bounds.bottom - platform.y;
    const overlapBottom = platform.y + platform.height - bounds.top;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapTop && player.velocity.y > 0) {
      player.position.y = platform.y - player.height / 2;
      player.velocity.y = 0;
      player.isGrounded = true;
    } else if (minOverlap === overlapBottom && player.velocity.y < 0) {
      player.position.y = platform.y + platform.height + player.height / 2;
      player.velocity.y = 0;
    } else if (minOverlap === overlapLeft) {
      player.position.x = platform.x - player.width / 2;
      player.velocity.x = 0;
    } else if (minOverlap === overlapRight) {
      player.position.x = platform.x + platform.width + player.width / 2;
      player.velocity.x = 0;
    }
  }

  checkGoal(player, goal) {
    if (!goal) return false;
    return this._checkAABB(player.bounds, goal);
  }

  checkDeath(player) {
    return player.position.y > LEVEL_CONFIG.DEATH_Y;
  }

  checkDeathWalls(player, deathWalls) {
    if (!deathWalls) return false;
    const pb = player.bounds;
    for (const wall of deathWalls) {
      if (this._checkAABB(pb, wall)) return true;
    }
    return false;
  }

  checkEnemies(player, enemies) {
    if (!enemies) return false;
    const pb = player.bounds;
    for (const enemy of enemies) {
      if (this._checkAABB(pb, enemy.bounds)) return true;
    }
    return false;
  }
}
