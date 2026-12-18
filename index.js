/**
 * Alumni Tracking System — Application Entry Point (index.js)
 * Built by Ege Gürkan Atalay (Department of MIS, Istanbul University)
 * Weeks 01–09
 */

const fs = require('fs');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');
const {
  loggerMiddleware,
  notFoundGuardian,
  serverErrorGuardian,
  attachUser
} = require('./middleware');

// Load .env if present
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Week 11: Production reverse-proxy & HTTP security hardening (Render / Coolify)
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// =============================================================================
// Week 07 Task 3: Logger Middleware (Mounted first to log every request & duration)
// =============================================================================
app.use(loggerMiddleware);

// Parse incoming JSON, URL-encoded forms, and signed/HTTP-only cookies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Week 09 Task 4: Auth Middleware (attaches req.user & res.locals.currentUser for dynamic nav)
app.use(attachUser);

// Serve static assets from public/ (index: false so GET / renders dynamic role-based HomeView)
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// Configure MVC View Engine for HTML templates
const UserView = require('./views/UserView');
const AnnouncementView = require('./views/AnnouncementView');
const JobPostingView = require('./views/JobPostingView');
const ApplicationView = require('./views/ApplicationView');
const NotFoundView = require('./views/NotFoundView');
const HomeView = require('./views/HomeView');

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'html');
app.engine('html', (filePath, options, callback) => {
  try {
    if (filePath.endsWith('users.html')) {
      return callback(null, UserView.renderUsers(options.users || [], options));
    }
    if (filePath.endsWith('userDetail.html')) {
      return callback(null, UserView.renderUserDetail(options.user || {}, options));
    }
    if (filePath.endsWith('userEdit.html')) {
      return callback(null, UserView.renderUserEdit(options.user || {}, options));
    }
    if (filePath.endsWith('announcements.html')) {
      return callback(null, AnnouncementView.renderAnnouncements(options.announcements || [], options));
    }
    if (filePath.endsWith('announcementDetail.html')) {
      return callback(null, AnnouncementView.renderAnnouncementDetail(options.announcement || {}, options));
    }
    if (filePath.endsWith('announcementEdit.html')) {
      return callback(null, AnnouncementView.renderAnnouncementEdit(options.announcement || {}, options));
    }
    if (filePath.endsWith('jobs.html')) {
      return callback(null, JobPostingView.renderJobs(options.jobs || [], options));
    }
    if (filePath.endsWith('jobDetail.html')) {
      return callback(null, JobPostingView.renderJobDetail(options.job || {}, options));
    }
    if (filePath.endsWith('jobEdit.html')) {
      return callback(null, JobPostingView.renderJobEdit(options.job || {}, options));
    }
    if (filePath.endsWith('applications.html')) {
      return callback(null, ApplicationView.renderApplications(options.applications || [], options));
    }
    if (filePath.endsWith('applicationDetail.html')) {
      return callback(null, ApplicationView.renderApplicationDetail(options.application || {}, options));
    }
    if (filePath.endsWith('404.html')) {
      return callback(null, NotFoundView.render404(options));
    }
    return fs.readFile(filePath, 'utf-8', callback);
  } catch (err) {
    return callback(err);
  }
});

// =============================================================================
// Week 03 Homework: Interactive Swagger UI at /api/swagger
// =============================================================================
app.use('/api/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/api/swagger.json', (req, res) => res.status(200).json(swaggerDocument));

// =============================================================================
// Week 03 & Week 11: Health & Liveness Probes (/api/health, /api/live)
// =============================================================================
const { checkDatabaseConnection } = require('./models/db');

