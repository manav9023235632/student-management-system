router.post("/", (req, res) => {
  const { student_id, subject, marks } = req.body;

  db.query(
    "INSERT INTO marks (student_id, subject, marks) VALUES (?, ?, ?)",
    [student_id, subject, marks],
    (err) => {
      if (err) return res.status(500).send("DB error");
      res.sendStatus(200);
    }
  );
});
