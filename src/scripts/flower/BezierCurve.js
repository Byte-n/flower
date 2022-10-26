import {GeometryTools} from "../tools/Tools";

/**
 * 随机的三次贝塞尔曲线
 *  用于构建花瓣的轮廓
 */
class BezierCurve {
  /**
   *
   *  beginPointer  贝塞尔曲线开始点
   *  xr            X轴方向的参考半径/偏移量
   *  yr            Y轴方向的参考半径/偏移量
   *  endPointer    贝塞尔曲线开始结束点
   *  pIncrement         过渡时使用的步进值,最大值20
   *  randomControlPointer1 获取随机控制点1的函数
   *  randomControlPointer2 获取随机控制点2的函数
   *  randomEndPointer 获取随机控结束点的函数
   *  @param config_{{
   *    beginPointer: {
   *      x: number,
   *      y: number
   *    },
   *    xr: number,
   *    yr: number,
   *    pIncrement?: number,
   *    randomControlPointer1?: (function(BezierCurve) : {x:number,y:number}),
   *    randomControlPointer2?: (function(BezierCurve) : {x:number,y:number}),
   *    randomEndPointer?: (function(BezierCurve) : {x:number,y:number})
   *  }}
   */
  constructor(config_) {
    this.config = {
      beginPointer: {x: 0, y: 0},
      xr: 230, yr: 230,
      endPointer: null,
      pIncrement: 1,
      c: 0.5,
      randomControlPointer1(bc) {
        return {
          x: bc.beginPointer.x + (bc.xr * 0.7) + (Math.random() * bc.xr * 0.25),
          y: bc.beginPointer.y + bc.yr * (0.1 + Math.random() * 0.15)
        }
      },
      randomControlPointer2(bc) {
        return {
          x: bc.beginPointer.x + bc.xr + bc.xr * 0.55 + (bc.xr * 0.1) * Math.random(),
          y: bc.beginPointer.y + bc.yr * (0.6 + Math.random() * 0.1)
        }
      },
      randomEndPointer(bc) {
        return GeometryTools.Random.dot(bc._endPointer.x, bc._endPointer.y, bc.xr / 15)
      }
    }
    Object.assign(this.config, config_)
    this.xr = this.config.xr;
    this.yr = this.config.yr;
    this.beginPointer = this.config.beginPointer;

    if (this.config.endPointer) {
      this._endPointer = this.config.endPointer;
    } else {
      this._endPointer = this.dotHandle({
        x: this.beginPointer.x + 2 * this.xr, y: this.beginPointer.y
      })
    }

    this.pIncrement = 1;
    if (!isNaN(this.config.pIncrement)) {
      this.pIncrement = this.config.pIncrement % 3;
    }
    // [0,100]
    this.p = 1;

    this.randomControlPointer1 = this.config.randomControlPointer1
    this.randomControlPointer2 = this.config.randomControlPointer2
    this.randomEndPointer = this.config.randomEndPointer

    /// 终点与起点水平方向的夹角和弧度值
    this.radian = GeometryTools.getAngle(this.beginPointer, this._endPointer);

    this.controlPoint1 = this.getRandomControlPointer1()
    let c1 = this.getRandomControlPointer1()
    this.controlPoint1 = {
      cur: {...c1},
      source: {...c1},
      target: this.getRandomControlPointer1()
    }
    c1 = this.getRandomControlPointer2()
    this.controlPoint2 = {
      cur: {...c1},
      source: {...c1},
      target: this.getRandomControlPointer2()
    }
    this.endPointer = {
      cur: {...this._endPointer},
      source: {...this._endPointer},
      target: this.getRandomEndPointer()
    }
  }

  /**
   * 过渡
   * @param ctx
   * @param endT
   * @param endPoint
   */
  transition(ctx, endT, endPoint) {
    if (this.p >= 100) {
      this.random();
    } else {
      this.controlPoint1.cur = GeometryTools.move(this.controlPoint1.source, this.controlPoint1.target, this.p / 100);
      this.controlPoint2.cur = GeometryTools.move(this.controlPoint2.source, this.controlPoint2.target, this.p / 100);
      if (endT) {
        this.endPointer.target = endPoint;
      }
      this.endPointer.cur = GeometryTools.move(this.endPointer.source, endPoint, this.p / 100);
      this.p += this.pIncrement;
    }
  }


  random() {
    this.controlPoint1.source = this.controlPoint1.target;
    this.controlPoint1.target = this.getRandomControlPointer1();
    this.controlPoint2.source = this.controlPoint2.target;
    this.controlPoint2.target = this.getRandomControlPointer2();
    this.endPointer.source = this.endPointer.target;
    this.endPointer.target = this.getRandomEndPointer();
    this.p = 0;
  }

  /**
   * 绘制路径
   * @param ctx
   */
  drawPath(ctx) {
    // 起点
    ctx.moveTo(this.beginPointer.x, this.beginPointer.y);
    ctx.bezierCurveTo(
      // 控制点1
      this.controlPoint1.cur.x, this.controlPoint1.cur.y,
      // 控制点2
      this.controlPoint2.cur.x, this.controlPoint2.cur.y,
      // 结束点
      this.endPointer.cur.x, this.endPointer.cur.y,
    );
  }

  dotHandle(pointer) {
    return GeometryTools.rotationDot(this.beginPointer, pointer, this.radian);
  }

  getRandomControlPointer1() {
    return this.dotHandle(this.randomControlPointer1(this))
  }

  getRandomControlPointer2() {
    return this.dotHandle(this.randomControlPointer2(this))
  }

  getRandomEndPointer() {
    return this.randomEndPointer(this)
  }
}

BezierCurve.prototype.drawDebugDot = function (ctx, bz) {
  return;
  ctx.beginPath();
  ctx.fillStyle = "#0093ff";

  let dotR = 5;
  ctx.moveTo(bz.controlPoint1_.x, bz.controlPoint1_.y);
  ctx.arc(bz.controlPoint1_.x, bz.controlPoint1_.y, dotR, 0, dotR * Math.PI)

  ctx.moveTo(bz.controlPoint2_.x, bz.controlPoint2_.y);
  ctx.arc(bz.controlPoint2_.x, bz.controlPoint2_.y, dotR, 0, dotR * Math.PI)
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.fillStyle = "#ff0000";
  ctx.moveTo(bz.beginPointer.x, bz.beginPointer.y);
  ctx.arc(bz.beginPointer.x, bz.beginPointer.y, dotR, 0, dotR * Math.PI)


  ctx.moveTo(bz.controlPoint1.x, bz.controlPoint1.y);
  ctx.arc(bz.controlPoint1.x, bz.controlPoint1.y, dotR, 0, dotR * Math.PI)

  ctx.moveTo(bz.controlPoint2.x, bz.controlPoint2.y);
  ctx.arc(bz.controlPoint2.x, bz.controlPoint2.y, dotR, 0, dotR * Math.PI)
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.fillStyle = "#0020ff";
  ctx.moveTo(bz.endPointer.x, bz.endPointer.y);
  ctx.arc(bz.endPointer.x, bz.endPointer.y, dotR, 0, dotR * Math.PI)
  ctx.closePath();
  ctx.fill();

  // ctx.beginPath();
  // ctx.strokeStyle = "#ffffff";
  // ctx.moveTo(bz.beginPointer.x, bz.beginPointer.y);
  // ctx.lineTo(bz.endPointer.x, bz.endPointer.y);
  // ctx.closePath();
  // ctx.stroke();
}

export default BezierCurve;
