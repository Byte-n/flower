import {GeometryTools, ObjectTools} from "./tools/Tools";

const Status = {
  drawing: 0,
  finished: 1,
  undone: 2,
  pause: 3,
  play: 4,
  clear: 5
}

/**
 * 嗯... N贝塞尔曲线，演示面板
 */
class BezierPlayground {
  constructor({
                speed = 0.001,
                onlyCurve = false,
                serialNumber = false,
                controlDot = true,
                dot = {
                  r: 3
                }
              } = {}) {

    // 控制点
    this.controlDots = [];
    this.speed = 0;
    // 贝塞尔曲线坐标点
    this.bezierDots = [];
    // 其他线的点    [ [控制点], [控制点连线之间的点], [控制点连线之间的点 连线的点], ...]
    this.lineDots = [[]];
    // 配置
    this.config = {}
    // 曲线增长速率，对应公式里面的 't' 一般都是 't' 字符
    this.config.speed = speed;
    this.config.onlyCurve = onlyCurve
    this.config.serialNumber = serialNumber
    this.config.dot = dot;
    this.config.controlDot = controlDot

    // playground 配置
    this.playgroundConfig = {
      status: Status.undone,
      drag: false,
      currentDragDot: null,
      currentDragDotIndex: null
    }
  }

  pause() {
    if (this.playgroundConfig.status === Status.undone || this.playgroundConfig.status === Status.pause) {
      return;
    }
    this.playgroundConfig.status_ = this.playgroundConfig.status;
    this.playgroundConfig.status = Status.pause
  }

  play() {
    if (this.playgroundConfig.status === Status.undone || this.playgroundConfig.status === Status.undone || this.playgroundConfig.status_ === this.playgroundConfig.status) {
      return;
    }

    if (this.playgroundConfig.status_ !== undefined) {
      this.playgroundConfig.status = this.playgroundConfig.status_
      return;
    }
    this.playgroundConfig.status = Status.play
  }

  reset() {
    this.playgroundConfig.status = Status.undone

    this.playgroundConfig.drag = false;
    this.playgroundConfig.currentDragDot = null;
    this.playgroundConfig.currentDragDotIndex = null;

    this.speed = 0;
    this.bezierDots = [];
    this.controlDots = [];
    this.lineDots = [];
  }

  pushControlDot(...dots) {
    this.controlDots.push(...dots)
    // 添加控制点，就重置曲线坐标点数组     this.bezierDots.length === 0 &&
    if (this.controlDots.length !== 0) {
      this.bezierDots = [this.controlDots[0]];
    }
    this.dotsArea && this.dotsArea.val(this.controlDotsToJSON())
    this.dotsCountSpan && this.dotsCountSpan.html(this.controlDots.length)
  }

  controlDotsToJSON() {
    let str = ''
    for (let i = 0; i < this.controlDots.length; i++) {
      str += `  {"x":${this.controlDots[i].x}, "y": ${this.controlDots[i].y}},\n`
    }


    return `[\n${str.substring(0, str.length - 2)}\n]`
  }

  _data() {
    if (this.playgroundConfig.status === Status.finished) {
      this.lineDots = [this.controlDots]
      return;
    }
    if (this.playgroundConfig.status === Status.undone) {
      this.speed = 0;
      this.lineDots = [[...this.controlDots]]
      return;
    }
    // 递进
    if (this.playgroundConfig.status !== Status.pause && this.speed < 1) {
      this.speed += this.config.speed
      if (this.speed > 1) {
        this.tips("绘制完成！")
        this.speed = 1;
        this.pauseBut && this.pauseBut.hide()
        this.playgroundConfig.status = Status.finished
      }
    }

    // 添加曲线的下一个点
    let bd = GeometryTools.Bezier._bezier(this.speed, this.controlDots);

    if (isNaN(bd.x)) {
      this.tips("算数异常：NaN,是不是控制点太多了（测试最多值：171）：" + this.controlDots.length + '个控制点')
      this.playgroundConfig.status = Status.undone
      this.pauseButStatus(true)
      return;
    }
    this.bezierDots.push(bd)

    if (this.config.onlyCurve) {
      this.lineDots = [
        this.config.controlDot ? [...this.controlDots] : []
      ];
      return;
    }

    let len;
    let arr = [[...this.controlDots]]
    let cDots = [...this.controlDots];
    let cDots_ = [];
    do {
      len = cDots.length
      for (let i = 0; i < len - 1; i++) {
        cDots_.push(
          GeometryTools.Bezier._bezier(this.speed, [{
            x: cDots[i].x,
            y: cDots[i].y
          }, {
            x: cDots[i + 1].x,
            y: cDots[i + 1].y
          }])
        )
      }
      if (!cDots_.length) {
        break;
      }
      arr.push(cDots_)
      cDots = [...cDots_]
      cDots_ = [];
    }
    while (cDots.length !== 1 && cDots.length !== 0)

    this.lineDots = arr;
  }

