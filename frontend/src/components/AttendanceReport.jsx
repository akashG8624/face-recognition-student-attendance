import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Attendance.css";

const AttendanceReport = () => {
  const [batch, setBatch] = useState("");
  const [date, setDate] = useState("");
  const [report, setReport] = useState([]);
  const [batches, setBatches] = useState([]);

  useEffect(() => {
    // Fetch batches automatically
    const fetchBatches = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/batches/");
        setBatches(res.data);
      } catch (error) {
        console.error("Error fetching batches:", error);
      }
    };
    fetchBatches();
  }, []);

  useEffect(() => {
    if (batch && date) {
      fetchReport();
    }
  }, [batch, date]);

  const fetchReport = async () => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/api/attendance-report/?batch=${batch}&date=${date}`
      );
      setReport(response.data);
    } catch (error) {
      console.error("Attendance Report Error:", error);
    }
  };

  return (
    <div className="attendance-report">
      <h2>Attendance Report</h2>

      <div className="report-filters">
        <select value={batch} onChange={(e) => setBatch(e.target.value)}>
          <option value="">Select Batch</option>
          {batches.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      {report.length > 0 && (
        <table className="student-table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Batch</th><th>Status</th>
              <th>Total Lectures</th><th>Attended Lectures</th><th>Attendance %</th>
            </tr>
          </thead>
          <tbody>
            {report.map((student) => (
              <tr key={student.id}>
                <td>{student.name}</td>
                <td>{student.email}</td>
                <td>{student.batch}</td>
                <td>{student.present ? "✅ Present" : "❌ Absent"}</td>
                <td>{student.total_lectures}</td>
                <td>{student.attended_lectures}</td>
                <td>{student.attendance_percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AttendanceReport;
