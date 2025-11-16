// src/RightSideBar.jsx
import React from "react";
import { useInputs } from "./context/InputsContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

export default function Results() {
  const {
    inputs,
    hookFactor,
    hookFactor_options,
    setHookFactor,
    cementDetails,
    setCementDetails,
    calc_inputs,
    expo_options,
    StemDesign,
    StabilityCalculation,
    ToeDesign,
    HeelDesign,
    MaterialQuantity,
    ShearKey,
    toeShear,
    heelShear,
  } = useInputs();

  const handleCementChange = (e) => {
    const { name, value, type } = e.target;
    setCementDetails({
      ...cementDetails,
      [name]: type === "number" ? Number(value) : value,
    });
  };

  return (
    <div>
      <h2 className="sidebar-title">Design Results</h2>

      <Tabs defaultValue="subtab1" className="sidebar-tabs">
        <TabsList className="sidebar-tabs-list">
          <TabsTrigger value="subtab1" className="sidebar-tab-trigger">Dimensions</TabsTrigger>
          <TabsTrigger value="subtab2" className="sidebar-tab-trigger">Stability Checks</TabsTrigger>
          <TabsTrigger value="subtab3" className="sidebar-tab-trigger">Reinforcement Details</TabsTrigger>
          <TabsTrigger value="subtab4" className="sidebar-tab-trigger">Material Quantity</TabsTrigger>
        </TabsList>

        <TabsContent value="subtab1" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            {[
              ["Depth of Foundation (m)", calc_inputs?.dof],
              ["Height of Retaining Wall (m)", calc_inputs?.H],
              ["Projection of Toe Slab (m)", calc_inputs?.toe_pro],
              ["Thickness of Base Slab (m)", calc_inputs?.t],
              ["Width of Base Slab (m)", calc_inputs?.B],
              ["Height of Stem (m)", calc_inputs?.h],
              ["Top Width of Stem (m)", calc_inputs?.topWidth],
              ["Bottom Width of Stem (m)", calc_inputs?.bottomWidth],
              ["Length of Heel Slab (m)", calc_inputs?.heel_len],
            ].map(([label, value], i) => (
              <div className="sidebar-input-wrapper" key={i}>
                <label className="sidebar-input-label">{label}</label>
                <Input value={value ?? ""} disabled className="sidebar-input" />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="subtab2" className="sidebar-tab-content-wrapper">
          <Tabs defaultValue="stab-subtab1">
            <TabsList className="sidebar-tabs-list">
              <TabsTrigger value="stab-subtab1" className="sidebar-tab-trigger">Stem</TabsTrigger>
              <TabsTrigger value="stab-subtab2" className="sidebar-tab-trigger">Toe</TabsTrigger>
              <TabsTrigger value="stab-subtab3" className="sidebar-tab-trigger">Heel</TabsTrigger>
            </TabsList>

            <TabsContent value="stab-subtab1">
              <div className="sidebar-input-wrapper">
                <label className="sidebar-input-label">FOS (Overturning)</label>
                <Input value={Number(StabilityCalculation?.fos_overturn ?? 0).toFixed(2)} disabled className="sidebar-input" />
              </div>

              <div className={`safe-box ${StabilityCalculation?.fos_overturn >= 2 ? "safe" : "unsafe"}`}>
                {StabilityCalculation?.fos_overturn >= 2 ? "SAFE IN OVERTURNING" : "UNSAFE IN OVERTURNING"}
              </div>

              <div className="sidebar-input-wrapper">
                <label className="sidebar-input-label">Eccentricity (mm)</label>
                <Input value={Number((StabilityCalculation?.e ?? 0) * 1000).toFixed(2)} disabled className="sidebar-input" />
              </div>

              <div className="e-box">SAFE IN ECCENTRICITY CHECK</div>

              <div className="sidebar-input-wrapper">
                <label className="sidebar-input-label">FOS (Sliding)</label>
                <Input value={Number(StabilityCalculation?.fos_sliding ?? 0).toFixed(2)} disabled className="sidebar-input" />
              </div>

              <div className={`safe-box ${StabilityCalculation?.fos_sliding >= 1.5 ? "safe" : "unsafe"}`}>
                {StabilityCalculation?.fos_sliding >= 1.5 ? "SAFE IN SLIDING" : "UNSAFE IN SLIDING"}
              </div>

              {StabilityCalculation?.fos_sliding < 1.5 && (
                <div>
                  <div className="sentence">Provide a Shear Key to resist Sliding.</div>
                  <div className="sub-heading">Details of Shear Key</div>

                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Width of Shear Key (m)</label>
                    <Input value={Number(calc_inputs?.bottomWidth ?? 0).toFixed(2)} disabled className="sidebar-input" />
                  </div>

                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Depth of Shear Key (m)</label>
                    <Input value={Number(ShearKey?.depth_of_shearkey ?? 0).toFixed(3)} disabled className="sidebar-input" />
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="stab-subtab2">
              <div className={`safe-box ${toeShear ? "safe" : "unsafe"}`}>{toeShear ? "SAFE IN SHEAR" : "UNSAFE IN SHEAR"}</div>
              {!toeShear && (
                <div>
                  <div className="sentence">Provide vertical 2-legged Stirrups</div>
                  <div className="sub-heading">Stirrup Details</div>
                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Dia (mm)</label>
                    <Input value={inputs?.dis_dia_bar ?? ""} disabled className="sidebar-input" />
                  </div>
                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Spacing (mm)</label>
                    <Input value={Number(ToeDesign?.sv_toe ?? 0).toFixed(0)} disabled className="sidebar-input" />
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="stab-subtab3">
              <div className={`safe-box ${heelShear ? "safe" : "unsafe"}`}>{heelShear ? "SAFE IN SHEAR" : "UNSAFE IN SHEAR"}</div>
              {!heelShear && (
                <div>
                  <div className="sentence">Provide vertical 2-legged Stirrups</div>
                  <div className="sub-heading">Stirrup Details</div>
                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Dia (mm)</label>
                    <Input value={inputs?.dis_dia_bar ?? ""} disabled className="sidebar-input" />
                  </div>
                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Spacing (mm)</label>
                    <Input value={Number(HeelDesign?.sv_heel ?? 0).toFixed(0)} disabled className="sidebar-input" />
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="subtab3" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            <Tabs defaultValue="rein-subtab1">
              <TabsList className="sidebar-tabs-list">
                <TabsTrigger value="rein-subtab1" className="sidebar-tab-trigger">Stem</TabsTrigger>
                <TabsTrigger value="rein-subtab2" className="sidebar-tab-trigger">Toe</TabsTrigger>
                <TabsTrigger value="rein-subtab3" className="sidebar-tab-trigger">Heel</TabsTrigger>
              </TabsList>

              <TabsContent value="rein-subtab1">
                <div className="sub-heading">Main Reinforcement</div>
                {[
                  ["Bar Diameter (mm)", inputs.dia_bar],
                  ["Number of Bars", StemDesign?.base_rein_params?.nof_bars],
                  ["Spacing (mm)", StemDesign?.base_rein_params?.spacing],
                ].map(([label, val], i) => (
                  <div className="sidebar-input-wrapper" key={i}>
                    <label className="sidebar-input-label">{label}</label>
                    <Input value={val ?? ""} disabled className="sidebar-input" />
                  </div>
                ))}
                <div className="sentence">Provide {StemDesign?.base_rein_params?.nof_bars} bars of dia {inputs.dia_bar}mm @ {StemDesign?.base_rein_params?.spacing} c/c. </div>


                <div className="sub-heading">Distribution Reinforcement</div>
                {[
                  ["Bar Diameter (mm)", inputs.dis_dia_bar],
                  ["Number of Bars", StemDesign?.base_rein_params?.nof_bars_dis],
                  ["Spacing (mm)", StemDesign?.base_rein_params?.spacing_dis],
                ].map(([label, val], i) => (
                  <div className="sidebar-input-wrapper" key={i}>
                    <label className="sidebar-input-label">{label}</label>
                    <Input value={val ?? ""} disabled className="sidebar-input" />
                  </div>
                ))}
                <div className="sentence">Provide {StemDesign?.base_rein_params?.nof_bars_dis} bars of dia {inputs.dis_dia_bar}mm @ {StemDesign?.base_rein_params?.spacing_dis} c/c. </div>
              </TabsContent>

              <TabsContent value="rein-subtab2">
                <div className="sub-heading">Main Reinforcement</div>
                {[
                  ["Bar Diameter (mm)", inputs.dia_bar_th],
                  ["Number of Bars", ToeDesign?.toe_rein_params?.nof_bars],
                  ["Spacing (mm)", ToeDesign?.toe_rein_params?.spacing],
                ].map(([label, val], i) => (
                  <div className="sidebar-input-wrapper" key={i}>
                    <label className="sidebar-input-label">{label}</label>
                    <Input value={val ?? ""} disabled className="sidebar-input" />
                  </div>
                ))}
                <div className="sentence">Provide {ToeDesign?.toe_rein_params?.nof_bars} bars of dia {inputs.dia_bar_th}mm @ {ToeDesign?.toe_rein_params?.spacing} c/c. </div>

                <div className="sub-heading">Distribution Reinforcement</div>
                {[
                  ["Bar Diameter (mm)", inputs.dis_dia_bar],
                  ["Number of Bars", ToeDesign?.toe_rein_params?.nof_bars_dis],
                  ["Spacing (mm)", ToeDesign?.toe_rein_params?.spacing_dis],
                ].map(([label, val], i) => (
                  <div className="sidebar-input-wrapper" key={i}>
                    <label className="sidebar-input-label">{label}</label>
                    <Input value={val ?? ""} disabled className="sidebar-input" />
                  </div>
                ))}
                <div className="sentence">Provide {ToeDesign?.toe_rein_params?.nof_bars_dis} bars of dia {inputs.dis_dia_bar}mm @ {ToeDesign?.toe_rein_params?.spacing_dis} c/c. </div>

              </TabsContent>

              <TabsContent value="rein-subtab3">
                <div className="sub-heading">Main Reinforcement</div>
                {[
                  ["Bar Diameter (mm)", inputs.dia_bar_th],
                  ["Number of Bars", HeelDesign?.heel_rein_params?.nof_bars],
                  ["Spacing (mm)", HeelDesign?.heel_rein_params?.spacing],
                ].map(([label, val], i) => (
                  <div className="sidebar-input-wrapper" key={i}>
                    <label className="sidebar-input-label">{label}</label>
                    <Input value={val ?? ""} disabled className="sidebar-input" />
                  </div>
                ))}
                <div className="sentence">Provide {HeelDesign?.heel_rein_params?.nof_bars} bars of dia {inputs.dia_bar_th}mm @ {HeelDesign?.heel_rein_params?.spacing} c/c. </div>

                <div className="sub-heading">Distribution Reinforcement</div>
                {[
                  ["Bar Diameter (mm)", inputs.dis_dia_bar],
                  ["Number of Bars", HeelDesign?.heel_rein_params?.nof_bars_dis],
                  ["Spacing (mm)", HeelDesign?.heel_rein_params?.spacing_dis],
                ].map(([label, val], i) => (
                  <div className="sidebar-input-wrapper" key={i}>
                    <label className="sidebar-input-label">{label}</label>
                    <Input value={val ?? ""} disabled className="sidebar-input" />
                  </div>
                ))}
                <div className="sentence">Provide {HeelDesign?.heel_rein_params?.nof_bars_dis} bars of dia {inputs.dis_dia_bar}mm @ {HeelDesign?.heel_rein_params?.spacing_dis} c/c. </div>

              </TabsContent>
            </Tabs>
          </div>
        </TabsContent>

        <TabsContent value="subtab4" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            <Tabs defaultValue="material-subtab1">
              <TabsList className="sidebar-tabs-list">
                <TabsTrigger value="material-subtab1" className="sidebar-tab-trigger">Cement</TabsTrigger>
                <TabsTrigger value="material-subtab2" className="sidebar-tab-trigger">Steel</TabsTrigger>
              </TabsList>

              <TabsContent value="material-subtab1">
                <div className="sub-heading">Cement & Aggregates</div>
                <div className="sidebar-tab-content">
                  {[
                    ["Density of Cement (kg/m³)", "cementDensity"],
                    ["Cement Bag Weight (kg)", "bagWeight"],
                  ].map(([label, name]) => (
                    <div className="sidebar-input-wrapper" key={name}>
                      <label className="sidebar-input-label">{label}</label>
                      <Input name={name} type="number" value={cementDetails[name]} onChange={handleCementChange} className="sidebar-input" />
                    </div>
                  ))}

                  <div className="sub-heading">Mix Ratio</div>
                  <div className="three-input-row">
                    {[
                      ["Cement", "cement"],
                      ["Fine Agg", "fine"],
                      ["Coarse Agg", "coarse"],
                    ].map(([label, name], i) => (
                      <React.Fragment key={name}>
                        <div className="three-input-group">
                          <label className="three-input-label">{label}</label>
                          <Input name={name} type="number" value={cementDetails[name]} onChange={handleCementChange} className="three-input-box" />
                        </div>
                        {i !== 2 && <div className="sentence">:</div>}
                      </React.Fragment>
                    ))}
                  </div>

                  {[
                    ["Weight of Cement (kg)", MaterialQuantity?.cementWeight],
                    ["Cement Bags", MaterialQuantity?.nof_bags],
                    ["Weight of Fine Agg (kg)", MaterialQuantity?.fineWeight],
                    ["Weight of Coarse Agg (kg)", MaterialQuantity?.coarseWeight],
                  ].map(([label, value], i) => (
                    <div className="sidebar-input-wrapper" key={i}>
                      <label className="sidebar-input-label">{label}</label>
                      <Input value={value ?? ""} disabled className="sidebar-input" />
                    </div>
                  ))}
                </div>
              </TabsContent>
              <TabsContent value="material-subtab2">
                <div className="sub-heading">Steel Weight</div>
                <div className="sidebar-tab-content">
                  <div className="space-y-2">
                    <label className="text-lg font-semibold">Hook Bend</label>
                    <Select value={String(hookFactor)} onValueChange={(v) => setHookFactor(Number(v))}>
                      <SelectTrigger className="w-64"><SelectValue placeholder="Select hook angle" /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(hookFactor_options).map(([angle, factor]) => (
                          <SelectItem key={angle} value={String(factor)}>{angle}° Hook</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Stem (MT)</label>
                    <Input value={MaterialQuantity?.mainWeight / 1000 ?? ""} disabled className="sidebar-input" />
                  </div>

                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Toe + Heel Weight(MT)</label>
                    <Input value={((MaterialQuantity?.toeWeight / 1000 || 0) + (MaterialQuantity?.heelWeight / 1000 || 0)) ?? ""} disabled className="sidebar-input" />
                  </div>

                  <div className="sidebar-input-wrapper">
                    <label className="sidebar-input-label">Distribution and Stirrups Weight (MT)</label>
                    <Input value={((MaterialQuantity?.disWeight / 1000 || 0) + (MaterialQuantity?.stirrupWeight / 1000 || 0)) ?? ""} disabled className="sidebar-input" />
                  </div>
                </div>

              </TabsContent>
            </Tabs>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
