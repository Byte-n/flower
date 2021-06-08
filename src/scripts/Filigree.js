import {GeometryTools} from "./Tools";
import BezierCurve from './BezierCurve'

class Filigree {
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
   *   c: number,
   *   color1: string,
   *   color2: string,
   *   color3: string
   * }}
   */
  constructor(config) {
    this.config = config;
    this.filigrees = []
    this.filigreePointers = GeometryTools.Circle.pointers(config.beginPointer.x, config.beginPointer.y, config.r / 2, config.amount);
    let p;
    for (let i = 0; i < this.filigreePointers.length; i++) {
      p = this.filigreePointers[i];
      this.filigrees.push(
        new BezierCurve({
          beginPointer: config.beginPointer,
          xr: config.r / 3,
          yr: (config.r / 5) * (Math.random() < 0.5 ? 1 : -2),
          endPointer: GeometryTools.Random.pointer(p.x, p.y, config.r / 3),
          speed: config.speed,
          c: config.c
        })
      )
    }
  }


  draw(ctx) {
    ctx.beginPath();

    // 渐变花丝填充
    let f = ctx.createRadialGradient(
      this.config.beginPointer.x, this.config.beginPointer.y, 0,
      this.config.beginPointer.x, this.config.beginPointer.y, this.config.r / 2.5
    );
    f.addColorStop(0, this.config.color1);
    f.addColorStop(0.9, this.config.color2);
    ctx.strokeStyle = f
    // 设置线条的宽度
    ctx.lineWidth = 1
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
    ctx.fillStyle = this.config.color3
    for (let i = 0; i < this.filigrees.length; i++) {
      let b1 = this.filigrees[i];
      ctx.moveTo(b1.endPointer.x, b1.endPointer.y);
      ctx.arc(b1.endPointer.x, b1.endPointer.y, 2, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill()
  }
}

export default Filigree;
