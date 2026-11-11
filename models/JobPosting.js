/**
 * JobPosting Model — models/JobPosting.js
 * Week 06: Relational Data & Advanced Routing — Job Postings
 * Week 07: Updated JobPosting Domain Rules (ddd.md):
 *   - title: required, max 120 characters
 *   - company: required
 *   - city, description: optional
 *
 * One-to-Many Relationship:
 * - One user has many job_postings, each job_posting belongs to one user (FK: user_id -> users.id).
 * - Nested Route: POST & GET /api/users/:id/jobs ("the jobs of this user", unknown user answers 404).
 * - Delete Rule: ON DELETE CASCADE (when a user is deleted, their job postings are deleted with them).
 */

const db = require('./db');

const MAX_TITLE_LENGTH = 120;

function formatJobPosting(row) {
  if (!row) return null;
  let deadlineStr = row.applicationDeadline || row.application_deadline;
  if (deadlineStr instanceof Date) {
    deadlineStr = deadlineStr.toISOString().split('T')[0];
  } else if (typeof deadlineStr === 'string' && deadlineStr.includes('T')) {
    deadlineStr = deadlineStr.split('T')[0];
  }

  const userIdVal = row.user_id !== undefined
    ? Number(row.user_id)
    : (row.userId !== undefined ? Number(row.userId) : (row.postedBy !== undefined ? Number(row.postedBy) : 1));

  const resolvedCity = row.city !== undefined && row.city !== null
    ? String(row.city)
    : (row.location !== undefined && row.location !== null ? String(row.location) : null);

  const resolvedLocation = row.location !== undefined && row.location !== null
    ? String(row.location)
    : resolvedCity;

  const resolvedDescription = row.description !== undefined && row.description !== null
    ? String(row.description)
    : null;

  const formatted = {
    id: Number(row.id),
    user_id: userIdVal,
    userId: userIdVal,
    postedBy: userIdVal,
    title: row.title,
    company: row.company,
    city: resolvedCity,
    location: resolvedLocation,
    jobType: row.jobType || row.job_type || 'Full-time',
    description: resolvedDescription,
    requirements: row.requirements !== undefined ? row.requirements : '',
    salary: row.salary !== undefined ? row.salary : null,
    contactEmail: row.contactEmail || row.contact_email || 'careers@alumni.edu',
    status: row.status || 'Active',
    applicationDeadline: deadlineStr || null
  };

  if (row.created_at) formatted.created_at = row.created_at;
  if (row.updated_at) formatted.updated_at = row.updated_at;

  if (row.user) {
    formatted.user = row.user;
  } else if (row.userName || row.user_name) {
    formatted.user = {
      id: userIdVal,
      name: row.userName || row.user_name,
      department: row.userDepartment || row.user_department,
      email: row.userEmail || row.user_email
    };
  }

  return formatted;
}

class JobPostingModel {
  constructor() {
    this.resetInMemory();
  }

  resetInMemory() {
    this.jobPostings = [
      {
        id: 1,
        user_id: 2,
        userId: 2,
        postedBy: 2,
        title: 'Junior Backend Developer (Node.js & PostgreSQL)',
        company: 'TechNova Cloud',
        city: 'Istanbul (Hybrid)',
        location: 'Istanbul (Hybrid)',
        jobType: 'Full-time',
        description: 'Build and maintain RESTful microservices and relational database schemas.',
        requirements: 'Node.js, Express, SQL, Docker Compose, Git.',
        salary: '$45,000 - $60,000',
        contactEmail: 'careers@technova.io',
        status: 'Active',
        applicationDeadline: '2026-12-31'
      },
      {
        id: 2,
        user_id: 2,
        userId: 2,
        postedBy: 2,
        title: 'Cloud Systems & DevOps Intern',
        company: 'TechNova Cloud',
        city: 'Remote',
        location: 'Remote',
        jobType: 'Internship',
        description: 'Assist engineering teams with Docker containerization and CI/CD pipelines.',
        requirements: 'Linux basics, Docker, Git, MIS or CS student.',
        salary: '$1,200 / month',
        contactEmail: 'internships@technova.io',
        status: 'Active',
        applicationDeadline: '2026-11-30'
      },
      {
        id: 3,
        user_id: 3,
        userId: 3,
        postedBy: 3,
        title: 'Business Intelligence & Data Analyst',
        company: 'FinEdge Solutions',
        city: 'Istanbul (On-site)',
        location: 'Istanbul (On-site)',
        jobType: 'Full-time',
        description: 'Design executive analytics dashboards and optimize PostgreSQL reporting queries.',
        requirements: 'Strong SQL, data modeling, Python/BI tools.',
        salary: '$50,000 - $68,000',
        contactEmail: 'talent@finedge.com',
        status: 'Active',
        applicationDeadline: '2026-12-15'
      }
    ];
    this.nextId = 4;
  }

