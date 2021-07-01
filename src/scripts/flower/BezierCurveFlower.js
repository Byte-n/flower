import {GeometryTools} from '../tools/Tools'
import Filigree from "./Filigree";
import Petal from "./Petal";
import Leaf from "./Leaf";

class BezierCurveFlower {
  /**
   * 创建花
   *
   * 如果key对应的参数是一个对象，则需要传入该对象的全部参数。因为覆盖默认值使用的是Object.assign
   *
   * @param config-{null}     配置参数
   * @param config.box-{null|string|Element}  存放画板的盒子
   * @param config.canvas-{null|string|Element}  画板
   * @param config.x{number} X坐标
   * @param config.y-{number} Y坐标
   * @param config.r-{number} 半径
   * @param config.speed-{number} 花瓣动态过渡的时候的点到点的步进量
   * @param config.c-{number} 花瓣动态过渡的时候的点到点的最小距离
   * @param config.dynamic-{boolean} 是否是动态的
   *
   * @param config{{
   *   box: null|string|Element ,
   *   r: number,
   *   x: number,
   *   y:number,
   *   speed: number,
   *   c: number,
   *   dynamic: boolean,
   *   fixedEndpoint: boolean,
   *   bg: {
   *     enabled: boolean,
   *     color: string,
   *     mode: 'stroke'|'fill'|'fill-stroke'
   *   },
   *   filigree: {
   *     enabled: boolean,
   *     amount: number
   *   },
   *   petal: {
   *     enabled: boolean,
   *     amount: number,
   *   },
   *   leaf: {
   *     enabled: boolean,
   *     amount: number,
   *   }
   *
   * }}
   */
  constructor(config) {
    this.enabled = true;
    this.box = null;
    if (config ){
      this.box =  config.box || document.body
    }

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
      r: 230,
      x: 0,
      y: 0,
      speed: 0.5,
      c: 0.5,
      dynamic: true,
      fixedEndpoint: false,
      bg: {
        enabled: false,
        color: "rgba(255,255,255,0.23)",
        mode: 'fill-stroke'
      },
      filigree: {
        enabled: true,
        amount: 520
      },
      petal: {
        enabled: true,
        amount: 10
      },
      leaf: {
        enabled: true,
        amount: 15
      }
    }
    this.config.x = (this.canvas.width) / 2;
    this.config.y = (this.canvas.height) / 2;

    Object.assign(this.config, config);

    this.config.r /= 2

    this.petalR = this.config.r * 1.5;
    this.leafR = this.config.r * 2;
    this.filigreeR = this.config.r * 0.75;

    // 获取圆上的点
    this.petalEndPointers = GeometryTools.Circle.dots(this.config.x, this.config.y, this.petalR, this.config.petal.amount);
    this.leafPointers = GeometryTools.Circle.dots(this.config.x, this.config.y, this.leafR, this.config.leaf.amount);

    this.petals = [];
    this.leafs = [];

    // 创建花瓣
    let len = this.petalEndPointers.length;
    for (let i = 1; i < len + 1; i++) {
      this.petals.push(new Petal({
        beginPointer: {
          x: this.config.x,
          y: this.config.y
        },
        r: this.petalR / 2,
        endPointer: this.petalEndPointers[len - i],
        speed: this.config.speed,
        c: this.config.c,
        dynamic: this.config.dynamic,
        fixedEndpoint: this.config.fixedEndpoint
      }))
    }
    // 创建叶子
    len = this.leafPointers.length;
    for (let i = 0; i < len ; i += 1) {
      this.leafs.push(new Leaf({
        beginPointer: {
          x: this.config.x,
          y: this.config.y
        },
        r: this.leafR / 2,
        endPointer: this.leafPointers[len - 1 - i],
        speed: this.config.speed,
        c: this.config.c,
        dynamic: this.config.dynamic,
        fixedEndpoint: this.config.fixedEndpoint
      }))
    }

    // 花丝
    this.filigree = new Filigree({
      beginPointer: {
        x: this.config.x,
        y: this.config.y
      },
      r: this.filigreeR,
      speed: this.config.speed,
      c: this.config.c,
      ...this.config.filigree
    })

    // this.config.bg.enabled = false;
    // this.config.petal.enabled = false;
    // this.config.filigree.enabled = false;
    // this.petals.length = 0;
    // this.leafs.length = 1
  }

  draw() {
    if (!this.enabled){
      return;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // 背景
    if (this.config.bg.enabled) {
      this.ctx.lineWidth = 1
      GeometryTools.drawByDots(
        {
          ctx: this.ctx,
          color: this.config.bg.color,
          dots: this.leafPointers,
          mode: this.config.bg.mode
        });
    }
    let f;
    if (this.config.leaf.enabled) {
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

    if (this.config.petal.enabled) {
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

    if (this.config.filigree.enabled) {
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
      if (this.config.filigree.enabled) {
        this.filigree.draw(this.ctx, 'rgba(248,182,103,0.8)')
      }

    }

    // 动态
    if (this.config.dynamic === true) {
      window.requestAnimationFrame(this.draw.bind(this));
    }
  }

  stop(){
    this.enabled = false;
    window.cancelAnimationFrame(this.animationID)
  }

  start(){
    this.enabled = true;
    this.draw()
  }
}

export default BezierCurveFlower;
