import BezierCurve from "./BezierCurve";
import {GeometryTools} from '../tools/Tools'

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

    let c1CenterP = GeometryTools.midpoint(b1.controlPoint1, b2.controlPoint1);
    let cp1 = GeometryTools.midpoint(b1.controlPoint1, b1.controlPoint2);
    let cp2 = GeometryTools.midpoint(b2.controlPoint1, b2.controlPoint2)
    let cp = GeometryTools.midpoint(cp1, cp2)

    let p1 = cp
    let p2 = GeometryTools.midpoint(cp1,cp)
    let p3 = GeometryTools.midpoint(cp,cp2)
    ctx.beginPath();
    ctx.moveTo(b1.beginPointer.x, b1.beginPointer.y)
    ctx.quadraticCurveTo(c1CenterP.x, c1CenterP.y, p1.x, p1.y)
    ctx.moveTo(b1.beginPointer.x, b1.beginPointer.y)
    ctx.quadraticCurveTo(c1CenterP.x, c1CenterP.y, p2.x, p2.y)
    ctx.moveTo(b1.beginPointer.x, b1.beginPointer.y)
    ctx.quadraticCurveTo(c1CenterP.x, c1CenterP.y, p3.x, p3.y)
    ctx.stroke()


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

export default Petal
