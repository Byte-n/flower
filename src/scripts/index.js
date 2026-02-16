import BezierCurveFlower from './flower/BezierCurveFlower'

const config = {
  box: document.body,
  _debug: false,
  pIncrement: 1,
  dynamic: true,
  fixedEndpoint: false,
  bg: {
    enabled: true,
    color: "rgba(255,255,255,0.23)",
    mode: 'fill-stroke'
  },
  filigree: {
    enabled: true,
    amount: 520
  },
  petal: {
    enabled: true,
    amount: 12
  },
  leaf: {
    enabled: true,
    amount: 15
  }
}

window.onload = function () {

  let t = new BezierCurveFlower(config);
  t.start();
  config.canvas = t.canvas;

  let flower = true, petal = true, leaf = true, filigree = true, bg = true;
  // document.getElementById('flower')
  //   .onchange = function (e) {
  //   flower = e.target.checked
  //   re();
  // }
  document.getElementById('petal')
    .onchange = function (e) {
    petal = e.target.checked
    re();
  }
  document.getElementById('leaf')
    .onchange = function (e) {
    leaf = e.target.checked
    re();
  }
  document.getElementById('filigree')
    .onchange = function (e) {
    filigree = e.target.checked
    re();
  }
  document.getElementById('bg')
    .onchange = function (e) {
    bg = e.target.checked
    re();
  }
  window.re = function (_debug) {
    config.leaf.enabled = leaf
    config.petal.enabled = petal
    config.filigree.enabled = filigree
    config.bg.enabled = bg
    _debug !== undefined&&(config._debug = _debug)

    t.stop();
    t = new BezierCurveFlower(config);
    t.start()
  }
  window.amount = function (a, b, c, d) {
    a !== undefined && (config.leaf.amount = a)
    b !== undefined && (config.petal.amount = b)
    c !== undefined && (config.filigree.amount = c)
    re(d);
  };
  if (window.location.search.indexOf('debug2')!==-1){
    amount(13,12,520,true)
  }
  else if (window.location.search.indexOf('debug')!==-1){
    amount(1,1,1,true)
  }
}


