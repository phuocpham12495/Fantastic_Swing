import { PLAYER_CONFIG } from '../config/index.js';
import { clamp } from '../utils/GameMath.js';

export class PhysicsSystem {
  update(player, dt) {
    if (player.isGrappling) return;

    player.velocity.y += PLAYER_CONFIG.GRAVITY * dt;
    player.velocity.y = clamp(player.velocity.y, -1200, PLAYER_CONFIG.MAX_FALL_SPEED);

    if (player.isGrounded) {
      player.velocity.x *= PLAYER_CONFIG.FRICTION;
    }

    player.position.x += player.velocity.x * dt;
    player.position.y += player.velocity.y * dt;
  }
}
