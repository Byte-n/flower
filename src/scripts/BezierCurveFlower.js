import {GeometryTools} from './Tools'
import Filigree from "./Filigree";
import Petal from "./Petal";
import Leaf from "./Leaf";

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
        amount: 520,
        color1: 'rgba(249,245,154,0.3)',
        color2: 'rgba(241,236,138,0.9)',
        color3: 'rgba(248,182,103,0.8)'
      }
    }
    this.config.x = (this.canvas.width) / 2;
    this.config.y = (this.canvas.height) / 2;

    Object.assign(this.config, config);

    this.config.r /= 4

    this.petalR = this.config.r * 1.5;
    this.leafR = this.config.r * 2;
    this.filigreeR = this.config.r * 0.75;
    // 获取圆上的点
    this.petalEndPointers = GeometryTools.Circle.pointers(this.config.x, this.config.y, this.petalR, this.config.petalCount);
    this.leafPointers = GeometryTools.Circle.pointers(this.config.x, this.config.y, this.leafR, this.config.petalCount * 2);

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
    for (let i = 1; i < len + 1; i+=1) {
      this.leafs.push(new Leaf({
        beginPointer: {
          x: this.config.x,
          y: this.config.y
        },
        r: this.leafR / 2,
        endPointer: this.leafPointers[len - i],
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

    // this.petals.length = 0;
    // this.leafs.length = 2
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.lineWidth = 0.5

    // 背景
    if (this.config.bg.enabled) {
      GeometryTools.drawByPointers(this.ctx, this.config.bg.color, this.petalEndPointers, this.config.bg.mode);
    }


    // 花瓣渐变填充
    let f = this.ctx.createRadialGradient(
      this.config.x, this.config.y, 0,
      this.config.x, this.config.y, this.config.r * 2
    );
    f.addColorStop(0, 'rgba(159,202,61,0.69)');
    f.addColorStop(0.5, '#57b601');
    f.addColorStop(0.9, '#459200');
    this.ctx.fillStyle = f;
    this.ctx.strokeStyle = "#2e7900";


    // 绘制叶子
    for (let i = 0; i < this.leafs.length; i++) {
      this.leafs[i].draw(this.ctx)
    }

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

    // 绘制花瓣
    for (let i = 0; i < this.petals.length; i++) {
      this.petals[i].draw(this.ctx)
    }

    // 绘制花丝
    if (this.config.filigree.enabled) {
      this.filigree.draw(this.ctx)
    }

    // Test


    // 动态
    if (this.config.dynamic === true) {
      window.requestAnimationFrame(this.draw.bind(this));
    }
  }

}

export default BezierCurveFlower;
