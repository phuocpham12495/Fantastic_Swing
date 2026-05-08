import { Vector2 } from '../utils/GameMath.js';
import { PLAYER_CONFIG } from '../config/index.js';

export class Player {
  constructor(x, y) {
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.width = PLAYER_CONFIG.WIDTH;
    this.height = PLAYER_CONFIG.HEIGHT;
    this.isGrounded = false;
    this.isGrappling = false;
    this.facingRight = true;
  }

  get bounds() {
    return {
      x: this.position.x - this.width / 2,
      y: this.position.y - this.height / 2,
      width: this.width,
      height: this.height,
      left: this.position.x - this.width / 2,
      right: this.position.x + this.width / 2,
      top: this.position.y - this.height / 2,
      bottom: this.position.y + this.height / 2,
    };
  }

  reset(x, y) {
    this.position = new Vector2(x, y);
    this.velocity = new Vector2(0, 0);
    this.isGrounded = false;
    this.isGrappling = false;
  }
}
