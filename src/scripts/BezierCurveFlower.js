import {GeometryTools} from './Tools'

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
   *  @param config_
   */
  constructor(config_) {
    this.config = {
      beginPointer: {x: 0, y: 0},
      xr: 230, yr: 230,
      endPointer: null,
      speed: 0.5,
      c: 0.5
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

    /// 终点与起点水平方向的夹角和弧度值
    this.radian = GeometryTools.getAngle(this.beginPointer, this.endPointer);

    this.controlPoint1 = this.getRandomControlPointer1();
    this.controlPoint2 = this.getRandomControlPointer2();

    this.controlPoint1_ = this.getRandomControlPointer1();
    this.controlPoint2_ = this.getRandomControlPointer2();

    this.endPointers = GeometryTools.Circle.pointers(this.endPointer.x, this.endPointer.y, this.xr / 3, 10);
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
    return this.dotHandle({
      x: this.beginPointer.x + Math.random() * (this.xr * 1.25),
      y: this.beginPointer.y + this.yr * (0.15 + Math.random() * 0.2)
    })
  }

  getRandomControlPointer2() {
    return this.dotHandle({
      x: this.beginPointer.x + this.xr + Math.random() * (this.xr * 0.75),
      y: this.beginPointer.y + this.yr * (0.6 + Math.random() * 0.20)
    })
  }

  getRandomEndPointer() {
    return this.endPointers[~~(Math.random() * this.endPointers.length)]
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

}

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
    ctx.strokeStyle = "#ececec";

    ctx.moveTo(b1.beginPointer.x, b1.beginPointer.y);
    ctx.bezierCurveTo(
      // 控制点1
      b1.controlPoint1.x, b1.controlPoint1.y,

      // 控制点2
      b1.controlPoint2.x, b1.controlPoint2.y,

      // 结束点
      b1.endPointer.x, b1.endPointer.y,
    );
    ctx.moveTo(b2.beginPointer.x, b2.beginPointer.y);
    ctx.bezierCurveTo(
      // 控制点1
      b2.controlPoint1.x, b2.controlPoint1.y,

      // 控制点2
      b2.controlPoint2.x, b2.controlPoint2.y,

      // 结束点
      b2.endPointer.x, b2.endPointer.y,
    );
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

class BezierCurveFlower {
  /**
   * 创建花
   * @param config-{null}     配置参数
   * @param config.canvas-{null|string|Element}  画板
   * @param config.x{number} X坐标
   * @param config.y-{number} Y坐标
   * @param config.r-{number} 半径
   * @param config.speed-{number} 花瓣动态过渡的时候的点到点的步进量
   * @param config.c-{number} 花瓣动态过渡的时候的点到点的最小距离
   * @param config.petalCount-{number} 花瓣数量
   * @param config.dynamic-{boolean} 是否是动态的
   * @param config.fixedEndpoint-{boolean} 动态->是否固定终点（不固定更符合现实语义）
   * @param config.bg.enabled-{boolean} 是否显示背景
   * @param config.bg.color-{string} 背景颜色
   * @param config.bg.mode-{'stroke'|'fill'|'fill-stroke'} 背景样式
   */
  constructor(config) {
    this.box = document.body;
    if (config && config.canvas) {
      this.canvas = $(config.canvas)[0];
    } else {
      this.canvas = $('<canvas></canvas>').css({
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 0
      })[0];
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      this.box.append(this.canvas);
    }

    this.ctx = this.canvas.getContext('2d');


    this.config = {
      r: 100,
      x: 0,
      y: 0,
      speed: 0.5,
      c: 0.5,
      petalCount: 10, // 花瓣数量
      dynamic: true,
      fixedEndpoint: false,
      bg: {
        enabled: true,
        color: "rgba(255,255,255,0.3)",
        mode: 'stroke'
      },
      filigree: {
        enabled: true,
        amount: 152,
        color1: 'rgba(252,182,27,0.1)',
        color2: 'rgba(252,182,27,0.67)',
        color3: 'rgba(252,202,33,0.61)'
      }
    }
    this.config.x = (this.canvas.width) / 2;
    this.config.y = (this.canvas.height) / 2;

    Object.assign(this.config, config);

    this.config.r /= 4

    // 获取圆上的点
    this.circlePointers = GeometryTools.Circle.pointers(this.config.x, this.config.y, this.config.r * 2, this.config.petalCount);

    this.petals = [];

    // 创建花瓣
    let len = this.circlePointers.length;
    for (let i = 1; i < len + 1; i++) {
      this.petals.push(new Petal({
        beginPointer: {
          x: this.config.x,
          y: this.config.y
        },
        r: this.config.r,
        endPointer: this.circlePointers[len - i],
        speed: this.config.speed,
        c: this.config.c,
        dynamic: this.config.dynamic,
        fixedEndpoint: this.config.fixedEndpoint
      }))
    }

    this.filigreePointers = GeometryTools.Circle.pointers(this.config.x, this.config.y, this.config.r / 1.5, this.config.filigree.amount);
    this.filigrees = []
    let p;
    for (let i = 0; i < this.filigreePointers.length; i++) {
      p = this.filigreePointers[i];
      this.filigrees.push(
        new BezierCurve({
          beginPointer: {
            x: this.config.x,
            y: this.config.y
          },
          xr: this.config.r / 3,
          yr: (this.config.r / 5) * (Math.random() < 0.5 ? 1 : -2),
          endPointer: GeometryTools.Random.pointer(p.x, p.y, this.config.r / 2.3),
          speed: this.config.speed,
          c: this.config.c
        })
      )
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.lineWidth = 0.5

    // 背景
    if (this.config.bg.enabled) {
      GeometryTools.drawByPointers(this.ctx, this.config.bg.color, this.circlePointers, this.config.bg.mode);
    }
    // 花瓣渐变填充
    let f = this.ctx.createRadialGradient(
      this.config.x, this.config.y, 0,
      this.config.x, this.config.y, this.config.r * 2
    );
    f.addColorStop(0, 'rgba(253,223,223,1)');
    f.addColorStop(0.7, '#f59a9a');
    this.ctx.fillStyle = f;

    // 绘制花瓣
    for (let i = 0; i < this.petals.length; i++) {
      this.petals[i].draw(this.ctx)
    }

    // 绘制花丝
    if (this.config.filigree.enabled) {
      this.drawFiligrees();
    }

    // 动态
    if (this.config.dynamic === true) {
      window.requestAnimationFrame(this.draw.bind(this));
    }
  }

  drawFiligrees() {
    this.ctx.beginPath();

    // 渐变花丝填充
    let f = this.ctx.createRadialGradient(
      this.config.x, this.config.y, 0,
      this.config.x, this.config.y, this.config.r / 1.5
    );
    f.addColorStop(0, this.config.filigree.color1);
    f.addColorStop(0.9, this.config.filigree.color2);
    this.ctx.strokeStyle = f
    // 设置线条的宽度
    this.ctx.lineWidth = 2.3
    // 绘制花丝
    for (let i = 0; i < this.filigrees.length; i++) {
      let b1 = this.filigrees[i];
      b1.refresh(this.ctx, true, false, b1.endPointer_)
      this.ctx.moveTo(this.config.x, this.config.y);
      this.ctx.bezierCurveTo(
        b1.controlPoint1.x, b1.controlPoint1.y,
        b1.controlPoint2.x, b1.controlPoint2.y,
        b1.endPointer.x, b1.endPointer.y,
      );
    }
    this.ctx.moveTo(this.config.x, this.config.y);
    this.ctx.closePath();
    this.ctx.stroke()

    // 绘制圆
    this.ctx.beginPath();
    this.ctx.fillStyle = this.config.filigree.color3
    for (let i = 0; i < this.filigrees.length; i++) {
      let b1 = this.filigrees[i];
      this.ctx.moveTo(b1.endPointer.x, b1.endPointer.y);
      this.ctx.arc(b1.endPointer.x, b1.endPointer.y, 2, 0, Math.PI * 2);
    }
    this.ctx.closePath();
    this.ctx.fill()
  }

}

export default BezierCurveFlower;