  /**
   * Week 07 ddd.md Rules for JobPosting:
   * - title: required, max 120 characters
   * - company: required
   * - city, description: optional
   */
  validate(data = {}, isPartial = false) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      const err = new Error('VALIDATION_ERROR: Request body must be a valid JSON object');
      err.statusCode = 400;
      err.reason = 'Request body must be a valid JSON object.';
      throw err;
    }

    if (!isPartial || data.title !== undefined) {
      if (data.title === undefined || data.title === null || typeof data.title !== 'string' || data.title.trim() === '') {
        const err = new Error('VALIDATION_ERROR: Job posting title is required');
        err.statusCode = 400;
        err.reason = 'JobPosting rule violation: title is required and cannot be empty.';
        throw err;
      }

      if (data.title.trim().length > MAX_TITLE_LENGTH) {
        const err = new Error(
          `VALIDATION_ERROR: Job posting title must not exceed ${MAX_TITLE_LENGTH} characters (received ${data.title.trim().length} characters)`
        );
        err.statusCode = 400;
        err.reason = `JobPosting rule violation: title exceeds the maximum allowed length of ${MAX_TITLE_LENGTH} characters.`;
        throw err;
      }
    }

    if (!isPartial || data.company !== undefined) {
      if (data.company === undefined || data.company === null || typeof data.company !== 'string' || data.company.trim() === '') {
        const err = new Error('VALIDATION_ERROR: Company name is required');
        err.statusCode = 400;
        err.reason = 'JobPosting rule violation: company is required and cannot be empty.';
        throw err;
      }
    }

    if (data.city !== undefined && data.city !== null && typeof data.city !== 'string') {
      const err = new Error('VALIDATION_ERROR: city must be a string when provided');
      err.statusCode = 400;
      err.reason = 'JobPosting rule violation: optional field city must be a string when provided.';
      throw err;
    }

    if (data.location !== undefined && data.location !== null && typeof data.location !== 'string') {
      const err = new Error('VALIDATION_ERROR: location must be a string when provided');
      err.statusCode = 400;
      err.reason = 'JobPosting rule violation: optional field location must be a string when provided.';
      throw err;
    }

    if (data.description !== undefined && data.description !== null && typeof data.description !== 'string') {
      const err = new Error('VALIDATION_ERROR: description must be a string when provided');
      err.statusCode = 400;
      err.reason = 'JobPosting rule violation: optional field description must be a string when provided.';
      throw err;
    }

    return true;
  }

  async create(data = {}) {
    this.validate(data, false);

    const rawUserId = data.user_id !== undefined
      ? data.user_id
      : (data.userId !== undefined ? data.userId : (data.postedBy !== undefined ? data.postedBy : 1));
    const userId = Number(rawUserId);

    // Foreign key check: ensure user exists (Week 06: "you cannot post a job for a user who does not exist -> 404")
    const User = require('./User');
    const owner = await User.findById(userId, { includeJobs: false });
    if (!owner) {
      const err = new Error(`USER_NOT_FOUND: User with id ${userId} does not exist`);
      err.statusCode = 404;
      err.reason = `Cannot create job posting because user with id ${userId} does not exist.`;
      throw err;
    }

    const title = String(data.title).trim();
    const company = String(data.company).trim();

    // city & description are optional (Week 07 ddd.md rule)
    const rawCity = data.city !== undefined ? data.city : data.location;
    const city = rawCity !== undefined && rawCity !== null && String(rawCity).trim() !== ''
      ? String(rawCity).trim()
      : null;
    const location = data.location !== undefined && data.location !== null && String(data.location).trim() !== ''
      ? String(data.location).trim()
      : city;

    const validTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];
    const jobType = validTypes.includes(data.jobType || data.job_type)
      ? (data.jobType || data.job_type)
      : 'Full-time';
    const description = data.description !== undefined && data.description !== null && String(data.description).trim() !== ''
      ? String(data.description).trim()
      : null;
    const requirements = data.requirements !== undefined ? String(data.requirements).trim() : '';
    const salary = data.salary !== undefined ? data.salary : null;
    const contactEmail = data.contactEmail || data.contact_email || owner.email || 'careers@alumni.edu';
    const validStatuses = ['Active', 'Closed', 'Draft'];
    const status = validStatuses.includes(data.status) ? data.status : 'Active';
    const applicationDeadline = data.applicationDeadline || data.application_deadline || null;

    try {
      const res = await db.query(
        `INSERT INTO job_postings (
           user_id, title, company, city, location, job_type, description,
           requirements, salary, contact_email, status, application_deadline
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id, user_id, title, company, city, location, job_type AS "jobType",
                   description, requirements, salary, contact_email AS "contactEmail",
                   status, application_deadline AS "applicationDeadline",
                   created_at, updated_at;`,
        [userId, title, company, city, location, jobType, description, requirements, salary, contactEmail, status, applicationDeadline]
      );
      const created = formatJobPosting(res.rows[0]);
      this.jobPostings.push(created);
      if (created.id >= this.nextId) {
        this.nextId = created.id + 1;
      }
      return created;
    } catch (err) {
      if (err && err.code === '23503') {
        const fkErr = new Error(`USER_NOT_FOUND: User with id ${userId} does not exist`);
        fkErr.statusCode = 404;
        fkErr.reason = `Cannot create job posting because user with id ${userId} does not exist.`;
        throw fkErr;
      }

      const maxExisting = this.jobPostings.length ? Math.max(...this.jobPostings.map(j => j.id)) : 0;
      if (this.nextId <= maxExisting) {
        this.nextId = maxExisting + 1;
      }
      const assignedId = this.nextId++;

      const created = formatJobPosting({
        id: assignedId,
        user_id: userId,
        title,
        company,
        city,
        location,
        jobType,
        description,
        requirements,
        salary,
        contactEmail,
        status,
        applicationDeadline
      });
      this.jobPostings.push(created);
      return created;
    }
  }

  async findAll(filters = {}) {
    const targetUserId = filters.user_id || filters.userId || filters.postedBy;
    try {
      const conditions = [];
      const values = [];

      if (targetUserId !== undefined) {
        values.push(Number(targetUserId));
        conditions.push(`user_id = $${values.length}`);
      }
      if (filters.status) {
        values.push(filters.status);
        conditions.push(`status = $${values.length}`);
      }
      if (filters.jobType) {
        values.push(filters.jobType);
        conditions.push(`job_type = $${values.length}`);
      }
      if (filters.company) {
        values.push(`%${filters.company}%`);
        conditions.push(`company ILIKE $${values.length}`);
      }
      if (filters.city) {
        values.push(`%${filters.city}%`);
        conditions.push(`COALESCE(city, location, '') ILIKE $${values.length}`);
      }

      const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const res = await db.query(
        `SELECT id, user_id, title, company, city, location, job_type AS "jobType",
                description, requirements, salary, contact_email AS "contactEmail",
                status, application_deadline AS "applicationDeadline",
                created_at, updated_at
         FROM job_postings
         ${whereClause}
         ORDER BY id ASC;`,
        values
      );
      return res.rows.map(formatJobPosting);
    } catch {
      let list = [...this.jobPostings];
      if (targetUserId !== undefined) {
        list = list.filter(j => Number(j.user_id) === Number(targetUserId));
      }
      if (filters.status) {
        list = list.filter(j => j.status.toLowerCase() === String(filters.status).toLowerCase());
      }
      if (filters.jobType) {
        list = list.filter(j => j.jobType.toLowerCase() === String(filters.jobType).toLowerCase());
      }
      if (filters.company) {
        list = list.filter(j => j.company.toLowerCase().includes(String(filters.company).toLowerCase()));
      }
      if (filters.city) {
        list = list.filter(j => String(j.city || j.location || '').toLowerCase().includes(String(filters.city).toLowerCase()));
      }
      return list.map(formatJobPosting);
    }
  }

  async findById(id) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    try {
      const res = await db.query(
        `SELECT id, user_id, title, company, city, location, job_type AS "jobType",
                description, requirements, salary, contact_email AS "contactEmail",
                status, application_deadline AS "applicationDeadline",
                created_at, updated_at
         FROM job_postings
         WHERE id = $1;`,
        [numericId]
      );
      if (res.rows.length === 0) return null;
      return formatJobPosting(res.rows[0]);
    } catch {
      const found = this.jobPostings.find(j => j.id === numericId);
      return found ? formatJobPosting({ ...found }) : null;
    }
  }

  async findByIdWithUser(id) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    try {
      const res = await db.query(
        `SELECT j.id, j.user_id, j.title, j.company, j.city, j.location, j.job_type AS "jobType",
                j.description, j.requirements, j.salary, j.contact_email AS "contactEmail",
                j.status, j.application_deadline AS "applicationDeadline",
                j.created_at, j.updated_at,
                u.name AS "userName", u.department AS "userDepartment", u.email AS "userEmail"
         FROM job_postings j
         LEFT JOIN users u ON j.user_id = u.id
         WHERE j.id = $1;`,
        [numericId]
      );
      if (res.rows.length === 0) return null;
      return formatJobPosting(res.rows[0]);
    } catch {
      const job = await this.findById(numericId);
      if (!job) return null;
      const User = require('./User');
      const owner = await User.findById(job.user_id, { includeJobs: false });
      return formatJobPosting({
        ...job,
        user: owner ? { id: owner.id, name: owner.name, department: owner.department, email: owner.email } : null
      });
    }
  }

  async findByUserId(userId) {
    const numericId = Number(userId);
    if (isNaN(numericId)) return [];
    return this.findAll({ user_id: numericId });
  }

  async findByPostedBy(userId) {
    return this.findByUserId(userId);
  }

  async update(id, updateData = {}, isPartial = true) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    this.validate(updateData, isPartial);

    try {
      const existing = await this.findById(numericId);
      if (!existing) return null;

      const title = updateData.title !== undefined ? String(updateData.title).trim() : existing.title;
      const company = updateData.company !== undefined ? String(updateData.company).trim() : existing.company;
      const city = updateData.city !== undefined
        ? (updateData.city !== null && String(updateData.city).trim() !== '' ? String(updateData.city).trim() : null)
        : (updateData.location !== undefined
          ? (updateData.location !== null && String(updateData.location).trim() !== '' ? String(updateData.location).trim() : null)
          : existing.city);
      const location = updateData.location !== undefined
        ? (updateData.location !== null && String(updateData.location).trim() !== '' ? String(updateData.location).trim() : null)
        : city;
      const jobType = updateData.jobType || updateData.job_type || existing.jobType;
      const description = updateData.description !== undefined
        ? (updateData.description !== null ? String(updateData.description).trim() : null)
        : existing.description;
      const requirements = updateData.requirements !== undefined ? String(updateData.requirements).trim() : existing.requirements;
      const salary = updateData.salary !== undefined ? updateData.salary : existing.salary;
      const contactEmail = updateData.contactEmail || updateData.contact_email || existing.contactEmail;
      const status = updateData.status !== undefined ? updateData.status : existing.status;
      const applicationDeadline = updateData.applicationDeadline !== undefined ? updateData.applicationDeadline : existing.applicationDeadline;

      const res = await db.query(
        `UPDATE job_postings
         SET title = $1, company = $2, city = $3, location = $4, job_type = $5,
             description = $6, requirements = $7, salary = $8, contact_email = $9,
             status = $10, application_deadline = $11, updated_at = CURRENT_TIMESTAMP
         WHERE id = $12
         RETURNING id, user_id, title, company, city, location, job_type AS "jobType",
                   description, requirements, salary, contact_email AS "contactEmail",
                   status, application_deadline AS "applicationDeadline",
                   created_at, updated_at;`,
        [title, company, city, location, jobType, description, requirements, salary, contactEmail, status, applicationDeadline, numericId]
      );
      if (res.rows.length === 0) return null;
      const updated = formatJobPosting(res.rows[0]);
      const idx = this.jobPostings.findIndex(j => j.id === numericId);
      if (idx !== -1) this.jobPostings[idx] = updated;
      return updated;
    } catch {
      const idx = this.jobPostings.findIndex(j => j.id === numericId);
      if (idx === -1) return null;
      const current = this.jobPostings[idx];
      const nextCity = updateData.city !== undefined
        ? (updateData.city !== null && String(updateData.city).trim() !== '' ? String(updateData.city).trim() : null)
        : (updateData.location !== undefined ? updateData.location : current.city);
      const nextLocation = updateData.location !== undefined ? updateData.location : nextCity;
      const updated = formatJobPosting({
        ...current,
        ...updateData,
        title: updateData.title !== undefined ? String(updateData.title).trim() : current.title,
        company: updateData.company !== undefined ? String(updateData.company).trim() : current.company,
        city: nextCity,
        location: nextLocation,
        id: numericId,
        user_id: current.user_id
      });
      this.jobPostings[idx] = updated;
      return updated;
    }
  }

  async delete(id) {
    const numericId = Number(id);
    if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    try {
      const res = await db.query(
        `DELETE FROM job_postings
         WHERE id = $1
         RETURNING id, user_id, title, company, city, location, job_type AS "jobType", status;`,
        [numericId]
      );
      if (res.rows.length === 0) return null;
      const deleted = formatJobPosting(res.rows[0]);
      const idx = this.jobPostings.findIndex(j => j.id === numericId);
      if (idx !== -1) this.jobPostings.splice(idx, 1);

      try {
        const Application = require('./Application');
        Application.cascadeDeleteByJob(numericId);
      } catch {
        // Ignore
      }
      return deleted;
    } catch {
      const idx = this.jobPostings.findIndex(j => j.id === numericId);
      if (idx === -1) return null;
      const [deleted] = this.jobPostings.splice(idx, 1);
      try {
        const Application = require('./Application');
        Application.cascadeDeleteByJob(numericId);
      } catch {
        // Ignore
      }
      return formatJobPosting(deleted);
    }
  }

  cascadeDeleteByUser(userId) {
    const numericUserId = Number(userId);
    const removedJobIds = this.jobPostings
      .filter(j => Number(j.user_id) === numericUserId)
      .map(j => j.id);
    this.jobPostings = this.jobPostings.filter(j => Number(j.user_id) !== numericUserId);

    try {
      const Application = require('./Application');
      removedJobIds.forEach(jid => Application.cascadeDeleteByJob(jid));
    } catch {
      // Ignore
    }
  }
}

JobPostingModel.MAX_TITLE_LENGTH = MAX_TITLE_LENGTH;
const JobPosting = new JobPostingModel();
module.exports = JobPosting;
