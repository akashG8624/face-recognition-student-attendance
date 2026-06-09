import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import StudentManager from "./components/StudentManager";
import AttendanceReport from "./components/AttendanceReport";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<StudentManager />} />
        <Route path="/attendance-report" element={<AttendanceReport batches={["Batch A","Batch B","Batch C"]} />} />
      </Routes>
    </Router>
  );
}

export default App;

