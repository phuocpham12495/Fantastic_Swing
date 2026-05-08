import { GAME_CONFIG } from '../config/index.js';

export class InputSystem {
  constructor(canvas) {
    this.keys = {};
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.canvas = canvas;
    this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    this.touchButtons = {
      left: false,
      right: false,
      jump: false,
      grapple: false,
    };

    this._keyDownHandler = this._onKeyDown.bind(this);
    this._keyUpHandler = this._onKeyUp.bind(this);
    this._mouseMoveHandler = this._onMouseMove.bind(this);
    this._mouseDownHandler = this._onMouseDown.bind(this);
    this._mouseUpHandler = this._onMouseUp.bind(this);

    window.addEventListener('keydown', this._keyDownHandler);
    window.addEventListener('keyup', this._keyUpHandler);
    canvas.addEventListener('mousemove', this._mouseMoveHandler);
    canvas.addEventListener('mousedown', this._mouseDownHandler);
    canvas.addEventListener('mouseup', this._mouseUpHandler);

    this._touchStartHandler = this._onTouchStart.bind(this);
    this._touchMoveHandler = this._onTouchMove.bind(this);
    this._touchEndHandler = this._onTouchEnd.bind(this);

    canvas.addEventListener('touchstart', this._touchStartHandler, { passive: false });
    canvas.addEventListener('touchmove', this._touchMoveHandler, { passive: false });
    canvas.addEventListener('touchend', this._touchEndHandler, { passive: false });
    canvas.addEventListener('touchcancel', this._touchEndHandler, { passive: false });

    this._activeTouches = {};
    this._touchZones = this._calcTouchZones();
  }

  _calcTouchZones() {
    const w = GAME_CONFIG.WIDTH;
    const h = GAME_CONFIG.HEIGHT;
    const btnSize = 70;
    const pad = 15;
    const bottomY = h - pad - btnSize;

    return {
      left:   { x: pad, y: bottomY, w: btnSize, h: btnSize },
      right:  { x: pad + btnSize + 10, y: bottomY, w: btnSize, h: btnSize },
      jump:   { x: w - pad - btnSize, y: bottomY, w: btnSize, h: btnSize },
      grapple:{ x: w - pad - btnSize * 2 - 10, y: bottomY, w: btnSize, h: btnSize },
    };
  }

  _canvasTouchPos(touch) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_CONFIG.WIDTH / rect.width;
    const scaleY = GAME_CONFIG.HEIGHT / rect.height;
    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY,
    };
  }

  _hitZone(pos) {
    for (const [name, z] of Object.entries(this._touchZones)) {
      if (pos.x >= z.x && pos.x <= z.x + z.w && pos.y >= z.y && pos.y <= z.y + z.h) {
        return name;
      }
    }
    return null;
  }

  _onTouchStart(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      const pos = this._canvasTouchPos(touch);
      const zone = this._hitZone(pos);

      this._activeTouches[touch.identifier] = { zone, pos };

      if (zone === 'left') {
        this.touchButtons.left = true;
      } else if (zone === 'right') {
        this.touchButtons.right = true;
      } else if (zone === 'jump') {
        this.touchButtons.jump = true;
        this.keys['Space'] = true;
      } else if (zone === 'grapple') {
        this.touchButtons.grapple = true;
        this.mouse.clicked = true;
        this.mouse.down = true;
      } else {
        this.mouse.x = pos.x;
        this.mouse.y = pos.y;
        this.mouse.clicked = true;
        this.mouse.down = true;
      }
    }
  }

  _onTouchMove(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      const pos = this._canvasTouchPos(touch);
      const info = this._activeTouches[touch.identifier];
      if (info) {
        info.pos = pos;
        if (!info.zone) {
          this.mouse.x = pos.x;
          this.mouse.y = pos.y;
        }
      }
    }
  }

  _onTouchEnd(e) {
    e.preventDefault();
    for (const touch of e.changedTouches) {
      const info = this._activeTouches[touch.identifier];
      if (info) {
        if (info.zone === 'left') this.touchButtons.left = false;
        if (info.zone === 'right') this.touchButtons.right = false;
        if (info.zone === 'jump') {
          this.touchButtons.jump = false;
          this.keys['Space'] = false;
        }
        if (info.zone === 'grapple') {
          this.touchButtons.grapple = false;
          this.mouse.down = false;
        }
        if (!info.zone) {
          this.mouse.down = false;
        }
        delete this._activeTouches[touch.identifier];
      }
    }
  }

  _onKeyDown(e) {
    this.keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    this.keys[e.code] = false;
  }

  _onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_CONFIG.WIDTH / rect.width;
    const scaleY = GAME_CONFIG.HEIGHT / rect.height;
    this.mouse.x = (e.clientX - rect.left) * scaleX;
    this.mouse.y = (e.clientY - rect.top) * scaleY;
  }

  _onMouseDown(e) {
    this.mouse.clicked = true;
    this.mouse.down = true;
  }

  _onMouseUp(e) {
    this.mouse.down = false;
  }

  isKeyDown(code) {
    if (code === 'KeyA' && this.touchButtons.left) return true;
    if (code === 'KeyD' && this.touchButtons.right) return true;
    if (code === 'Space' && this.touchButtons.jump) return true;
    return !!this.keys[code];
  }

  consumeClick() {
    if (this.mouse.clicked) {
      this.mouse.clicked = false;
      return true;
    }
    return false;
  }

  getMouseWorldPosition(cameraX, cameraY) {
    return {
      x: this.mouse.x + cameraX,
      y: this.mouse.y + cameraY,
    };
  }

  get touchZones() {
    return this._touchZones;
  }

  destroy() {
    window.removeEventListener('keydown', this._keyDownHandler);
    window.removeEventListener('keyup', this._keyUpHandler);
    this.canvas.removeEventListener('mousemove', this._mouseMoveHandler);
    this.canvas.removeEventListener('mousedown', this._mouseDownHandler);
    this.canvas.removeEventListener('mouseup', this._mouseUpHandler);
    this.canvas.removeEventListener('touchstart', this._touchStartHandler);
    this.canvas.removeEventListener('touchmove', this._touchMoveHandler);
    this.canvas.removeEventListener('touchend', this._touchEndHandler);
    this.canvas.removeEventListener('touchcancel', this._touchEndHandler);
  }
}
