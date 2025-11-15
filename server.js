const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Path to the data file
const DATA_FILE = path.join(__dirname, "data", "students.json");

// Read students from file
function readStudents() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (err) {
    return [];
  }
}

// Write students to file
function writeStudents(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET — All students
app.get("/", (req, res) => {
  const students = readStudents();
  res.json(students);
});

// POST — Add a new student (POST /)
app.post("/", (req, res) => {
  const { name, age, course, year, status } = req.body;

  if (!name || !course || !year) {
    return res.status(400).json({ error: "name, course, and year are required" });
  }

  const ageNum = Number(age);
  if (!ageNum || ageNum <= 0) {
    return res.status(400).json({ error: "age must be a valid number > 0" });
  }

  const newStudent = {
    id: uuidv4(),
    name,
    age: ageNum,
    course,
    year,
    status: status || "active",
    createdAt: new Date().toISOString()
  };

  const students = readStudents();
  students.push(newStudent);
  writeStudents(students);

  res.status(201).json(newStudent);
});

// Server running
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
