export class InputSystem {
  constructor(canvas) {
    this.keys = {};
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.canvas = canvas;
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
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;
  }

  _onMouseDown(e) {
    this.mouse.clicked = true;
    this.mouse.down = true;
  }

  _onMouseUp(e) {
    this.mouse.down = false;
  }

  isKeyDown(code) {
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

  destroy() {
    window.removeEventListener('keydown', this._keyDownHandler);
    window.removeEventListener('keyup', this._keyUpHandler);
    this.canvas.removeEventListener('mousemove', this._mouseMoveHandler);
    this.canvas.removeEventListener('mousedown', this._mouseDownHandler);
    this.canvas.removeEventListener('mouseup', this._mouseUpHandler);
  }
}
