export const MathTools = {
  /**
   * 递归阶乘
   * <br>@param num
   * @return {number}
   */
  factorial(num) {
    if (num <= 1) {
      return 1;
    } else {
      // 循环替代回调
      let sum = 1;
      while (num > 1) {
        sum *= num
        num--;
      }
      return sum
      // return num * this.factorial(num - 1);
    }
  }
}

export const ObjectTools = {
  /**
   *
   * @param a 对象1
   * @param b 对象2
   * @return {boolean}
   */
  isObjectValueEqual(a, b) {
    //取对象a和b的属性名
    let aProps = Object.getOwnPropertyNames(a);
    let bProps = Object.getOwnPropertyNames(b);
    //判断属性名的length是否一致
    if (aProps.length !== bProps.length) {
      return false;
    }
    let propName, is;
    //循环取出属性名，再判断属性值是否一致
    for (let i = 0; i < aProps.length; i++) {
      propName = aProps[i];
      if (typeof a[propName] === 'object') {
        is = this.isObjectValueEqual(a[propName], b[propName])
        if (!is) {
          return is;
        }
      } else {
        if (a[propName] !== b[propName]) {
          return false;
        }
      }

    }
    return true;
  }
}

/**
 * Lissajous曲线
 * @class
 */
class LissajousCurve {
  /**
   *
   * <br>@param r?{number} 半径
   * <br>@param k?{number}  0~1
   * <br>@param density?{number} 点密度，数值越大，点越多。默认使用理论推导值
   * <br>@param centerDot?{{x:number,y:number}|null} 中点
   */
  constructor({r, k, density, centerDot} = {}) {
    this._init({r, k, density, centerDot});
  }

  setConfig({r = 200, k = 0.8, density, centerDot = null} = {}) {
    this.r = r;
    if (centerDot && centerDot.x && centerDot.y) {
      this.centerDot = centerDot
    } else {
      this.centerDot = {x: this.r, y: this.r}
    }

    if (density) {
      this.density = density
    } else {
      this.density = r * k / 10;
    }

    this.previousDot = this.centerDot;
    this.currentDot = this.centerDot;

    this.dig = Math.PI / this.r / this.density;
    this.k = k;
    this.speed = this.r * k;
    this._speed = 0;
    this.count = 0;
  }


  /**
   *
   * <br>@param r?{number} 半径
   * <br>@param k?{number}  0~1
   * <br>@param density?{number} 点密度，数值越大，点越多。默认使用理论推导值
   * <br>@param centerDot?{{x:number,y:number}|null} 中点
   * @private
   */
  _init({r = 200, k = 0.8, density, centerDot = null} = {}) {
    this.setConfig({r, k, density, centerDot})
    this.centerDots = []
    this._dots = [];
  }

  /**
   *
   * @return {null|{x: number, y: number}}
   */
  nextDot() {
    if (this.centerDots.length >= 3) {
      return null;
    }
    this._speed += this.speed
    this.count++;
    let x = this.centerDot.x + this.r * Math.sin(this.k * this._speed * this.dig);
    let y = this.centerDot.y + this.r * Math.sin(this._speed * this.dig);
    let d = {x, y};

    if (Math.asin(d.x - this.centerDot.x) <= 0.001 && Math.asin(d.y - this.centerDot.y) <= 0.001) {
      this.centerDots.push(d)
    }
    return d
  }

  /**
   *
   * <br>@param ctx{CanvasRenderingContext2D}
   * @return {{x:number,y:number} | null} 当前点
   */
  drawNextDotPath(ctx) {
    let d = this.nextDot();
    if (!d) {
      return null;
    }
    this.currentDot = d;
    this._dots.push(d)
    ctx.moveTo(this.previousDot.x, this.previousDot.y)
    ctx.lineTo(this.currentDot.x, this.currentDot.y)
    this.previousDot = this.currentDot
    return d;
  }

  /**
   *
   * @return {Array<{x:number,y:number}>}
   */
  dots() {
    if (this._dots.length !== 0) {
      return this._dots;
    }
    let d = this.nextDot();
    do {
      this._dots.push(d)
      d = this.nextDot()
    } while (d !== null)
    return this._dots;
  }

