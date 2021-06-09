// noinspection DuplicatedCode

export const MathTools = {
  /**
   * 递归阶乘
   * @param num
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
export const GeometryTools = {
  /**
   * @desc 贝塞尔曲线算法，包含了3阶贝塞尔
   */
  Bezier: {
    /**
     * 获取贝塞尔曲线点坐标
     * @param amount 坐标点的个数
     * @param pointers  控制点
     * @return {Array<{x:number,y:number}>}
     */
    pointers(amount, pointers) {
      if (!pointers instanceof Array) {
        return [];
      }
      if (pointers.length === 1) {
        return pointers;
      }
      amount = amount - 1;
      let arr = [];
      let speed = 1 / amount;
      for (let i = 0; i < 1; i += speed) {
        arr.push(this._bezier(i, pointers))
      }
      //将终点加入
      arr.push(pointers[pointers.length - 1])

      return arr
    },
    _bezier(t, pointers) {
      let x = 0;
      let y = 0;
      // let pointers = pointers;
      let n = pointers.length - 1;
      pointers.forEach(function (item, index) {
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
     * @param x_ 原点X
     * @param y_ 原点Y
     * @param r 随机区域的半径
     * @return {{x: number, y: number}}
     */
    pointer(x_, y_, r) {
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
     * @param centerX 原点X
     * @param centerY 原点Y
     * @param radius  半径
     * @param count   点个数
     * @return {Array<{x:number,y:number}>}
     */
    pointers(centerX, centerY, radius, count = 360) {
      let points = [];
      let degree = 0;
      for (let i = 0; i < count; i++) {
        degree = i * (360 / count);
        let x = centerX + Math.cos(Math.PI * 2 / 360 * degree) * radius;
        let y = centerY + Math.sin(Math.PI * 2 / 360 * degree) * radius;
        points.push({
          x: x,
          y: y
        });

      }
      return points;
    }
  },

  Heart: {

    /**
     *
     * @param x 原点X
     * @param y 原点Y
     * @param r 半径
     * @param amount 坐标点的个数
     * @return {Array<{x:number,y:number}>}
     */
    pointers(x = window.innerWidth / 2, y = window.innerHeight / 2, r = 20, amount = 32) {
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
   * @param point {{x: number, y: number}}
   * @param polygon {{x: number, y: number}[]}
   * @return {boolean}
   */
  isPointInPolygon(point, polygon) {

    //下述代码来源：http://paulbourke.net/geometry/insidepoly/，进行了部分修改
    //基本思想是利用射线法，计算射线与多边形各边的交点，如果是偶数，则点在多边形外，否则
    //在多边形内。还会考虑一些特殊情况，如点在多边形顶点上，点在多边形边上等特殊情况。

    let N = polygon.length;
    let boundOrVertex = true; //如果点位于多边形的顶点或边上，也算做点在多边形内，直接返回true
    let intersectCount = 0; //cross points count of x
    let precision = 2e-10; //浮点类型计算时候与0比较时候的容差
    let p1, p2; //neighbour bound vertices
    let p = point; //测试点

    p1 = polygon[0]; //left vertex
    for (let i = 1; i <= N; ++i) { //check all rays
      if (p.x === p1.x && p.y === p1.y) {
        return boundOrVertex; //p is an vertex
      }

      p2 = polygon[i % N]; //right vertex
      if (p.y < Math.min(p1.y, p2.y) || p.y > Math.max(p1.y, p2.y)) { //ray is outside of our interests
        p1 = p2;
        continue; //next ray left point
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
          } else { //cross point on the left side
            let xinters = (p.y - p1.y) * (p2.x - p1.x) / (p2.y - p1.y) + p1.x; //cross point of x
            if (Math.abs(p.x - xinters) < precision) { //overlies on a ray
              return boundOrVertex;
            }

            if (p.x < xinters) { //before ray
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
      p1 = p2; //next ray left point
    }

    return intersectCount % 2 !== 0;
  },

  /**
   * 水平翻转图形
   * @param centerPointer {{x: number, y: number}} 中心点
   * @param pointers {{x: number, y: number}[]}
   * @return  {{x: number, y: number}[]}
   */
  reversalX(centerPointer, pointers) {
    const len = pointers.length;
    let arr = [];
    let p;
    for (let i = 0; i < len; i++) {
      p = pointers[i];
      if (p.y > centerPointer.y) {
        p.y = centerPointer.y - (p.y - centerPointer.y);
      } else if (p.y < centerPointer.y) {
        p.y = centerPointer.y + (centerPointer.y - p.y);
      }
      arr.push(p);
    }
    return arr;
  },

  /**
   * 根据点坐标集描边\填充
   * @param ctx 画板
   * @param color{string|null} 颜色
   * @param pointers{Array<{x: number, y: number}>}  点集合
   * @param mode{'stroke'|'fill'|'fill-stroke'|''|null}
   * @param beginPath{boolean}
   * @param dot{{
   *   enabled: boolean,
   *   r: number
   * }}
   */
  drawByPointers({
                   pointers,
                   ctx, color, mode = 'stroke', beginPath = true,
                   dot = {
                     enabled: false,
                     r: 2
                   }
                 }) {
    if (beginPath === true) {
      ctx.save();
      ctx.beginPath();
    }

    let len = pointers.length;

    ctx.lineTo(pointers[0].x, pointers[0].y);
    for (let i = 0; i < len; i++) {
      ctx.lineTo(pointers[i].x, pointers[i].y);

      if (dot && dot.enabled === true) {
        // 移动到圆上
        ctx.moveTo(pointers[i].x + dot.r, pointers[i].y);
        ctx.arc(pointers[i].x, pointers[i].y, dot.r, 0, Math.PI * 2)
        // 移动回圆心
        ctx.moveTo(pointers[i].x, pointers[i].y);
      }
    }
    ctx.moveTo(pointers[len - 1].x, pointers[len - 1].y);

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
      // alert(1)
      ctx.stroke();
    }
  },


  /**
   * 获取targetPointer 相对于centerPointer 旋转  angle 弧度以后的位置坐标
   * @param centerPointer{{x: number, y: number}} 原点
   * @param targetPointer{{x: number, y: number}}   目标点
   * @param angle{number} 弧度
   * @return {{x: number, y: number}}
   */
  rotationPoint(centerPointer, targetPointer, angle) {

    let x = ((targetPointer.x - centerPointer.x) * Math.cos(angle) + (targetPointer.y - centerPointer.y) * Math.sin(angle) + centerPointer.x);
    let y = (-(targetPointer.x - centerPointer.x) * Math.sin(angle) + (targetPointer.y - centerPointer.y) * Math.cos(angle) + centerPointer.y);


    return {x, y};
  },
  /**
   * 获取目标点和原点之间，在水平方向的夹角的弧度
   * @param centerPointer{{x: number, y: number}} 原点
   * @param targetPointer{{x: number, y: number}} 目标点
   * @return {number}
   */
  getAngle(centerPointer, targetPointer) {
    // 在Y轴上
    if (centerPointer.x === targetPointer.x) {
      if (centerPointer.y < targetPointer.y) {
        return -Math.PI / 2;
      } else {
        return Math.PI / 2;
      }

    }
    if (centerPointer.y === targetPointer.y) {
      if (centerPointer.x < targetPointer.x) {
        return 0;
      } else {
        return Math.PI;
      }
    }

    // 第一象限
    if (targetPointer.y < centerPointer.y && targetPointer.x > centerPointer.x) {
      return Math.atan(
        (centerPointer.y - targetPointer.y) / (targetPointer.x - centerPointer.x)
      );
    }
    // 第二象限
    if (targetPointer.y < centerPointer.y && targetPointer.x < centerPointer.x) {

      return Math.PI + Math.atan(
        (centerPointer.y - targetPointer.y) / (targetPointer.x - centerPointer.x)
      );
    }
    // 第三象限
    if (targetPointer.y > centerPointer.y && targetPointer.x < centerPointer.x) {
      return Math.PI + Math.atan(
        (centerPointer.y - targetPointer.y) / (targetPointer.x - centerPointer.x)
      );
    }
    // 第三象限
    if (targetPointer.y > centerPointer.y && targetPointer.x > centerPointer.x) {
      return Math.atan(
        (centerPointer.y - targetPointer.y) / (targetPointer.x - centerPointer.x)
      );
    }
  },
  /**
   * oldP点向newP点步进speed个距离。如果两者之间，水平、垂直方向上，小于c，则对应方向上不会发生变化
   * @param oldP  旧的点
   * @param newP  新的点
   * @param speed 步进距离
   * @param c     水平方向和垂直方向允许的最小间隔
   * @return {{x: number, y: number}} 步进以后的点
   */
  oldPointerToNewPointer(oldP, newP, speed, c) {
    if (Math.abs(oldP.x - newP.x) > c) {
      if (newP.x > oldP.x) {
        oldP.x += speed;
      } else {
        oldP.x -= speed;
      }
    }

    if (Math.abs(oldP.y - newP.y) > c) {
      if (newP.y > oldP.y) {
        oldP.y += speed;
      } else {
        oldP.y -= speed;
      }
    }
    return oldP;
  },
  /**
   * 获取两个点中点
   * @param p1{{x: number, y: number}}
   * @param p2{{x: number, y: number}}
   * @return {{x: number, y: number}}
   */
  midpoint(p1, p2) {
    return {x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2}
  }
}


export default {GeometryTools};
