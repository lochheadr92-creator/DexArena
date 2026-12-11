import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { GameProvider } from "@/context/GameContext";
import { AppShell } from "@/components/AppShell";
import { Toaster } from "@/components/ui/sonner";
import RosterPage from "@/pages/RosterPage";
import TerrainPage from "@/pages/TerrainPage";
import SavePage from "@/pages/SavePage";
import BattlePage from "@/pages/BattlePage";
import GauntletPage from "@/pages/GauntletPage";
import OriginalDesignsPage from "@/pages/OriginalDesignsPage";
import OriginalArenaPage from "@/pages/OriginalArenaPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/designs" element={<OriginalDesignsPage />} />
        <Route path="/designs/arena" element={<OriginalArenaPage />} />
        <Route path="/*" element={
          <GameProvider>
            <Routes>
              <Route path="/battle" element={<BattlePage />} />
              <Route path="/replay" element={<BattlePage />} />
              <Route element={<AppShell />}>
                <Route path="/" element={<RosterPage />} />
                <Route path="/arena" element={<TerrainPage />} />
                <Route path="/gauntlet" element={<GauntletPage />} />
                <Route path="/save" element={<SavePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </GameProvider>
        } />
      </Routes>
      <Toaster theme="dark" position="top-center" richColors closeButton duration={2500} />
    </BrowserRouter>
  );
}

export default App;
