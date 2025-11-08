// Utility functions similar to FP (FlashPunk) class from AS3
// IMPORTANT: Original uses NEGATIVE conversion constants to invert angle system

export default class GameUtils {
  // Constants from original FP.as
  static _DEG = -180 / Math.PI;  // Negative!
  static _RAD = Math.PI / -180;  // Negative!

  static distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  }

  static angle(x1, y1, x2, y2) {
    const a = Math.atan2(y2 - y1, x2 - x1) * this._DEG;
    return a < 0 ? a + 360 : a;
  }

  static anglePoint(angle, distance) {
    return {
      x: Math.cos(angle * this._RAD) * distance,
      y: Math.sin(angle * this._RAD) * distance
    };
  }

  static approach(value, target, amount) {
    if (value < target) {
      return Math.min(value + amount, target);
    } else if (value > target) {
      return Math.max(value - amount, target);
    }
    return target;
  }

  static clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }
}