app.get(['/api/live', '/live'], (req, res) => {
  res.status(200).json({
    status: 'alive',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get(['/api/health', '/health'], async (req, res) => {
  const database = await checkDatabaseConnection();
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database,
    timestamp: new Date().toISOString()
  });
});

// =============================================================================
// Week 07 Task 5 & Task 7: Generic 404 Page & 5xx Diagnostic Probe
// =============================================================================
app.get(['/404', '/404.html'], (req, res) => {
  const requestedPath = req.query.path || req.query.from || '/404';
  const reason =
    req.query.reason ||
    'The requested page or resource could not be found on the Alumni Tracking System.';
  res.locals.errorReason = reason;
  res.locals.errorLoggedToFile = true;

  return res.status(404).render('404.html', {
    requestedPath,
    reason,
    method: req.query.method || 'GET',
    currentUser: req.user
  });
});

app.get(['/api/error-test', '/error-test'], (req, res, next) => {
  const simulatedError = new Error('Simulated unexpected server failure to verify the 5xx Guardian Middleware.');
  simulatedError.statusCode = Number(req.query.status) >= 500 && Number(req.query.status) <= 599
    ? Number(req.query.status)
    : 500;
  simulatedError.reason =
    req.query.reason ||
    'Simulated unexpected internal server failure caught by the 5xx Guardian Middleware.';
  return next(simulatedError);
});

// =============================================================================
// Week 02, 08 & 09: Home & About Pages (Dynamic Role-Based Navigation)
// =============================================================================
const { User, Announcement, JobPosting, Application } = require('./models');

app.get('/', async (req, res, next) => {
  try {
    const [users, jobs, announcements, applications] = await Promise.all([
      User.findAll(),
      JobPosting.findAll(),
      Announcement.findAll(),
      Application.findAll()
    ]);

    return res.status(200).send(
      HomeView.renderHome({
        currentUser: req.user,
        success: req.query.success,
        error: req.query.error,
        stats: {
          userCount: users.length,
          jobCount: jobs.length,
          announcementCount: announcements.length,
          applicationCount: applications.length
        }
      })
    );
  } catch (err) {
    return next(err);
  }
});

app.get('/about', (req, res) => {
  return res.status(200).send(
    HomeView.renderAbout({ currentUser: req.user })
  );
});

// Week 02 Utility Routes
app.get('/hello', (req, res) => {
  res.status(200).send('Hello, World!');
});

app.get('/hello/:name', (req, res) => {
  const { name } = req.params;
  res.status(200).send(`Hello, ${name}!`);
});

app.get('/sum/:a/:b', (req, res) => {
  const numA = Number(req.params.a);
  const numB = Number(req.params.b);

  if (req.params.a.trim() === '' || req.params.b.trim() === '' || isNaN(numA) || isNaN(numB)) {
    const reason = `Both path segments must be valid numbers (received a='${req.params.a}', b='${req.params.b}').`;
    res.locals.errorReason = reason;
    return res.status(400).json({
      error: 'Both path segments must be valid numbers (e.g. /sum/3/4).',
      reason
    });
  }

  const sum = numA + numB;
  return res.status(200).send(String(sum));
});

// =============================================================================
// Week 09: Authentication, Authorization (RBAC), Admin Panel & Member Routes
// =============================================================================
const authRoutes = require('./routes/auth');
const apiAuthRoutes = require('./routes/apiAuth');
const adminRoutes = require('./routes/admin');
const apiAdminRoutes = require('./routes/apiAdmin');
const memberRoutes = require('./routes/member');
const apiServiceRoutes = require('./routes/apiService');

app.use('/', authRoutes);
app.use('/api/auth', apiAuthRoutes);
app.use('/admin', adminRoutes);
app.use('/api/admin', apiAdminRoutes);
app.use('/api/services', apiServiceRoutes);
app.use('/', memberRoutes);

// =============================================================================
// Week 04–06 MVC Routes (API & Web View Controllers)
// =============================================================================
const apiUserRoutes = require('./routes/apiUser');
const userRoutes = require('./routes/user');
const apiAnnouncementRoutes = require('./routes/apiAnnouncement');
const announcementRoutes = require('./routes/announcement');
const apiJobPostingRoutes = require('./routes/apiJobPosting');
const jobPostingRoutes = require('./routes/jobPosting');
const apiApplicationRoutes = require('./routes/apiApplication');
const applicationRoutes = require('./routes/application');

app.use('/api/users', apiUserRoutes);
app.use('/users', userRoutes);
app.use('/api/announcements', apiAnnouncementRoutes);
app.use('/announcements', announcementRoutes);
app.use('/api/jobs', apiJobPostingRoutes);
app.use('/jobs', jobPostingRoutes);
app.use('/api/applications', apiApplicationRoutes);
app.use('/applications', applicationRoutes);

// =============================================================================
// Week 07 Task 4 & Task 5: Guardian Middlewares (Mounted after all routes)
// =============================================================================
app.use(notFoundGuardian);
app.use(serverErrorGuardian);

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(`Alumni Tracking System running on http://${HOST}:${PORT}`);
    console.log(`Swagger UI available at http://localhost:${PORT}/api/swagger`);
  });
}

module.exports = app;
