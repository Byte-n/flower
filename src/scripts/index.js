import BezierCurveFlower from './BezierCurveFlower'

// import {GeometryTools} from "./Tools";

$(function () {
  let t = new BezierCurveFlower({
    r: 720,
    dynamic: true,
    fixedEndpoint: false
  });
  t.draw();


  // let arr= GeometryTools.Bezier.pointers(10,[{x: 333, y: 15}, {x: 70, y: 79}, {x: 40, y: 551}, {x: 170, y: 279}])
  // console.log(arr)
  // GeometryTools.drawByPointers(
  //   {
  //     ctx: t.ctx,
  //     color: 'red',
  //     pointers: arr,
  //     mode: "stroke",
  //     dot:{
  //       enabled: true,
  //       r: 2
  //     }
  //   })

})

