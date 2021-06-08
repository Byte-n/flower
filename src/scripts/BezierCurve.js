import {GeometryTools} from "./Tools";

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
   *  speed         过渡时使用的步进值
   *  c             过渡时，允许两点之间的最小值。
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
   *    speed: number,
   *    c: number,
   *    randomControlPointer1: (function(BezierCurve) : {x:number,y:number}),
   *    randomControlPointer2: (function(BezierCurve) : {x:number,y:number}),
   *    randomEndPointer: (function(BezierCurve) : {x:number,y:number})
   *  }}
   */
  constructor(config_) {
    this.config = {
      beginPointer: {x: 0, y: 0},
      xr: 230, yr: 230,
      endPointer: null,
      speed: 0.5,
      c: 0.5,
      randomControlPointer1(bc) {
        return {
          x: bc.beginPointer.x + Math.random() * (bc.xr * 1.25),
          y: bc.beginPointer.y + bc.yr * (0.1 + Math.random() * 0.15)
        }
      },
      randomControlPointer2(bc) {
        return {
          x: bc.beginPointer.x + bc.xr + bc.xr * 0.55 + (bc.xr * 0.2) * Math.random(),
          y: bc.beginPointer.y + bc.yr * (0.6 + Math.random() * 0.2)
        }
      },
      randomEndPointer(bc) {
        return bc.endPointers[~~(Math.random() * bc.endPointers.length)]
      }
    }
    Object.assign(this.config, config_)
    this.xr = this.config.xr;
    this.yr = this.config.yr;
    this.beginPointer = this.config.beginPointer;

    if (this.config.endPointer) {
      this.endPointer = this.config.endPointer;
    } else {
      this.endPointer = this.dotHandle({
        x: this.beginPointer.x + 2 * this.xr, y: this.beginPointer.y
      })
    }

    this.endPointers = GeometryTools.Circle.pointers(this.endPointer.x, this.endPointer.y, this.xr / 9, 10);

    this.randomControlPointer1 = this.config.randomControlPointer1
    this.randomControlPointer2 = this.config.randomControlPointer2
    this.randomEndPointer = this.config.randomEndPointer

    /// 终点与起点水平方向的夹角和弧度值
    this.radian = GeometryTools.getAngle(this.beginPointer, this.endPointer);

    this.controlPoint1 = this.getRandomControlPointer1();
    this.controlPoint2 = this.getRandomControlPointer2();

    this.controlPoint1_ = this.getRandomControlPointer1();
    this.controlPoint2_ = this.getRandomControlPointer2();

    this.endPointer_ = this.endPointer;

    this.speed = 0.1;
    if (!isNaN(this.config.speed)) {
      this.speed = this.config.speed;
    }
    this.c = 0.1;
    if (!isNaN(this.config.c)) {
      this.c = this.config.c;
    }
  }

  dotHandle(pointer) {
    return GeometryTools.rotationPoint(this.beginPointer, pointer, this.radian);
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

  /**
   * 刷新曲线
   * @param ctx
   * @param transition{boolean} 是否有过渡效果。需要反复调用此对象的此方法来实现过渡效果。
   * @param now{boolean}   transition 为true时才会生效。true标识立即开始对新的位置进行过渡。
   * @param endPointer_
   */
  refresh(ctx, transition, now, endPointer_) {
    if (transition === true) {
      if (now === true) {
        this.controlPoint1_ = this.getRandomControlPointer1();
        this.controlPoint2_ = this.getRandomControlPointer2();
      }
      this.transition(ctx, endPointer_, false)
    } else {
      this.controlPoint1 = this.getRandomControlPointer1();
      this.controlPoint2 = this.getRandomControlPointer2();
    }
  }

  /**
   * 过渡
   * @param ctx
   * @param endPointer_
   * @param debug
   */
  transition(ctx, endPointer_, debug = false) {
    if (
      Math.abs(this.controlPoint1.x - this.controlPoint1_.x) < this.c
      &&
      Math.abs(this.controlPoint1.y - this.controlPoint1_.y) < this.c
      &&
      Math.abs(this.controlPoint2.x - this.controlPoint2_.x) < this.c
      &&
      Math.abs(this.controlPoint2.y - this.controlPoint2_.y) < this.c
      &&
      Math.abs(endPointer_.x - endPointer_.x) < this.c
      &&
      Math.abs(endPointer_.y - endPointer_.y) < this.c
    ) {
      this.controlPoint1_ = this.getRandomControlPointer1();
      this.controlPoint2_ = this.getRandomControlPointer2();
      this.endPointer_ = this.getRandomEndPointer();
    } else {
      this.controlPoint1 = GeometryTools.oldPointerToNewPointer(this.controlPoint1, this.controlPoint1_, this.speed, this.c);
      this.controlPoint2 = GeometryTools.oldPointerToNewPointer(this.controlPoint2, this.controlPoint2_, this.speed, this.c);
      this.endPointer = GeometryTools.oldPointerToNewPointer(this.endPointer, endPointer_, this.speed / 6, this.c / 5);
    }

    if (!debug) {
      return;
    }
    ctx.beginPath();
    ctx.fillStyle = "#0093ff";

    let dotR = 5;
    ctx.moveTo(this.controlPoint1_.x, this.controlPoint1_.y);
    ctx.arc(this.controlPoint1_.x, this.controlPoint1_.y, dotR, 0, dotR * Math.PI)

    ctx.moveTo(this.controlPoint2_.x, this.controlPoint2_.y);
    ctx.arc(this.controlPoint2_.x, this.controlPoint2_.y, dotR, 0, dotR * Math.PI)
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = "#ff0000";
    ctx.moveTo(this.beginPointer.x, this.beginPointer.y);
    ctx.arc(this.beginPointer.x, this.beginPointer.y, dotR, 0, dotR * Math.PI)


    ctx.moveTo(this.controlPoint1.x, this.controlPoint1.y);
    ctx.arc(this.controlPoint1.x, this.controlPoint1.y, dotR, 0, dotR * Math.PI)

    ctx.moveTo(this.controlPoint2.x, this.controlPoint2.y);
    ctx.arc(this.controlPoint2.x, this.controlPoint2.y, dotR, 0, dotR * Math.PI)
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = "#fcc900";
    ctx.moveTo(this.endPointer.x, this.endPointer.y);
    ctx.arc(this.endPointer.x, this.endPointer.y, dotR, 0, dotR * Math.PI)
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = "#1bff00";
    ctx.moveTo(this.beginPointer.x, this.beginPointer.y);
    ctx.lineTo(this.endPointer.x, this.endPointer.y);

    ctx.stroke();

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
      this.controlPoint1.x, this.controlPoint1.y,
      // 控制点2
      this.controlPoint2.x, this.controlPoint2.y,
      // 结束点
      this.endPointer.x, this.endPointer.y,
    );
  }
}

export default BezierCurve;
