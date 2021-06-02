import BezierCurveFlower from './BezierCurveFlower'

$(function () {
  let t = new BezierCurveFlower({
    r: 520,
    dynamic: true,
    fixedEndpoint: false,
    bg: {
      enabled: true,
      mode: 'stroke',
      color: "rgba(255,255,255,0.3)",
    }
  });
  t.draw();
})

