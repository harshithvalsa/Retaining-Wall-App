// src/LeftSidebar.jsx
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

export default function Sidebar() {
  const { inputs, setInputs, expo_options, dia_bar_options, dia_bar_dis_options } = useInputs();

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    // keep numbers numeric
    setInputs({
      ...inputs,
      [name]: type === "number" ? Number(value) : value,
    });
  };

  return (
    <div>
      <h2 className="sidebar-title">Design Inputs</h2>

      <Tabs defaultValue="subtab1" className="sidebar-tabs">
        <TabsList className="sidebar-tabs-list">
          <TabsTrigger value="subtab1" className="sidebar-tab-trigger">Soil Parameters</TabsTrigger>
          <TabsTrigger value="subtab2" className="sidebar-tab-trigger">Wall Geometry</TabsTrigger>
          <TabsTrigger value="subtab3" className="sidebar-tab-trigger">Reinforcement</TabsTrigger>
          <TabsTrigger value="subtab4" className="sidebar-tab-trigger">Water Table</TabsTrigger>
        </TabsList>

        <TabsContent value="subtab1" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Unit Weight of Soil <br/>(kN/m³)</label>
              <Input name="gamma" type="number" value={inputs.gamma} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Soil-Wall friction (µ)</label>
              <Input name="mu" type="number" value={inputs.mu} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Safe Bearing Capacity <br/>(kN/m²)</label>
              <Input name="sbc" type="number" value={inputs.sbc} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Angle of Friction (φ)<br/> (°)</label>
              <Input name="phi" type="number" value={inputs.phi} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Backfill Inclination (β) <br/>(°)</label>
              <Input name="beta" type="number" value={inputs.beta} onChange={handleChange} className="sidebar-input"/>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="subtab2" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Height of Wall above ground (m)</label>
              <Input name="h_d" type="number" value={inputs.h_d} onChange={handleChange} className="sidebar-input"/>
            </div>
            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Depth of Foundation (m)</label>
              <Input name="depth_offound" type="number" value={inputs.depth_offound} onChange={handleChange} className="sidebar-input"/>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="subtab3" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Strength of Concrete (N/mm²)</label>
              <Input name="fck" type="number" value={inputs.fck} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Strength of Steel (N/mm²)</label>
              <Input name="fy" type="number" value={inputs.fy} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="space-y-2">
              <label className="text-lg font-semibold">Exposure</label>
              <Select value={String(inputs.exposure)} onValueChange={(val) => setInputs({...inputs, exposure: String(val)})}>
                <SelectTrigger className="w-64"><SelectValue placeholder="Select exposure" /></SelectTrigger>
                <SelectContent>
                  {Object.keys(expo_options).map((label) => (
                    <SelectItem key={label} value={label}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-lg font-semibold">Main Reinforcement (mm)</label>
              <Select value={String(inputs.dia_bar)} onValueChange={(val) => setInputs({...inputs, dia_bar: Number(val)})}>
                <SelectTrigger className="w-64"><SelectValue placeholder="Select Diameter (mm)" /></SelectTrigger>
                <SelectContent>{dia_bar_options.map((v) => (<SelectItem key={v} value={String(v)}>{v}</SelectItem>))}</SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-lg font-semibold">Distribution Reinforcement (mm)</label>
              <Select value={String(inputs.dis_dia_bar)} onValueChange={(val) => setInputs({...inputs, dis_dia_bar: Number(val)})}>
                <SelectTrigger className="w-64"><SelectValue placeholder="Select Diameter (mm)" /></SelectTrigger>
                <SelectContent>{dia_bar_dis_options.map((v) => (<SelectItem key={v} value={String(v)}>{v}</SelectItem>))}</SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-lg font-semibold">Toe & Heel Reinforcement (mm)</label>
              <Select value={String(inputs.dia_bar_th)} onValueChange={(val) => setInputs({...inputs, dia_bar_th: Number(val)})}>
                <SelectTrigger className="w-64"><SelectValue placeholder="Select Diameter (mm)" /></SelectTrigger>
                <SelectContent>{dia_bar_options.map((v) => (<SelectItem key={v} value={String(v)}>{v}</SelectItem>))}</SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="subtab4" className="sidebar-tab-content-wrapper">
          <div className="sidebar-tab-content">
            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Water Table (m)</label>
              <Input name="water_table" type="number" value={inputs.water_table} onChange={handleChange} className="sidebar-input"/>
            </div>

            <div className="sidebar-input-wrapper">
              <label className="sidebar-input-label">Unit Weight of Water (kN/m³)</label>
              <Input name="waterUnitWt" type="number" value={inputs.waterUnitWt} onChange={handleChange} className="sidebar-input"/>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
