import BezierCurveFlower from './flower/BezierCurveFlower'

window.onload = function () {
  let t = new BezierCurveFlower({
    box: document.body
  });
  t.draw();
}

