function updateDashboardStats(students) {
  document.getElementById("totalStudents").innerText = students.length;

  const courses = [...new Set(students.map((s) => s.course))];
  document.getElementById("totalCourses").innerText = courses.length;

  if (students.length > 0) {
    const last = students[students.length - 1];
    document.getElementById("latestStudent").innerText =
      `${last.name} (${last.roll_no})`;
  }
}

const user = JSON.parse(localStorage.getItem("studentUser"));
if (!user) window.location.href = "student_login.html";

// 🔴 NEW SAFETY CHECK
fetch(`http://localhost:3000/students`)
  .then((res) => res.json())
  .then((students) => {
    const exists = students.find((s) => s.id === user.id);
    if (!exists) {
      alert("Your account was removed by admin. Please register again.");
      localStorage.removeItem("studentUser");
      window.location.href = "student_login.html";
    }
  });

// 🔐 AUTH

const admin = JSON.parse(localStorage.getItem("adminUser"));
if (!admin) window.location.href = "login.html";

let allStudents = [];
let selectedStudentId = null;

document.addEventListener("DOMContentLoaded", () => {
  loadStudents();
  showDashboard();
});

// ---------------- NAVIGATION ----------------
function showDashboard() {
  dashboardSection.style.display = "block";
  studentsSection.style.display = "none";
}

// ---------------- LOAD STUDENTS ----------------
function loadStudents() {
  fetch("http://localhost:3000/students")
    .then((res) => res.json())
    .then((data) => {
      allStudents = data;
      totalStudents.innerText = data.length;
      renderStudentList(data);
      renderChart(data);
      updateDashboardStats(allStudents);
      populateStudentDropdown();
    });
}

function populateStudentDropdown() {
  const dropdown = document.getElementById("selectedStudent");
  dropdown.innerHTML = `<option value="">Select Student</option>`;

  allStudents.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id; // 🔥 MUST BE student.id
    opt.textContent = `${s.name} (${s.roll_no})`;
    dropdown.appendChild(opt);
  });
}

// ---------------- STUDENT LIST ----------------
function renderStudentList(data) {
  const tbody = document.getElementById("studentList");
  tbody.innerHTML = "";

  data.forEach((s) => {
    tbody.innerHTML += `
      <tr onclick="selectStudent(${s.id})">
        <td>${s.roll_no}</td>
        <td>${s.name}</td>
        <td>${s.course}</td>
      </tr>
    `;
  });
}

// ---------------- SELECT STUDENT ----------------
function selectStudent(id) {
  const s = allStudents.find((stu) => stu.id === id);
  if (!s) return;

  selectedStudentId = id;

  document.getElementById("d_roll").value = s.roll_no;
  document.getElementById("d_name").value = s.name;
  document.getElementById("d_email").value = s.email;
  document.getElementById("d_mobile").value = s.mobile;
  document.getElementById("d_course").value = s.course;
}

function addMarks() {
  const student_id = document.getElementById("selectedStudent").value;
  const subject = document.getElementById("marksSubject").value;
  const marks = document.getElementById("marksValue").value;

  if (!student_id || !subject || !marks) {
    alert("All fields required");
    return;
  }

  fetch("http://localhost:3000/add-marks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ student_id, subject, marks }),
  }).then(() => alert("Marks added successfully"));
}

function markAttendance() {
  if (!selectedStudentId) {
    alert("Please select a student first");
    return;
  }

  const date = document.getElementById("att_date").value;
  const status = document.getElementById("att_status").value;

  if (!date) {
    alert("Please select date");
    return;
  }

  fetch("http://localhost:3000/add-attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      student_id: selectedStudentId,
      date,
      status,
    }),
  })
    .then((res) => res.text())
    .then(() => alert("Attendance saved successfully"));
}

function loadAttendanceTable() {
  fetch("http://localhost:3000/students")
    .then((res) => res.json())
    .then((data) => {
      const table = document.getElementById("attendanceTable");
      table.innerHTML = "";

      data.forEach((s) => {
        table.innerHTML += `
          <tr>
            <td>${s.roll_no}</td>
            <td>${s.name}</td>
            <td>${s.course}</td>
            <td>
              <input type="checkbox" data-id="${s.id}" />
            </td>
          </tr>
        `;
      });
    });
}

function showStudents() {
  document.getElementById("dashboardSection").style.display = "none";
  document.getElementById("studentsSection").style.display = "block";
  loadAttendanceTable();
}

function saveBulkAttendance() {
  const date = document.getElementById("attendanceDate").value;
  if (!date) {
    alert("Please select date");
    return;
  }

  const rows = document.querySelectorAll(
    "#attendanceTable input[type='checkbox']",
  );
  const attendance = [];

  rows.forEach((cb) => {
    attendance.push({
      student_id: cb.dataset.id,
      status: cb.checked ? "Absent" : "Present",
    });
  });

  fetch("http://localhost:3000/bulk-attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, attendance }),
  }).then(() => alert("Attendance saved successfully"));
}

// ---------------- UPDATE ----------------
function updateStudent() {
  if (!selectedStudentId) return alert("Select student");

  fetch(`http://localhost:3000/update-student/${selectedStudentId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roll_no: d_roll.value,
      name: d_name.value,
      email: d_email.value,
      mobile: d_mobile.value,
      course: d_course.value,
    }),
  }).then(() => {
    alert("Student updated");
    loadStudents();
  });
}

// ---------------- DELETE ----------------
function deleteStudent() {
  if (!selectedStudentId) return alert("Select student");
  if (!confirm("Delete student?")) return;

  fetch(`http://localhost:3000/delete-student/${selectedStudentId}`, {
    method: "DELETE",
  }).then(() => {
    alert("Deleted");
    selectedStudentId = null;
    loadStudents();
  });
}

// ---------------- SEARCH ----------------
function searchStudents() {
  const val = searchInput.value.toLowerCase();
  const filtered = allStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(val) ||
      s.roll_no.toLowerCase().includes(val),
  );
  renderStudentList(filtered);
}

// ---------------- LOGOUT ----------------
function logout() {
  localStorage.removeItem("adminUser");
  window.location.href = "login.html";
}


let chart;

function renderChart(students) {
  const ctx = document.getElementById("studentChart").getContext("2d");

  const courseMap = {};
  students.forEach((s) => {
    courseMap[s.course] = (courseMap[s.course] || 0) + 1;
  });

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(courseMap),
      datasets: [
        {
          data: Object.values(courseMap),
          backgroundColor: [
            "#0d6efd",
            "#198754",
            "#ffc107",
            "#dc3545",
            "#6f42c1",
          ],
        },
      ],
    },
  });
}


function showDashboard() {
  dashboardSection.style.display = "block";
  studentsSection.style.display = "none";

  menuDashboard.classList.add("active");
  menuStudents.classList.remove("active");
}

function showStudents() {
  dashboardSection.style.display = "none";
  studentsSection.style.display = "block";

  menuDashboard.classList.remove("active");
  menuStudents.classList.add("active");

  loadAttendanceTable();
}
