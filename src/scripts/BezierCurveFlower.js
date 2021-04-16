import {GeometryTools} from './Tools'

/**
 * 随机的三次贝塞尔曲线
 *  用于构建花瓣的轮廓
 */
class BezierCurve {
    /**
     *
     * @param beginPointer  贝塞尔曲线开始点
     * @param xr            X轴方向的参考半径/偏移量
     * @param yr            Y轴方向的参考半径/偏移量
     * @param endPointer    贝塞尔曲线开始结束点
     * @param speed         过渡时使用的步进值
     * @param c             过渡时，允许两点之间的最小值。
     */
    constructor(beginPointer, xr, yr, endPointer, speed, c) {
        this.xr = xr;
        this.yr = yr;
        this.beginPointer = {
            x: beginPointer.x, y: beginPointer.y
        }

        if (endPointer) {
            this.endPointer = {
                x: endPointer.x, y: endPointer.y
            }
        } else {
            this.endPointer = {
                x: x + 2 * xr, y: y
            }
        }

        /// 终点与起点水平方向的夹角和弧度值
        this.radian = GeometryTools.getAngle(this.beginPointer, this.endPointer);

        this.controlPoint1 = this.getRandomControlPointer1();
        this.controlPoint2 = this.getRandomControlPointer2();

        this.controlPoint1_ = this.getRandomControlPointer1();
        this.controlPoint2_ = this.getRandomControlPointer2();

        this.speed = 0.1;
        if (!isNaN(speed)) {
            this.speed = speed;
        }
        this.c = 0.1;
        if (!isNaN(c)) {
            this.c = c;
        }

    }

    dotHandle(pointer) {
        return GeometryTools.rotationPoint(this.beginPointer, pointer, this.radian);
    }

    getRandomControlPointer1() {
        return this.dotHandle({
            x: this.beginPointer.x + Math.random() * (this.xr * 1.25),
            y: this.beginPointer.y + this.yr * (0.1 + Math.random() * 0.3)
        })
    }

    getRandomControlPointer2() {
        return this.dotHandle({
            x: this.beginPointer.x + this.xr + Math.random() * (this.xr * 0.75),
            y: this.beginPointer.y + this.yr * (0.5 + Math.random() * 0.5)
        })
    }

    /**
     * 刷新曲线
     * @param transition{boolean} 是否有过渡效果。需要反复调用此对象的此方法来实现过渡效果。
     * @param now{boolean}   transition 为true时才会生效。true标识立即开始对新的位置进行过渡。
     */
    refresh(transition, now) {
        if (transition === true) {
            if (now === true) {
                this.controlPoint1_ = this.getRandomControlPointer1();
                this.controlPoint2_ = this.getRandomControlPointer2();
            }
            this.transition(null, false)
        } else {
            this.controlPoint1 = this.getRandomControlPointer1();
            this.controlPoint2 = this.getRandomControlPointer2();
        }
    }

    /**
     * 过渡
     * @param ctx
     * @param debug
     */
    transition(ctx, debug = false) {
        if (
            Math.abs(this.controlPoint1.x - this.controlPoint1_.x) < this.c
            &&
            Math.abs(this.controlPoint1.y - this.controlPoint1_.y) < this.c
            &&
            Math.abs(this.controlPoint2.x - this.controlPoint2_.x) < this.c
            &&
            Math.abs(this.controlPoint2.y - this.controlPoint2_.y) < this.c
        ) {
            this.controlPoint1_ = this.getRandomControlPointer1();
            this.controlPoint2_ = this.getRandomControlPointer2();
        } else {
            this.controlPoint1 = GeometryTools.oldPointerToNewPointer(this.controlPoint1, this.controlPoint1_, this.speed, this.c);
            this.controlPoint2 = GeometryTools.oldPointerToNewPointer(this.controlPoint2, this.controlPoint2_, this.speed, this.c);
        }

        if (!debug) {
            return;
        }
        ctx.beginPath();
        ctx.fillStyle = "#0093ff";

        let dotR = 5;
        ctx.moveTo(this.controlPoint1_.x, this.controlPoint1_.y);
        ctx.arc(this.controlPoint1_.x, this.controlPoint1_.y, dotR, 0, dotR * Math.PI)

        ctx.moveTo(this.controlPoint2_.x, this.controlPoint2_.y);
        ctx.arc(this.controlPoint2_.x, this.controlPoint2_.y, dotR, 0, dotR * Math.PI)
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = "#ff0000";
        ctx.moveTo(this.beginPointer.x, this.beginPointer.y);
        ctx.arc(this.beginPointer.x, this.beginPointer.y, dotR, 0, dotR * Math.PI)


        ctx.moveTo(this.controlPoint1.x, this.controlPoint1.y);
        ctx.arc(this.controlPoint1.x, this.controlPoint1.y, dotR, 0, dotR * Math.PI)

        ctx.moveTo(this.controlPoint2.x, this.controlPoint2.y);
        ctx.arc(this.controlPoint2.x, this.controlPoint2.y, dotR, 0, dotR * Math.PI)
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = "#fcc900";
        ctx.moveTo(this.endPointer.x, this.endPointer.y);
        ctx.arc(this.endPointer.x, this.endPointer.y, dotR, 0, dotR * Math.PI)
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#1bff00";

        ctx.beginPath();
        ctx.moveTo(this.beginPointer.x, this.beginPointer.y);
        ctx.lineTo(this.endPointer.x, this.endPointer.y);

        ctx.moveTo(0, this.beginPointer.y);
        ctx.lineTo(window.innerWidth, this.beginPointer.y);

        ctx.moveTo(0, this.endPointer.y);
        ctx.lineTo(window.innerWidth, this.endPointer.y);
        ctx.stroke();

    }

}

