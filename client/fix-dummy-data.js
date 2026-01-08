// Quick script to add instructor objects to all courses in the dummy data
const fs = require('fs');

const filePath = './src/assets/assets.js';
let content = fs.readFileSync(filePath, 'utf8');

// Add instructor object after each "educator" field
content = content.replace(
  /"educator":\s*"([^"]+)",\s*\n\s*"enrolledStudents":/g,
  `"educator": "$1",\n        "instructor": {\n            "_id": "$1",\n            "name": "Instructor",\n            "email": "instructor@example.com"\n        },\n        "enrolledStudents":`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed dummy data!');
