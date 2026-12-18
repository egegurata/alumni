/**
 * User (Alumni & Student) Model — models/User.js
 * Weeks 03–09
 *
 * Responsibilities:
 * - Holds user data, validation rules, password hashing (bcryptjs), and RBAC roles.
 * - Roles: 'student' | 'alumni' | 'admin' (Ege Gürkan Atalay is seeded as 'admin').
 * - Enforces:
 *   1. Email is required & unique (400 / 409).
 *   2. Password hashes and secret tokens are NEVER returned in public/API objects.
 *   3. Monotonically increasing nextId counter (never reuses deleted IDs).
 *   4. LEFT JOIN eager loading of `jobs` on GET /api/users/:id.
 *   5. ON DELETE CASCADE to job_postings and applications.
 */

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('./db');

const VALID_ROLES = ['student', 'alumni', 'admin'];
const BCRYPT_ROUNDS = 10;

// Pre-hashed defaults for deterministic seeding (Admin123! and Alumni123!)
const DEFAULT_ADMIN_HASH = bcrypt.hashSync(process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!', BCRYPT_ROUNDS);
const DEFAULT_MEMBER_HASH = bcrypt.hashSync('Alumni123!', BCRYPT_ROUNDS);

function formatUserRow(row, options = {}) {
  if (!row) return null;
  const graduationYear = row.graduationYear !== undefined
    ? Number(row.graduationYear)
    : (row.graduation_year !== undefined ? Number(row.graduation_year) : 2028);

  const isAlumni = row.isAlumni !== undefined
    ? Boolean(row.isAlumni)
    : (row.is_alumni !== undefined ? Boolean(row.is_alumni) : graduationYear <= new Date().getFullYear());

  const rawRole = row.role ? String(row.role).toLowerCase() : (isAlumni ? 'alumni' : 'student');
  const role = VALID_ROLES.includes(rawRole) ? rawRole : (isAlumni ? 'alumni' : 'student');

  const emailVerified = row.emailVerified !== undefined
    ? Boolean(row.emailVerified)
    : (row.email_verified !== undefined ? Boolean(row.email_verified) : false);

  const avatarUrl = row.avatarUrl !== undefined
    ? row.avatarUrl
    : (row.avatar_url !== undefined ? row.avatar_url : null);

  const formatted = {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    department: row.department || 'Management Information Systems',
    graduationYear,
    isAlumni,
    role,
    emailVerified,
    company: row.company !== undefined ? row.company : null,
    jobTitle: row.jobTitle !== undefined ? row.jobTitle : (row.job_title !== undefined ? row.job_title : null),
    avatarUrl,
    bio: row.bio !== undefined ? row.bio : null
  };

  if (row.created_at) formatted.created_at = row.created_at;
  if (row.updated_at) formatted.updated_at = row.updated_at;
  if (Array.isArray(row.jobs)) formatted.jobs = row.jobs;
  if (Array.isArray(row.jobPostings)) formatted.jobPostings = row.jobPostings;
  if (Array.isArray(row.applications)) formatted.applications = row.applications;

  if (options.includeSensitive) {
    formatted.passwordHash = row.passwordHash || row.password_hash || null;
    formatted.verificationToken = row.verificationToken || row.verification_token || null;
    formatted.resetPasswordToken = row.resetPasswordToken || row.reset_password_token || null;
    formatted.resetPasswordExpires = row.resetPasswordExpires || row.reset_password_expires || null;
  }

  return formatted;
}

class UserModel {
  constructor() {
    this.resetInMemory();
  }

  resetInMemory() {
    this.users = [
      {
        id: 1,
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
        avatarUrl: null,
        bio: 'MIS student and platform administrator for the Istanbul University Alumni Tracking System.',
        verificationToken: null,
        resetPasswordToken: null,
        resetPasswordExpires: null
      },
      {
        id: 2,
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
        avatarUrl: null,
        bio: 'Class of 2024 MIS graduate building scalable cloud platforms.',
        verificationToken: null,
        resetPasswordToken: null,
        resetPasswordExpires: null
      },
      {
        id: 3,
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
        avatarUrl: null,
        bio: 'Data engineering leader and mentor for IU MIS students.',
        verificationToken: null,
        resetPasswordToken: null,
        resetPasswordExpires: null
      }
    ];
    this.nextId = 4;
  }

  hashPassword(plainPassword) {
    return bcrypt.hashSync(String(plainPassword), BCRYPT_ROUNDS);
  }

  verifyPassword(plainPassword, passwordHash) {
    if (!plainPassword || !passwordHash) return false;
    return bcrypt.compareSync(String(plainPassword), String(passwordHash));
  }

  validate(userData = {}, isPartial = false, options = {}) {
    if (!userData || typeof userData !== 'object' || Array.isArray(userData)) {
      const err = new Error('VALIDATION_ERROR: Request body must be a valid JSON object');
      err.statusCode = 400;
      err.reason = 'Request body must be a valid JSON object.';
      throw err;
    }

    if (!isPartial || userData.email !== undefined) {
      if (
        userData.email === undefined ||
        userData.email === null ||
        typeof userData.email !== 'string' ||
        userData.email.trim() === '' ||
        !userData.email.includes('@')
      ) {
        const err = new Error('VALIDATION_ERROR: A user must always have a valid email');
        err.statusCode = 400;
        err.reason = 'A valid email address is required.';
        throw err;
      }
    }

    if (!isPartial || userData.name !== undefined) {
      if (
        userData.name !== undefined &&
        (typeof userData.name !== 'string' || userData.name.trim() === '')
      ) {
        const err = new Error('VALIDATION_ERROR: Name cannot be empty');
        err.statusCode = 400;
        err.reason = 'Name cannot be empty.';
        throw err;
      }
    }

    if (options.requirePassword) {
      if (!userData.password || typeof userData.password !== 'string' || userData.password.length < 6) {
        const err = new Error('VALIDATION_ERROR: Password is required and must be at least 6 characters');
        err.statusCode = 400;
        err.reason = 'Password must be at least 6 characters long.';
        throw err;
      }
    } else if (userData.password !== undefined && userData.password !== '') {
      if (typeof userData.password !== 'string' || userData.password.length < 6) {
        const err = new Error('VALIDATION_ERROR: Password must be at least 6 characters');
        err.statusCode = 400;
        err.reason = 'Password must be at least 6 characters long.';
        throw err;
      }
    }

    if (userData.role !== undefined && userData.role !== '') {
      const normalized = String(userData.role).toLowerCase();
      if (!VALID_ROLES.includes(normalized)) {
        const err = new Error(`VALIDATION_ERROR: Role must be one of ${VALID_ROLES.join(', ')}`);
        err.statusCode = 400;
        err.reason = `Invalid role '${userData.role}'. Allowed roles: ${VALID_ROLES.join(', ')}.`;
        throw err;
      }
    }

    if (userData.graduationYear !== undefined && userData.graduationYear !== null && userData.graduationYear !== '') {
      const year = Number(userData.graduationYear);
      if (isNaN(year) || year < 1950 || year > 2100) {
        const err = new Error('VALIDATION_ERROR: graduationYear must be a valid year between 1950 and 2100');
        err.statusCode = 400;
        err.reason = 'graduationYear must be between 1950 and 2100.';
        throw err;
      }
    }

    return true;
  }

  async findAll() {
    try {
      const res = await db.query(
        `SELECT id, name, email, department, graduation_year AS "graduationYear",
                is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                company, job_title AS "jobTitle", avatar_url AS "avatarUrl", bio,
                created_at, updated_at
         FROM users
         ORDER BY id ASC;`
      );
      return res.rows.map(r => formatUserRow(r));
    } catch {
      return this.users.map(u => formatUserRow({ ...u }));
    }
  }

  async all() {
    return this.findAll();
  }

  async findByEmail(email, options = { includeSensitive: false }) {
    if (!email || typeof email !== 'string') return null;
    const normalized = email.trim().toLowerCase();

    try {
      const res = await db.query(
        `SELECT id, name, email, department, graduation_year AS "graduationYear",
                is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                password_hash AS "passwordHash", verification_token AS "verificationToken",
                reset_password_token AS "resetPasswordToken", reset_password_expires AS "resetPasswordExpires",
                company, job_title AS "jobTitle", avatar_url AS "avatarUrl", bio,
                created_at, updated_at
         FROM users
         WHERE LOWER(email) = $1;`,
        [normalized]
      );
      if (res.rows.length === 0) return null;
      return formatUserRow(res.rows[0], options);
    } catch {
      const found = this.users.find(u => u.email.toLowerCase() === normalized);
      return found ? formatUserRow({ ...found }, options) : null;
    }
  }

  async findById(id, options = { includeJobs: true }) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    const shouldIncludeJobs = options && options.includeJobs !== false;

    try {
      if (shouldIncludeJobs) {
        const res = await db.query(
          `SELECT u.id, u.name, u.email, u.department,
                  u.graduation_year AS "graduationYear", u.is_alumni AS "isAlumni",
                  u.role, u.email_verified AS "emailVerified",
                  u.company, u.job_title AS "jobTitle", u.avatar_url AS "avatarUrl", u.bio,
                  u.created_at, u.updated_at,
                  COALESCE(
                    json_agg(
                      json_build_object(
                        'id', j.id,
                        'user_id', j.user_id,
                        'userId', j.user_id,
                        'title', j.title,
                        'company', j.company,
                        'city', COALESCE(j.city, j.location),
                        'location', COALESCE(j.location, j.city),
                        'description', j.description,
                        'jobType', j.job_type,
                        'status', j.status,
                        'salary', j.salary,
                        'contactEmail', j.contact_email
                      ) ORDER BY j.id ASC
                    ) FILTER (WHERE j.id IS NOT NULL),
                    '[]'::json
                  ) AS jobs
           FROM users u
           LEFT JOIN job_postings j ON j.user_id = u.id
           WHERE u.id = $1
           GROUP BY u.id;`,
          [numericId]
        );
        if (res.rows.length === 0) return null;
        const user = formatUserRow(res.rows[0], options);
        user.jobPostings = user.jobs;
        return user;
      }

      const res = await db.query(
        `SELECT id, name, email, department, graduation_year AS "graduationYear",
                is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                password_hash AS "passwordHash", company, job_title AS "jobTitle",
                avatar_url AS "avatarUrl", bio, created_at, updated_at
         FROM users
         WHERE id = $1;`,
        [numericId]
      );
      if (res.rows.length === 0) return null;
      return formatUserRow(res.rows[0], options);
    } catch {
      const found = this.users.find(u => u.id === numericId);
      if (!found) return null;
      const formatted = formatUserRow({ ...found }, options);
      if (shouldIncludeJobs) {
        const JobPosting = require('./JobPosting');
        const jobs = await JobPosting.findByUserId(numericId);
        formatted.jobs = jobs;
        formatted.jobPostings = jobs;
      }
      return formatted;
    }
  }

  async create(userData = {}, options = {}) {
    this.validate(userData, false, options);

    const name = (userData.name && String(userData.name).trim()) || 'New Alumni Member';
    const email = String(userData.email).trim().toLowerCase();
    const department = (userData.department && String(userData.department).trim()) || 'Management Information Systems';
    const graduationYear = userData.graduationYear !== undefined && userData.graduationYear !== ''
      ? Number(userData.graduationYear)
      : 2026;
    const isAlumni = userData.isAlumni !== undefined
      ? Boolean(userData.isAlumni === true || userData.isAlumni === 'true')
      : graduationYear <= new Date().getFullYear();

    // Prevent self-escalation to admin on public register unless explicitly allowed
    const requestedRole = userData.role ? String(userData.role).toLowerCase() : (isAlumni ? 'alumni' : 'student');
    const role = options.allowAdminRole && VALID_ROLES.includes(requestedRole)
      ? requestedRole
      : (requestedRole === 'admin' && !options.allowAdminRole ? (isAlumni ? 'alumni' : 'student') : requestedRole);

    const passwordHash = userData.passwordHash || (userData.password ? this.hashPassword(userData.password) : DEFAULT_MEMBER_HASH);
    const emailVerified = userData.emailVerified !== undefined ? Boolean(userData.emailVerified) : false;
    const verificationToken = userData.verificationToken !== undefined
      ? userData.verificationToken
      : crypto.randomBytes(24).toString('hex');
    const company = userData.company ? String(userData.company).trim() : null;
    const jobTitle = userData.jobTitle ? String(userData.jobTitle).trim() : null;
    const avatarUrl = userData.avatarUrl ? String(userData.avatarUrl).trim() : null;
    const bio = userData.bio ? String(userData.bio).trim() : null;

    try {
      const res = await db.query(
        `INSERT INTO users (
           name, email, department, graduation_year, is_alumni, role,
           password_hash, email_verified, verification_token,
           company, job_title, avatar_url, bio
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING id, name, email, department, graduation_year AS "graduationYear",
                   is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                   verification_token AS "verificationToken",
                   company, job_title AS "jobTitle", avatar_url AS "avatarUrl", bio,
                   created_at, updated_at;`,
        [
          name, email, department, graduationYear, isAlumni, role,
          passwordHash, emailVerified, verificationToken,
          company, jobTitle, avatarUrl, bio
        ]
      );
      const created = formatUserRow(res.rows[0], { includeSensitive: options.includeSensitive });
      const memRecord = {
        ...formatUserRow(res.rows[0]),
        passwordHash,
        verificationToken,
        resetPasswordToken: null,
        resetPasswordExpires: null
      };
      const existingIdx = this.users.findIndex(u => u.id === created.id);
      if (existingIdx !== -1) this.users[existingIdx] = memRecord;
      else this.users.push(memRecord);
      if (created.id >= this.nextId) this.nextId = created.id + 1;
      return created;
    } catch (err) {
      if (err && err.code === '23505') {
        const conflictErr = new Error(`CONFLICT_ERROR: A user with email '${email}' already exists`);
        conflictErr.statusCode = 409;
        conflictErr.reason = `Email '${email}' is already registered.`;
        throw conflictErr;
      }

      const duplicate = this.users.find(u => u.email.toLowerCase() === email);
      if (duplicate) {
        const conflictErr = new Error(`CONFLICT_ERROR: A user with email '${email}' already exists`);
        conflictErr.statusCode = 409;
        conflictErr.reason = `Email '${email}' is already registered.`;
        throw conflictErr;
      }

      const maxExisting = this.users.length ? Math.max(...this.users.map(u => u.id)) : 0;
      if (this.nextId <= maxExisting) this.nextId = maxExisting + 1;
      const assignedId = this.nextId++;

      const memRecord = {
        id: assignedId,
        name,
        email,
        department,
        graduationYear,
        isAlumni,
        role,
        emailVerified,
        passwordHash,
        verificationToken,
        resetPasswordToken: null,
        resetPasswordExpires: null,
        company,
        jobTitle,
        avatarUrl,
        bio
      };
      this.users.push(memRecord);
      return formatUserRow(memRecord, { includeSensitive: options.includeSensitive });
    }
  }

  async authenticate(email, password) {
    if (!email || !password) return null;
    const user = await this.findByEmail(email, { includeSensitive: true });
    if (!user || !user.passwordHash) return null;
    const ok = this.verifyPassword(password, user.passwordHash);
    if (!ok) return null;
    return formatUserRow(user);
  }

  async setRole(id, newRole) {
    const normalized = String(newRole || '').toLowerCase();
    if (!VALID_ROLES.includes(normalized)) {
      const err = new Error(`VALIDATION_ERROR: Role must be one of ${VALID_ROLES.join(', ')}`);
      err.statusCode = 400;
      err.reason = `Invalid role '${newRole}'.`;
      throw err;
    }
    return this.update(id, { role: normalized }, true);
  }

  async verifyByToken(token) {
    if (!token || typeof token !== 'string') return null;
    try {
      const res = await db.query(
        `UPDATE users
         SET email_verified = TRUE, verification_token = NULL, updated_at = CURRENT_TIMESTAMP
         WHERE verification_token = $1
         RETURNING id, name, email, department, graduation_year AS "graduationYear",
                   is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                   company, job_title AS "jobTitle", avatar_url AS "avatarUrl", bio;`,
        [token.trim()]
      );
      if (res.rows.length === 0) return null;
      const verified = formatUserRow(res.rows[0]);
      const idx = this.users.findIndex(u => u.id === verified.id);
      if (idx !== -1) {
        this.users[idx].emailVerified = true;
        this.users[idx].verificationToken = null;
      }
      return verified;
    } catch {
      const idx = this.users.findIndex(u => u.verificationToken === token.trim());
      if (idx === -1) return null;
      this.users[idx].emailVerified = true;
      this.users[idx].verificationToken = null;
      return formatUserRow(this.users[idx]);
    }
  }

  async createPasswordResetToken(email) {
    const user = await this.findByEmail(email, { includeSensitive: true });
    if (!user) return null;

    const token = crypto.randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    try {
      await db.query(
        `UPDATE users
         SET reset_password_token = $1, reset_password_expires = $2, updated_at = CURRENT_TIMESTAMP
         WHERE id = $3;`,
        [token, expires, user.id]
      );
    } catch {
      // Fallback handled in memory below
    }

    const idx = this.users.findIndex(u => u.id === user.id);
    if (idx !== -1) {
      this.users[idx].resetPasswordToken = token;
      this.users[idx].resetPasswordExpires = expires.toISOString();
    }

    return {
      user: formatUserRow(user),
      token,
      expiresAt: expires.toISOString()
    };
  }

  async resetPasswordByToken(token, newPassword) {
    if (!token || typeof token !== 'string') return null;
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      const err = new Error('VALIDATION_ERROR: New password must be at least 6 characters');
      err.statusCode = 400;
      err.reason = 'New password must be at least 6 characters long.';
      throw err;
    }

    const nextHash = this.hashPassword(newPassword);

    try {
      const res = await db.query(
        `UPDATE users
         SET password_hash = $1, reset_password_token = NULL, reset_password_expires = NULL, updated_at = CURRENT_TIMESTAMP
         WHERE reset_password_token = $2 AND (reset_password_expires IS NULL OR reset_password_expires > NOW())
         RETURNING id, name, email, department, graduation_year AS "graduationYear",
                   is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                   company, job_title AS "jobTitle", avatar_url AS "avatarUrl", bio;`,
        [nextHash, token.trim()]
      );
      if (res.rows.length === 0) return null;
      const updated = formatUserRow(res.rows[0]);
      const idx = this.users.findIndex(u => u.id === updated.id);
      if (idx !== -1) {
        this.users[idx].passwordHash = nextHash;
        this.users[idx].resetPasswordToken = null;
        this.users[idx].resetPasswordExpires = null;
      }
      return updated;
    } catch {
      const idx = this.users.findIndex(u => u.resetPasswordToken === token.trim());
      if (idx === -1) return null;
      const exp = this.users[idx].resetPasswordExpires ? new Date(this.users[idx].resetPasswordExpires).getTime() : Infinity;
      if (Date.now() > exp) return null;

      this.users[idx].passwordHash = nextHash;
      this.users[idx].resetPasswordToken = null;
      this.users[idx].resetPasswordExpires = null;
      return formatUserRow(this.users[idx]);
    }
  }

  async update(id, updateData = {}, isPartial = true) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    this.validate(updateData, isPartial);

    try {
      const existing = await this.findById(numericId, { includeJobs: false, includeSensitive: true });
      if (!existing) return null;

      const name = updateData.name !== undefined
        ? String(updateData.name).trim()
        : (isPartial ? existing.name : 'New Alumni Member');
      const email = updateData.email !== undefined
        ? String(updateData.email).trim().toLowerCase()
        : existing.email;
      const department = updateData.department !== undefined
        ? String(updateData.department).trim()
        : (isPartial ? existing.department : 'Management Information Systems');
      const graduationYear = updateData.graduationYear !== undefined && updateData.graduationYear !== ''
        ? Number(updateData.graduationYear)
        : (isPartial ? existing.graduationYear : 2026);
      const isAlumni = updateData.isAlumni !== undefined
        ? Boolean(updateData.isAlumni === true || updateData.isAlumni === 'true')
        : (isPartial ? existing.isAlumni : graduationYear <= new Date().getFullYear());
      const role = updateData.role !== undefined && updateData.role !== ''
        ? String(updateData.role).toLowerCase()
        : existing.role;
      const emailVerified = updateData.emailVerified !== undefined
        ? Boolean(updateData.emailVerified === true || updateData.emailVerified === 'true')
        : existing.emailVerified;
      const company = updateData.company !== undefined
        ? updateData.company
        : (isPartial ? existing.company : null);
      const jobTitle = updateData.jobTitle !== undefined
        ? updateData.jobTitle
        : (isPartial ? existing.jobTitle : null);
      const avatarUrl = updateData.avatarUrl !== undefined
        ? updateData.avatarUrl
        : existing.avatarUrl;
      const bio = updateData.bio !== undefined
        ? updateData.bio
        : existing.bio;
      const passwordHash = updateData.password
        ? this.hashPassword(updateData.password)
        : existing.passwordHash;

      const res = await db.query(
        `UPDATE users
         SET name = $1, email = $2, department = $3, graduation_year = $4,
             is_alumni = $5, role = $6, email_verified = $7, company = $8,
             job_title = $9, avatar_url = $10, bio = $11, password_hash = $12,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $13
         RETURNING id, name, email, department, graduation_year AS "graduationYear",
                   is_alumni AS "isAlumni", role, email_verified AS "emailVerified",
                   company, job_title AS "jobTitle", avatar_url AS "avatarUrl", bio,
                   created_at, updated_at;`,
        [
          name, email, department, graduationYear,
          isAlumni, role, emailVerified, company,
          jobTitle, avatarUrl, bio, passwordHash, numericId
        ]
      );

      if (res.rows.length === 0) return null;
      const updated = formatUserRow(res.rows[0]);

      const memIdx = this.users.findIndex(u => u.id === numericId);
      if (memIdx !== -1) {
        this.users[memIdx] = { ...this.users[memIdx], ...updated, passwordHash };
      }

      return updated;
    } catch (err) {
      if (err && err.code === '23505') {
        const conflictErr = new Error('CONFLICT_ERROR: Email is already in use by another user');
        conflictErr.statusCode = 409;
        conflictErr.reason = 'Email is already in use by another user.';
        throw conflictErr;
      }

      const idx = this.users.findIndex(u => u.id === numericId);
      if (idx === -1) return null;

      if (updateData.email !== undefined) {
        const normalizedEmail = String(updateData.email).trim().toLowerCase();
        const duplicate = this.users.find(u => u.id !== numericId && u.email.toLowerCase() === normalizedEmail);
        if (duplicate) {
          const conflictErr = new Error(`CONFLICT_ERROR: A user with email '${normalizedEmail}' already exists`);
          conflictErr.statusCode = 409;
          conflictErr.reason = `Email '${normalizedEmail}' is already in use.`;
          throw conflictErr;
        }
      }

      const current = this.users[idx];
      const nextHash = updateData.password ? this.hashPassword(updateData.password) : current.passwordHash;
      const merged = {
        ...current,
        id: numericId,
        name: updateData.name !== undefined ? String(updateData.name).trim() : (isPartial ? current.name : 'New Alumni Member'),
        email: updateData.email !== undefined ? String(updateData.email).trim().toLowerCase() : current.email,
        department: updateData.department !== undefined ? String(updateData.department).trim() : (isPartial ? current.department : 'Management Information Systems'),
        graduationYear: updateData.graduationYear !== undefined && updateData.graduationYear !== '' ? Number(updateData.graduationYear) : (isPartial ? current.graduationYear : 2026),
        isAlumni: updateData.isAlumni !== undefined ? Boolean(updateData.isAlumni === true || updateData.isAlumni === 'true') : (isPartial ? current.isAlumni : true),
        role: updateData.role !== undefined && updateData.role !== '' ? String(updateData.role).toLowerCase() : current.role,
        emailVerified: updateData.emailVerified !== undefined ? Boolean(updateData.emailVerified === true || updateData.emailVerified === 'true') : current.emailVerified,
        company: updateData.company !== undefined ? updateData.company : (isPartial ? current.company : null),
        jobTitle: updateData.jobTitle !== undefined ? updateData.jobTitle : (isPartial ? current.jobTitle : null),
        avatarUrl: updateData.avatarUrl !== undefined ? updateData.avatarUrl : current.avatarUrl,
        bio: updateData.bio !== undefined ? updateData.bio : current.bio,
        passwordHash: nextHash
      };

      this.users[idx] = merged;
      return formatUserRow(merged);
    }
  }

  async patch(id, partialData = {}) {
    return this.update(id, partialData, true);
  }

  async delete(id) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    try {
      const res = await db.query(
        `DELETE FROM users
         WHERE id = $1
         RETURNING id, name, email, department, graduation_year AS "graduationYear", is_alumni AS "isAlumni", role;`,
        [numericId]
      );
      if (res.rows.length === 0) return null;
      const deleted = formatUserRow(res.rows[0]);

      const idx = this.users.findIndex(u => u.id === numericId);
      if (idx !== -1) this.users.splice(idx, 1);

      try {
        const JobPosting = require('./JobPosting');
        const Application = require('./Application');
        JobPosting.cascadeDeleteByUser(numericId);
        Application.cascadeDeleteByUser(numericId);
      } catch {
        // Ignore
      }

      return deleted;
    } catch {
      const idx = this.users.findIndex(u => u.id === numericId);
      if (idx === -1) return null;
      const [deleted] = this.users.splice(idx, 1);

      try {
        const JobPosting = require('./JobPosting');
        const Application = require('./Application');
        JobPosting.cascadeDeleteByUser(numericId);
        Application.cascadeDeleteByUser(numericId);
      } catch {
        // Ignore
      }

      return formatUserRow(deleted);
    }
  }

  async getJobPostings(userId) {
    const JobPosting = require('./JobPosting');
    return JobPosting.findByUserId(userId);
  }

  async findByIdWithJobPostings(id) {
    return this.findById(id, { includeJobs: true });
  }

  async getApplications(userId) {
    const Application = require('./Application');
    return Application.findByUser(userId);
  }

  async findByIdWithApplications(id) {
    const user = await this.findById(id, { includeJobs: true });
    if (!user) return null;
    const applications = await this.getApplications(id);
    return {
      ...user,
      applications
    };
  }
}

UserModel.VALID_ROLES = VALID_ROLES;
const User = new UserModel();
module.exports = User;
