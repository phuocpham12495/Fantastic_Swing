import { GRAPPLE_CONFIG, PLAYER_CONFIG } from '../config/index.js';
import { distanceBetween, Vector2 } from '../utils/GameMath.js';

export class GrappleSystem {
  constructor() {
    this.anchor = null;
    this.ropeLength = 0;
    this.nearestPoint = null;
  }

  findNearest(mouseWorldPos, grapplePoints, playerPos) {
    let nearest = null;
    let minDist = GRAPPLE_CONFIG.MAX_RANGE;

    for (const point of grapplePoints) {
      const distToPlayer = distanceBetween(playerPos, point.position);
      const distToMouse = distanceBetween(mouseWorldPos, point.position);

      if (distToPlayer <= GRAPPLE_CONFIG.MAX_RANGE && distToMouse < 80) {
        if (distToMouse < minDist) {
          minDist = distToMouse;
          nearest = point;
        }
      }
    }

    this.nearestPoint = nearest;
    return nearest;
  }

  attach(player, point) {
    this.anchor = point;
    this.ropeLength = distanceBetween(player.position, point.position);
    if (this.ropeLength < GRAPPLE_CONFIG.MIN_ROPE_LENGTH) {
      this.ropeLength = GRAPPLE_CONFIG.MIN_ROPE_LENGTH;
    }
    player.isGrappling = true;
    point.isActive = true;
  }

  detach(player) {
    if (this.anchor) {
      this.anchor.isActive = false;
    }
    this.anchor = null;
    this.ropeLength = 0;
    player.isGrappling = false;
  }

  update(player, dt, inputSystem) {
    if (!player.isGrappling || !this.anchor) return;

    const anchorPos = this.anchor.position;
    const diff = player.position.sub(anchorPos);
    const dist = diff.length();
    const dir = diff.normalize();

    player.velocity.y += PLAYER_CONFIG.GRAVITY * dt;

    const moveDir = inputSystem.isKeyDown('KeyA') ? -1 : inputSystem.isKeyDown('KeyD') ? 1 : 0;
    if (moveDir !== 0) {
      player.velocity.x += moveDir * GRAPPLE_CONFIG.SWING_FORCE * dt;
    }

    player.velocity = player.velocity.scale(GRAPPLE_CONFIG.DAMPING);

    player.position.x += player.velocity.x * dt;
    player.position.y += player.velocity.y * dt;

    const newDiff = player.position.sub(anchorPos);
    const newDist = newDiff.length();

    if (newDist > this.ropeLength) {
      const constrainDir = newDiff.normalize();
      player.position = anchorPos.add(constrainDir.scale(this.ropeLength));

      const velAlongRope = player.velocity.dot(constrainDir);
      if (velAlongRope > 0) {
        player.velocity = player.velocity.sub(constrainDir.scale(velAlongRope));
      }
    }
  }
}
