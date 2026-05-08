import { Vector2 } from '../utils/GameMath.js';
import { GRAPPLE_CONFIG } from '../config/index.js';

export class GrapplePoint {
  constructor(x, y) {
    this.position = new Vector2(x, y);
    this.radius = GRAPPLE_CONFIG.POINT_RADIUS;
    this.isActive = false;
    this.pulsePhase = Math.random() * Math.PI * 2;
  }
}
