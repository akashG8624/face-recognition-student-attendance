


// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import "./StudentManager.css";

// const API_URL = "http://127.0.0.1:8000/api";

// const StudentManager = () => {
//   const [students, setStudents] = useState([]);
//   const [attendanceResults, setAttendanceResults] = useState([]);
//   const [lectureName, setLectureName] = useState("");
//   const [batch, setBatch] = useState("");

//   const [formData, setFormData] = useState({
//     id: null,
//     name: "",
//     dob: "",
//     email: "",
//     batch: "",
//     photo: null,
//   });

//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   // ==========================
//   // Fetch Students
//   // ==========================
//   const fetchStudents = async () => {
//     try {
//       const res = await axios.get(`${API_URL}/students/`);
//       setStudents(res.data);
//     } catch (error) {
//       console.error(error);
//     }
//   };

//   // ==========================
//   // Handle Input Change
//   // ==========================
//   const handleChange = (e) => {
//     const { name, value, files } = e.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: files ? files[0] : value,
//     }));
//   };

//   // ==========================
//   // Edit Student
//   // ==========================
//   const handleEdit = (student) => {
//     setFormData({
//       id: student.id,
//       name: student.name,
//       dob: student.dob,
//       email: student.email,
//       batch: student.batch,
//       photo: null,
//     });

//     window.scrollTo({
//       top: 0,
//       behavior: "smooth",
//     });
//   };

//   // ==========================
//   // Add / Update Student
//   // ==========================
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const data = new FormData();

//       data.append("name", formData.name);
//       data.append("dob", formData.dob);
//       data.append("email", formData.email);
//       data.append("batch", formData.batch);

//       if (formData.photo) {
//         data.append("photo", formData.photo);
//       }

//       if (formData.id) {
//         await axios.put(
//           `${API_URL}/students/${formData.id}/`,
//           data,
//           {
//             headers: {
//               "Content-Type": "multipart/form-data",
//             },
//           }
//         );

//         alert("Student Updated Successfully");
//       } else {
//         await axios.post(
//           `${API_URL}/students/`,
//           data,
//           {
//             headers: {
//               "Content-Type": "multipart/form-data",
//             },
//           }
//         );

//         alert("Student Added Successfully");
//       }

//       setFormData({
//         id: null,
//         name: "",
//         dob: "",
//         email: "",
//         batch: "",
//         photo: null,
//       });

//       fetchStudents();
//     } catch (error) {
//       console.error(error.response?.data || error.message);
//       alert("Operation Failed");
//     }
//   };

//   // ==========================
//   // Delete Student
//   // ==========================
//   const handleDelete = async (id) => {
//     const confirmDelete = window.confirm(
//       "Are you sure you want to delete this student?"
//     );

//     if (!confirmDelete) return;

//     try {
//       await axios.delete(`${API_URL}/students/${id}/`);

//       alert("Student Deleted");
//       fetchStudents();
//     } catch (error) {
//       console.error(error);
//       alert("Delete Failed");
//     }
//   };

//   // ==========================
//   // Attendance
//   // ==========================
//   const handleLectureAttendance = async () => {
//     if (!lectureName.trim()) {
//       alert("Please Enter Lecture Name");
//       return;
//     }

//     if (!batch) {
//       alert("Please Select Batch");
//       return;
//     }

//     try {
//       const res = await axios.get(
//         `${API_URL}/attendance-knn/?batch=${batch}`
//       );

//       setAttendanceResults(res.data);

//       const absentStudents = res.data.filter(
//         (student) => !student.present
//       );

//       await Promise.all(
//         absentStudents.map((student) =>
//           axios.post(`${API_URL}/send-email/`, {
//             to: student.email,
//             subject: "Absence Notification",
//             body: `Dear ${student.name},

// You were absent in today's lecture:

// ${lectureName}

// Regards,
// Admin`,
//           })
//         )
//       );

//       alert(
//         "Attendance Completed & Emails Sent Successfully"
//       );
//     } catch (error) {
//       console.error(error.response?.data || error.message);

//       alert(
//         error.response?.data?.error ||
//           "Attendance Failed"
//       );
//     }
//   };

//   const uniqueBatches = [
//     ...new Set(students.map((s) => s.batch)),
//   ];

//   return (
//     <div className="student-manager">

