export const GeometryTools = {
  /**
   * @desc 贝塞尔曲线算法，包含了3阶贝塞尔
   */
  Bezier: new (class Bezier {
    /**
     * @desc 获取点，这里可以设置点的个数
     * @param {number} num 点个数
     * @param {{x:number,y:number}} p1 点坐标
     * @param {{x:number,y:number}} p2 点坐标
     * @param {{x:number,y:number}} p3 点坐标
     * @param {{x:number,y:number}} p4 点坐标
     * 如果参数是 num, p1, p2 为一阶贝塞尔
     * 如果参数是 num, p1, c1, p2 为二阶贝塞尔
     * 如果参数是 num, p1, c1, c2, p2 为三阶贝塞尔
     */
    getBezierPoints(num = 100, p1, p2, p3, p4) {
      let func = () => {
      };
      const points = [];
      if (!p3 && !p4) {
        func = this.oneBezier;
      } else if (p3 && !p4) {
        func = this.twoBezier;
      } else if (p3 && p4) {
        func = this.threeBezier;
      }
      for (let i = 0; i < num; i++) {
        points.push(func(i / num, p1, p2, p3, p4));
      }
      if (p4) {
        points.push(p4);
      } else if (p3) {
        points.push(p3);
      }
      return points;
    }

    /**
     * @desc 一阶贝塞尔
     * @param {number} t 当前百分比
     * @param {{x:number,y:number}} p1 起点坐标
     * @param {{x:number,y:number}} p2 终点坐标
     */
    oneBezier(t, p1, p2) {
      const x1 = p1.x;
      const y1 = p1.y;
      const x2 = p2.x;
      const y2 = p2.y;
      let x = x1 + (x2 - x1) * t;
      let y = y1 + (y2 - y1) * t;
      return {x, y};
    }

    /**
     * @desc 二阶贝塞尔
     * @param {number} t 当前百分比
     * @param {{x:number,y:number}} p1 起点坐标
     * @param {{x:number,y:number}} p2 终点坐标
     * @param {{x:number,y:number}} cp 控制点
     */
    twoBezier(t, p1, cp, p2) {
      const x1 = p1.x;
      const y1 = p1.y;
      const x2 = p2.x;
      const y2 = p2.y;
      const cx = cp.x;
      const cy = cp.y;


      let x = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * cx + t * t * x2;
      let y = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * cy + t * t * y2;
      return {x, y};
    }

    /**
     * @desc 三阶贝塞尔
     * @param {number} t 当前百分比
     * @param {{x:number,y:number}} p1 起点坐标
     * @param {{x:number,y:number}} p2 终点坐标
     * @param {{x:number,y:number}} cp1 控制点1
     * @param {{x:number,y:number}} cp2 控制点2
     */
    threeBezier(t, p1, cp1, cp2, p2) {
      const x1 = p1.x;
      const y1 = p1.y;
      const x2 = p2.x;
      const y2 = p2.y;
      const cx1 = cp1.x;
      const cy1 = cp1.y;
      const cx2 = cp2.x;
      const cy2 = cp2.y;
      let x =
        x1 * (1 - t) * (1 - t) * (1 - t) +
        3 * cx1 * t * (1 - t) * (1 - t) +
        3 * cx2 * t * t * (1 - t) +
        x2 * t * t * t;
      let y =
        y1 * (1 - t) * (1 - t) * (1 - t) +
        3 * cy1 * t * (1 - t) * (1 - t) +
        3 * cy2 * t * t * (1 - t) +
        y2 * t * t * t;
      return {x, y};
    }
  }),
  Random: {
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
     * @return {[{x:number, y:number}]}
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
    pointers(x = window.innerWidth / 2, y = window.innerHeight / 2, r = 20, amount = 32) {
      let coordinates = [];
      var vector;
      for (let i = 0; i < amount; i++) {
        var step = i / amount * (Math.PI * 2);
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
   * @param m{'stroke'|'fill'|'fill-stroke'|''|null}
   * @param beginPath{boolean}
   */
  drawByPointers(ctx, color, pointers, m = 'stroke',beginPath = true) {
    if (beginPath === true){
      ctx.save();
      ctx.beginPath();
    }
    // 根据点，绘任意形状
    const len = pointers.length;
    ctx.moveTo(pointers[len - 1].x, pointers[len - 1].y);
    ctx.lineTo(pointers[0].x, pointers[0].y);
    for (let i = 1; i < len; i++) {
      ctx.lineTo(pointers[i].x, pointers[i].y);
    }
    ctx.moveTo(pointers[len - 1].x, pointers[len - 1].y);

    if (m === 'stroke') {
      if (color !== null){
        ctx.strokeStyle = color
      }
      ctx.closePath();
      ctx.stroke();
    }
    if (m === 'fill') {
      if (color !== null){
        ctx.fillStyle = color
      }
      ctx.closePath();
      ctx.fill();
    }
    if (m === 'fill-stroke') {
      if (color !== null){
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
