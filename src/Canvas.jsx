// ================================================
// src/WallCanvas.jsx — ONLY 2D VERSION (with Pw + uplift)
// ================================================

import { useRef, useEffect } from "react";
import { useInputs } from "./context/InputsContext";

export default function WallCanvas() {
  const canvasRef = useRef(null);

  const {
    calc_inputs,
    inputs,
    ShearKey,
    StemDesign,
    StabilityCalculation,
    PassivePressure,
    WaterPressure,
  } = useInputs();

  const {
    phi_rad,
    beta_rad,
    ka,
    kp,
    dof,
    t,
    h,
    B,
    toe_pro,
    bottomWidth,
    topWidth,
    heel_len,
  } = calc_inputs;

  const { beta, water_table } = inputs;
  const { depth_of_shearkey } = ShearKey;
  const { Pa_H, Pa } = StemDesign;
  const { q_max, q_min } = StabilityCalculation;
  const { Pp } = PassivePressure;
  const { Pw } = WaterPressure;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // -----------------------------------------------------
    // ORIGIN SHIFTED TO BOTTOM LEFT
    // -----------------------------------------------------
    ctx.save();
    ctx.translate(0, canvas.height);
    ctx.scale(1, -1);

    // -----------------------------------------------------
    // DRAW AXES
    // -----------------------------------------------------
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;

    // X axis
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(canvas.width, 0);
    ctx.stroke();

    // Y axis
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, canvas.height);
    ctx.stroke();

    // axis labels
    ctx.save();
    ctx.scale(1, -1);
    ctx.font = "16px Arial";
    ctx.fillText("X →", canvas.width - 50, -15);
    ctx.fillText("↑ Y", 10, -(canvas.height - 20));
    ctx.restore();

    // -----------------------------------------------------
    // SCALE FOR DRAWING
    // -----------------------------------------------------
    const scale = 50;

    // -----------------------------------------------------
    // BASE SLAB
    // -----------------------------------------------------
    const baseX = toe_pro * 2.5* scale;
    const baseY =
      (depth_of_shearkey + (q_max*1.75) / 100) * scale;

    const baseW = B * scale;
    const baseH = t * scale;

    ctx.fillStyle = "gray";
    ctx.beginPath();
    ctx.rect(baseX, baseY, baseW, baseH);
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // STEM POLYGON
    // -----------------------------------------------------
    ctx.fillStyle = "gray";
    ctx.beginPath();
    ctx.moveTo(baseX + toe_pro * scale, baseY + t * scale);
    ctx.lineTo(
      baseX + toe_pro * scale + (bottomWidth - topWidth) * scale,
      baseY + t * scale + h * scale
    );
    ctx.lineTo(
      baseX + toe_pro * scale + bottomWidth * scale,
      baseY + t * scale + h * scale
    );
    ctx.lineTo(
      baseX + toe_pro * scale + bottomWidth * scale,
      baseY + t * scale
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // SHEAR KEY
    // -----------------------------------------------------
    if (depth_of_shearkey > 0) {
      ctx.fillStyle = "gray";
      ctx.beginPath();
      ctx.rect(
        baseX + toe_pro * scale,
        baseY - depth_of_shearkey * 10 * scale,
        bottomWidth * scale,
        depth_of_shearkey * 10 * scale
      );
      ctx.fill();
      ctx.stroke();
    }

    // -----------------------------------------------------
    // BACKFILL RECTANGLE
    // -----------------------------------------------------
    ctx.fillStyle = "#FFE100";
    ctx.beginPath();
    ctx.rect(
      baseX + (toe_pro + bottomWidth) * scale,
      baseY + t * scale,
      heel_len * scale,
      h * scale
    );
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // BACKFILL TRIANGLE (slope)
    // -----------------------------------------------------
    ctx.fillStyle = "#FFE100";
    ctx.beginPath();
    ctx.moveTo(
      baseX + (toe_pro + bottomWidth) * scale,
      baseY + t * scale + h * scale
    );
    ctx.lineTo(
      baseX + (toe_pro + bottomWidth + heel_len) * scale,
      baseY + t * scale + h * scale
    );
    ctx.lineTo(
      baseX + (toe_pro + bottomWidth + heel_len) * scale,
      baseY +
        t * scale +
        h * scale +
        heel_len * Math.tan(beta_rad) * scale
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // ACTIVE EARTH PRESSURE
    // -----------------------------------------------------
    ctx.fillStyle = "#55a630";
    ctx.beginPath();
    ctx.moveTo(baseX + B * scale + (heel_len / 2) * scale, baseY);
    ctx.lineTo(
      baseX +
        B * scale +
        (heel_len / 2) * scale +
        (Pa_H * scale) / 50,
      baseY + (Pa / 50) * Math.sin(beta_rad) * scale
    );
    ctx.lineTo(
      baseX + B * scale + (heel_len / 2) * scale,
      baseY +
        t * scale +
        h * scale +
        heel_len * Math.tan(beta_rad) * scale
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // WATER PRESSURE
    // -----------------------------------------------------
    if (Pw > 0 && water_table > 0) {
      ctx.fillStyle = "skyblue";
      ctx.beginPath();
      ctx.moveTo(
        baseX +
          B * scale +
          (heel_len / 1.5) * scale +
          (Pa_H * scale) / 50,
        baseY
      );
      ctx.lineTo(
        baseX +
          B * scale +
          (heel_len / 1.5) * scale +
          (Pa_H * scale) / 50 +
          (Pw / 50) * scale,
        baseY
      );
      ctx.lineTo(
        baseX +
          B * scale +
          (heel_len / 1.5) * scale +
          (Pa_H * scale) / 50,
        baseY + water_table * scale
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // -----------------------------------------------------
    // FOUNDATION SOIL
    // -----------------------------------------------------
    ctx.fillStyle = "lightcoral";
    ctx.beginPath();
    ctx.moveTo(baseX, baseY + t * scale);
    ctx.lineTo(baseX, baseY + dof * scale);

    const stem_slope = Number(
      (h / (bottomWidth - topWidth)).toFixed(3)
    );

    ctx.lineTo(
      baseX + (toe_pro + t / stem_slope) * scale,
      baseY + dof * scale
    );
    ctx.lineTo(baseX + toe_pro * scale, baseY + t * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // BASE PRESSURE GRAPH
    // -----------------------------------------------------
    ctx.fillStyle = "blue";
    ctx.beginPath();
    ctx.moveTo(
      baseX,
      baseY - depth_of_shearkey * 15 * scale - (q_max / 100) * scale
    );
    ctx.lineTo(baseX, baseY - depth_of_shearkey * 15 * scale);
    ctx.lineTo(baseX + B * scale, baseY - depth_of_shearkey * 15 * scale);
    ctx.lineTo(
      baseX + B * scale,
      baseY - depth_of_shearkey * 15 * scale - (q_min / 100) * scale
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // PASSIVE PRESSURE GRAPH
    // -----------------------------------------------------
    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.moveTo(
      baseX -
        (toe_pro / 2) * scale -
        (Pp / 50) * scale,
      baseY - depth_of_shearkey * scale
    );
    ctx.lineTo(
      baseX - (toe_pro / 2) * scale,
      baseY - depth_of_shearkey * scale
    );
    ctx.lineTo(
      baseX - (toe_pro / 2) * scale,
      baseY + dof * scale
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // -----------------------------------------------------
    // WATER TABLE & RESULTANTS (unchanged)
    // -----------------------------------------------------
    if (water_table > 0) {
      ctx.beginPath();
      ctx.strokeStyle = "blue";
      ctx.setLineDash([4, 4]);
      ctx.moveTo(
        baseX + (toe_pro + bottomWidth) * scale,
        baseY + water_table * scale
      );
      ctx.lineTo(baseX + B * scale, baseY + water_table * scale);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // ---- A) DOWNWARD PRESSURE AXIS LINE ----
ctx.beginPath();
ctx.setLineDash([4, 4]);
ctx.strokeStyle = "black";

ctx.moveTo(baseX + (B * scale), baseY);
ctx.lineTo(
  baseX +
    B * scale +
    (heel_len / 1.5) * scale +
    (Pa_H * scale) / 50 +
    (Pw / 50) * scale,
  baseY
);

ctx.stroke();
ctx.setLineDash([]);
// ---- B) ACTIVE PRESSURE RESULTANT LINE ----
ctx.beginPath();
ctx.setLineDash([4, 4]);
ctx.strokeStyle = "green";

ctx.moveTo(
  baseX + B * scale,
  baseY +
    (t * scale +
      h * scale +
      heel_len * Math.tan(beta_rad) * scale) /
      3
);

ctx.lineTo(
  baseX +
    B * scale +
    (heel_len / 1.5) * scale +
    (Pa_H * scale) / 50 +
    (Pw / 50) * scale,
  baseY +
    (t * scale +
      h * scale +
      heel_len * Math.tan(beta_rad) * scale) /
      3
);

ctx.stroke();
ctx.setLineDash([]);
// ---- C) WATER PRESSURE RESULTANT LINE ----
if (water_table > 0) {
  ctx.beginPath();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "blue";

  ctx.moveTo(
    baseX + B * scale,
    baseY + (water_table * scale) / 3
  );

  ctx.lineTo(
    baseX +
      B * scale +
      (heel_len / 1.5) * scale +
      (Pa_H * scale) / 50 +
      (Pw / 50) * scale,
    baseY + (water_table * scale) / 3
  );

  ctx.stroke();
  ctx.setLineDash([]);
}
//--------------------------------------------
//Reinforcement line
//----------------------------------------------
    ctx.beginPath();
    ctx.strokeStyle="black";
    ctx.moveTo(
      baseX + ((toe_pro+bottomWidth-0.1)*scale),
      baseY + (t+h-0.1)*scale
    );
    ctx.lineTo(
      baseX + ((toe_pro+bottomWidth-0.1)*scale),
      baseY-(depth_of_shearkey*10*scale)+(0.1*scale) );
    ctx.stroke();
    //main left side reinforcement
     ctx.beginPath();
    ctx.strokeStyle="black";
    ctx.moveTo(
      baseX + (toe_pro+0.1) * scale, baseY + t * scale +(0.1*scale)
    );
    ctx.lineTo(
      baseX + toe_pro * scale + (bottomWidth - topWidth+(0.1)) * scale,
      baseY + t * scale + h * scale-(0.1*scale));
    ctx.stroke();
    //toe reinforcement line----------------------------------------
    ctx.beginPath();
    ctx.strokeStyle="black";
    ctx.moveTo(
      baseX + ((0.1)*scale),
      baseY + (0.1)*scale
    );
    ctx.lineTo(
      baseX + ((toe_pro*(1.25))*scale),
       baseY + (0.1)*scale);
    ctx.stroke();
    //-----------------------------------
    //Heel Reinforcement line
    //-------------------------------------------
    ctx.beginPath();
    ctx.strokeStyle="black";
    ctx.moveTo(
      baseX + ((B-0.1)*scale),
      baseY + (t-0.1)*scale
    );
    ctx.lineTo(
      baseX + ((B-0.1)*scale)-(heel_len*(1.25)*scale),
       baseY + (t-0.1)*scale);
    ctx.stroke();
    //--------------------------------------------main dis rein
    ctx.fillStyle = "black";
drawDottedLine(ctx,
  baseX + ((toe_pro+bottomWidth-0.1)*scale),
      baseY + (t+h-0.1)*scale,    // start
  baseX + ((toe_pro+bottomWidth-0.1)*scale),
      baseY-(depth_of_shearkey*10*scale)+(0.1*scale),    // end
  18,          // step distance
  2           // dot radius
);
//----------------------------------------------left side main rein
ctx.fillStyle = "black";
drawDottedLine(ctx,
  baseX + (toe_pro+0.1) * scale, baseY + t * scale +(0.1*scale) ,  // start
  baseX + toe_pro * scale + (bottomWidth - topWidth+(0.1)) * scale,
      baseY + t * scale + h * scale-(0.1*scale),    // end
  18,          // step distance
  2           // dot radius
);
//-----------------------------------------------------------toe dis rein
ctx.fillStyle = "black";
drawDottedLine(ctx,
  baseX + ((0.1)*scale),
      baseY + (0.1)*scale,   // start
   baseX + ((toe_pro*(1.25))*scale),
       baseY + (0.1)*scale,    // end
  18,          // step distance
  2            // dot radius
);
//---------------------------------------------------------heel dis rein
ctx.fillStyle = "black";
drawDottedLine(ctx,
  baseX + ((B-0.1)*scale),
      baseY + (t-0.1)*scale,   // start
    baseX + ((B-0.1)*scale)-(heel_len*(1.25)*scale),
       baseY + (t-0.1)*scale,    // end
  18,          // step distance
  2            // dot radius
);


    // -----------------------------------------------------
    // LEGEND
    // -----------------------------------------------------
    drawLegend(ctx);

    ctx.restore();
  }, [calc_inputs, StabilityCalculation, ShearKey, WaterPressure]);

  //------------------------------------------
  //Distribution Reinforcemnt
  //------------------------------------------------------
  function drawDottedLine(ctx, x1, y1, x2, y2, step = 20, radius = 3) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const segments = Math.floor(len / step);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = x1 + dx * t;
    const y = y1 + dy * t;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}


  // -----------------------------------------------------
  // LEGEND
  // -----------------------------------------------------
  function drawLegend(ctx) {
    const boxX = 15;
    const boxY = 20;
    const boxW = 200;
    const boxH = 235;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.strokeStyle = "black";
    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.fill();
    ctx.stroke();

    ctx.font = "14px Times New Roman";
    ctx.fillStyle = "black";
    ctx.fillText("DIAGRAM INDEX", boxX + 20, boxY + 20);

    const items = [
      { type: "box", color: "gray", text: "Retaining Wall Concrete" },
      { type: "box", color: "#FFE100", text: "Backfill Soil" },
      { type: "box", color: "#55a630", text: "Active Pressure" },
      { type: "box", color: "skyblue", text: "Water Pressure" },
      { type: "box", color: "lightcoral", text: "Foundation Soil" },
      { type: "box", color: "blue", text: "Base Pressure" },
      { type: "box", color: "orange", text: "Passive Pressure" },
      { type: "line", color: "blue", text: "Water Table" },
    ];

    let y = boxY + 45;

    items.forEach((item) => {
      if (item.type === "line") {
        ctx.strokeStyle = item.color;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(boxX + 10, y);
        ctx.lineTo(boxX + 50, y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "black";
        ctx.fillText(item.text, boxX + 60, y + 4);
      } else {
        ctx.fillStyle = item.color;
        ctx.fillRect(boxX + 10, y - 10, 18, 18);

        ctx.fillStyle = "black";
        ctx.fillText(item.text, boxX + 35, y + 5);
      }

      y += 25;
    });

    ctx.restore();
  }

  return (
    <div className="wall-canvas-wrapper">
      <canvas ref={canvasRef} className="wall-2d-canvas"></canvas>
    </div>
  );
}