//       <h2>
//         Student Attendance Management System
//       </h2>

//       {/* FORM */}

//       <form
//         className="student-form"
//         onSubmit={handleSubmit}
//       >
//         <input
//           type="text"
//           name="name"
//           placeholder="Student Name"
//           value={formData.name}
//           onChange={handleChange}
//           required
//         />

//         <input
//           type="date"
//           name="dob"
//           value={formData.dob}
//           onChange={handleChange}
//           required
//         />

//         <input
//           type="email"
//           name="email"
//           placeholder="Email"
//           value={formData.email}
//           onChange={handleChange}
//           required
//         />

//         <input
//           type="text"
//           name="batch"
//           placeholder="Batch"
//           value={formData.batch}
//           onChange={handleChange}
//           required
//         />

//         <input
//           type="file"
//           name="photo"
//           accept="image/*"
//           onChange={handleChange}
//         />

//         <button type="submit">
//           {formData.id
//             ? "Update Student"
//             : "Add Student"}
//         </button>
//       </form>

//       {/* STUDENT TABLE */}

//       <h3>Students List</h3>

//       <table className="student-table">
//         <thead>
//           <tr>
//             <th>Photo</th>
//             <th>Name</th>
//             <th>DOB</th>
//             <th>Email</th>
//             <th>Batch</th>
//             <th>Actions</th>
//           </tr>
//         </thead>

//         <tbody>
//           {students.map((student) => (
//             <tr key={student.id}>
//               <td>
//                 {student.photo && (
//                   <img
//                     src={`http://127.0.0.1:8000${student.photo}`}
//                     alt={student.name}
//                     width="60"
//                     height="60"
//                     style={{
//                       borderRadius: "50%",
//                     }}
//                   />
//                 )}
//               </td>

//               <td>{student.name}</td>
//               <td>{student.dob}</td>
//               <td>{student.email}</td>
//               <td>{student.batch}</td>

//               <td>
//                 <button
//                   onClick={() =>
//                     handleEdit(student)
//                   }
//                 >
//                   Edit
//                 </button>

//                 <button
//                   onClick={() =>
//                     handleDelete(student.id)
//                   }
//                 >
//                   Delete
//                 </button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       {/* ATTENDANCE */}

//       <div className="lecture-section">
//         <h3>Take Attendance</h3>

//         <input
//           type="text"
//           placeholder="Lecture Name"
//           value={lectureName}
//           onChange={(e) =>
//             setLectureName(e.target.value)
//           }
//         />

//         <select
//           value={batch}
//           onChange={(e) =>
//             setBatch(e.target.value)
//           }
//         >
//           <option value="">
//             Select Batch
//           </option>

//           {uniqueBatches.map((b) => (
//             <option key={b} value={b}>
//               {b}
//             </option>
//           ))}
//         </select>

//         <button
//           onClick={handleLectureAttendance}
//         >
//           Take Attendance
//         </button>
//       </div>

//       {/* ATTENDANCE RESULT */}

//       {attendanceResults.length > 0 && (
//         <div className="attendance-results">
//           <h3>Attendance Result</h3>

//           <table className="student-table">
//             <thead>
//               <tr>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Batch</th>
//                 <th>Status</th>
//               </tr>
//             </thead>

//             <tbody>
//               {attendanceResults.map(
//                 (student, index) => (
//                   <tr key={index}>
//                     <td>{student.name}</td>
//                     <td>{student.email}</td>
//                     <td>{student.batch}</td>
//                     <td>
//                       {student.present
//                         ? "✅ Present"
//                         : "❌ Absent"}
//                     </td>
//                   </tr>
//                 )
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// };

// export default StudentManager;

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./StudentManager.css";

const API_URL = "http://127.0.0.1:8000/api";

