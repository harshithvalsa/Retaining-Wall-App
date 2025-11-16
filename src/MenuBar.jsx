// MenuBar.jsx
import React from "react";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar";

import { useAuth } from "@/context/AuthContext";
import { generateReport } from "@/reports/generateReport";
import {
  FilePlus,
  FolderOpen,
  Save,
  FileDown,
  LayoutDashboard,
  RotateCcw,
} from "lucide-react";

import { useInputs } from "./context/InputsContext";


export default function MenuBar() {
  const {
    inputs,
    calc_inputs,
    StemDesign,
    PassivePressure,
    WaterPressure,
    StabilityCalculation,
    MaterialQuantity,
    ShearKey,
    heelShear,
    toeShear,
    HeelDesign,
    ToeDesign,
    setInputs,
    cementDetails,
    setCementDetails,
    setHookFactor,
    hookFactor_options,
    designType,
    setDesignType
  } = useInputs();

  const { user, logout } = useAuth();

  const handleReset = () => {
    if (!window.confirm("Reset all Inputs to default?")) return;
    window.location.reload();
  };

  const handleExportPDF = () => {
    if (!user) {
      alert("Please log in to export the PDF report.");
      return;
    }

    generateReport({
      inputs,
      calc_inputs,
      StemDesign,
      StabilityCalculation,
      ToeDesign,
      HeelDesign,
      MaterialQuantity,
      ShearKey,
      PassivePressure,
      WaterPressure,
      toeShear,
      heelShear,
      cementDetails,
      designType,
    });
  };



  return (
    <div className="menubar-wrapper">
      <Menubar className="custom-menubar">
        {/* 
        
        <MenubarMenu>
          <MenubarTrigger className="custom-trigger">File</MenubarTrigger>

          <MenubarContent className="custom-dropdown">
            <MenubarItem className="custom-item">
              <FilePlus /> New Project
            </MenubarItem>

            <MenubarItem className="custom-item">
              <FolderOpen /> Open Project
            </MenubarItem>

            <MenubarItem className="custom-item">
              <Save /> Save Project As...
            </MenubarItem>

            <MenubarSeparator className="custom-separator" />

            <MenubarItem className="custom-item">
              <FileDown /> Exit
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu> 
        */}

        {/* DESIGN MENU */}
        <MenubarMenu>
          <MenubarTrigger className="custom-trigger">Design</MenubarTrigger>
          <MenubarContent className="custom-dropdown">
            <MenubarItem className="custom-item" onClick={() => setDesignType("Cantilever")}>
              <LayoutDashboard /> Cantilever Retaining Wall
            </MenubarItem>

            <MenubarItem className="custom-item" onClick={() => setDesignType("Counter-fort")}>
              <LayoutDashboard /> Counter-Fort Retaining Wall
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        {/* EXPORT PDF */}
        <button
          className="custom-button"
          onClick={() => {
            if (!user) {
              alert("Please log in to export the PDF report.");
              return;
            }
            handleExportPDF();
          }}
        >
          <FileDown className="menu-icon size-3" /> Export PDF
        </button>


        {/* RESET */}
        <button className="custom-button" onClick={handleReset}>
          <RotateCcw className="menu-icon size-3" /> Reset
        </button>

        {/* PUSH TO RIGHT */}
        <div className="push-right" />

        {/* LOGIN / LOGOUT */}
        {!user ? (
          <button className="custom-login-btn" onClick={() => (window.location.href = "/login")}>
            Log In
          </button>
        ) : (
          <button className="custom-login-btn" onClick={logout}>
            Logout ({user.email})
          </button>
        )}

      </Menubar>
    </div>
  );
}
