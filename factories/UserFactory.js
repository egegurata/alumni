/**
 * UserFactory — factories/UserFactory.js
 * Week 05 & Week 09: Generates realistic alumni, student, and admin records with hashed passwords.
 */

const bcrypt = require('bcryptjs');

const DEFAULT_ADMIN_HASH = bcrypt.hashSync(process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!', 10);
const DEFAULT_MEMBER_HASH = bcrypt.hashSync('Alumni123!', 10);

const SAMPLE_USERS = [
  {
    name: 'Ege Gürkan Atalay',
    email: 'egegurkanatalay@ogr.iu.edu.tr',
    department: 'Management Information Systems',
    graduationYear: 2028,
    isAlumni: false,
    role: 'admin',
    emailVerified: true,
    passwordHash: DEFAULT_ADMIN_HASH,
    company: 'Istanbul University MIS Lab',
    jobTitle: 'Portal Administrator & Backend Developer',
    bio: 'MIS student and platform administrator for the Istanbul University Alumni Tracking System.'
  },
  {
    name: 'Elif Kaya',
    email: 'elif.kaya@alumni.iu.edu.tr',
    department: 'Management Information Systems',
    graduationYear: 2024,
    isAlumni: true,
    role: 'alumni',
    emailVerified: true,
    passwordHash: DEFAULT_MEMBER_HASH,
    company: 'TechNova Cloud',
    jobTitle: 'Senior Systems Analyst',
    bio: 'Class of 2024 MIS graduate building scalable cloud platforms.'
  },
  {
    name: 'Mert Aydın',
    email: 'mert.aydin@alumni.iu.edu.tr',
    department: 'Management Information Systems',
    graduationYear: 2022,
    isAlumni: true,
    role: 'alumni',
    emailVerified: true,
    passwordHash: DEFAULT_MEMBER_HASH,
    company: 'FinEdge Solutions',
    jobTitle: 'Lead Data Engineer',
    bio: 'Data engineering leader and mentor for IU MIS students.'
  },
  {
    name: 'Zeynep Arslan',
    email: 'zeynep.arslan@alumni.iu.edu.tr',
    department: 'Computer Engineering',
    graduationYear: 2021,
    isAlumni: true,
    role: 'alumni',
    emailVerified: true,
    passwordHash: DEFAULT_MEMBER_HASH,
    company: 'Orion Cybersecurity',
    jobTitle: 'Security Architect',
    bio: 'Enterprise cybersecurity architect focusing on API and cloud defense.'
  },
  {
    name: 'Can Öztürk',
    email: 'can.ozturk@ogr.iu.edu.tr',
    department: 'Management Information Systems',
    graduationYear: 2027,
    isAlumni: false,
    role: 'student',
    emailVerified: true,
    passwordHash: DEFAULT_MEMBER_HASH,
    company: 'Bosphorus Digital',
    jobTitle: 'Product Management Intern',
    bio: 'Junior-year MIS undergraduate interested in product analytics.'
  }
];

let counter = 1;

class UserFactory {
  static resetCounter(start = 1) {
    counter = start;
  }

  static create(overrides = {}) {
    const idx = (counter - 1) % SAMPLE_USERS.length;
    const base = SAMPLE_USERS[idx];
    const currentCount = counter++;

    const email = overrides.email || (currentCount <= SAMPLE_USERS.length
      ? base.email
      : `user${currentCount}.${base.email}`);

    const graduationYear = overrides.graduationYear !== undefined
      ? Number(overrides.graduationYear)
      : base.graduationYear;

    const isAlumni = overrides.isAlumni !== undefined
      ? Boolean(overrides.isAlumni)
      : base.isAlumni;

    const role = overrides.role || (currentCount === 1 ? base.role : (isAlumni ? 'alumni' : 'student'));
    const passwordHash = overrides.password
      ? bcrypt.hashSync(String(overrides.password), 10)
      : (overrides.passwordHash || base.passwordHash);

    return {
      name: overrides.name || base.name,
      email,
      department: overrides.department || base.department,
      graduationYear,
      isAlumni,
      role,
      emailVerified: overrides.emailVerified !== undefined ? Boolean(overrides.emailVerified) : base.emailVerified,
      passwordHash,
      company: overrides.company !== undefined ? overrides.company : base.company,
      jobTitle: overrides.jobTitle !== undefined ? overrides.jobTitle : base.jobTitle,
      bio: overrides.bio !== undefined ? overrides.bio : base.bio
    };
  }

  static createMany(count = 3, overrides = {}) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(this.create(overrides));
    }
    return list;
  }

  static async createInDb(client, overrides = {}) {
    const data = this.create(overrides);
    const res = await client.query(
      `INSERT INTO users (
         name, email, department, graduation_year, is_alumni, role,
         password_hash, email_verified, company, job_title, bio
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, name, email, department, graduation_year AS "graduationYear",
                 is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                 company, job_title AS "jobTitle", bio, created_at, updated_at;`,
      [
        data.name,
        data.email,
        data.department,
        data.graduationYear,
        data.isAlumni,
        data.role,
        data.passwordHash,
        data.emailVerified,
        data.company,
        data.jobTitle,
        data.bio
      ]
    );
    return res.rows[0];
  }
}

module.exports = UserFactory;
