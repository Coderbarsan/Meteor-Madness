import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { Toaster } from "@/components/ui/sonner";
import '@/App.css';

// Components
import Navbar from '@/components/Navbar';
import SimulationPage from '@/components/SimulationPage';
import DefensePage from '@/components/DefensePage';
import GamePage from '@/components/GamePage';
import HomePage from '@/components/HomePage';

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <div className="App min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/simulation" element={<SimulationPage />} />
            <Route path="/defense" element={<DefensePage />} />
            <Route path="/game" element={<GamePage />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;