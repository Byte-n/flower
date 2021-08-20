import {GeometryTools} from '../tools/Tools'
import BezierCurve from './BezierCurve'

class Filigrees {
  /**
   *
   * @param config{{
   *   beginPointer: {
   *     x: number,
   *     y: number
   *   },
   *   r: number,
   *   amount: number,
   *   speed: number,
   *   c: number
   * }}
   */
  constructor(config) {
    this.config = config;
    this.filigrees = []
    this.filigreePointers = GeometryTools.Circle.dots(config.beginPointer.x, config.beginPointer.y, config.r / 2, config.amount);
    let p;
    for (let i = 0; i < this.filigreePointers.length; i++) {
      p = this.filigreePointers[i];
      this.filigrees.push(
        new BezierCurve({
          beginPointer: config.beginPointer,
          xr: config.r / 3,
          yr: (config.r / 5) * (Math.random() < 0.5 ? 1 : -2),
          endPointer: GeometryTools.Random.dot(p.x, p.y, config.r / 3),
          speed: config.speed,
          c: config.c
        })
      )
    }

    // this.filigrees.length = 1
    // document.body.style.background = '#000'
  }


  draw(ctx,color) {
    ctx.beginPath();

    // 绘制花丝
    for (let i = 0; i < this.filigrees.length; i++) {
      let b1 = this.filigrees[i];
      b1.refresh(ctx, true, false, b1.endPointer_)
      ctx.moveTo(this.config.beginPointer.x, this.config.beginPointer.y);
      ctx.bezierCurveTo(
        b1.controlPoint1.x, b1.controlPoint1.y,
        b1.controlPoint2.x, b1.controlPoint2.y,
        b1.endPointer.x, b1.endPointer.y,
      );
    }
    ctx.moveTo(this.config.beginPointer.x, this.config.beginPointer.y);
    ctx.closePath();
    ctx.stroke()

    // 绘制圆
    ctx.beginPath();
    ctx.fillStyle = color
    for (let i = 0; i < this.filigrees.length; i++) {
      let b1 = this.filigrees[i];
      ctx.moveTo(b1.endPointer.x, b1.endPointer.y);
      ctx.ellipse(
        b1.endPointer.x, b1.endPointer.y,
        this.config.r / 70, this.config.r / 40,
        GeometryTools.getAngle(b1.beginPointer, b1.endPointer),
        0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill()
  }
}

export default Filigrees;
