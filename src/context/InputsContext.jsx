// src/context/InputsContext.jsx
import React from "react";
import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { BasicDesign } from "@/math_utils/BasicDesign";

const InputsContext = createContext();

export function InputsProvider({ children }) {
  const T_bd = { 20: 1.2, 25: 1.4, 30: 1.5, 35: 1.7, 40: 1.9 };
  const hookFactor_options = { 90: 8, 135: 10, 180: 16 };
  const [designType,setDesignType] = useState("Cantilever");
  const [hookFactor, setHookFactor] = useState(hookFactor_options[90]);

  const [cementDetails, setCementDetails] = useState({
    cementDensity: 1440,
    fineDensity: 1600,
    coarseDensity: 1500,
    bagWeight: 50,
    cement: 1,
    fine: 1.5,
    coarse: 3,
  });

  const [toeShear, setToeShear] = useState(true);
  const [heelShear, setHeelShear] = useState(true);

  const expo_options = {
    Mild: 20,
    Moderate: 30,
    Severe: 45,
    "Very Severe": 50,
    Extreme: 75,
  };

  const dia_bar_options = [8, 10, 12, 16, 20, 25, 28, 32];
  const dia_bar_dis_options = [8, 10, 12, 16, 20];

  // ========================
  //   INPUT VARIABLES
  // ========================

  const defaultInputs = {
  mu: 0.5,
  phi: 30,
  beta: 15,
  sbc: 160,
  gamma: 18,
  depth_offound: 0,
  h_d: 5,
  fck: 25,
  fy: 415,
  waterUnitWt: 9.81,
  exposure: "Mild",
  water_table: 0,
  dia_bar: 12,
  dis_dia_bar: 8,
  dia_bar_th: 12,
};

const saved = JSON.parse(localStorage.getItem("projectData"));

const [inputs, setInputs] = useState(saved?.inputs || defaultInputs);


  // ============================================================
  //         DERIVED GEOMETRY (SAME AS ORIGINAL)
  // ============================================================
  const calc_inputs = useMemo(() => {
    const { phi, beta, sbc, gamma, depth_offound, h_d, fck, fy, dia_bar } = inputs;

    const phi_rad = (phi * Math.PI) / 180;
    const beta_rad = (beta * Math.PI) / 180;

    // Rankine active coefficient for sloping backfill (approx)
    const cosB = Math.cos(beta_rad);
    const cosP = Math.cos(phi_rad);
    const inside = Math.max(0, cosB * cosB - cosP * cosP);
    const ka = cosB * ((cosB - Math.sqrt(inside)) / (cosB + Math.sqrt(inside)));
    const kp = ka > 0 ? 1 / ka : 0;

    let dof = depth_offound || Number(((sbc / gamma) * ka ** 2).toFixed(3));
    const H = h_d + dof;
    const t = Number((H / 12).toFixed(3));
    const h = Number((H - t).toFixed(3));
    const B = Number((0.7 * H).toFixed(3));
    const toe_pro = Number((B / 3).toFixed(3));
    const bottomWidth = Number((0.1 * H).toFixed(3));
    const topWidth = Number((bottomWidth / 2).toFixed(3));
    const heel_len = Number((B - toe_pro - bottomWidth).toFixed(3));

    const Ld = Number(((0.2175 * dia_bar * fy) / T_bd[fck]).toFixed(3));

    return {
      phi_rad,
      beta_rad,
      ka,
      kp,
      dof,
      H,
      t,
      h,
      B,
      toe_pro,
      bottomWidth,
      topWidth,
      heel_len,
      Ld,
    };
  }, [inputs]);

  // Create params for BasicDesign()
  const params = useMemo(() => {
    const { fck, fy, exposure, dis_dia_bar } = inputs;
    const { t, topWidth, bottomWidth } = calc_inputs;
    return { fck, fy, exposure, dis_dia_bar, t, topWidth, bottomWidth, expo_options };
  }, [inputs, calc_inputs, expo_options]);

  // ============================================================
  //   STEM DESIGN (Active pressure with water table handled)
  // ============================================================
  const StemDesign = useMemo(() => {
    const { gamma, waterUnitWt, water_table } = inputs;
    const { phi_rad, beta_rad, ka, h } = calc_inputs;

    // Height above water table (dry)
    const H_dry = Math.max(0, h - water_table);
    // Height submerged (below water table) within stem height
    const H_sub = Math.max(0, Math.min(h, h - H_dry));

    // Submerged unit weight (Archimedes): gamma' = gamma - gamma_w
    const gamma_sub = gamma - waterUnitWt;

    // Active earth pressure components (triangular):
    // dry part
    const Pa_dry = 0.5 * ka * gamma * H_dry * H_dry;
    // submerged part: treat soil submerged with gamma' and include interaction with dry portion
    const Pa_sub = 0.5 * ka * gamma_sub * H_sub * H_sub + ka * gamma * H_dry * H_sub;

    const Pa_total = Pa_dry + Pa_sub; // total horizontal resultant (per unit length)
    const Pa_H = Pa_total * Math.cos(beta_rad); // horizontal component after rotation by beta

    const M_base = Pa_H * (h / 3); // approx moment at base (centroid ~ h/3)
    const Mu_base = 1.5 * M_base;

    const base_rein_params = BasicDesign(params, "Stem", Mu_base, inputs.dia_bar);

    return {
      Pa: Pa_total,
      Pa_H,
      M_base,
      Mu_base,
      base_rein_params,
      H_dry,
      H_sub,
    };
  }, [inputs, calc_inputs, params]);

  // ============================================================
  //             HYDROSTATIC (WATER) PRESSURE (SEPARATE)
  // ============================================================
  const WaterPressure = useMemo(() => {
    const { waterUnitWt, water_table } = inputs;
    const { h } = calc_inputs;

    if (water_table >= h) {
      return { Pw: 0, Pw_uplift: 0, submerged_height: 0 };
    }

    const submerged_height = Math.max(0, h - water_table); // vertical height of water acting on stem

    // Pw is resultant horizontal hydrostatic on stem per unit length (triangular)
    const Pw = 0.5 * waterUnitWt * submerged_height * submerged_height;

    // Uplift under base per unit area (kN/m2) — total uplift effect we subtract from base loads later
    // per unit length uplift intensity (approx) = gamma_w * submerged_height (kN/m^2)
    const Pw_uplift = waterUnitWt * submerged_height;

    return { Pw, Pw_uplift, submerged_height };
  }, [inputs, calc_inputs]);

  // ============================================================
  //         STABILITY (Overturning, Sliding, Bearing) — includes water
  // ============================================================
  const StabilityCalculation = useMemo(() => {
    const { sbc, gamma, mu,water_table } = inputs;
    const { beta_rad, ka, t, h, B, bottomWidth, topWidth, toe_pro, heel_len } = calc_inputs;

    const { Pw, Pw_uplift } = WaterPressure;
    const { Pa_H, Pa } = StemDesign;

    // Self weights (concrete and soil simplified same as before)
    const load_stem_tri = 25 * 0.5 * h * (bottomWidth - topWidth);
    const load_stem_rect = 25 * topWidth * h;
    const load_base = 25 * B * t;
    const load_soil_tri = gamma * 0.5 * heel_len ** 2 * Math.tan(beta_rad);
    const load_soil_rect = gamma * heel_len * h;

    // Total vertical restoring loads per unit length (subtract uplift)
    const total_base_loads = load_stem_tri + load_stem_rect + load_base + load_soil_tri + load_soil_rect - Pw_uplift;

    // Overturning moment: active soil + hydrostatic water (both cause overturning)
    // centroid approximation: resultants act at h/3
    const H_dd = h;
    const overturn_mom = Pa * (H_dd / 3) + Pw * (water_table/ 3);

    // Restoring moments (centroids of loads)
    const mom_stem_tri = (toe_pro + (2 / 3) * (bottomWidth - topWidth)) * load_stem_tri;
    const mom_stem_rect = (toe_pro + bottomWidth - topWidth + topWidth / 2) * load_stem_rect;
    const mom_base = (B / 2) * load_base;
    const mom_soil_tri = (toe_pro + bottomWidth + (2 / 3) * heel_len) * load_soil_tri;
    const mom_soil_rect = (toe_pro + bottomWidth + 0.5 * heel_len) * load_soil_rect;

    const total_base_moms = mom_stem_tri + mom_stem_rect + mom_base + mom_soil_tri + mom_soil_rect;

    // Factor of safety overturning
    const fos_overturn = total_base_moms / (overturn_mom || 1e-9);

    // Sliding: horizontal driving = Pa_H + Pw ; resisting = mu * total_base_loads
    const sliding_force = Pa_H + Pw;
    const fos_sliding = (mu * total_base_loads) / (sliding_force || 1e-9);

    // Bearing pressure / eccentricity
    const net_BM = Math.abs(total_base_moms - overturn_mom);
    const x_bar = net_BM / (Math.abs(total_base_loads) || 1);
    let e = Number(Math.abs(B / 2 - x_bar).toFixed(3));
    const e_max = Number((B / 6).toFixed(3));
    e = Math.min(e, e_max);

    let q_max = (total_base_loads / B) * (1 + (6 * e) / B);
    let q_min = (total_base_loads / B) * (1 - (6 * e) / B);
    if (q_max > sbc) q_max = sbc;
    if (q_min < 0) q_min = 0;

    return {
      total_base_loads,
      total_base_moms,
      fos_overturn,
      fos_sliding,
      e,
      e_max,
      q_max,
      q_min,
      Pa_d: Pa,
      Pw,
      Pw_uplift,
      load_stem_tri,
      load_stem_rect,
      load_base,
      load_soil_tri,
      load_soil_rect,
      mom_stem_tri,
      mom_stem_rect,
      mom_base,
      mom_soil_tri, 
      mom_soil_rect,

    };
  }, [inputs, calc_inputs, StemDesign, WaterPressure]);

  // ============================================================
  //                 TOE DESIGN (unchanged)
  // ============================================================
  const ToeDesign = useMemo(() => {
    const { fck, fy, exposure, dis_dia_bar, dia_bar_th } = inputs;
    const { toe_pro, t, heel_len, bottomWidth, B, topWidth } = calc_inputs;
    const { q_max, q_min } = StabilityCalculation;

    const x_toe = ((q_max - q_min) * (heel_len + bottomWidth)) / (B || 1);

    const load_toe = toe_pro * t * 25;
    const load_toe_rect = (q_min + x_toe) * toe_pro;
    const load_toe_tri = 0.5 * toe_pro * (q_max - q_min - x_toe);

    const mom_toe = load_toe * (toe_pro / 2);
    const mom_toe_rect = load_toe_rect * (toe_pro / 2);
    const mom_toe_tri = load_toe_tri * ((2 / 3) * toe_pro);

    const total_toe_loads = Math.abs(load_toe_rect + load_toe_tri - load_toe);
    const total_toe_moms = Math.abs(mom_toe_rect + mom_toe_tri - mom_toe);

    const Mu_toe = 1.5 * total_toe_moms;

    const toe_rein_params = BasicDesign(params, "Toe", Mu_toe, dia_bar_th);

    // Shear check
    const Vu_toe = 1.5 * total_toe_loads;
    const bd_toe = 1000 * toe_rein_params.d_pro;
    const Tv_toe = (Vu_toe * 1000) / (bd_toe || 1);
    const Tc_toe = (100 * toe_rein_params.Ast_pro) / (1000 * toe_rein_params.d_pro);

    let shear_ok_toe = true;
    let sv_toe = 0;

    if (Tv_toe > Tc_toe) {
      shear_ok_toe = false;
      const Asv_toe = (Math.PI * dis_dia_bar ** 2) / 4;
      const Vus_toe = Vu_toe * 1000 - Tc_toe * bd_toe;
      sv_toe = (0.87 * fy * Asv_toe * toe_rein_params.d_pro) / (Vus_toe || 1);
      sv_toe = Math.min(sv_toe, Math.min(300, 0.75 * toe_rein_params.d_pro));
    }

    return { Mu_toe, toe_rein_params, sv_toe, Tv_toe, Tc_toe, shear_ok_toe, x_toe };
  }, [inputs, calc_inputs, StabilityCalculation, params]);

  // ============================================================
  //                 HEEL DESIGN (unchanged)
  // ============================================================
  const HeelDesign = useMemo(() => {
    const { fck, fy, exposure, dis_dia_bar, dia_bar_th } = inputs;
    const { t, heel_len, B } = calc_inputs;
    const { q_max, q_min, load_stem_tri, load_stem_rect } = StabilityCalculation;

    const load_heel_soil_tri = load_stem_tri;
    const load_heel_soil_rect = load_stem_rect;
    const load_heel = heel_len * t * 25;

    const x_heel = ((q_max - q_min) * heel_len) / (B || 1);
    const load_heel_rect = q_min * heel_len;
    const load_heel_tri = 0.5 * heel_len * x_heel;

    const mom_heel_soil_tri = load_heel_soil_tri * ((2 / 3) * heel_len);
    const mom_heel_soil_rect = load_heel_soil_rect * (heel_len / 2);
    const mom_heel = load_heel * (heel_len / 2);
    const mom_heel_rect = load_heel_rect * (heel_len / 2);
    const mom_heel_tri = load_heel_tri * (heel_len / 3);

    const total_heel_loads = Math.abs(
      load_heel_soil_tri + load_heel_soil_rect + load_heel - load_heel_rect - load_heel_tri
    );

    const total_heel_moms = Math.abs(
      mom_heel_soil_tri + mom_heel_soil_rect + mom_heel - mom_heel_rect - mom_heel_tri
    );

    const Mu_heel = 1.5 * total_heel_moms;
    const heel_rein_params = BasicDesign(params, "Heel", Mu_heel, dia_bar_th);

    // Shear check
    const Vu_heel = 1.5 * total_heel_loads;
    const bd_heel = 1000 * heel_rein_params.d_pro;
    const Tv_heel = (Vu_heel * 1000) / (bd_heel || 1);
    const Tc_heel = (100 * heel_rein_params.Ast_pro) / (1000 * heel_rein_params.d_pro);

    let shear_ok_heel = true;
    let sv_heel = 0;

    if (Tv_heel > Tc_heel) {
      shear_ok_heel = false;
      const Asv_heel = (Math.PI * dis_dia_bar ** 2) / 4;
      const Vus_heel = Vu_heel * 1000 - Tc_heel * bd_heel;
      sv_heel = (0.87 * fy * Asv_heel * heel_rein_params.d_pro) / (Vus_heel || 1);
      sv_heel = Math.min(sv_heel, Math.min(300, 0.75 * heel_rein_params.d_pro));
    }

    return { Mu_heel, heel_rein_params, sv_heel, Tv_heel, Tc_heel, shear_ok_heel };
  }, [inputs, calc_inputs, StabilityCalculation, params]);

  // ============================================================
  //                 SHEAR KEY (modified: becomes 0 if sliding safe)
  // ============================================================
  const ShearKey = useMemo(() => {
    const { q_min, Pa_d, total_base_loads } = StabilityCalculation;
    const { x_toe } = ToeDesign;
    const { mu } = inputs;
    const { kp } = calc_inputs;

    // If sliding is safe (>=1.5) then no shear key required
    if (StabilityCalculation.fos_sliding >= 1.5) {
      return { depth_of_shearkey: 0 };
    }

    const p_of_shearkey = (q_min || 0) + (x_toe || 0);
    if (!p_of_shearkey || p_of_shearkey === 0 || kp === 0) {
      return { depth_of_shearkey: 0 };
    }

    const depth_of_shearkey = Number(
      (
        ((1.4 * (Pa_d || 0)) - (0.9 * mu * (total_base_loads || 0))) /
        (kp * p_of_shearkey)
      ).toFixed(3)
    );

    // ensure non-negative
    return { depth_of_shearkey: Math.max(0, depth_of_shearkey) };
  }, [ToeDesign, StabilityCalculation, inputs, calc_inputs]);

  // ============================================================
  //          PASSIVE PRESSURE (for sliding check)
  // ============================================================
  const PassivePressure = useMemo(() => {
    const { gamma } = inputs;
    const { kp, dof } = calc_inputs;
    const { depth_of_shearkey } = ShearKey;

    const passive_h = dof + (depth_of_shearkey || 0);
    const Pp = 0.5 * kp * gamma * passive_h * passive_h;

    return { Pp, passive_h };
  }, [inputs, calc_inputs, ShearKey]);

  // ============================================================
  //          MATERIAL QUANTITY (unchanged)
  // ============================================================
  const MaterialQuantity = useMemo(() => {
    const { dia_bar, dia_bar_th, dis_dia_bar, exposure } = inputs;
    const { cementDensity, bagWeight, cement, fine, coarse, fineDensity, coarseDensity } = cementDetails;
    const hf = hookFactor;
    const { h, t, Ld, toe_pro, heel_len, B, topWidth, bottomWidth } = calc_inputs;
    const { base_rein_params } = StemDesign;
    const { toe_rein_params } = ToeDesign;
    const { heel_rein_params } = HeelDesign;

    const mainBarDensity = Number(((dia_bar ** 2) / 162).toFixed(3));
    const thBarDensity = Number(((dia_bar_th ** 2) / 162).toFixed(3));
    const disBarDensity = Number(((dis_dia_bar ** 2) / 162).toFixed(3));

    const mainBarLength = Ld + h + t + (hf * dia_bar) / 1000;
    const toeBarLength = Ld + toe_pro + (hf * dia_bar_th) / 1000;
    const heelBarLength = Ld + heel_len + (hf * dia_bar_th) / 1000;
    const disBarLength = 1 + (hf * dis_dia_bar) / 1000;

    const totalMainBarlength = (base_rein_params?.nof_bars || 0) * mainBarLength;
    const totalToeBarLength = (toe_rein_params?.nof_bars || 0) * toeBarLength;
    const totalHeelBarLength = (heel_rein_params?.nof_bars || 0) * heelBarLength;

    const totalDisBarLength =
      ((base_rein_params?.nof_bars_dis || 0) + (toe_rein_params?.nof_bars_dis || 0) + (heel_rein_params?.nof_bars_dis || 0)) *
      disBarLength;

    const mainWeight = Math.ceil(mainBarDensity * totalMainBarlength);
    const toeWeight = Math.ceil(thBarDensity * totalToeBarLength);
    const heelWeight = Math.ceil(thBarDensity * totalHeelBarLength);
    const disWeight = Math.ceil(disBarDensity * totalDisBarLength);

    const b_int = B * 1000 - 2 * (expo_options[exposure] || 0) - dia_bar;
    const d_int = t * 1000 - 2 * (expo_options[exposure] || 0) - dia_bar;
    const perim_int = 2 * (b_int + d_int);
    const L_stirrup_m = (perim_int + 2 * hf * dis_dia_bar) / 1000;
    const stirrupWeight = Math.ceil(disBarDensity * L_stirrup_m);

    const totalSteelWeight = Math.ceil((mainWeight + toeWeight + heelWeight + disWeight + stirrupWeight) / 1000);

    const base_vol = B * t * 1;
    const stem_vol = 0.5 * (topWidth + bottomWidth) * h * 1;
    const total_wet_vol = base_vol + stem_vol;
    const total_dry_vol = total_wet_vol * 1.54;

    const cementVol = (cement / (cement + fine + coarse)) * total_dry_vol;
    const fineVol = (fine / (cement + fine + coarse)) * total_dry_vol;
    const coarseVol = (coarse / (cement + fine + coarse)) * total_dry_vol;

    const cementWeight = Math.ceil((cementDensity || 0) * cementVol);
    const fineWeight = Math.ceil((fineDensity || 0) * fineVol);
    const coarseWeight = Math.ceil((coarseDensity || 0) * coarseVol);

    const nof_bags = Math.ceil((cementWeight || 0) / (bagWeight || 1));

    return { totalSteelWeight, mainWeight, toeWeight, heelWeight, disWeight, stirrupWeight, nof_bags, cementWeight, fineWeight, coarseWeight, cementVol, total_wet_vol };
  }, [inputs, cementDetails, calc_inputs, StemDesign, ToeDesign, HeelDesign, hookFactor]);

  // keep toeShear & heelShear state in sync
  useEffect(() => {
    if (ToeDesign && typeof ToeDesign.shear_ok_toe === "boolean") {
      setToeShear(ToeDesign.shear_ok_toe);
    }
    if (HeelDesign && typeof HeelDesign.shear_ok_heel === "boolean") {
      setHeelShear(HeelDesign.shear_ok_heel);
    }
  }, [ToeDesign, HeelDesign]);

  // PROVIDER RETURN
  return (
    <InputsContext.Provider
      value={{
        inputs,
        setInputs,
        hookFactor,
        hookFactor_options,
        setHookFactor,
        toeShear,
        setToeShear,
        heelShear,
        setHeelShear,
        cementDetails,
        setCementDetails,
        calc_inputs,
        expo_options,
        dia_bar_options,
        dia_bar_dis_options,
        StemDesign,
        StabilityCalculation,
        ToeDesign,
        HeelDesign,
        MaterialQuantity,
        ShearKey,
        PassivePressure,
        WaterPressure,
        designType,setDesignType,
      }}
    >
      {children}
    </InputsContext.Provider>
  );
}

export function useInputs() {
  return useContext(InputsContext);
}