  /**
   *
   * <br>@param r?{number} 半径
   * <br>@param k?{number}  0~1
   * <br>@param density?{number} 点密度，数值越大，点越多。默认使用理论推导值
   * <br>@param centerDot?{{x:number,y:number}|null} 中点
   */
  reset({r, k, density, centerDot} = {}) {
    this._init({r, k, density, centerDot})
    this._speed = 0;
    this.centerDots = [this.centerDot];
    this._dots = [this.centerDot];
  }
}

export const GeometryTools = {
  LissajousCurve: {
    _: new LissajousCurve(),
    /**
     *
     * <br>@param r{number} 半径
     * <br>@param k?{number}  0~1
     * <br>@param centerDot?{{x:number,y:number}} 中点
     * <br>@param density?{number} 点密度，数值越大，点越多。默认使用理论推导值
     * @return {Array<{x:number,y:number}>}
     */
    dots({r, k, density, centerDot} = {}) {
      this._.reset({r, k, density, centerDot})
      return this._.dots()
    }, /**
     *
     * <br>@param r{number} 半径
     * <br>@param k?{number}  0~1
     * <br>@param centerDot?{{x:number,y:number}} 中点
     * <br>@param density?{number} 点密度，数值越大，点越多。默认使用理论推导值
     * @return {LissajousCurve}
     */
    instance({r, k, density, centerDot} = {}) {
      this._.reset({r, k, density, centerDot})
      return this._;
    }
  },
  /**
   * @desc 贝塞尔曲线算法
   */
  Bezier: {
    /**
     * 获取贝塞尔曲线点坐标
     * <br>@param amount 坐标点的个数
     * <br>@param dot{Array<{x:number,y:number}>}  控制点
     * @return {Array<{x:number,y:number}>}
     */
    dots(amount, dots) {
      if (!dots instanceof Array) {
        return [];
      }
      if (dots.length === 1) {
        return dots;
      }
      amount = amount - 1;
      let arr = [];
      let speed = 1 / amount;
      for (let i = 0; i < 1; i += speed) {
        arr.push(this._bezier(i, dots))
      }
      //将终点加入
      arr.push(dots[dots.length - 1])

      return arr
    },
    /**
     *
     * <br>@param t{number} 参数t / 进度  最大值 1
     * <br>@param dot{Array<{x: number, y: number}>}  控制点
     * @return {{x: number, y: number}}
     * @private
     */
    _bezier(t, dots) {
      let x = 0;
      let y = 0;
      let n = dots.length - 1;
      dots.forEach(function (item, index) {
        if (!index) {
          x += item.x * Math.pow((1 - t), n - index) * Math.pow(t, index)
          y += item.y * Math.pow((1 - t), n - index) * Math.pow(t, index)
        } else {
          x += MathTools.factorial(n) / MathTools.factorial(index) / MathTools.factorial(n - index) * item.x * Math.pow((1 - t), n - index) * Math.pow(t, index)
          y += MathTools.factorial(n) / MathTools.factorial(index) / MathTools.factorial(n - index) * item.y * Math.pow((1 - t), n - index) * Math.pow(t, index)
        }
      })
      return {
        x: x,
        y: y
      }
    }
  },

  Random: {
    /**
     *
     * <br>@param x_ 原点X
     * <br>@param y_ 原点Y
     * <br>@param r 随机区域的半径
     * @return {{x: number, y: number}}
     */
    dot(x_, y_, r) {
      let x, y;
      if (Math.random() < 0.5) {
        x = Math.random() * r;
      } else {
        x = -Math.random() * r;
      }
      if (Math.random() < 0.5) {
        y = Math.random() * r;
      } else {
        y = -Math.random() * r;
      }
      return {x: x_ + x, y: y_ + y}
    }
  },

  Circle: {
    /**
     * 获取圆坐标
     * <br>@param centerX 原点X
     * <br>@param centerY 原点Y
     * <br>@param radius  半径
     * <br>@param count   点个数
     * @return {Array<{x:number,y:number}>}
     */
    dots(centerX, centerY, radius, count = 360) {
      let dots = [];
      let degree = 0;
      for (let i = 0; i < count; i++) {
        degree = i * (360 / count);
        let x = centerX + Math.cos(Math.PI * 2 / 360 * degree) * radius;
        let y = centerY + Math.sin(Math.PI * 2 / 360 * degree) * radius;
        dots.push({
          x: x,
          y: y
        });

      }
      return dots;
    }
  },

  Heart: {

    /**
     *
     * <br>@param x 原点X
     * <br>@param y 原点Y
     * <br>@param r 半径
     * <br>@param amount 坐标点的个数
     * @return {Array<{x:number,y:number}>}
     */
    dots(x = window.innerWidth / 2, y = window.innerHeight / 2, r = 20, amount = 32) {
      let coordinates = [];
      let vector, step;
      for (let i = 0; i < amount; i++) {
        step = i / amount * (Math.PI * 2);
        /*心型公式：
        *   x = 16 * (sin t) ^ 3
        *   y = 13 * cos t - 5 * cos 2*t - 2 * cos 3*t - cos 4*t
        * */
        vector = {
          x: x + (r * (16 * Math.pow(Math.sin(step), 3))),
          y: y - (r * (13 * Math.cos(step) - 5 * Math.cos(2 * step) - 2 * Math.cos(3 * step) - Math.cos(4 * step)))
        }
        coordinates.push(vector);
      }
      return coordinates;
    },
  },

  /**
   * 判断点是否面内部或者面的线上。(射线法)
   * 点: { x: xxx, y: xxx }
   * 面: [{ x: xxx, y: xxx }, { x: xxx, y: xxx }, { x: xxx, y: xxx }...]
   * <br>@param dot {{x: number, y: number}}
   * <br>@param polygon {Array<{x: number, y: number}>}
   * @return {boolean}
   */
  inPolygon(dot, polygon) {

    //下述代码来源：http://paulbourke.net/geometry/insidepoly/，进行了部分修改
    //基本思想是利用射线法，计算射线与多边形各边的交点，如果是偶数，则点在多边形外，否则
    //在多边形内。还会考虑一些特殊情况，如点在多边形顶点上，点在多边形边上等特殊情况。

    let N = polygon.length;
    let boundOrVertex = true; //如果点位于多边形的顶点或边上，也算做点在多边形内，直接返回true
    let intersectCount = 0; //cross dots count of x
    let precision = 2e-10; //浮点类型计算时候与0比较时候的容差
    let p1, p2; //neighbour bound vertices
    let p = dot; //测试点

    p1 = polygon[0]; //left vertex
    for (let i = 1; i <= N; ++i) { //check all rays
      if (p.x === p1.x && p.y === p1.y) {
        return boundOrVertex; //p is an vertex
      }

      p2 = polygon[i % N]; //right vertex
      if (p.y < Math.min(p1.y, p2.y) || p.y > Math.max(p1.y, p2.y)) { //ray is outside of our interests
        p1 = p2;
        continue; //next ray left dot
      }

      if (p.y > Math.min(p1.y, p2.y) && p.y < Math.max(p1.y, p2.y)) { //ray is crossing over by the algorithm (common part of)
        if (p.x <= Math.max(p1.x, p2.x)) { //x is before of ray
          if (p1.y === p2.y && p.x >= Math.min(p1.x, p2.x)) { //overlies on a horizontal ray
            return boundOrVertex;
          }

          if (p1.x === p2.x) { //ray is vertical
            if (p1.x === p.x) { //overlies on a vertical ray
              return boundOrVertex;
            } else { //before ray
              ++intersectCount;
            }
          } else { //cross dot on the left side
            let xin_ters = (p.y - p1.y) * (p2.x - p1.x) / (p2.y - p1.y) + p1.x; //cross dot of x
            if (Math.abs(p.x - xin_ters) < precision) { //overlies on a ray
              return boundOrVertex;
            }

            if (p.x < xin_ters) { //before ray
              ++intersectCount;
            }
          }
        }
      } else { //special case when ray is crossing through the vertex
        if (p.y === p2.y && p.x <= p2.x) { //p crossing over p2
          let p3 = polygon[(i + 1) % N]; //next vertex
          if (p.y >= Math.min(p1.y, p3.y) && p.y <= Math.max(p1.y, p3.y)) { //p.y lies between p1.y & p3.y
            ++intersectCount;
          } else {
            intersectCount += 2;
          }
        }
      }
      p1 = p2; //next ray left dot
    }

    return intersectCount % 2 !== 0;
  },

  /**
   * 水平翻转图形
   * <br>@param centerDot {{x: number, y: number}} 中心点
   * <br>@param dot {{x: number, y: number}[]}
   * @return  {Array<{x: number, y: number}>}
   */
  reversalX(centerDot, dots) {
    const len = dots.length;
    let arr = [];
    let p;
    for (let i = 0; i < len; i++) {
      p = dots[i];
      if (p.y > centerDot.y) {
        p.y = centerDot.y - (p.y - centerDot.y);
      } else if (p.y < centerDot.y) {
        p.y = centerDot.y + (centerDot.y - p.y);
      }
      arr.push(p);
    }
    return arr;
  },

  /**
   * 根据点坐标集描边\填充
   * <br>ctx    画板
   * <br>color  颜色
   * <br>dot   点集合
   * <br>mode   ''：会闭合路径。null:不会进行任何操作。默认:'stroke'
   * <br>beginPath  是否开始新的路径
   *
   * <br>@param config{{
   *   ctx: CanvasRenderingContext2D,
   *   dots: Array<{x: number, y: number}>,
   *   color: string | CanvasGradient | CanvasPattern |null,
   *   mode: 'stroke'|'fill'|'fill-stroke'|''|null,
   *   beginPath: boolean | null,
   *   dotConfig?: {
   *    enabled: boolean,
   *    r: number
   *  }
   * }}
   */
  drawByDots(config) {
    let {
      dots,
      ctx, color, mode = 'stroke', beginPath = true,
      dotConfig = {
        enabled: false,
        r: 2
      }
    } = config

    if (!dots.length || dots.length === 0) {
      return;
    }

    if (beginPath === true) {
      ctx.beginPath();
    }

    let len = dots.length;

    ctx.lineTo(dots[0].x, dots[0].y);
    for (let i = 0; i < len; i++) {
      ctx.lineTo(dots[i].x, dots[i].y);

      if (dotConfig && dotConfig.enabled === true) {
        // 移动到圆上
        ctx.moveTo(dots[i].x + dotConfig.r, dots[i].y);
        ctx.arc(dots[i].x, dots[i].y, dotConfig.r, 0, Math.PI * 2)
        // 移动回圆心
        ctx.moveTo(dots[i].x, dots[i].y);
      }
    }
    ctx.moveTo(dots[len - 1].x, dots[len - 1].y);

    if (mode === 'stroke') {
      if (color !== null) {
        ctx.strokeStyle = color
      }
      ctx.closePath();
      ctx.stroke();
    }
    if (mode === 'fill') {
      if (color !== null) {
        ctx.fillStyle = color
      }
      ctx.closePath();
      ctx.fill();
    }
    if (mode === 'fill-stroke') {
      if (color !== null) {
        ctx.strokeStyle = color
        ctx.fillStyle = color
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  },


  /**
   * 获取targetDot 相对于centerDot 旋转  angle 弧度以后的位置坐标
   * <br>@param centerDot{{x: number, y: number}} 原点
   * <br>@param targetDot{{x: number, y: number}}   目标点
   * <br>@param angle{number} 弧度
   * @return {{x: number, y: number}}
   */
  rotationDot(centerDot, targetDot, angle) {

    let x = ((targetDot.x - centerDot.x) * Math.cos(angle) + (targetDot.y - centerDot.y) * Math.sin(angle) + centerDot.x);
    let y = (-(targetDot.x - centerDot.x) * Math.sin(angle) + (targetDot.y - centerDot.y) * Math.cos(angle) + centerDot.y);


    return {x, y};
  },

  /**
   * 获取目标点和原点之间，在水平方向的夹角的弧度
   * <br>@param centerDot{{x: number, y: number}} 原点
   * <br>@param targetDot{{x: number, y: number}} 目标点
   * @return {number}
   */
  getAngle(centerDot, targetDot) {
    // 在Y轴上
    if (centerDot.x === targetDot.x) {
      if (centerDot.y < targetDot.y) {
        return -Math.PI / 2;
      } else {
        return Math.PI / 2;
      }

    }
    if (centerDot.y === targetDot.y) {
      if (centerDot.x < targetDot.x) {
        return 0;
      } else {
        return Math.PI;
      }
    }

    // 第一象限
    if (targetDot.y < centerDot.y && targetDot.x > centerDot.x) {
      return Math.atan(
        (centerDot.y - targetDot.y) / (targetDot.x - centerDot.x)
      );
    }
    // 第二象限
    if (targetDot.y < centerDot.y && targetDot.x < centerDot.x) {

      return Math.PI + Math.atan(
        (centerDot.y - targetDot.y) / (targetDot.x - centerDot.x)
      );
    }
    // 第三象限
    if (targetDot.y > centerDot.y && targetDot.x < centerDot.x) {
      return Math.PI + Math.atan(
        (centerDot.y - targetDot.y) / (targetDot.x - centerDot.x)
      );
    }
    // 第三象限
    if (targetDot.y > centerDot.y && targetDot.x > centerDot.x) {
      return Math.atan(
        (centerDot.y - targetDot.y) / (targetDot.x - centerDot.x)
      );
    }
  },
  /**
   * 计算source点向target点移动p进度的新点
   * @param source{{x: number, y: number}}
   * @param target{{x: number, y: number}}
   * @param p{number} 介于[0,1]
   * @return {{x: number, y: number}}
   */
  move(source, target, p) {
    if (p === 1) {
      return {...target};
    }
    if (p === 0) {
      return {...source};
    }
    // 获得角度, source到target的直线,
    // 和 画板左上角坐标系圆点到(source.x - target.x, source.y - target.y)
    // 是平行线
    let dage = Math.atan2(source.x - target.x, source.y - target.y);
    // 计算sin,cos
    let sin = Math.sin(dage), cos = Math.cos(dage);

    // 求出x,y之间的距离,求两点直线距离
    let cx = Math.abs(target.x - source.x);
    let cy = Math.abs(target.y - source.y);
    // 两点之间的直线距离
    let c = Math.sqrt((cx * cx) + (cy * cy));
    let juli = c * p;
    // 求出新点的距离
    let x = source.x - (sin * juli);
    let y = source.y - (cos * juli);
    return {x, y};
  },

  /**
   *
   * 获取两个点中点
   * <br>@param d1{{x: number, y: number}}
   * <br>@param d2{{x: number, y: number}}
   * @return {{x: number, y: number}}
   */
  middot(d1, d2) {
    return {x: (d1.x + d2.x) / 2, y: (d1.y + d2.y) / 2}
  }
}

export const AnimationFrameTool = {

  /**
   *
   * @param fps  fps
   * @param _draw 绘制函数
   */
  create(fps = 30, _draw) {
    let now;
    let then = Date.now();
    let interval = 1000 / fps;
    let delta;
    requestAnimationFrame = window.requestAnimationFrame || window.mozRequestAnimationFrame || window.webkitRequestAnimationFrame || window.msRequestAnimationFrame;
    let stop = false;
    let drawFun = _draw;

    function tick() {
      if (stop) {
        return;
      }
      if (window.requestAnimationFrame) {
        requestAnimationFrame(tick);
        now = Date.now();
        delta = now - then;
        if (delta > interval) {
          /*
          这里不能简单then=now，否则还会出现上边简单做法的细微时间差问题。
          例如fps=10，每帧100ms，而现在每16ms（60fps）执行一次draw。16*7=112>100，
          需要7次才实际绘制一次。这个情况下，实际10帧需要112*10=1120ms>1000ms才绘制完成。
           */
          then = now - (delta % interval);
          drawFun();
        }
      } else {
        setTimeout(tick, interval);
        drawFun();
      }
    }

    return {
      stop() {
        stop = true;
      },
      start(_draw = undefined) {
        typeof _draw === 'function' && (drawFun = _draw)
        stop = false;
        tick()
      },
    }
  }
}

