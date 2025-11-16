// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Title from "./Title";
import MenuBar from "./MenuBar";
import Sidebar from "./LeftSideBar";
import Results from "./RightSideBar";
import WallCanvas from "./Canvas";
import Login from "./Login";
import Registration from "./Registration";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* AUTH PAGES */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Registration />} />

        {/* MAIN APP */}
        <Route
          path="/"
          element={
            <div>
              <header>
                <Title />
                <MenuBar />
              </header>

              <div className="app-container">
                <aside className="sidebar-container">
                  <Sidebar />
                </aside>

                <main className="canvas-container">
                  <div className="canvas-title">Design Sketch</div>
                  <WallCanvas />
                </main>

                <aside className="results-container">
                  <Results />
                </aside>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}