class BezierCurveFlower {
    /**
     * 创建花
     * @param config{null}     配置参数
     * @param config.canvas{null|string|Element}  画板
     * @param config.x{number} X坐标
     * @param config.y{number} Y坐标
     * @param config.xr{number} 花瓣X轴方向的偏移量
     * @param config.yr{number} 花瓣Y轴方向的偏移量
     * @param config.speed{number} 花瓣动态过渡的时候的点到点的步进量
     * @param config.c{number} 花瓣动态过渡的时候的点到点的最小距离
     * @param config.petalsCount{number} 花瓣数量
     * @param config.dynamic{boolean} 是否是动态的
     * }}
     */
    constructor(config = null) {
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
            xr: 100, // X方向的偏移量
            yr: 100, // Y方向的偏移量
            x: 0,
            y: 0,
            speed: 0.5,
            c: 0.5,
            petalsCount: 10, // 花瓣数量
            dynamic: true
        }
        this.config.x = (this.canvas.width) / 2;
        this.config.y = (this.canvas.height) / 2;

        if (config) {
            Object.assign(this.config, config);
        }


        // 获取圆上的点
        this.circlePointers = GeometryTools.Circle.pointers(this.config.x, this.config.y, this.config.xr * 2, this.config.petalsCount);

        // let end = this.circlePointers[5]
        // [new BezierCurve({x, y}, xr, -2 * yr, end), //     new BezierCurve({x, y}, xr, yr, end)]
        this.petals = [];

        // 创建花瓣
        let len = this.circlePointers.length;
        for (let i = 1; i < len + 1; i++) {
            this.petals.push([
                new BezierCurve({
                        x: this.config.x,
                        y: this.config.y
                    },
                    this.config.xr, -2 * this.config.yr, this.circlePointers[len - i], this.config.speed, this.config.c),
                new BezierCurve({
                        x: this.config.x,
                        y: this.config.y
                    },
                    this.config.xr, this.config.yr, this.circlePointers[len - i], this.config.speed, this.config.c)
            ])
        }
    }

    create() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let i = 0; i < this.petals.length; i++) {
            this.drawFill(this.petals[i][0], this.petals[i][1])
        }
        GeometryTools.drawByPointers(this.ctx, "rgba(255,255,255,0.3)", this.circlePointers,'stroke');
        if (this.config.dynamic === true) {
            window.requestAnimationFrame(this.create.bind(this));
        }
    }

    drawFill(b1, b2) {
        if (this.config.dynamic === true) {
            b1.refresh(true);
            b2.refresh(true);
        }
        this.ctx.beginPath();
        this.ctx.strokeStyle = "#ececec";

        let f = this.ctx.createRadialGradient(
            b1.beginPointer.x, b1.beginPointer.y, 0,
            b1.beginPointer.x, b1.beginPointer.y, b1.xr * 2
        );
        f.addColorStop(0, 'rgba(253,223,223,1)');
        f.addColorStop(1, '#f59a9a');


        this.ctx.fillStyle = f;
        this.ctx.moveTo(b1.beginPointer.x, b1.beginPointer.y);
        this.ctx.bezierCurveTo(
            // 控制点1
            b1.controlPoint1.x, b1.controlPoint1.y,

            // 控制点2
            b1.controlPoint2.x, b1.controlPoint2.y,

            // 结束点
            b1.endPointer.x, b1.endPointer.y,
        );
        this.ctx.moveTo(b2.beginPointer.x, b2.beginPointer.y);
        this.ctx.bezierCurveTo(
            // 控制点1
            b2.controlPoint1.x, b2.controlPoint1.y,

            // 控制点2
            b2.controlPoint2.x, b2.controlPoint2.y,

            // 结束点
            b2.endPointer.x, b2.endPointer.y,
        );
        this.ctx.fill();

        //纹路


        this.ctx.stroke();
    }

}

export default BezierCurveFlower;