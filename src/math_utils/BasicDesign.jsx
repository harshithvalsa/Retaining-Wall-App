// src/math_utils/BasicDesign.js
import { useInputs } from "@/context/InputsContext";
import { SolveQuadratic } from "./SolveQuadratic";
// params = {fck,fy,exposure,dis_dia_bar,t,topWidth, bottomWidth,expo_options}
export function BasicDesign(params,part,Mu,dia) {
    const { fck, fy, exposure, dis_dia_bar, t, topWidth, bottomWidth, expo_options } = params;
    const d_req = Math.sqrt(7246.377 * (Mu / fck));
    let d_pro = t * 1000 - expo_options[exposure] * 2 - dia;
    if (d_pro < d_req) d_pro = d_req;

    const p = (0.87 * fy ** 2) / (1000 * fck);
    const q = -0.87 * fy * d_pro;
    const r = Mu * 1_000_000;

    const { r1, r2 } = SolveQuadratic(p, q, r);
    let Ast_req = Math.min(r1, r2);
    const Astmin = 1200 * t;
    if (Ast_req<Astmin) Ast_req = Astmin;

    const ast = (Math.PI * dia ** 2) / 4;
    const nof_bars = Math.ceil(Ast_req / ast);
    const Ast_pro = nof_bars*ast;
    let spacing = Math.floor(1000 / nof_bars);
    spacing = Math.min(300,spacing);

    let Ast_dis;
    if (part === "Stem") Ast_dis = 0.6 * (topWidth + bottomWidth) * 1000;
    else Ast_dis = Astmin;

    const ast_dis = (Math.PI * dis_dia_bar ** 2) / 4;
    const nof_bars_dis = Math.ceil(Ast_dis / ast_dis);
    let spacing_dis = Math.floor(1000 / nof_bars_dis);
    spacing_dis = Math.min(spacing_dis,300);

    return {
      d_req,
      d_pro,
      Ast_req,
      Ast_pro,
      ast,
      nof_bars,
      spacing,
      Ast_dis,
      nof_bars_dis,
      spacing_dis,
    };
  };

