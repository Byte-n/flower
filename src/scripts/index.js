import BezierCurveFlower from './BezierCurveFlower'

$(function () {
  let t = new BezierCurveFlower({
    r: 820,
    dynamic: true,
    fixedEndpoint: false
  });
  t.draw();
})