  _draw(ctx) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

    if (this.controlDots.length === 0) {
      this.requestAnimationFrame(ctx)
      return;
    }
    this._data();

    ctx.lineWidth = 0.5
    ctx.strokeStyle = "#fff"
    ctx.fillStyle = "rgba(255,255,255,0.1)"
    ctx.beginPath();

    let dotArr = this.lineDots;
    let len = this.lineDots.length;
    let len_d, d, i, j;
    let count = 0;
    d = dotArr[0]
    for (i = 0; i < len; i++) {
      len_d = dotArr[i].length
      d = dotArr[i]
      for (j = 0; j < len_d; j++) {
        count++;
        ctx.moveTo(d[j].x + this.config.dot.r, d[j].y)
        ctx.arc(d[j].x, d[j].y, this.config.dot.r, 0, Math.PI * 2);
        ctx.moveTo(d[j].x, d[j].y)
        this.config.serialNumber && ctx.fillText(count, d[j].x - 5, d[j].y + 10)
        if (d[j + 1]) {
          ctx.lineTo(d[j + 1].x, d[j + 1].y)
        }
      }
    }
    ctx.closePath();
    ctx.stroke()
    ctx.fill()

    // 曲线路径 绿色的点

    if (d [len_d - 1]) {
      ctx.beginPath()
      ctx.strokeStyle = 'green'
      ctx.fillStyle = 'green'
      ctx.moveTo(d [len_d - 1].x, d [len_d - 1].y)
      ctx.arc(d [len_d - 1].x, d [len_d - 1].y, 3, 0, Math.PI * 2);
      ctx.closePath();
      ctx.stroke()
      ctx.fill()
    }

    // 绘制曲线
    if (this.playgroundConfig.status === Status.finished) {
      GeometryTools.drawByPointers({
        ctx: ctx,
        dots: GeometryTools.Bezier.dots(100 * this.controlDots.length, this.controlDots),
        color: 'red',
        mode: 'stroke'
      })
    } else {
      ctx.lineWidth = 1
      // 绘制曲线
      this.bezierDots.length && GeometryTools.drawByPointers(
        {
          ctx: ctx,
          color: 'red',
          dots: this.bezierDots, //GeometryTools.Bezier.pointers(100, this.controlDots)
          mode: "stroke"
        })
    }

