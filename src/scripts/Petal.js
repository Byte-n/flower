import BezierCurve from "./BezierCurve";

/**
 * 花瓣
 */
class Petal {

  /**
   *
   * @param config{{
   *   beginPointer:{
   *     x:number,
   *     y:number
   *   },
   *   endPointer:{
   *     x:number,
   *     y:number
   *   },
   *   r:number,
   *   speed:number,
   *   c:number,
   *   dynamic: boolean,
   *   fixedEndpoint: boolean,
   * }}
   */
  constructor(config) {
    this.config = {
      dynamic: true,
      fixedEndpoint: true
    };

    Object.assign(this.config, config)
    this.bezierCurves = [
      new BezierCurve({
        beginPointer: config.beginPointer,
        xr: config.r,
        yr: -2 * config.r,
        endPointer: config.endPointer,
        speed: config.speed,
        c: config.c
      }),
      new BezierCurve({
        beginPointer: config.beginPointer,
        xr: config.r,
        yr: config.r,
        endPointer: config.endPointer,
        speed: config.speed,
        c: config.c
      })
    ]
  }

  draw(ctx) {
    let b1 = this.bezierCurves[0];
    let b2 = this.bezierCurves[1];
    ctx.beginPath();
    b1.drawPath(ctx)
    b2.drawPath(ctx)
    ctx.moveTo(b2.beginPointer.x, b2.beginPointer.y);

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (this.config.dynamic === true) {
      let ep = b1.endPointer;
      if (!this.config.fixedEndpoint) {
        ep = b1.endPointer_;
      }
      b1.refresh(ctx, true, false, ep);
      b2.refresh(ctx, true, false, ep);
    }
  }
}
export default  Petal
