import BezierCurveFlower from './flower/BezierCurveFlower'


$(function () {
  let t = new BezierCurveFlower({
    r: window.innerHeight < window.innerWidth ? window.innerHeight / 2 : window.innerWidth / 2,
    dynamic: true,
    fixedEndpoint: false
  });
  t.draw();
})

