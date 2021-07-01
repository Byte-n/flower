//  LissajousCurve 曲线
import {GeometryTools, ObjectTools} from "./tools/Tools";

const Status = {
  drawing: 0,
  finished: 1,
  undone: 2,
  pause: 3,
  play: 4,
  clear: 5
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

let status = Status.undone;
const config = {
  r: window.innerHeight / 2 - 123,
  k: 0.8,
  density: 50,
  centerDot: {x: window.innerWidth / 2, y: window.innerHeight / 2}
}
let lc = GeometryTools.LissajousCurve.instance(config);
let dot = null;
window.lc = lc


const controlPanel = $('.control');
const controlBut = $('.control-but');

controlBut.click(function () {
  if (controlBut.data('control') === true) {
    controlBut.data('control', false)
    controlPanel.css('transform', 'translateX(-100%)')
    return;
  }

  controlPanel.css('transform', 'translateX(0%)')
  controlBut.data('control', true)
});

const pauseBut = $('.pause-but')
  .click(function (e) {
    pauseButStatus()
  })
  .hide()

const okBut = $('.ok-but')
  .click(function () {
    if (status === Status.finished) {
      return;
    }
    if (status === Status.drawing) {
      tips("正在绘制！")
    }
    tips("开始绘制...")
    status = Status.drawing
    pauseBut.show();
  })

const clearBut = $('.clear-but')
  .click(function () {
    if (lc._dots.length === 0) {
      tips('在我看来，此时的画板，按理来说，应该足够干净了')
      return;
    }
    pauseBut.hide()
    pauseButStatus(true);
    status = Status.undone
    lc.reset(config)
    tips("清除成功")
  })

const configArea = $('.config')
  .val(JSON.stringify(config, null, 2))
  .keyup(function (e) {
    try {
      let c = JSON.parse(configArea.val());
      if (!ObjectTools.isObjectValueEqual(config,c)){
        Object.assign(config, c);
        if (status === Status.pause){
          pauseBut.hide()
          pauseButStatus(true);
          status = Status.undone
          tips("配置生效，结束绘制")
        }else{
          tips("配置生效")
        }
        lc.reset(config)
      }
    } catch (e) {
      console.log('参数不能被解析为JSON')
    }
  })

const dotsCountSpan = $('.dots-count').html(lc._dots.length)


function _nextTips() {
  let t = $('<div class="tips"></div>');
  t[0].addEventListener("transitionend", function (e) {
    setTimeout(function () {
      t.remove()
    }, 2000)
  })
  document.body.append(t[0])
  return t;
}

let nextTips = _nextTips();

function tips(msg) {
  nextTips.html(msg).css('transform', 'translateX(-50%) translateY(0%)')
  nextTips = _nextTips();
}

let status_ = status;

function pauseButStatus(s = null) {
  if (!pauseBut) {
    return;
  }
  if (s) {
    pauseBut.data('status', s)
  }
  if (pauseBut.data('status') === true) {
    pauseBut.val('Pause')
    pauseBut.data('status', false)
    status = status_
  } else {
    pauseBut.val('Play')
    pauseBut.data('status', true)
    status_ = status;
    status = Status.pause
  }
}

function lcDraw() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  if (status === Status.undone) {
    window.requestAnimationFrame(lcDraw)
    return
  }

  ctx.strokeStyle = '#fff'

  GeometryTools.drawByDots({
    ctx: ctx,
    dots: lc._dots,
    color: '#fff',
    mode: 'stroke',
    dot:{
      enabled:true,
      r:1
    }
  })

  if (status === Status.pause) {
    dot = lc._dots[lc._dots.length - 1]
  } else {
    ctx.beginPath()
    dot = lc.drawNextDotPath(ctx)
    ctx.closePath()
    ctx.stroke()
    ctx.fill()
  }


  if (dot !== null) {
    ctx.beginPath()
    ctx.strokeStyle = '#fff'
    ctx.moveTo(lc.centerDot.x - lc.r, dot.y)
    ctx.lineTo(lc.centerDot.x + lc.r, dot.y)

    ctx.moveTo(dot.x, lc.centerDot.y - lc.r)
    ctx.lineTo(dot.x, lc.centerDot.y + lc.r)

    ctx.closePath()
    ctx.stroke()
  }

  ctx.beginPath()
  ctx.fillStyle = '#ee283b'
  ctx.moveTo(lc.currentDot.x + 3, lc.currentDot.y)
  ctx.arc(lc.currentDot.x, lc.currentDot.y, 3, 0, Math.PI * 2)
  ctx.closePath()
  ctx.fill()

  dotsCountSpan.html(lc._dots.length)

  window.requestAnimationFrame(lcDraw)
}
status = Status.drawing
pauseBut.show();
lcDraw()
