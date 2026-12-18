/**
 * Comprehensive Automated Test Suite — test/alumni.test.js
 * Verifies every requirement and check from Weeks 01–07 of Assoc. Prof. Dr. Emre Akadal's lecture notes.
 */

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');

const app = require('../index');
const { User, Announcement, JobPosting, Application } = require('../models');
const { UserFactory, AnnouncementFactory, JobPostingFactory, ApplicationFactory } = require('../factories');
const { DEFAULT_LOG_FILE_PATH, readErrorLogs } = require('../middleware');

function request(server, method, path, body = null, customHeaders = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const isRawString = typeof body === 'string';
    const payload = body !== null && body !== undefined
      ? (isRawString ? body : JSON.stringify(body))
      : null;

    const headers = { ...customHeaders };
    if (payload !== null) {
      if (!headers['Content-Type'] && !headers['content-type']) {
        headers['Content-Type'] = 'application/json';
      }
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers
      },
      res => {
        let raw = '';
        res.on('data', chunk => {
          raw += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = raw ? JSON.parse(raw) : null;
          } catch {
            json = null;
          }
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: raw,
            body: json
          });
        });
      }
    );
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

describe('Alumni Tracking System — Weeks 02 to 11 Verification Suite', () => {
  beforeEach(() => {
    User.resetInMemory();
    Announcement.resetInMemory();
    JobPosting.resetInMemory();
    Application.resetInMemory();
    UserFactory.resetCounter(1);
    AnnouncementFactory.resetCounter(1);
    JobPostingFactory.resetCounter(1);
    ApplicationFactory.resetCounter(1);
  });

  it('Week 02: GET /hello, GET /hello/:name, GET /sum/:a/:b (including /sum/3/banana -> 400), GET /, GET /about', async () => {
    const server = app.listen(0);
    try {
      const helloRes = await request(server, 'GET', '/hello');
      assert.equal(helloRes.status, 200);
      assert.equal(helloRes.text, 'Hello, World!');

      const helloNameRes = await request(server, 'GET', '/hello/Emre');
      assert.equal(helloNameRes.status, 200);
      assert.equal(helloNameRes.text, 'Hello, Emre!');

      const sumRes = await request(server, 'GET', '/sum/3/4');
      assert.equal(sumRes.status, 200);
      assert.equal(sumRes.text, '7');

      const bananaRes = await request(server, 'GET', '/sum/3/banana');
      assert.equal(bananaRes.status, 400);
      assert.equal(typeof bananaRes.body.reason, 'string');

      const homeRes = await request(server, 'GET', '/');
      assert.equal(homeRes.status, 200);
      assert.match(homeRes.headers['content-type'], /text\/html/);

      const aboutRes = await request(server, 'GET', '/about');
      assert.equal(aboutRes.status, 200);
      assert.match(aboutRes.headers['content-type'], /text\/html/);
    } finally {
      server.close();
    }
  });

  it('Week 03: GET /api/health returns { status: "ok", uptime: ... } and Swagger UI is served at /api/swagger', async () => {
    const server = app.listen(0);
    try {
      const healthRes = await request(server, 'GET', '/api/health');
      assert.equal(healthRes.status, 200);
      assert.equal(healthRes.body.status, 'ok');
      assert.equal(typeof healthRes.body.uptime, 'number');

      const swaggerRes = await request(server, 'GET', '/api/swagger.json');
      assert.equal(swaggerRes.status, 200);
      assert.equal(swaggerRes.body.openapi, '3.0.3');
    } finally {
      server.close();
    }
  });

  it('Week 03 & 04 & 05: Users CRUD, isAlumni field, ID never reused after delete, 204 No Content on DELETE, 400 on missing email, 409 on duplicate email', async () => {
    const server = app.listen(0);
    try {
      // Initial 3 users: at least one alumnus and one non-alumnus
      const listRes = await request(server, 'GET', '/api/users');
      assert.equal(listRes.status, 200);
      assert.equal(listRes.body.length, 3);
      assert.equal(listRes.body.some(u => u.isAlumni === true), true);
      assert.equal(listRes.body.some(u => u.isAlumni === false), true);

      // Missing email -> 400 Bad Request (Week 04 Model rule)
      const badCreate = await request(server, 'POST', '/api/users', { name: 'No Email User' });
      assert.equal(badCreate.status, 400);

      // Valid create -> 201 Created with id: 4
      const createRes = await request(server, 'POST', '/api/users', {
        name: 'Ada Lovelace',
        email: 'ada@iu.edu.tr',
        graduationYear: 2024,
        isAlumni: true
      });
      assert.equal(createRes.status, 201);
      assert.equal(createRes.body.id, 4);
      assert.equal(createRes.body.email, 'ada@iu.edu.tr');

      // Same email twice -> 409 Conflict (Week 05 item 9)
      const duplicateRes = await request(server, 'POST', '/api/users', {
        name: 'Ada Clone',
        email: 'ada@iu.edu.tr'
      });
      assert.equal(duplicateRes.status, 409);

      // PATCH /api/users/:id -> 200 OK; unknown id -> 404 with reason
      const patchRes = await request(server, 'PATCH', '/api/users/4', { company: 'Analytical Engine Ltd' });
      assert.equal(patchRes.status, 200);
      assert.equal(patchRes.body.company, 'Analytical Engine Ltd');
      assert.equal(patchRes.body.name, 'Ada Lovelace');

      const patchUnknown = await request(server, 'PATCH', '/api/users/999', { name: 'Ghost' });
      assert.equal(patchUnknown.status, 404);
      assert.equal(typeof patchUnknown.body.reason, 'string');

      // DELETE /api/users/:id -> 204 with no body; unknown id -> 404
      const delRes = await request(server, 'DELETE', '/api/users/4');
      assert.equal(delRes.status, 204);
      assert.equal(delRes.text, '');

      const delAgain = await request(server, 'DELETE', '/api/users/4');
      assert.equal(delAgain.status, 404);
      assert.equal(typeof delAgain.body.reason, 'string');

      // Create another user after deletion -> ID must be 5, NEVER reusing 4! (Week 03 trap)
      const nextCreate = await request(server, 'POST', '/api/users', {
        name: 'Alan Turing',
        email: 'alan@iu.edu.tr'
      });
      assert.equal(nextCreate.status, 201);
      assert.equal(nextCreate.body.id, 5);
    } finally {
      server.close();
    }
  });

  it('Week 04 Homework: Announcements CRUD and Web View routes', async () => {
    const server = app.listen(0);
    try {
      const listRes = await request(server, 'GET', '/api/announcements');
      assert.equal(listRes.status, 200);
      assert.equal(listRes.body.length, 3);

      const createRes = await request(server, 'POST', '/api/announcements', {
        title: 'Spring Career Panel',
        content: 'Meet MIS alumni working in cloud engineering.',
        category: 'Career'
      });
      assert.equal(createRes.status, 201);
      assert.equal(createRes.body.title, 'Spring Career Panel');

      const webUsers = await request(server, 'GET', '/users');
      assert.equal(webUsers.status, 200);
      assert.match(webUsers.text, /Alumni &amp; Users Directory/);

      const webAnnouncements = await request(server, 'GET', '/announcements');
      assert.equal(webAnnouncements.status, 200);
      assert.match(webAnnouncements.text, /Announcements &amp; Bulletins/);
    } finally {
      server.close();
    }
  });

  it('Week 06: Relational Data — Nested /api/users/:id/jobs, GET /api/users/:id includes jobs array, CASCADE delete, and /api/jobs/:id/applications (201, 409, 404)', async () => {
    const server = app.listen(0);
    try {
      // 1. GET /api/users/2 includes jobs array inside (One answer, two tables)
      const userWithJobs = await request(server, 'GET', '/api/users/2');
      assert.equal(userWithJobs.status, 200);
      assert.equal(Array.isArray(userWithJobs.body.jobs), true);
      assert.equal(userWithJobs.body.jobs.length, 2);

      // User without postings still comes back with jobs: [] (LEFT JOIN behavior)
      const userWithoutJobs = await request(server, 'GET', '/api/users/1');
      assert.equal(userWithoutJobs.status, 200);
      assert.deepEqual(userWithoutJobs.body.jobs, []);

      // 2. POST and GET /api/users/:id/jobs; unknown user answers 404
      const unknownUserJobs = await request(server, 'GET', '/api/users/999/jobs');
      assert.equal(unknownUserJobs.status, 404);
      assert.equal(typeof unknownUserJobs.body.reason, 'string');

      const unknownUserPostJob = await request(server, 'POST', '/api/users/999/jobs', {
        title: 'Ghost Role',
        company: 'Phantom Inc'
      });
      assert.equal(unknownUserPostJob.status, 404);
      assert.equal(typeof unknownUserPostJob.body.reason, 'string');

      const newJobRes = await request(server, 'POST', '/api/users/1/jobs', {
        title: 'Junior Developer',
        company: 'Acme'
      });
      assert.equal(newJobRes.status, 201);
      assert.equal(newJobRes.body.user_id, 1);
      assert.equal(newJobRes.body.title, 'Junior Developer');

      // 3. POST /api/jobs/:id/applications (201 first time, 409 second time, 404 for unknown job or user)
      const appCreated = await request(server, 'POST', '/api/jobs/2/applications', {
        userId: 1,
        coverNote: 'Applying for the first time'
      });
      assert.equal(appCreated.status, 201);

      // Applying a second time -> 409 Conflict!
      const appDuplicate = await request(server, 'POST', '/api/jobs/2/applications', {
        userId: 1,
        coverNote: 'Applying a second time'
      });
      assert.equal(appDuplicate.status, 409);

      // Unknown job -> 404 Not Found
      const appNoJob = await request(server, 'POST', '/api/jobs/999/applications', { userId: 1 });
      assert.equal(appNoJob.status, 404);

      // Unknown user -> 404 Not Found
      const appNoUser = await request(server, 'POST', '/api/jobs/2/applications', { userId: 999 });
      assert.equal(appNoUser.status, 404);

      // Two lists: applicants for job & applications by user
      const jobApplicants = await request(server, 'GET', '/api/jobs/2/applications');
      assert.equal(jobApplicants.status, 200);
      assert.equal(jobApplicants.body.length, 1);

      const userApps = await request(server, 'GET', '/api/users/1/applications');
      assert.equal(userApps.status, 200);
      assert.equal(userApps.body.length >= 2, true);

      // 4. Web page for one user with their postings (Week 06 item 8)
      const userProfilePage = await request(server, 'GET', '/users/2');
      assert.equal(userProfilePage.status, 200);
      assert.match(userProfilePage.text, /TechNova Cloud/);

      // 5. Delete Rule (ON DELETE CASCADE): deleting user 2 removes their job postings
      const delUser2 = await request(server, 'DELETE', '/api/users/2');
      assert.equal(delUser2.status, 204);
      const job1AfterCascade = await request(server, 'GET', '/api/jobs/1');
      assert.equal(job1AfterCascade.status, 404);
    } finally {
      server.close();
    }
  });

  it('Week 07: JobPosting Rules (title required & <=120 chars, company required, city & description optional), Logger Middleware, 404 Guardian & /404 Redirect, 5xx Guardian, and logs/error.logs', async () => {
    const server = app.listen(0);
    const capturedTerminalLogs = [];
    const origLog = console.log;
    console.log = (...args) => {
      capturedTerminalLogs.push(args.join(' '));
      origLog(...args);
    };

    try {
      // 1. JobPosting Rules (Task 1 & Task 2):
      // a) Missing title -> 400 Bad Request with reason
      const missingTitleRes = await request(server, 'POST', '/api/users/1/jobs', {
        company: 'TechNova Cloud'
      });
      assert.equal(missingTitleRes.status, 400);
      assert.match(missingTitleRes.body.reason, /title is required/i);

      // b) Title > 120 characters -> 400 Bad Request with reason
      const tooLongTitle = 'X'.repeat(121);
      const longTitleRes = await request(server, 'POST', '/api/users/1/jobs', {
        title: tooLongTitle,
        company: 'TechNova Cloud'
      });
      assert.equal(longTitleRes.status, 400);
      assert.match(longTitleRes.body.reason, /120 characters/i);

      // c) Title exactly 120 characters, company required, city & description omitted (optional) -> 201 Created
      const exact120Title = 'S'.repeat(120);
      const minimalJobRes = await request(server, 'POST', '/api/users/1/jobs', {
        title: exact120Title,
        company: 'TechNova Cloud'
      });
      assert.equal(minimalJobRes.status, 201);
      assert.equal(minimalJobRes.body.title.length, 120);
      assert.equal(minimalJobRes.body.city, null);
      assert.equal(minimalJobRes.body.description, null);

      // d) Missing company -> 400 Bad Request with reason
      const missingCompanyRes = await request(server, 'POST', '/api/users/1/jobs', {
        title: 'Backend Engineer'
      });
      assert.equal(missingCompanyRes.status, 400);
      assert.match(missingCompanyRes.body.reason, /company is required/i);

      // e) Providing optional city & description -> 201 Created
      const fullJobRes = await request(server, 'POST', '/api/users/1/jobs', {
        title: 'Platform Engineer',
        company: 'TechNova Cloud',
        city: 'Izmir',
        description: 'Build distributed cloud services.'
      });
      assert.equal(fullJobRes.status, 201);
      assert.equal(fullJobRes.body.city, 'Izmir');
      assert.equal(fullJobRes.body.description, 'Build distributed cloud services.');

      // 2. Malformed JSON syntax in Postman (Task 1 & Task 5) -> 400 Bad Request
      const badJsonRes = await request(
        server,
        'POST',
        '/api/users',
        '{"name": "Broken JSON", "email": ',
        { 'Content-Type': 'application/json' }
      );
      assert.equal(badJsonRes.status, 400);
      assert.match(badJsonRes.body.reason, /Malformed JSON/i);

      // 3. 404 Guardian Middleware on API routes (Task 4): returns 404 with diagnostic reason
      const api404Unknown = await request(server, 'GET', '/api/nonexistent-route');
      assert.equal(api404Unknown.status, 404);
      assert.equal(api404Unknown.body.status, 404);
      assert.equal(typeof api404Unknown.body.reason, 'string');
      assert.match(api404Unknown.body.reason, /does not exist/i);

      const api404MissingId = await request(server, 'DELETE', '/api/users');
      assert.equal(api404MissingId.status, 404);
      assert.match(api404MissingId.body.reason, /requires a target resource ID/i);

      const api404SingularTypo = await request(server, 'GET', '/api/user');
      assert.equal(api404SingularTypo.status, 404);
      assert.match(api404SingularTypo.body.reason, /\/api\/users/i);

      // 4. Generic /404 Page & Invalid Web Request Redirect (Task 7):
      const webInvalidRes = await request(
        server,
        'GET',
        '/this-web-page-does-not-exist',
        null,
        { Accept: 'text/html' }
      );
      assert.equal(webInvalidRes.status, 302);
      assert.match(webInvalidRes.headers.location, /^\/404\?path=/);

      const generic404Page = await request(
        server,
        'GET',
        webInvalidRes.headers.location,
        null,
        { Accept: 'text/html' }
      );
      assert.equal(generic404Page.status, 404);
      assert.match(generic404Page.text, /Page Not Found \(404\)/);
      assert.match(generic404Page.text, /\/this-web-page-does-not-exist/);

      // 5. 5xx Guardian Middleware (Task 5):
      const serverErrRes = await request(
        server,
        'GET',
        '/api/error-test?reason=Database+connection+timeout+simulation'
      );
      assert.equal(serverErrRes.status, 500);
      assert.equal(serverErrRes.body.status, 500);
      assert.equal(serverErrRes.body.error, 'Internal Server Error');
      assert.match(serverErrRes.body.reason, /Database connection timeout simulation/);
      assert.equal(serverErrRes.body.stack, undefined);

      // 6. Verify Terminal Logger Middleware Format (Task 3):
      // ex. row: `12:20:30 POST /api/users/1/jobs 201 json 18ms`
      const matchingLogRow = capturedTerminalLogs.find(line =>
        /^\d{2}:\d{2}:\d{2}\s+POST\s+\/api\/users\/1\/jobs\s+201\s+json\s+\d+ms$/.test(line)
      );
      assert.ok(matchingLogRow, 'Expected terminal logger to output `HH:MM:SS POST /api/users/1/jobs 201 json <duration>ms`');

      // 7. Verify Persistent Error Logs in `logs/error.logs` (Task 6):
      assert.equal(fs.existsSync(DEFAULT_LOG_FILE_PATH), true);
      const logFileContents = readErrorLogs();
      assert.match(logFileContents, /\[400_BAD_JSON\]/);
      assert.match(logFileContents, /\[404_GUARDIAN\]/);
      assert.match(logFileContents, /\[5XX_GUARDIAN\]/);
      assert.match(logFileContents, /Database connection timeout simulation/);
    } finally {
      console.log = origLog;
      server.close();
    }
  });

  it('Week 09: Authentication, Authorization (RBAC), Admin Panel, Dynamic Role Navigation & User-Specific Pages', async () => {
    const server = app.listen(0);
    try {
      // 1. Guest dynamic navigation & protected page redirects
      const guestHome = await request(server, 'GET', '/');
      assert.equal(guestHome.status, 200);
      assert.match(guestHome.text, /Sign In/);
      assert.match(guestHome.text, /Register/);
      assert.doesNotMatch(guestHome.text, /Admin Panel<\/a>/);

      const unauthDash = await request(server, 'GET', '/dashboard');
      assert.equal(unauthDash.status, 302);
      assert.match(unauthDash.headers.location, /^\/login/);

      const unauthMe = await request(server, 'GET', '/api/auth/me');
      assert.equal(unauthMe.status, 401);

      // 2. Register a new student (attempting admin self-escalation must be blocked)
      const regRes = await request(server, 'POST', '/api/auth/register', {
        name: 'Selin Demir',
        email: 'selin.demir@ogr.iu.edu.tr',
        password: 'Password123!',
        isAlumni: false,
        role: 'admin'
      });
      assert.equal(regRes.status, 201);
      assert.equal(regRes.body.user.role, 'student');
      assert.equal(regRes.body.user.passwordHash, undefined);
      const studentToken = regRes.body.token;
      assert.ok(studentToken);

      // 3. Authenticated student can access /api/auth/me and user-specific pages, sees student nav
      const meRes = await request(server, 'GET', '/api/auth/me', null, {
        Authorization: `Bearer ${studentToken}`
      });
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.user.email, 'selin.demir@ogr.iu.edu.tr');

      const studentDash = await request(server, 'GET', '/dashboard', null, {
        Authorization: `Bearer ${studentToken}`
      });
      assert.equal(studentDash.status, 200);
      assert.match(studentDash.text, /Welcome back, Selin Demir/);
      assert.match(studentDash.text, /Sign Out/);
      assert.doesNotMatch(studentDash.text, /class="nav-admin/);

      const studentProfile = await request(server, 'GET', '/profile', null, {
        Authorization: `Bearer ${studentToken}`
      });
      assert.equal(studentProfile.status, 200);

      const studentApps = await request(server, 'GET', '/my-applications', null, {
        Authorization: `Bearer ${studentToken}`
      });
      assert.equal(studentApps.status, 200);

      // 4. Student is forbidden (403) from Admin Panel & Admin API
      const studentAdminPage = await request(server, 'GET', '/admin', null, {
        Authorization: `Bearer ${studentToken}`
      });
      assert.equal(studentAdminPage.status, 403);

      const studentAdminApi = await request(server, 'GET', '/api/admin/overview', null, {
        Authorization: `Bearer ${studentToken}`
      });
      assert.equal(studentAdminApi.status, 403);

      // 5. Login as seeded Admin (Ege Gürkan Atalay) -> 200 & full Admin Panel access
      const badLogin = await request(server, 'POST', '/api/auth/login', {
        email: 'egegurkanatalay@ogr.iu.edu.tr',
        password: 'WrongPassword'
      });
      assert.equal(badLogin.status, 401);

      const adminLogin = await request(server, 'POST', '/api/auth/login', {
        email: 'egegurkanatalay@ogr.iu.edu.tr',
        password: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!'
      });
      assert.equal(adminLogin.status, 200);
      assert.equal(adminLogin.body.user.role, 'admin');
      const adminToken = adminLogin.body.token;

      const adminPage = await request(server, 'GET', '/admin', null, {
        Authorization: `Bearer ${adminToken}`
      });
      assert.equal(adminPage.status, 200);
      assert.match(adminPage.text, /Admin Control Panel/);
      assert.match(adminPage.text, /class="nav-admin/);

      // Admin promotes Selin Demir from student -> alumni via API
      const promoteRes = await request(
        server,
        'PATCH',
        `/api/admin/users/${regRes.body.user.id}/role`,
        { role: 'alumni' },
        { Authorization: `Bearer ${adminToken}` }
      );
      assert.equal(promoteRes.status, 200);
      assert.equal(promoteRes.body.role, 'alumni');

      // 6. Logout clears session cookie
      const logoutRes = await request(server, 'POST', '/api/auth/logout');
      assert.equal(logoutRes.status, 200);
    } finally {
      server.close();
    }
  });

  it('Week 10: Layered Architecture (Controller -> Service -> Provider), Mailtrap Admin Test, Register & Reset Password Emails, and External Services', async () => {
    const server = app.listen(0);
    try {
      // 1. Register triggers MailService -> MailtrapProvider welcome/verification email
      const regRes = await request(server, 'POST', '/api/auth/register', {
        name: 'Kerem Yilmaz',
        email: 'kerem.yilmaz@ogr.iu.edu.tr',
        password: 'OldPassword123!',
        isAlumni: false
      });
      assert.equal(regRes.status, 201);
      assert.ok(regRes.body.emailDelivery);
      assert.equal(regRes.body.emailDelivery.success, true);
      assert.equal(regRes.body.emailDelivery.provider, 'MailtrapProvider');

      // 2. Forgot Password triggers MailService -> MailtrapProvider reset email & Reset Password updates credentials
      const forgotRes = await request(server, 'POST', '/api/auth/forgot-password', {
        email: 'kerem.yilmaz@ogr.iu.edu.tr'
      });
      assert.equal(forgotRes.status, 200);
      assert.ok(forgotRes.body.emailDelivery);
      assert.equal(forgotRes.body.emailDelivery.success, true);
      assert.ok(forgotRes.body.resetToken);

      const resetRes = await request(server, 'POST', '/api/auth/reset-password', {
        token: forgotRes.body.resetToken,
        password: 'NewPassword456!'
      });
      assert.equal(resetRes.status, 200);

      // Verify old password fails and new password succeeds
      const oldLogin = await request(server, 'POST', '/api/auth/login', {
        email: 'kerem.yilmaz@ogr.iu.edu.tr',
        password: 'OldPassword123!'
      });
      assert.equal(oldLogin.status, 401);

      const newLogin = await request(server, 'POST', '/api/auth/login', {
        email: 'kerem.yilmaz@ogr.iu.edu.tr',
        password: 'NewPassword456!'
      });
      assert.equal(newLogin.status, 200);

      // 3. Admin Panel Mail Test (AdminController -> MailService -> MailtrapProvider)
      const adminLogin = await request(server, 'POST', '/api/auth/login', {
        email: 'egegurkanatalay@ogr.iu.edu.tr',
        password: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!'
      });
      const adminToken = adminLogin.body.token;

      const mailTestRes = await request(
        server,
        'POST',
        '/api/admin/mail-test',
        {
          to: 'egegurkanatalay@ogr.iu.edu.tr',
          subject: 'Admin Diagnostic Test',
          message: 'Verifying Mailtrap provider layer.'
        },
        { Authorization: `Bearer ${adminToken}` }
      );
      assert.equal(mailTestRes.status, 200);
      assert.equal(mailTestRes.body.flow, 'AdminController -> MailService -> MailtrapProvider');
      assert.equal(mailTestRes.body.delivery.success, true);

      // 4. Additional Integrated External Services (WeatherService -> OpenMeteoProvider & MediaService -> CloudinaryProvider)
      const servicesStatus = await request(server, 'GET', '/api/services/status');
      assert.equal(servicesStatus.status, 200);
      assert.equal(servicesStatus.body.architecture, 'Controller -> Service -> Provider');
      assert.ok(servicesStatus.body.services.mailing);
      assert.ok(servicesStatus.body.services.media);
      assert.ok(servicesStatus.body.services.campusWeather);

      const weatherRes = await request(server, 'GET', '/api/services/campus-weather');
      assert.equal(weatherRes.status, 200);
      assert.equal(weatherRes.body.flow, 'ApiServiceController -> WeatherService -> OpenMeteoProvider');
      assert.equal(typeof weatherRes.body.weather.temperatureC, 'number');
    } finally {
      server.close();
    }
  });

  it('Week 11: Production Readiness — /api/live, /api/health, Security Headers, brand.md, DESIGN.md & render.yaml Blueprint', async () => {
    const server = app.listen(0);
    try {
      const liveRes = await request(server, 'GET', '/api/live');
      assert.equal(liveRes.status, 200);
      assert.equal(liveRes.body.status, 'alive');
      assert.equal(liveRes.headers['x-content-type-options'], 'nosniff');
      assert.equal(liveRes.headers['x-frame-options'], 'SAMEORIGIN');
      assert.equal(liveRes.headers['x-powered-by'], undefined);

      const healthRes = await request(server, 'GET', '/api/health');
      assert.equal(healthRes.status, 200);
      assert.equal(healthRes.body.status, 'ok');
      assert.ok(healthRes.body.database);

      // Verify key documentation & deployment artifacts exist in repository root
      const path = require('node:path');
      const rootDir = path.join(__dirname, '..');
      assert.equal(fs.existsSync(path.join(rootDir, 'brand.md')), true);
      assert.equal(fs.existsSync(path.join(rootDir, 'DESIGN.md')), true);
      assert.equal(fs.existsSync(path.join(rootDir, 'render.yaml')), true);
      assert.equal(fs.existsSync(path.join(rootDir, 'scripts', 'bootstrap.js')), true);
      assert.equal(fs.existsSync(path.join(rootDir, '.github', 'workflows', 'ci.yml')), true);
    } finally {
      server.close();
    }
  });
});