const StudentManager = () => {
  const [students, setStudents] = useState([]);
  const [attendanceResults, setAttendanceResults] = useState([]);
  const [lectureName, setLectureName] = useState("");
  const [batch, setBatch] = useState("");
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    dob: "",
    email: "",
    batch: "",
    photo: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get(`${API_URL}/students/`);
      setStudents(res.data);
    } catch (error) {
      console.error(error);
      alert("Failed to load students");
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleEdit = (student) => {
    setFormData({
      id: student.id,
      name: student.name,
      dob: student.dob,
      email: student.email,
      batch: student.batch,
      photo: null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("dob", formData.dob);
      data.append("email", formData.email);
      data.append("batch", formData.batch);
      if (formData.photo) data.append("photo", formData.photo);

      if (formData.id) {
        await axios.put(`${API_URL}/students/${formData.id}/`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Student Updated Successfully");
      } else {
        await axios.post(`${API_URL}/students/`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Student Added Successfully");
      }

      setFormData({ id: null, name: "", dob: "", email: "", batch: "", photo: null });
      fetchStudents();
    } catch (error) {
      console.error(error.response?.data || error.message);
      alert("Operation Failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await axios.delete(`${API_URL}/students/${id}/`);
      alert("Student Deleted");
      fetchStudents();
    } catch (error) {
      console.error(error);
      alert("Delete Failed");
    }
  };

  const handleLectureAttendance = async () => {
    if (!lectureName.trim()) return alert("Please Enter Lecture Name");
    if (!batch) return alert("Please Select Batch");

    try {
      const res = await axios.get(`${API_URL}/attendance-knn/?batch=${batch}`);
      setAttendanceResults(res.data);

      const absentStudents = res.data.filter((student) => !student.present);
      await Promise.all(
        absentStudents.map((student) =>
          axios.post(`${API_URL}/send-email/`, {
            to: student.email,
            subject: "Absence Notification",
            body: `Dear ${student.name},\n\nYou were absent in today's lecture:\n${lectureName}\n\nRegards,\nAdmin`,
          })
        )
      );
      alert("Attendance Completed & Emails Sent Successfully");
    } catch (error) {
      console.error(error.response?.data || error.message);
      alert(error.response?.data?.error || "Attendance Failed");
    }
  };

  const uniqueBatches = [...new Set(students.map((s) => s.batch))];

  return (
    <div className="student-manager">
      <h2>Student Attendance Management System</h2>

      {/* FORM */}
      <form className="student-form" onSubmit={handleSubmit}>
        <input type="text" name="name" placeholder="Student Name" value={formData.name} onChange={handleChange} required />
        <input type="date" name="dob" value={formData.dob} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input type="text" name="batch" placeholder="Batch" value={formData.batch} onChange={handleChange} required />
        <input type="file" name="photo" accept="image/*" onChange={handleChange} />
        <button type="submit">{formData.id ? "Update Student" : "Add Student"}</button>
      </form>

      {/* STUDENT TABLE */}
      <h3>Students List</h3>
      <table className="student-table">
        <thead>
          <tr>
            <th>Photo</th><th>Name</th><th>DOB</th><th>Email</th><th>Batch</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.photo && <img src={`http://127.0.0.1:8000${student.photo}`} alt={student.name} width="60" height="60" style={{ borderRadius: "50%" }} />}</td>
              <td>{student.name}</td>
              <td>{student.dob}</td>
              <td>{student.email}</td>
              <td>{student.batch}</td>
              <td>
                <button onClick={() => handleEdit(student)}>Edit</button>
                <button onClick={() => handleDelete(student.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ATTENDANCE */}
      <div className="lecture-section">
        <h3>Take Attendance</h3>
        <input type="text" placeholder="Lecture Name" value={lectureName} onChange={(e) => setLectureName(e.target.value)} />
        <select value={batch} onChange={(e) => setBatch(e.target.value)}>
          <option value="">Select Batch</option>
          {uniqueBatches.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <button onClick={handleLectureAttendance}>Take Attendance</button>
      </div>

      {/* ATTENDANCE RESULT */}
      {attendanceResults.length > 0 && (
        <div className="attendance-results">
          <h3>Attendance Result</h3>
          <table className="student-table">
            <thead><tr><th>Name</th><th>Email</th><th>Batch</th><th>Status</th></tr></thead>
            <tbody>
              {attendanceResults.map((student, index) => (
                <tr key={index}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.batch}</td>
                  <td className={student.present ? "present" : "absent"}>
                    {student.present ? "✅ Present" : "❌ Absent"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* REPORT BUTTON */}
      <div className="report-section">
        <button onClick={() => navigate("/attendance-report")}>📊 View Attendance Report</button>
      </div>
    </div>
  );
};

export default StudentManager;
