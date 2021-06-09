import BezierCurveFlower from './BezierCurveFlower'

// import {GeometryTools} from "./Tools";
// import BezierPlayground from "./BezierPlayground";

$(function () {
  let t = new BezierCurveFlower({
    r: 720,
    dynamic: true,
    fixedEndpoint: false
  });
  t.draw();


  // let arr = GeometryTools.Bezier.pointers(4, [{x: 200, y: 200}, {x: 400, y: 400}, {x: 800, y: 400}, {x: 900, y: 800}])//
  //
  // document.body.style.background = '#000'
  // let controlDots = [{x: 200, y: 200}, {x: 400, y: 400}, {x: 800, y: 400}, {x: 900, y: 300}, {x: 700, y: 200}];//, {x: 900, y: 300}
  //
  // let ctx = t.ctx;
  // ctx.strokeStyle = '#fff'
  // let b = new BezierPlayground({
  //   controlDots
  // });
  // b.playground(t.canvas)

})

