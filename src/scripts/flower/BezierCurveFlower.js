import {GeometryTools, AnimationFrameTool} from '../tools/Tools'
import Filigrees from "./Filigrees";
import Petal from "./Petal";
import Leaf from "./Leaf";
import BezierCurve from "./BezierCurve";

class BezierCurveFlower {
  /**
   * 创建花
   *
   * 如果key对应的参数是一个对象，则需要传入该对象的全部参数。因为覆盖默认值使用的是Object.assign
   *
   *
   * @param config{{
   *   box?: HTMLElement ,
   *   canvas?: HTMLCanvasElement,
   *   r?: number,
   *   x?: number,
   *   y?:number,
   *   pIncrement?: number,
   *   dynamic?: boolean,
   *   fixedEndpoint?: boolean,
   *   bg?: {
   *     enabled: boolean,
   *     color: string,
   *     mode: 'stroke'|'fill'|'fill-stroke'
   *   },
   *   filigree?: {
   *     enabled: boolean,
   *     amount: number
   *   },
   *   petal?: {
   *     enabled: boolean,
   *     amount: number,
   *   },
   *   leaf?: {
   *     enabled: boolean,
   *     amount: number,
   *   }
   *
   * }}
   */
  constructor(config = {}) {
    this.enabled = true;
    this.box = document.body;

    (config.box instanceof HTMLElement) && (this.box = config.box);

    if (config.canvas instanceof HTMLCanvasElement) {
      this.canvas = config.canvas;
    } else {
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.box.clientWidth;
      this.canvas.height = this.box.clientHeight;
      this.box.append(this.canvas);
    }

    this.ctx = this.canvas.getContext('2d');

    // default values
    this.config = {
      pIncrement: 1,
      dynamic: true,
      fixedEndpoint: false,
      bg: {
        enabled: true,
        color: "rgba(255,255,255,0.23)",
        mode: 'fill-stroke'
      },
      filigree: {
        enabled: true,
        amount: 520
      },
      petal: {
        enabled: true,
        amount: 12
      },
      leaf: {
        enabled: true,
        amount: 13
      }
    }
    this.config.x = (this.canvas.width) / 2;
    this.config.y = (this.canvas.height) / 2;
    this.config.r = this.canvas.width < this.canvas.height ? this.canvas.width / 2 : this.canvas.height / 2;
    Object.assign(this.config, config);

    // set
    this.config.r /= 2
    this.petalR = this.config.r * 1.55;
    this.leafR = this.config.r * 2;
    this.filigreeR = this.config.r * 0.85;

    if (!this.config.leaf.enabled && this.config.petal.enabled) {
      this.petalR = this.leafR;
    }

    // 获取圆上的点
    this.petalEndPointers = GeometryTools.Circle.dots(this.config.x, this.config.y, this.petalR, this.config.petal.amount);
    this.leafPointers = GeometryTools.Circle.dots(this.config.x, this.config.y, this.leafR, this.config.leaf.amount);

    this.petals = [];
    this.leafs = [];
    let len;
    this._debug = {
      enabled: this.config._debug,
      bzs: []
    }

    // 创建花瓣
    if (this.config.petal.enabled) {
      len = this.petalEndPointers.length;
      for (let i = 1; i < len + 1; i++) {
        let petal = new Petal({
          beginPointer: {
            x: this.config.x,
            y: this.config.y
          },
          r: this.petalR / 2,
          endPointer: this.petalEndPointers[len - i],
          pIncrement: this.config.pIncrement,
          dynamic: this.config.dynamic,
          fixedEndpoint: this.config.fixedEndpoint
        });
        this.petals.push(petal)
        this._debug && this._debug.bzs.push(...petal.bezierCurves)
      }
    }

    // 创建叶子
    if (this.config.leaf.enabled) {
      len = this.leafPointers.length;
      for (let i = 0; i < len; i += 1) {
        let leaf = new Leaf({
          beginPointer: {
            x: this.config.x,
            y: this.config.y
          },
          r: this.leafR / 2,
          endPointer: this.leafPointers[len - 1 - i],
          pIncrement: this.config.pIncrement,
          dynamic: this.config.dynamic,
          fixedEndpoint: this.config.fixedEndpoint
        });
        this.leafs.push(leaf)
        this._debug && this._debug.bzs.push(...leaf.bezierCurves)
      }
    }

    // 花丝
    this.config.filigree.enabled && (
      this.filigrees = new Filigrees({
        beginPointer: {
          x: this.config.x,
          y: this.config.y
        },
        r: this.filigreeR,
        pIncrement: this.config.pIncrement,
        ...this.config.filigree,
        fixedEndpoint: this.config.fixedEndpoint

      })
    )
    // this._debug && this.filigrees
    // && this._debug.bzs.push(...this.filigrees.filigrees)
  }

