export const GeometryTools = {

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
     * @param color{string} 颜色
     * @param pointers{{x: number, y: number}[]}  点集合
     * @param m{'stroke'|'fill'|'fill-stroke'}
     */
    drawByPointers(ctx, color, pointers, m = 'stroke') {
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = color
        ctx.fillStyle = color
        // 根据点，绘任意形状
        const len = pointers.length;
        ctx.moveTo(pointers[len - 1].x, pointers[len - 1].y);
        ctx.lineTo(pointers[0].x, pointers[0].y);
        for (let i = 1; i < len; i++) {
            ctx.lineTo(pointers[i].x, pointers[i].y);
            // if (debug) {
            //     ctx.lineTo(0, pointers[i].y)
            // }
        }
        ctx.closePath();
        ctx.fill();
        if (m === 'stroke') {
            ctx.stroke();
        }
        if (m === 'fill') {
            ctx.fill();
        }
        if (m === 'fill-stroke') {
            ctx.fill();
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
    }

}


export default {GeometryTools};