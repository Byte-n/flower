import BezierCurve from "./BezierCurve";
import {GeometryTools} from '../tools/Tools'

class Leaf {

  /**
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
    this.randomControlPointer1 = function (bc) {
      return {
        x: bc.beginPointer.x + bc.xr * 0.2 + Math.random() * (bc.xr * 0.45),
        y: bc.beginPointer.y + bc.yr * 0.01 + bc.yr * (Math.random() * 0.1)
      }
    }
    this.randomControlPointer2 = function (bc) {
      return {
        x: bc.beginPointer.x + bc.xr * 1.4 + Math.random() * (bc.xr * 0.45),
        y: bc.beginPointer.y + bc.yr * 0.45 + bc.yr * (Math.random() * 0.1)
      }
    }
    this.randomEndPointer = function (bc) {
      return bc.endPointers[~~(Math.random() * bc.endPointers.length)]
    }

    Object.assign(this.config, config)
    this.bezierCurves = [
      new BezierCurve({
        beginPointer: config.beginPointer,
        xr: config.r,
        yr: -2 * config.r,
        endPointer: config.endPointer,
        speed: config.speed,
        c: config.c,
        randomEndPointer: this.randomEndPointer,
        randomControlPointer1: this.randomControlPointer1,
        randomControlPointer2: this.randomControlPointer2,
        debug: true
      }),
      new BezierCurve({
        beginPointer: config.beginPointer,
        xr: config.r,
        yr: config.r,
        endPointer: config.endPointer,
        speed: config.speed,
        c: config.c,
        randomEndPointer: this.randomEndPointer,
        randomControlPointer1: this.randomControlPointer1,
        randomControlPointer2: this.randomControlPointer2,
        debug: true
      })
    ]

  }

  /**
   *
   * @param ctx{CanvasRenderingContext2D}
   */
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

    // 叶子纹路
    // 获取两个控制点，分别相对于两条三次贝塞尔曲线的控制点的中点
    let c1 = GeometryTools.middot(this.bezierCurves[0].controlPoint1, this.bezierCurves[1].controlPoint1)
    let c2 = GeometryTools.middot(this.bezierCurves[0].controlPoint2, this.bezierCurves[1].controlPoint2)

    /**
     * 路径数组
     * @type {Array<{x:number,y:number}>}
     */
    let ps = []
    // 贝塞尔曲线1
    let ps1 = GeometryTools.Bezier.dots(20,[this.bezierCurves[0].beginPointer, this.bezierCurves[0].controlPoint1,
      this.bezierCurves[0].controlPoint2, this.bezierCurves[0].endPointer])
    // 贝塞尔曲线2
    let ps2 = GeometryTools.Bezier.dots(20,[
      this.bezierCurves[1].beginPointer, this.bezierCurves[1].controlPoint1,
      this.bezierCurves[1].controlPoint2, this.bezierCurves[1].endPointer])

    // 贝塞尔曲线3 中间那条
    let ps3 = GeometryTools.Bezier.dots(40,[ this.bezierCurves[1].beginPointer, c1, c2, this.bezierCurves[1].endPointer]);

    ps.push(...ps1, ...ps2.reverse(), ...ps3, ...ps3.reverse())
    GeometryTools.drawByPointers({ctx: ctx, color: null, dots: ps, mode: null,beginPath:true})
    ps2.reverse();
    ps3.reverse();

    for (let i = 1; i < ps1.length - 1; i += 4) {
      ctx.lineTo(ps1[i].x, ps1[i].y)
      ctx.moveTo(ps3[i * 2].x, ps3[i * 2].y);
    }
    ctx.moveTo(ps3[4].x, ps3[4].y);
    for (let i = 4; i < ps2.length - 1; i += 4) {
      ctx.lineTo(ps2[i].x, ps2[i].y)
      ctx.moveTo(
        ps3[i * 2 + 1].x, ps3[i * 2 + 1].y
      );
    }
    ctx.closePath();
    ctx.stroke();


    if (this.config.dynamic === true) {
      let ep = b1.endPointer;
      if (!this.config.fixedEndpoint) {
        ep = b1.endPointer_;
      }
      b1.refresh(ctx, true, false, ep);
      b2.refresh(ctx, true, false, ep);
    }

    // this.bezierCurves[0].drawDebug(ctx)
  }
}

export default Leaf;
