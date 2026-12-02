import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./Pages/Login";
import FeederDashboard from "./Pages/FeederDashboard";
import AgentDashboard from "./Pages/AgentDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Voyages from "./Pages/Voyages";
import SlotOffers from "./Pages/SlotOffers";
import AgentOffers from "./Pages/AgentOffers";
import AgentBookings from "./Pages/AgentBookings";
import FeederBookings from "./Pages/FeederBookings";
import CompanyUsers from "./Pages/CompanyUsers";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* LINE_AGENT routes */}
        <Route element={<ProtectedRoute allowedRole="LINE_AGENT" />}>
          <Route path="/agent" element={<AgentDashboard />} />
          <Route path="/agent/offers" element={<AgentOffers />} />
          <Route path="/agent/bookings" element={<AgentBookings />} />
        </Route>

        {/* FEEDER routes */}
        <Route element={<ProtectedRoute allowedRole="FEEDER" />}>
          <Route path="/feeder" element={<FeederDashboard />} />
          <Route path="/feeder/voyages" element={<Voyages />} />
          <Route path="/feeder/offers" element={<SlotOffers />} />
          <Route path="/feeder/bookings" element={<FeederBookings />} />
        </Route>
        <Route element={<ProtectedRoute requireCompanyAdmin={true} />}>
          <Route path="/company/users" element={<CompanyUsers />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
