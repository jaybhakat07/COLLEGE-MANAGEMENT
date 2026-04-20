require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Models
const Branch = require("./models/branch.model");
const Subject = require("./models/subject.model");
const FacultyDetails = require("./models/details/faculty-details.model");
const StudentDetails = require("./models/details/student-details.model");
const AdminDetails = require("./models/details/admin-details.model");
const Exam = require("./models/exam.model");
const Marks = require("./models/marks.model");
const Timetable = require("./models/timetable.model");
const Notice = require("./models/notice.model");

const connectToMongo = require("./database/db");

// ─────────────────────────────────────────────
//  HELPER
// ─────────────────────────────────────────────
const hash = (pw) => bcrypt.hash(pw, 10);

const seedData = async () => {
  try {
    await connectToMongo();
    console.log("\n🌱  Starting full database seed...\n");

    // ── 0. Clear all existing data ───────────────
    await Promise.all([
      Branch.deleteMany({}),
      Subject.deleteMany({}),
      FacultyDetails.deleteMany({}),
      StudentDetails.deleteMany({}),
      AdminDetails.deleteMany({}),
      Exam.deleteMany({}),
      Marks.deleteMany({}),
      Timetable.deleteMany({}),
      Notice.deleteMany({}),
    ]);
    console.log("✅  Cleared all existing collections");

    // ─────────────────────────────────────────────
    //  1. BRANCHES
    // ─────────────────────────────────────────────
    const branches = await Branch.insertMany([
      { branchId: "CS",   name: "Computer Science" },
      { branchId: "IT",   name: "Information Technology" },
      { branchId: "EC",   name: "Electronics & Communication" },
      { branchId: "ME",   name: "Mechanical Engineering" },
      { branchId: "CE",   name: "Civil Engineering" },
    ]);
    const [CS, IT, EC, ME, CE] = branches;
    console.log(`✅  Inserted ${branches.length} branches`);

    // ─────────────────────────────────────────────
    //  2. SUBJECTS  (per branch, semesters 1-4)
    // ─────────────────────────────────────────────
    const subjectData = [
      // ── CS ──
      { name: "Mathematics I",             code: "CS101", branch: CS._id, semester: 1, credits: 4 },
      { name: "Programming Fundamentals",  code: "CS102", branch: CS._id, semester: 1, credits: 4 },
      { name: "Digital Logic",             code: "CS103", branch: CS._id, semester: 1, credits: 3 },
      { name: "Data Structures",           code: "CS201", branch: CS._id, semester: 2, credits: 4 },
      { name: "Object-Oriented Programming", code: "CS202", branch: CS._id, semester: 2, credits: 4 },
      { name: "Database Management",       code: "CS203", branch: CS._id, semester: 2, credits: 3 },
      { name: "Operating Systems",         code: "CS301", branch: CS._id, semester: 3, credits: 4 },
      { name: "Computer Networks",         code: "CS302", branch: CS._id, semester: 3, credits: 4 },
      { name: "Software Engineering",      code: "CS401", branch: CS._id, semester: 4, credits: 4 },
      { name: "Artificial Intelligence",   code: "CS402", branch: CS._id, semester: 4, credits: 4 },

      // ── IT ──
      { name: "Problem Solving",           code: "IT101", branch: IT._id, semester: 1, credits: 4 },
      { name: "Web Technologies",          code: "IT102", branch: IT._id, semester: 1, credits: 3 },
      { name: "Networking Basics",         code: "IT201", branch: IT._id, semester: 2, credits: 3 },
      { name: "Cloud Computing",           code: "IT202", branch: IT._id, semester: 2, credits: 4 },
      { name: "Cybersecurity",             code: "IT301", branch: IT._id, semester: 3, credits: 4 },
      { name: "Mobile App Development",    code: "IT302", branch: IT._id, semester: 3, credits: 4 },

      // ── EC ──
      { name: "Basic Electronics",         code: "EC101", branch: EC._id, semester: 1, credits: 4 },
      { name: "Circuit Theory",            code: "EC102", branch: EC._id, semester: 1, credits: 4 },
      { name: "Signals & Systems",         code: "EC201", branch: EC._id, semester: 2, credits: 4 },
      { name: "Microprocessors",           code: "EC301", branch: EC._id, semester: 3, credits: 4 },

      // ── ME ──
      { name: "Engineering Drawing",       code: "ME101", branch: ME._id, semester: 1, credits: 3 },
      { name: "Thermodynamics",            code: "ME201", branch: ME._id, semester: 2, credits: 4 },
      { name: "Fluid Mechanics",           code: "ME301", branch: ME._id, semester: 3, credits: 4 },

      // ── CE ──
      { name: "Surveying",                 code: "CE101", branch: CE._id, semester: 1, credits: 3 },
      { name: "Structural Analysis",       code: "CE201", branch: CE._id, semester: 2, credits: 4 },
      { name: "Geotechnical Engineering",  code: "CE301", branch: CE._id, semester: 3, credits: 4 },
    ];

    const subjects = await Subject.insertMany(subjectData);
    console.log(`✅  Inserted ${subjects.length} subjects`);

    // Quick lookup helpers
    const subjectByCode = {};
    subjects.forEach((s) => (subjectByCode[s.code] = s));

    // ─────────────────────────────────────────────
    //  3. ADMIN
    // ─────────────────────────────────────────────
    const adminPassword = "admin123";
    const adminData = {
      employeeId: 100001,
      firstName: "Sundar",   middleName: "R",   lastName: "Pichai",
      email: "admin@college.edu",
      phone: "9000000001",
      profile: "admin_profile.jpg",
      address: "1 Admin Lane",
      city: "Tech City",   state: "Maharashtra",   pincode: "400001",   country: "India",
      gender: "male",
      dob: new Date("1975-06-10"),
      designation: "System Administrator",
      joiningDate: new Date("2010-07-01"),
      salary: 120000,
      status: "active",
      isSuperAdmin: true,
      emergencyContact: { name: "Anjali Pichai", relationship: "Spouse", phone: "9000000009" },
      bloodGroup: "O+",
      password: adminPassword,
    };
    await AdminDetails.create(adminData);
    console.log("✅  Inserted admin");

    // ─────────────────────────────────────────────
    //  4. FACULTY  (10 members across branches)
    // ─────────────────────────────────────────────
    const facultyPassword = "faculty123";
    const fHash = await hash(facultyPassword);

    const facultyRaw = [
      { employeeId: 200001, firstName: "Priya",    lastName: "Sharma",    email: "priya.sharma@college.edu",    phone: "9100000001", branchId: CS._id, designation: "Associate Professor", salary: 75000, gender: "female", dob: "1985-03-15", joiningDate: "2012-06-01", bloodGroup: "A+", city: "Mumbai",   state: "Maharashtra", pincode: "400002" },
      { employeeId: 200002, firstName: "Rahul",    lastName: "Verma",     email: "rahul.verma@college.edu",     phone: "9100000002", branchId: CS._id, designation: "Assistant Professor", salary: 65000, gender: "male",   dob: "1988-07-22", joiningDate: "2015-08-01", bloodGroup: "B+", city: "Pune",    state: "Maharashtra", pincode: "411001" },
      { employeeId: 200003, firstName: "Anita",    lastName: "Singh",     email: "anita.singh@college.edu",     phone: "9100000003", branchId: IT._id, designation: "Associate Professor", salary: 72000, gender: "female", dob: "1983-11-05", joiningDate: "2011-01-10", bloodGroup: "O+", city: "Nashik",  state: "Maharashtra", pincode: "422001" },
      { employeeId: 200004, firstName: "Vikram",   lastName: "Patil",     email: "vikram.patil@college.edu",    phone: "9100000004", branchId: IT._id, designation: "Professor",           salary: 90000, gender: "male",   dob: "1978-09-30", joiningDate: "2008-07-15", bloodGroup: "AB+", city: "Nagpur",  state: "Maharashtra", pincode: "440001" },
      { employeeId: 200005, firstName: "Meera",    lastName: "Iyer",      email: "meera.iyer@college.edu",      phone: "9100000005", branchId: EC._id, designation: "Assistant Professor", salary: 63000, gender: "female", dob: "1990-04-12", joiningDate: "2017-06-01", bloodGroup: "A-", city: "Chennai", state: "Tamil Nadu",  pincode: "600001" },
      { employeeId: 200006, firstName: "Arjun",    lastName: "Nair",      email: "arjun.nair@college.edu",      phone: "9100000006", branchId: EC._id, designation: "Associate Professor", salary: 74000, gender: "male",   dob: "1982-01-25", joiningDate: "2013-09-01", bloodGroup: "B-", city: "Kochi",   state: "Kerala",      pincode: "682001" },
      { employeeId: 200007, firstName: "Kavita",   lastName: "Desai",     email: "kavita.desai@college.edu",    phone: "9100000007", branchId: ME._id, designation: "Professor",           salary: 88000, gender: "female", dob: "1979-08-18", joiningDate: "2007-01-05", bloodGroup: "O-", city: "Ahmedabad", state: "Gujarat",   pincode: "380001" },
      { employeeId: 200008, firstName: "Suresh",   lastName: "Kumar",     email: "suresh.kumar@college.edu",    phone: "9100000008", branchId: ME._id, designation: "Assistant Professor", salary: 61000, gender: "male",   dob: "1991-12-03", joiningDate: "2018-07-01", bloodGroup: "A+", city: "Surat",   state: "Gujarat",     pincode: "395001" },
      { employeeId: 200009, firstName: "Neha",     lastName: "Joshi",     email: "neha.joshi@college.edu",      phone: "9100000009", branchId: CE._id, designation: "Associate Professor", salary: 71000, gender: "female", dob: "1986-06-20", joiningDate: "2014-03-01", bloodGroup: "B+", city: "Jaipur",  state: "Rajasthan",   pincode: "302001" },
      { employeeId: 200010, firstName: "Deepak",   lastName: "Mehta",     email: "deepak.mehta@college.edu",    phone: "9100000010", branchId: CE._id, designation: "Professor",           salary: 92000, gender: "male",   dob: "1976-02-14", joiningDate: "2005-06-01", bloodGroup: "AB-", city: "Delhi",  state: "Delhi",       pincode: "110001" },
    ];

    const facultyDocs = facultyRaw.map((f) => ({
      ...f,
      address: `${f.employeeId} Faculty Street`,
      country: "India",
      dob: new Date(f.dob),
      joiningDate: new Date(f.joiningDate),
      status: "active",
      emergencyContact: { name: "Contact Name", relationship: "Spouse", phone: "9999999999" },
      password: fHash,
      profile: `faculty_${f.employeeId}.jpg`,
    }));

    // Use insertMany without triggering the pre-save hook (password already hashed)
    const faculty = await FacultyDetails.insertMany(facultyDocs);
    console.log(`✅  Inserted ${faculty.length} faculty members`);

    // ─────────────────────────────────────────────
    //  5. STUDENTS (20 students spread across branches & semesters)
    // ─────────────────────────────────────────────
    const studentPassword = "student123";
    const sHash = await hash(studentPassword);

    const studentRaw = [
      // CS - Semester 1
      { enrollmentNo: 301001, firstName: "Aarav",   middleName: "K", lastName: "Shah",      email: "aarav.shah@student.edu",      phone: "9200000001", semester: 1, branchId: CS._id, gender: "male",   dob: "2005-04-10", bloodGroup: "A+",  city: "Mumbai",     state: "Maharashtra", pincode: "400003" },
      { enrollmentNo: 301002, firstName: "Diya",    middleName: "R", lastName: "Patel",     email: "diya.patel@student.edu",      phone: "9200000002", semester: 1, branchId: CS._id, gender: "female", dob: "2005-08-22", bloodGroup: "B+",  city: "Pune",       state: "Maharashtra", pincode: "411002" },
      { enrollmentNo: 301003, firstName: "Rohan",   middleName: "S", lastName: "Gupta",     email: "rohan.gupta@student.edu",     phone: "9200000003", semester: 1, branchId: CS._id, gender: "male",   dob: "2005-01-15", bloodGroup: "O+",  city: "Nagpur",     state: "Maharashtra", pincode: "440002" },
      // CS - Semester 2
      { enrollmentNo: 301004, firstName: "Sneha",   middleName: "A", lastName: "Joshi",     email: "sneha.joshi@student.edu",     phone: "9200000004", semester: 2, branchId: CS._id, gender: "female", dob: "2004-11-30", bloodGroup: "AB+", city: "Nashik",     state: "Maharashtra", pincode: "422002" },
      { enrollmentNo: 301005, firstName: "Karan",   middleName: "V", lastName: "Mehta",     email: "karan.mehta@student.edu",     phone: "9200000005", semester: 2, branchId: CS._id, gender: "male",   dob: "2004-07-05", bloodGroup: "A-",  city: "Aurangabad", state: "Maharashtra", pincode: "431001" },
      // IT - Semester 1
      { enrollmentNo: 302001, firstName: "Pooja",   middleName: "M", lastName: "Rao",       email: "pooja.rao@student.edu",       phone: "9200000006", semester: 1, branchId: IT._id, gender: "female", dob: "2005-03-18", bloodGroup: "B-",  city: "Hyderabad",  state: "Telangana",   pincode: "500001" },
      { enrollmentNo: 302002, firstName: "Aryan",   middleName: "P", lastName: "Krishnan",  email: "aryan.krishnan@student.edu",  phone: "9200000007", semester: 1, branchId: IT._id, gender: "male",   dob: "2005-09-25", bloodGroup: "O-",  city: "Bengaluru",  state: "Karnataka",   pincode: "560001" },
      // IT - Semester 2
      { enrollmentNo: 302003, firstName: "Nisha",   middleName: "J", lastName: "Reddy",     email: "nisha.reddy@student.edu",     phone: "9200000008", semester: 2, branchId: IT._id, gender: "female", dob: "2004-06-12", bloodGroup: "A+",  city: "Chennai",    state: "Tamil Nadu",  pincode: "600002" },
      { enrollmentNo: 302004, firstName: "Vivek",   middleName: "B", lastName: "Nair",      email: "vivek.nair@student.edu",      phone: "9200000009", semester: 2, branchId: IT._id, gender: "male",   dob: "2004-02-28", bloodGroup: "AB-", city: "Kochi",      state: "Kerala",      pincode: "682002" },
      // EC - Semester 1
      { enrollmentNo: 303001, firstName: "Ishaan",  middleName: "D", lastName: "Choudhary", email: "ishaan.c@student.edu",        phone: "9200000010", semester: 1, branchId: EC._id, gender: "male",   dob: "2005-05-20", bloodGroup: "B+",  city: "Jaipur",     state: "Rajasthan",   pincode: "302002" },
      { enrollmentNo: 303002, firstName: "Riya",    middleName: "C", lastName: "Sharma",    email: "riya.sharma@student.edu",     phone: "9200000011", semester: 1, branchId: EC._id, gender: "female", dob: "2005-12-08", bloodGroup: "O+",  city: "Jodhpur",    state: "Rajasthan",   pincode: "342001" },
      // EC - Semester 3
      { enrollmentNo: 303003, firstName: "Aditya",  middleName: "S", lastName: "Kumar",     email: "aditya.kumar@student.edu",   phone: "9200000012", semester: 3, branchId: EC._id, gender: "male",   dob: "2003-10-15", bloodGroup: "A-",  city: "Delhi",      state: "Delhi",       pincode: "110002" },
      // ME - Semester 1
      { enrollmentNo: 304001, firstName: "Manish",  middleName: "G", lastName: "Tiwari",    email: "manish.tiwari@student.edu",  phone: "9200000013", semester: 1, branchId: ME._id, gender: "male",   dob: "2005-07-14", bloodGroup: "B+",  city: "Lucknow",    state: "Uttar Pradesh", pincode: "226001" },
      { enrollmentNo: 304002, firstName: "Prachi",  middleName: "N", lastName: "Verma",     email: "prachi.verma@student.edu",   phone: "9200000014", semester: 1, branchId: ME._id, gender: "female", dob: "2005-02-26", bloodGroup: "AB+", city: "Kanpur",     state: "Uttar Pradesh", pincode: "208001" },
      // ME - Semester 3
      { enrollmentNo: 304003, firstName: "Siddharth", middleName: "A", lastName: "Singh",   email: "sid.singh@student.edu",      phone: "9200000015", semester: 3, branchId: ME._id, gender: "male",   dob: "2003-04-03", bloodGroup: "O-",  city: "Agra",       state: "Uttar Pradesh", pincode: "282001" },
      // CE - Semester 1
      { enrollmentNo: 305001, firstName: "Anjali",  middleName: "T", lastName: "Desai",     email: "anjali.desai@student.edu",   phone: "9200000016", semester: 1, branchId: CE._id, gender: "female", dob: "2005-06-30", bloodGroup: "A+",  city: "Surat",      state: "Gujarat",     pincode: "395002" },
      { enrollmentNo: 305002, firstName: "Raj",     middleName: "H", lastName: "Patel",     email: "raj.patel@student.edu",      phone: "9200000017", semester: 1, branchId: CE._id, gender: "male",   dob: "2005-11-18", bloodGroup: "B-",  city: "Vadodara",   state: "Gujarat",     pincode: "390001" },
      // CE - Semester 3
      { enrollmentNo: 305003, firstName: "Kriti",   middleName: "S", lastName: "Mehta",     email: "kriti.mehta@student.edu",    phone: "9200000018", semester: 3, branchId: CE._id, gender: "female", dob: "2003-08-22", bloodGroup: "O+",  city: "Rajkot",     state: "Gujarat",     pincode: "360001" },
      // CS - Semester 3
      { enrollmentNo: 301006, firstName: "Yash",    middleName: "R", lastName: "Agarwal",   email: "yash.agarwal@student.edu",   phone: "9200000019", semester: 3, branchId: CS._id, gender: "male",   dob: "2003-01-07", bloodGroup: "AB-", city: "Bhavnagar",  state: "Gujarat",     pincode: "364001" },
      { enrollmentNo: 301007, firstName: "Simran",  middleName: "K", lastName: "Kaur",      email: "simran.kaur@student.edu",    phone: "9200000020", semester: 3, branchId: CS._id, gender: "female", dob: "2003-09-14", bloodGroup: "A+",  city: "Amritsar",   state: "Punjab",      pincode: "143001" },
    ];

    const studentDocs = studentRaw.map((s) => ({
      ...s,
      address: `${s.enrollmentNo} Student Avenue`,
      country: "India",
      dob: new Date(s.dob),
      status: "active",
      emergencyContact: { name: "Parent/Guardian", relationship: "Parent", phone: "9888888888" },
      password: sHash,
      profile: `student_${s.enrollmentNo}.jpg`,
    }));

    const students = await StudentDetails.insertMany(studentDocs);
    console.log(`✅  Inserted ${students.length} students`);

    // ─────────────────────────────────────────────
    //  6. EXAMS
    // ─────────────────────────────────────────────
    const examsData = [
      { name: "Mid Semester Exam - Sem 1 (CS)",  date: new Date("2025-09-10"), semester: 1, examType: "mid", timetableLink: "https://college.edu/timetables/cs-sem1-mid.pdf",  totalMarks: 50 },
      { name: "End Semester Exam - Sem 1 (CS)",  date: new Date("2025-11-20"), semester: 1, examType: "end", timetableLink: "https://college.edu/timetables/cs-sem1-end.pdf",  totalMarks: 100 },
      { name: "Mid Semester Exam - Sem 2 (CS)",  date: new Date("2026-02-10"), semester: 2, examType: "mid", timetableLink: "https://college.edu/timetables/cs-sem2-mid.pdf",  totalMarks: 50 },
      { name: "End Semester Exam - Sem 2 (CS)",  date: new Date("2026-04-20"), semester: 2, examType: "end", timetableLink: "https://college.edu/timetables/cs-sem2-end.pdf",  totalMarks: 100 },
      { name: "Mid Semester Exam - Sem 1 (IT)",  date: new Date("2025-09-12"), semester: 1, examType: "mid", timetableLink: "https://college.edu/timetables/it-sem1-mid.pdf",  totalMarks: 50 },
      { name: "End Semester Exam - Sem 1 (IT)",  date: new Date("2025-11-22"), semester: 1, examType: "end", timetableLink: "https://college.edu/timetables/it-sem1-end.pdf",  totalMarks: 100 },
      { name: "Mid Semester Exam - Sem 3 (CS)",  date: new Date("2025-09-15"), semester: 3, examType: "mid", timetableLink: "https://college.edu/timetables/cs-sem3-mid.pdf",  totalMarks: 50 },
      { name: "End Semester Exam - Sem 3 (CS)",  date: new Date("2025-11-25"), semester: 3, examType: "end", timetableLink: "https://college.edu/timetables/cs-sem3-end.pdf",  totalMarks: 100 },
    ];

    const exams = await Exam.insertMany(examsData);
    console.log(`✅  Inserted ${exams.length} exams`);

    // Quick lookup
    const examBySemType = {};
    exams.forEach((e) => {
      const key = `${e.semester}-${e.examType}`;
      if (!examBySemType[key]) examBySemType[key] = [];
      examBySemType[key].push(e);
    });

    // ─────────────────────────────────────────────
    //  7. MARKS  (for CS & IT students)
    // ─────────────────────────────────────────────
    const marksData = [];
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const cs_sem1_students = students.filter(
      (s) => s.branchId.toString() === CS._id.toString() && s.semester === 1
    );
    const cs_sem2_students = students.filter(
      (s) => s.branchId.toString() === CS._id.toString() && s.semester === 2
    );
    const cs_sem3_students = students.filter(
      (s) => s.branchId.toString() === CS._id.toString() && s.semester === 3
    );
    const it_sem1_students = students.filter(
      (s) => s.branchId.toString() === IT._id.toString() && s.semester === 1
    );

    const cs_sem1_subjects = subjects.filter(
      (s) => s.branch.toString() === CS._id.toString() && s.semester === 1
    );
    const cs_sem2_subjects = subjects.filter(
      (s) => s.branch.toString() === CS._id.toString() && s.semester === 2
    );
    const cs_sem3_subjects = subjects.filter(
      (s) => s.branch.toString() === CS._id.toString() && s.semester === 3
    );
    const it_sem1_subjects = subjects.filter(
      (s) => s.branch.toString() === IT._id.toString() && s.semester === 1
    );

    const addMarks = (studList, subjList, examList) => {
      studList.forEach((student) => {
        subjList.forEach((subject) => {
          examList.forEach((exam) => {
            marksData.push({
              studentId: student._id,
              subjectId: subject._id,
              marksObtained: rand(
                Math.ceil(exam.totalMarks * 0.4),
                exam.totalMarks
              ),
              semester: exam.semester,
              examId: exam._id,
            });
          });
        });
      });
    };

    addMarks(cs_sem1_students, cs_sem1_subjects, (examBySemType["1-mid"] || []).concat(examBySemType["1-end"] || []));
    addMarks(cs_sem2_students, cs_sem2_subjects, (examBySemType["2-mid"] || []).concat(examBySemType["2-end"] || []));
    addMarks(cs_sem3_students, cs_sem3_subjects, (examBySemType["3-mid"] || []).concat(examBySemType["3-end"] || []));
    addMarks(it_sem1_students, it_sem1_subjects, (examBySemType["1-mid"] || []).concat(examBySemType["1-end"] || []));

    if (marksData.length > 0) {
      await Marks.insertMany(marksData);
    }
    console.log(`✅  Inserted ${marksData.length} mark records`);

    // ─────────────────────────────────────────────
    //  8. TIMETABLES
    // ─────────────────────────────────────────────
    const timetableData = [
      { link: "https://college.edu/timetables/cs-sem1.pdf",  branch: CS._id, semester: 1 },
      { link: "https://college.edu/timetables/cs-sem2.pdf",  branch: CS._id, semester: 2 },
      { link: "https://college.edu/timetables/cs-sem3.pdf",  branch: CS._id, semester: 3 },
      { link: "https://college.edu/timetables/cs-sem4.pdf",  branch: CS._id, semester: 4 },
      { link: "https://college.edu/timetables/it-sem1.pdf",  branch: IT._id, semester: 1 },
      { link: "https://college.edu/timetables/it-sem2.pdf",  branch: IT._id, semester: 2 },
      { link: "https://college.edu/timetables/it-sem3.pdf",  branch: IT._id, semester: 3 },
      { link: "https://college.edu/timetables/ec-sem1.pdf",  branch: EC._id, semester: 1 },
      { link: "https://college.edu/timetables/ec-sem2.pdf",  branch: EC._id, semester: 2 },
      { link: "https://college.edu/timetables/ec-sem3.pdf",  branch: EC._id, semester: 3 },
      { link: "https://college.edu/timetables/me-sem1.pdf",  branch: ME._id, semester: 1 },
      { link: "https://college.edu/timetables/me-sem2.pdf",  branch: ME._id, semester: 2 },
      { link: "https://college.edu/timetables/me-sem3.pdf",  branch: ME._id, semester: 3 },
      { link: "https://college.edu/timetables/ce-sem1.pdf",  branch: CE._id, semester: 1 },
      { link: "https://college.edu/timetables/ce-sem2.pdf",  branch: CE._id, semester: 2 },
      { link: "https://college.edu/timetables/ce-sem3.pdf",  branch: CE._id, semester: 3 },
    ];

    await Timetable.insertMany(timetableData);
    console.log(`✅  Inserted ${timetableData.length} timetables`);

    // ─────────────────────────────────────────────
    //  9. NOTICES
    // ─────────────────────────────────────────────
    const noticesData = [
      {
        title: "Welcome to the New Academic Year 2025-26",
        description: "The college administration warmly welcomes all students and faculty to the new academic year. Classes will commence from July 15, 2025.",
        type: "both",
        link: "https://college.edu/notices/welcome-2025",
      },
      {
        title: "Mid Semester Exam Schedule Released",
        description: "The timetable for mid-semester examinations has been published. Students are advised to check their respective branch timetables.",
        type: "student",
        link: "https://college.edu/timetables",
      },
      {
        title: "Faculty Development Programme - July 2025",
        description: "A two-day Faculty Development Programme on 'Modern Teaching Methodologies' will be held on July 20-21, 2025. All faculty members must attend.",
        type: "faculty",
        link: "https://college.edu/notices/fdp-july2025",
      },
      {
        title: "Library Renovation Notice",
        description: "The central library will remain closed for renovation from August 1-7, 2025. Students may use the digital library portal during this period.",
        type: "both",
        link: null,
      },
      {
        title: "Sports Day Registration Open",
        description: "Registration for the Annual Sports Day 2025 is now open. Students interested in participating must register before August 10, 2025.",
        type: "student",
        link: "https://college.edu/sports/register",
      },
      {
        title: "End Semester Exam Hall Ticket Download",
        description: "Hall tickets for end-semester examinations are now available for download. Contact the examination cell if you face any issues.",
        type: "student",
        link: "https://college.edu/exam/hallticket",
      },
      {
        title: "Staff Meeting - September 2025",
        description: "A mandatory staff meeting will be held on September 5, 2025 at 10:00 AM in the Conference Hall. All faculty and administrative staff must attend.",
        type: "faculty",
        link: null,
      },
      {
        title: "Scholarship Applications Open",
        description: "Applications for merit-cum-means scholarships for the academic year 2025-26 are now open. Eligible students should apply before September 30, 2025.",
        type: "student",
        link: "https://college.edu/scholarship/apply",
      },
    ];

    await Notice.insertMany(noticesData);
    console.log(`✅  Inserted ${noticesData.length} notices`);

    // ─────────────────────────────────────────────
    //  SUMMARY
    // ─────────────────────────────────────────────
    console.log("\n═══════════════════════════════════════");
    console.log("         SEED COMPLETED SUCCESSFULLY    ");
    console.log("═══════════════════════════════════════");
    console.log("\n📋  ADMIN LOGIN");
    console.log("   Employee ID : 100001");
    console.log("   Password    : admin123");
    console.log("   Email       : admin@college.edu");
    console.log("\n👨‍🏫  FACULTY LOGIN (any faculty)");
    console.log("   Employee ID : 200001 – 200010");
    console.log("   Password    : faculty123");
    console.log("\n🎓  STUDENT LOGIN (any student)");
    console.log("   Enrollment  : 301001–301007, 302001–302004,");
    console.log("                 303001–303003, 304001–304003,");
    console.log("                 305001–305003");
    console.log("   Password    : student123");
    console.log("\n📊  Records inserted:");
    console.log(`   Branches   : ${branches.length}`);
    console.log(`   Subjects   : ${subjects.length}`);
    console.log(`   Admin      : 1`);
    console.log(`   Faculty    : ${faculty.length}`);
    console.log(`   Students   : ${students.length}`);
    console.log(`   Exams      : ${exams.length}`);
    console.log(`   Marks      : ${marksData.length}`);
    console.log(`   Timetables : ${timetableData.length}`);
    console.log(`   Notices    : ${noticesData.length}`);
    console.log("═══════════════════════════════════════\n");
  } catch (error) {
    console.error("❌  Error while seeding:", error);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
};

seedData();
