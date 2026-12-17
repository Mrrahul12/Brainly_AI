import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Signin from "./pages/Signin";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import SharedBrain from "./components/SharedBrain";
import AIChat from "./pages/AIChat";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<Navigate to="/signin" />} />
        <Route path="/brain/:shareLink" element={<SharedBrain />} />
        <Route path="/ai-chat" element={<AIChat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;