
const XLSX = require('xlsx');
const path = require('path');

// Load and parse the Excel file
const workbook = XLSX.readFile(path.join(__dirname, 'synthetic_courses_dataset.xlsx'));
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const rawCourses = XLSX.utils.sheet_to_json(sheet);

// Normalize course data
const courses = rawCourses.map(row => ({
  name: row["Course Name"] || row["Name"] || row["Course"] || row["Title"] || "Unknown Course",
  field: (row["Field"] || row["Category"] || row["Domain"] || "General").toLowerCase(),
  duration: Number(row["Duration (weeks)"] || row["Duration"] || row["Weeks"] || 0),
  cost: Number(row["Price (INR)"] || row["Cost"] || row["Price"] || 0),
  description: row["Description"] || ""
}));

function getCoursesByField(field) {
  if (!field) return courses;
  const f = field.toLowerCase();
  return courses.filter(c => c.field.includes(f) || c.name.toLowerCase().includes(f)).sort((a, b) => a.cost - b.cost);
}

function getCheapestCourse(field) {
  const filtered = getCoursesByField(field);
  if (!filtered.length) return null;
  return filtered[0];
}

function getMostExpensiveCourse(field) {
  const filtered = getCoursesByField(field);
  if (!filtered.length) return null;
  return filtered[filtered.length - 1];
}

function getMidRangeCourses(field) {
  const filtered = getCoursesByField(field);
  if (filtered.length <= 2) return filtered;
  const mid = Math.floor(filtered.length / 2);
  if (filtered.length % 2 === 0) {
    return [filtered[mid - 1], filtered[mid]];
  } else {
    return [filtered[mid]];
  }
}

module.exports = {
  getCoursesByField,
  getCheapestCourse,
  getMostExpensiveCourse,
  getMidRangeCourses
};
