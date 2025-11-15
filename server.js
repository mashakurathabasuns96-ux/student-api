const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Path to file
const DATA_FILE = path.join(__dirname, "data", "students.json");

// Helper: Read file
function readStudents() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (err) {
    return [];
  }
}

// Helper: Write file
function writeStudents(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET — All students
app.get("/api/students", (req, res) => {
  const students = readStudents();
  res.json(students);
});

// POST — Add new student
app.post("/api/students", (req, res) => {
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

app.get("/", (req, res) => {
  res.send("Student API is running");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