    this.requestAnimationFrame(ctx)
  }

  requestAnimationFrame(ctx) {
    window.requestAnimationFrame(function () {
      // if (this.speed < 1) {
      //   this.draw(ctx)
      // }
      if (this.playgroundConfig.status === Status.clear) {
        this.playgroundConfig.status = Status.undone;
        this.pauseBut && this.pauseBut.show()
        this.pauseButStatus(true)
        this.reset();
      }
      this._draw(ctx)
    }.bind(this))
  }

  playground(canvas, box = document.body) {
    this.nextTips = this._nextTips();
    this._draw(canvas.getContext('2d'))
    let self = this;
    box = $(box)

    $(canvas).on({
      mousedown(e) {
        if (self.playgroundConfig.drag || self.playgroundConfig.status === Status.drawing || self.playgroundConfig.status === Status.pause) {
          return;
        }
        // 设置为拖动状态
        self.playgroundConfig.drag = true


        // 判断是否选择了一个控制点
        let sx, sy, d;
        let is = false;
        for (let i = 0; i < self.controlDots.length; i++) {
          d = self.controlDots[i];
          sx = Math.abs(e.offsetX - d.x);
          sy = Math.abs(e.offsetY - d.y);
          if (sx < self.config.dot.r && sy < self.config.dot.r) {
            // 设置控制点位当前拖动的点
            self.playgroundConfig.currentDragDot = d
            self.playgroundConfig.currentDragDotIndex = i
            is = true;
            break;
          }
        }
        if (!is && self.playgroundConfig.status !== Status.finished) {
          self.pushControlDot({x: e.offsetX, y: e.offsetY})
        }
      },
      mouseup(e) {
        self.playgroundConfig.drag = false
        self.playgroundConfig.currentDragDot = null
        self.playgroundConfig.currentDragDotIndex = null
      },
      mousemove(e) {
        if (self.playgroundConfig.drag === false) {
          return;
        }
        if (self.playgroundConfig.currentDragDotIndex !== null) {
          let d = {x: e.offsetX, y: e.offsetY};
          self.controlDots[self.playgroundConfig.currentDragDotIndex] = d
          if (self.playgroundConfig.currentDragDotIndex === 0) {
            self.bezierDots[0] = d
          }
        }
      }
    })


    this.controlPanel = $('.control');
    this.controlBut = $('.control-but');

    this.controlBut.click(function () {
      if (self.controlBut.data('control') === true) {
        self.controlBut.data('control', false)
        self.controlPanel.css('transform', 'translateX(-100%)')
        return;
      }

      self.controlPanel.css('transform', 'translateX(0%)')
      self.controlBut.data('control', true)
    });

    this.pauseBut = $('.pause-but')
      .click(function (e) {
        self.pauseButStatus()
      })
      .hide()
    this.okBut = $('.ok-but')
      .click(function () {
        if (self.playgroundConfig.status === Status.finished) {
          let cs = self.controlDots;
          self.reset()
          self.pushControlDot(...cs)
          self.playgroundConfig.status = Status.drawing
          return;
        }
        if (self.controlDots.length < 2) {
          self.tips('控制点不足两个')
          return;
        }
        if (self.playgroundConfig.status === Status.drawing) {
          self.tips("正在绘制！")
        }
        self.playgroundConfig.status = Status.drawing
        self.pauseBut.show();
      })

    this.clearBut = $('.clear-but')
      .click(function () {
        if (self.controlDots.length === 0) {
          self.tips('在我看来，此时的画板，按理来说，应该足够干净了')
          return;
        }
        self.playgroundConfig.status = Status.clear
        self.pauseBut.hide()
      })

    this.configArea = $('.config')
      .val(JSON.stringify(this.config, null, 2))
      .keyup(function (e) {
        try {
          let c = JSON.parse(self.configArea.val());
          if (!ObjectTools.isObjectValueEqual(self.config, c)) {
            Object.assign(self.config, c);
            self.tips("配置生效")
          }
        } catch (e) {
          console.log('参数不能被解析为JSON',e)
        }
      })
    this.dotsArea = $('.dots')
      .val(JSON.stringify(this.controlDots, null, 2))

    this.dotsCountSpan = $('.dots-count').html(this.controlDots.length)
  }

  pauseButStatus(status = null) {
    if (!this.pauseBut) {
      return;
    }
    if (status) {
      this.pauseBut.data('status', status)
    }
    if (this.pauseBut.data('status') === true) {
      this.pauseBut.val('Pause')
      this.pauseBut.data('status', false)
      this.play()
    } else {
      this.pauseBut.val('Play')
      this.pauseBut.data('status', true)
      this.pause()
    }
  }

  _nextTips() {
    let t = $('<div class="tips"></div>');
    t[0].addEventListener("transitionend", function (e) {
      setTimeout(function () {
        t.remove()
      }, 2000)
    })
    document.body.append(t[0])
    return t;
  }

  tips(msg) {
    this.nextTips.html(msg).css('transform', 'translateX(-50%) translateY(0%)')
    this.nextTips = this._nextTips();
  }
}


// 面板初始化
const canvas = $('<canvas></canvas>').css({
  position: 'absolute',
  left: 0,
  right: 0,
  zIndex: 0
})[0];
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let ctx = canvas.getContext('2d');

ctx.strokeStyle = '#fff'
ctx.fillStyle = '#fff'

document.body.append(canvas);
document.body.style.background = '#242424'


let b = new BezierPlayground();

b.playground(canvas)



