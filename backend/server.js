const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");

const app = express(); // ✅ app FIRST

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json()); // ✅ ab yaha safe hai
app.use(bodyParser.json());

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("Student Management Backend Running (MySQL)");
});

// ================= STUDENT CRUD =================

// ADD STUDENT
app.post("/add-student", (req, res) => {
  const { name, email, course } = req.body;

  const sql = "INSERT INTO students (name, email, course) VALUES (?, ?, ?)";

  db.query(sql, [name, email, course], (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Insert error");
    }
    res.send("Student Added");
  });
});

// GET STUDENTS
app.get("/students", (req, res) => {
  db.query(
    "SELECT id, roll_no, name, email, mobile, course FROM students",
    (err, result) => {
      if (err) return res.status(500).send("Error");
      res.json(result);
    }
  );
});

app.put("/update-student/:id", (req, res) => {
  const { roll_no, name, email, course } = req.body;

  const sql = `
    UPDATE students
    SET roll_no=?, name=?, email=?, course=?
    WHERE id=?
  `;

  db.query(sql, [roll_no, name, email, course, req.params.id], (err) => {
    if (err) return res.status(500).send("Update failed");
    res.send("Student updated");
  });
});

app.delete("/delete-student/:id", (req, res) => {
  const studentId = req.params.id;

  // पहले student का email निकालो
  db.query(
    "SELECT email FROM students WHERE id=?",
    [studentId],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(404).send("Student not found");
      }

      const email = rows[0].email;

      // users table से delete
      db.query(
        "DELETE FROM users WHERE email=? AND role='student'",
        [email],
        (err) => {
          if (err) return res.status(500).send("User delete failed");

          // students table से delete
          db.query("DELETE FROM students WHERE id=?", [studentId], (err) => {
            if (err) return res.status(500).send("Student delete failed");

            res.send("Student completely deleted");
          });
        }
      );
    }
  );
});

// ================= STUDENT REGISTER =================
app.post("/register", (req, res) => {
  const { roll_no, name, email, mobile, course, password } = req.body;

  db.query(
    "INSERT INTO students (roll_no, name, email, mobile, course) VALUES (?, ?, ?, ?, ?)",
    [roll_no, name, email, mobile, course],
    (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).send("Roll number exists");
        }
        return res.status(500).send("Registration failed");
      }

      db.query(
        "INSERT INTO users (email, password, role) VALUES (?, ?, 'student')",
        [email, password],
        () => res.send("Student registered")
      );
    }
  );
});

// ================= STUDENT LOGIN =================
// ================= STUDENT LOGIN =================
app.post("/student-login", (req, res) => {
  const { email } = req.body;

  const sql = `
    SELECT id, roll_no, name, email, mobile, course
    FROM students
    WHERE email = ?
  `;

  db.query(sql, [email], (err, rows) => {
    if (err) return res.status(500).send("Server error");
    if (rows.length === 0) return res.status(401).send("Invalid credentials");

    res.json(rows[0]); // ✅ FULL STUDENT OBJECT
  });
});

// ================= MARKS MANAGEMENT =================

// ADD MARKS (ADMIN)
// ADD MARKS
app.post("/add-marks", (req, res) => {
  const { student_id, subject, marks } = req.body;

  db.query(
    "INSERT INTO marks (student_id, subject, marks) VALUES (?, ?, ?)",
    [student_id, subject, marks],
    () => res.send("Marks added")
  );
});

// GET MARKS
app.get("/marks/:studentId", (req, res) => {
  db.query(
    "SELECT subject, marks FROM marks WHERE student_id=?",
    [req.params.studentId],
    (err, result) => {
      if (err) return res.status(500).send("Error");
      res.json(result);
    }
  );
});

// ================= SERVER START =================
app.listen(3000, () => {
  console.log("Server running on port 3000");
});

app.post("/admin-login", (req, res) => {
  const { email, password } = req.body;

  console.log("LOGIN TRY:", email, password); // 👈 DEBUG

  db.query(
    "SELECT id, name, email, role FROM users WHERE email=? AND password=? AND role='admin'",
    [email, password],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).send("DB error");
      }

      console.log("DB RESULT:", result); // 👈 DEBUG

      if (result.length === 0) {
        return res.status(401).send("Invalid admin credentials");
      }

      res.json(result[0]);
    }
  );
});

// ADD ATTENDANCE
app.post("/add-attendance", (req, res) => {
  const { student_id, date, status } = req.body;

  const sql = `
    INSERT INTO attendance (student_id, date, status)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [student_id, date, status], (err) => {
    if (err) return res.status(500).send("Attendance failed");
    res.send("Attendance saved");
  });
});

// ================= GET ATTENDANCE (STUDENT) =================
app.get("/attendance/:studentId", (req, res) => {
  const studentId = req.params.studentId;

  db.query(
    "SELECT date, status FROM attendance WHERE student_id=? ORDER BY date DESC",
    [studentId],
    (err, result) => {
      if (err) return res.status(500).send("Attendance fetch failed");
      res.json(result);
    }
  );
}); // ================= BULK ATTENDANCE =================
app.post("/bulk-attendance", (req, res) => {
  const { date, attendance } = req.body;

  if (!date || !attendance || attendance.length === 0) {
    return res.status(400).send("Invalid data");
  }

  const values = attendance.map((a) => [a.student_id, date, a.status]);

  const sql = `
    INSERT INTO attendance (student_id, date, status)
    VALUES ?
    ON DUPLICATE KEY UPDATE status = VALUES(status)
  `;

  db.query(sql, [values], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Attendance save failed");
    }
    res.send("Attendance saved");
  });
});
