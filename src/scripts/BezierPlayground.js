import {GeometryTools} from "./Tools";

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
                dot = {
                  r: 5
                }
              }) {

    // 控制点
    this.controlDots = [];
    this.speed = 0;
    // 曲线增长速率，对应公式里面的 't' 一般都是 't' 字符
    this.speed_ = speed;
    // 贝塞尔曲线坐标点
    this.bezierDots = [];
    // 其他线的点    [ [控制点], [控制点连线之间的点], [控制点连线之间的点 连线的点], ...]
    this.lineDots = [[]];
    // 配置
    this.config = {}
    this.config.dot = dot;

    // playground 配置
    this.playgroundConfig = {
      status: Status.undone,
      drag: false,
      currentDragDot: null,
      currentDragDotIndex: null
    }
  }

  pause() {
    this.playgroundConfig.status_ = this.playgroundConfig.status;
    this.playgroundConfig.status = Status.pause
  }

  play() {
    if (this.playgroundConfig.status_) {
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
  }

  _data() {
    if (this.playgroundConfig.status === Status.undone) {
      this.speed = 0;
      this.lineDots = [[...this.controlDots]]
      return;
    }
    // 递进
    if (this.playgroundConfig.status !== Status.pause && this.speed < 1) {
      this.speed += this.speed_
      if (this.speed > 1) {
        this.speed = 1;
        this.pauseBut && this.pauseBut.css('display', 'none')
        this.playgroundConfig.status = Status.finished
      }
    }

    // 添加曲线的下一个点
    this.bezierDots.push(GeometryTools.Bezier._bezier(this.speed, this.controlDots))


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

  draw(ctx) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

    if (this.controlDots.length === 0) {
      this.requestAnimationFrame(ctx)
      return;
    }
    if (this.playgroundConfig.status === Status.finished) {
      GeometryTools.drawByPointers({
        ctx: ctx,
        pointers: GeometryTools.Bezier.pointers(100 * this.controlDots.length, this.controlDots),
        color: 'red',
        mode: 'stroke'
      })
      this.lineDots = [this.controlDots]
    } else {
      this._data();

      ctx.lineWidth = 1
      // 绘制曲线
      this.bezierDots.length && GeometryTools.drawByPointers(
        {
          ctx: ctx,
          color: 'red',
          pointers: this.bezierDots, //GeometryTools.Bezier.pointers(100, this.controlDots)
          mode: "stroke"
        })
    }

    if (this.lineDots.length === 0) {
      this.requestAnimationFrame(ctx)
      return;
    }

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
        ctx.fillText(count, d[j].x - 5, d[j].y + 10)
        if (d[j + 1]) {
          ctx.lineTo(d[j + 1].x, d[j + 1].y)
        }
      }
    }
    ctx.closePath();
    ctx.stroke()
    ctx.fill()

    // 曲线路径 绿色的点

    // console.log(dotArr,d [j],j)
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


    this.requestAnimationFrame(ctx)
  }

  requestAnimationFrame(ctx) {
    window.requestAnimationFrame(function () {
      // if (this.speed < 1) {
      //   this.draw(ctx)
      // }
      if (this.playgroundConfig.status === Status.clear) {
        this.playgroundConfig.status = Status.undone;
        this.pauseBut && this.pauseBut.css('display', 'block')
        this.pauseButStatus(false)
        this.reset();
      }
      this.draw(ctx)
    }.bind(this))
  }

  playground(canvas, box = document.body) {
    this.draw(canvas.getContext('2d'))
    let self = this;
    box = $(box)

    $(canvas).on({
      mousedown(e) {
        if (self.playgroundConfig.drag || self.playgroundConfig.status === Status.drawing) {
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


    const butCSS = {
      position: 'fixed',
      right: '1rem',
      width: '5.2rem'
    }


    this.pauseBut = $('<input type="button" value="Pause" data-status ="false">')
      .css({
        ...butCSS,
        top: "5rem"
      })
      .css('display', 'none')
      .click(function (e) {
        self.pauseButStatus()
      })
    const finishBut = $('<input type="button" value="OK">')
      .css({
        ...butCSS,
        top: "1rem"
      })
      .click(function () {
        if (self.controlDots.length === 0) {
          self.tips('控制点为0个')
          return;
        }
        self.playgroundConfig.status = Status.drawing
        self.pauseBut.css('display', 'block')
      })
    const clearBut = $('<input type="button" value="Clear">')
      .css({
        ...butCSS,
        top: "10rem"
      })
      .click(function () {
        self.playgroundConfig.status = Status.clear
        self.pauseBut.css('display', 'none')
      })
    box.append(finishBut, self.pauseBut, clearBut)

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

  tips(msg) {
    console.log(msg)
  }
}

export default BezierPlayground