  _draw() {
    if (!this.enabled) {
      return;
    }

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 背景
    if (this.config.bg.enabled) {
      this.ctx.lineWidth = 1
      let dots = []
      for (let i = 0; i < this.leafs.length; i++) {
        dots.push(this.leafs[i].bezierCurves[0].endPointer.cur)
      }
      GeometryTools.drawByDots(
        {
          ctx: this.ctx,
          color: this.config.bg.color,
          dots: dots,
          mode: this.config.bg.mode
        });
    }

    let f;
    // 叶子处理
    if (this.leafs.length) {
      f = this.ctx.createRadialGradient(
        this.config.x, this.config.y, 0,
        this.config.x, this.config.y, this.config.r * 2
      );
      f.addColorStop(0, 'rgba(159,202,61,0.9)');
      f.addColorStop(0.5, '#57b601');
      f.addColorStop(0.9, '#459200');
      this.ctx.fillStyle = f;
      this.ctx.strokeStyle = "#266600";
      this.ctx.lineWidth = 0.2


      // 绘制叶子
      for (let i = 0; i < this.leafs.length; i++) {
        this.leafs[i].draw(this.ctx)
      }
    }

    // 花瓣处理
    if (this.petals.length) {
      // 花瓣渐变填充
      f = this.ctx.createRadialGradient(
        this.config.x, this.config.y, 0,
        this.config.x, this.config.y, this.config.r * 2
      );
      f.addColorStop(0, 'rgba(248,182,182,0.99)');
      f.addColorStop(0.5, 'rgb(248,107,107)');
      f.addColorStop(0.7, 'rgb(250,97,97)');
      this.ctx.fillStyle = f;
      this.ctx.strokeStyle = "#ececec";
      this.ctx.lineWidth = 0.5

      // 绘制花瓣
      for (let i = 0; i < this.petals.length; i++) {
        this.petals[i].draw(this.ctx)
      }
    }

    // 花丝处理
    if (this.filigrees instanceof Filigrees) {
      // 渐变花丝填充
      f = this.ctx.createRadialGradient(
        this.config.x, this.config.y, 0,
        this.config.x, this.config.y, this.config.r / 2.5
      );
      f.addColorStop(0, 'rgba(249,245,154,0.3)');
      f.addColorStop(0.9, 'rgba(241,230,112,0.9)');
      this.ctx.strokeStyle = f
      // 设置线条的宽度
      this.ctx.lineWidth = 1
      // 绘制花丝
      this.filigrees.draw(this.ctx, 'rgba(248,182,103,0.8)')
    }

    //debug查看控制点处理
    if (this._debug.enabled) {
      for (let bz of this._debug.bzs) {
        BezierCurve.prototype.drawDebugDot(this.ctx, bz)
      }
    }

    // // 动态
    // if (this.config.dynamic === true) {
    //   this.requestAnimationFramID = window.requestAnimationFrame(this.draw.bind(this));
    // }
  }

  stop() {
    this.enabled = false;
    this._af.stop()
    // window.cancelAnimationFrame(this.requestAnimationFramID)
  }

  start() {
    this.enabled = true;
    // 动态
    if (this.config.dynamic === true) {
      if (!this._af){
        this._af=AnimationFrameTool.create(30, this._draw.bind(this))
      }
      this._af.start()
    } else {
      this._draw()
    }
  }
}

export default BezierCurveFlower;
