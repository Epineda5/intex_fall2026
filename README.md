Solomon Rise & Care Association (SRCA)

BYU Information Systems — Fall 2026 INTEX

1. Project Overview
Solomon Rise & Care Association (SRCA) is a nonprofit charitable organization established in 2025 that serves communities throughout the Solomon Islands. SRCA focuses on three primary pillars:
- Education
- Basic human needs, including clean water and shelter
- Job creation and sustainable local businesses
This project provides SRCA with an integrated digital platform designed to establish its online presence, attract donors and partners, manage organizational relationships, and collect measurable results from field operations.

The system consists of three interconnected components:
1. A public-facing website for donors, universities, businesses, and community partners.
2. A secure administrative portal for managing organizational operations, inquiries, website content, and field results.
3. A mobile field application designed to support staff working in areas with limited or unreliable internet connectivity.
The solution emphasizes accessibility, security, maintainability, organizational transparency, and long-term sustainability.
2. Technology Stack
Frontend
- HTML5
- CSS3
- JavaScript
- Embedded JavaScript Templates (EJS)
- Responsive web design
- Progressive Web App (PWA) technologies
- IndexedDB
- Service workers
Backend
- Node.js
- Express.js
- Knex.js
- PostgreSQL
- Express Session
- Connect PG Simple
Security
- bcrypt password hashing
- Time-based one-time password (TOTP) authentication
- Authenticator application integration
- AES-256-GCM encryption for MFA secrets
- Role-based access control
- Session-based authentication
- Request rate limiting
- CSRF protection on selected forms
- Environment-based credential management
External Services
- Google Gemini API
- Nodemailer and SMTP email services
- AWS Relational Database Service (RDS)
- AWS Elastic Beanstalk (deployment target)
Development and Project Management
- Git
- GitHub
- Visual Studio Code
- Trello
- Figma and FigJam
- Scrum methodology
3. Public Website
The public website establishes SRCA's digital presence and provides visitors with information about its mission, operations, and opportunities for involvement.
Public Website Features
- Homepage with organizational mission and impact information
- About page
- Education pillar page
- Basic human needs pillar page
- Job creation pillar page
- Impact map
- Business profiles
- Accountability and governance information
- Donor involvement opportunities
- University partnership opportunities
- Business partnership opportunities
- University project board
- Public stories
- Contact and inquiry form
- Privacy policy
- Staff login access
- Responsive navigation
Dynamic Impact Reporting
The public impact calculation utility (utils/impact-stats.js) combines organizational baselines with adjustments from approved field entries. Pending and rejected entries are excluded from the adjustments, as are demonstration projects. Reporting dates provide context for the figures. Verify that every public metric and map view uses the appropriate approved data before launch.
Public Inquiry Form
The inquiry form allows potential donors, funders, universities, businesses, volunteers, and other interested individuals to contact SRCA.

Submitted information is stored in the PostgreSQL database and made available through the administrative CRM.

The inquiry system includes:
- Contact information collection
- Inquiry classification fields
- Country and state information
- Organizational information
- Pillars of interest
- Types of support
- Contact consent
- Newsletter preferences
- Source page tracking
- Server-side input validation
- Spam protection
- Request rate limiting
- Duplicate contact detection using email addresses
- Email acknowledgment functionality
Repeat submissions can be associated with existing contact records instead of creating unnecessary duplicate contacts.
4. Administrative Portal
The administrative portal provides authorized SRCA staff with centralized access to organizational information and management tools.
Administrative Dashboard
The dashboard provides meaningful organizational metrics and operational information, including:
- Contact and inquiry information
- Inquiry status summaries
- Recent inquiries
- Filtering capabilities
- Organizational activity
- Field review information
The dashboard retrieves information from the database to support informed decision-making.
Customer Relationship Management (CRM)
The CRM provides staff with tools to manage relationships with donors, partners, universities, volunteers, and other contacts.

Implemented capabilities include:
- Creating and viewing contacts
- Updating contact information
- Creating inquiries associated with contacts
- Managing inquiry statuses
- Assigning staff owners
- Recording staff notes
- Filtering inquiries
- Identifying overdue inquiries
- Viewing communication history
- Preparing and sending email replies
- Exporting CRM information to CSV
- Preventing duplicate contact records
CSV exports are restricted to users with administrative permissions.

The CRM helps SRCA maintain organized relationships and reduces the likelihood that important inquiries are overlooked.
Website Content Management
Authorized staff can manage supported public website content without directly modifying application source code.

Content management capabilities include:
- Creating content records
- Editing website content
- Saving drafts
- Publishing content
- Previewing changes
- Maintaining version history
- Restoring previous content versions
This reduces SRCA's dependence on software developers for routine website updates.
Stories and Consent Management
The administrative portal provides functionality for managing stories and associated consent records.

Capabilities include:
- Creating and editing stories
- Recording consent information
- Updating consent records
- Recording guardian authorization where applicable
- Withdrawing consent
- Managing photo consent associations
- Controlling the availability of public stories
Staff must obtain appropriate consent before publishing identifiable photographs or stories, particularly when children are involved.
University Project Management
The university management system supports collaboration between SRCA and university student teams.

Capabilities include:
- Creating university projects
- Editing project information
- Viewing applications
- Managing application statuses
- Creating and editing evaluation rubrics
- Scoring applications
- Creating project milestones
- Updating milestone information
The system provides a foundation for managing university partnerships, project evaluations, and milestone-based progress tracking.

Actual funding disbursement remains an organizational responsibility and is not processed automatically by the application.
Field Entry Reviews
Authorized staff can review submitted field records, project information, activity types, metrics, GPS coordinates, photographs, notes and consent information, and approve or reject entries. Approved adjustments contribute to supported public impact statistics. Pending and rejected entries do not contribute to those calculations. Staff should verify accuracy and consent before approving information for public use.
Staff Management
Administrators can manage staff accounts and access permissions.

Staff management includes:
- Creating staff accounts
- Updating staff information
- Assigning roles
- Managing account activation
- Reviewing recorded administrative activity
Audit Logging
The application records supported administrative actions in the database.

Audit records help SRCA identify changes made within the system and maintain organizational accountability.

Administrators can access the audit log through the administrative portal.
5. Authentication and Authorization
The application uses database-backed authentication rather than temporary hardcoded demonstration credentials.
Staff Login Process
1. Staff navigate to the Staff Login page.
2. Staff enter their registered email address and password.
3. The application validates the account against the PostgreSQL database.
4. Passwords are verified using bcrypt.
5. Staff complete multi-factor authentication.
6. An authenticated session is established.
7. Staff are granted access according to their assigned role.
Multi-Factor Authentication
The application uses time-based one-time passwords compatible with authenticator applications such as Google Authenticator.

During initial enrollment, eligible staff are presented with a QR code that can be scanned using an authenticator application.

Staff then enter a six-digit verification code to complete authentication.

MFA secrets are encrypted using AES-256-GCM before storage.
User Roles
Administrator
Administrators have the highest level of application access.

Responsibilities include:
- Managing staff accounts
- Managing contacts and inquiries
- Publishing website content
- Reviewing field submissions
- Managing university projects
- Exporting CRM information
- Reviewing audit logs
- Managing supported organizational records
Editor
Editors can perform authorized operational and content management tasks.

Responsibilities include:
- Managing contacts and inquiries
- Editing and publishing supported content
- Reviewing field submissions
- Managing supported university project information
- Using AI-assisted administrative tools
Editors do not have access to administrator-only staff management, audit log, or CRM export functions.
Viewer
Viewers have restricted access to administrative information.

Viewer accounts are intended for staff who need to review organizational information without performing privileged administrative changes.
Session Management
Authentication sessions are stored in PostgreSQL using Connect PG Simple.

Session security includes:
- HTTP-only cookies
- Secure cookies in production
- SameSite cookie protection
- Eight-hour session expiration
- Session regeneration during authentication
- Session destruction during logout
- Database-backed session storage
6. Mobile Field Application
The field application supports staff working with unreliable connectivity through an offline-first recording and synchronization workflow.
Implemented capabilities
- Authenticated field access, project selection and multiple activity types.
- Project visits, people served, business metrics, notes and stories.
- GPS capture, up to three compressed JPEG photographs per entry, and applicable photo, story and guardian consent.
- IndexedDB storage, account-specific queues, automatic synchronization attempts and manual synchronization.
- Permanent PostgreSQL storage of synchronized photographs and consent records.
- Unique entry identifiers, duplicate prevention and conflict detection.
- Previous submission details and administrative review.
Offline access and synchronization
After an initial authenticated online visit and successful caching, the service worker can serve the cached offline recording interface. An offline fallback page is available if that interface is not cached. Entries and photographs are stored locally until connectivity and an authenticated session are available.

Synchronization checks server capabilities, obtains current authentication and CSRF information, submits pending records and photographs, and confirms storage before removing successful entries from the queue. Failed entries remain available for retry. Photo and consent records are saved using database transactions. The backend validates photo format, size and consent.
Conflict handling
Conflicting records are preserved rather than silently overwritten. The queue displays available local and server information and directs staff to review the conflict. Full user-facing selection and resolution of competing versions remains incomplete.
Progressive Web App
The manifest, service worker, cached assets and offline recording interface support mobile use and installation on compatible devices. Installation and offline reopening should be tested on representative low-cost Android devices.
Remaining limitations and verification
- Complete user-facing conflict resolution.
- Fully resumable background photo uploads (retrying a complete entry is not the same as resuming an interrupted upload).
- Verify offline reopening and installation on representative devices.
- Run and document the required ten-entry airplane mode test with photographs, checking that no records or photos are lost or duplicated.
Photo synchronization is implemented in the current source; successful production operation still depends on applying the required database migrations and testing the deployed application.
7. Artificial Intelligence Integration
The application integrates Google's Gemini API to assist SRCA staff with repetitive administrative tasks.

The configured model in the current implementation is gemini-3.5-flash-lite.

AI is used as an administrative assistant rather than an autonomous decision-maker.
Inquiry Triage
The AI assistant can analyze inquiry information and recommend:
- Contact type
- Inquiry category
- Classification reasoning
- Recommended next steps
Staff retain responsibility for reviewing classifications and making final decisions.
Draft Replies
The AI assistant can generate professional draft responses to inquiries.

Generated responses are intended for staff review and editing.

AI-generated responses are not automatically sent to external recipients.
Donor Updates
The application can generate draft donor updates using approved project metrics.

The AI is instructed to:
- Use supplied organizational results
- Avoid inventing statistics
- Avoid making unsupported claims
- Avoid inventing beneficiaries or financial information
- Distinguish recorded attendance from unique individuals
- Avoid making unauthorized commitments
Staff must review generated content before using it externally.
AI Privacy
The application requires staff to confirm that submitted AI input has been anonymized.

Basic checks are implemented to identify potential email addresses and telephone numbers.

These checks do not guarantee that all personal information has been removed. Staff remain responsible for ensuring that beneficiary information, sensitive organizational information, and unauthorized photographs are not submitted to external AI services.
AI Service Failure
If the Gemini service is unavailable, staff should continue processing inquiries and preparing communications manually.

AI functionality is intended to supplement existing workflows rather than replace them.
AI Accuracy Evaluation
The AI inquiry classification feature was evaluated using 30 realistic inquiries.

Evaluation results:
Metric	Result
Total test inquiries	30
Correct classifications	29
Incorrect classifications	1
API errors	0
Classification accuracy	96.67%


The evaluation measures inquiry type and category classification accuracy.

These results do not establish the accuracy of every AI-generated response or donor update.

Evaluation files are located in:
tests/ai-evaluation.js
tests/ai-evaluation-results.json
To rerun the evaluation after configuring the Gemini API key:
node tests/ai-evaluation.js
AI Operating Costs

The estimated monthly AI operating budget is $0–5 USD, assuming low to moderate inquiry volume, short text-based requests, and occasional donor update generation.

Actual costs depend on the Gemini model used, request volume, input and output token consumption, and current API pricing.

SRCA should monitor API usage regularly and configure spending limits or billing alerts where available.

This estimate is a preliminary planning allowance rather than a verified production cost. AI usage should be reviewed after the first month of operation to establish a more accurate monthly budget.

Final monthly cost estimates should be calculated using actual deployment assumptions and current Gemini API pricing.
8. Database Architecture
The application uses PostgreSQL as its primary relational database.

The database uses the src schema and includes primary keys, foreign keys, relational constraints, and supporting indexes.

Knex.js provides the application with database query and transaction functionality.
Primary Database Tables
Organizational Data
- pillars
- locations
- projects
- businesses
- metric_types
- impact_baselines
Staff and Security
- roles
- staff_users
- staff_sessions
- audit_logs
Field Operations
- field_entries
- metric_values
- photos
- consents
- photo_consents
CRM
- contacts
- inquiries
- inquiry_messages
- notifications
Content Management
- content_pages
- content_versions
- content_photos
- content_consents
University Partnerships
- university_projects
- applications
- milestones
- rubric_criteria
- application_scores
AI-Assisted Content
- donor_updates
Database Design
The database separates organizational information into related tables to reduce unnecessary duplication and improve data integrity.

The design uses:
- Surrogate identifiers
- Primary keys
- Foreign keys
- Unique constraints
- Relational associations
- Transactional operations
- UUID identifiers where appropriate
- Database-backed session storage
The final database normalization spreadsheet and Entity Relationship Diagram should accompany the project submission and reflect the current database implementation, including migrations.
Database Files
database/consent-migration.sql
database/contact-email-migration.sql
database/donor-updates-migration.sql
database/field-upload-migration.sql
database/impact-adjustment-migration.sql
database/impact-baseline-migration.sql
database/mfa-migration.sql
database/public-inquiry-migration.sql
database/schema.sql
database/seed.sql
database/session-migration.sql
The schema establishes the foundational database structure. Migrations extend it with authentication, field uploads, impact baselines and impact adjustments, among other features. Review migration dependencies and existing database state before applying them. Demonstration seed records are not verified organizational results.
9. System Architecture
The application follows a client-server architecture.
Application Layers
1. Presentation layer: EJS templates, HTML, CSS, and browser JavaScript.
2. Application layer: Node.js and Express routes.
3. Authentication layer: session management, MFA, and role-based middleware.
4. Data access layer: Knex.js.
5. Database layer: PostgreSQL.
6. External services: Gemini API and SMTP email services.
7. Offline storage layer: IndexedDB and service worker caching.
General System Flow
Public Visitors / SRCA Staff / Field Staff
                   |
                   v
             Web Browser
                   |
                   v
          Node.js / Express
                   |
          Authentication
          and Authorization
                   |
                   v
                Knex.js
                   |
                   v
             PostgreSQL

Express Application
       |
       +---- Google Gemini API
       |
       +---- SMTP Email Service

Field Application
       |
       +---- IndexedDB Offline Storage
       |
       +---- Synchronization Queue
       |
       +---- Express Backend
Production Deployment Architecture
The intended production architecture uses AWS Elastic Beanstalk and Amazon RDS.
Public Internet
       |
       v
   Custom DNS
       |
       v
 HTTPS Load Balancer
       |
       v
 Elastic Beanstalk
   EC2 Instances
       |
       v
 PostgreSQL RDS
The production infrastructure should support multiple Availability Zones, restricted database access, HTTPS communication, secure credential management, and application health monitoring.

The final AWS architecture diagram and infrastructure handoff document must reflect the actual deployed environment rather than only this intended architecture.
10. Repository Structure
intex_fall2026/
|
|-- config/
|   |-- db.js
|   |-- rds-global-bundle.pem
|   |-- website-content.js
|
|-- database/
|   |-- schema.sql
|   |-- seed.sql
|   |-- migration SQL files
|
|-- middleware/
|   |-- auth.js
|
|-- public/
|   |-- css/
|   |-- images/
|   |-- js/
|   |-- vendor/
|   |-- field/
|       |-- field.js
|       |-- field.css
|       |-- offline-db.js
|       |-- sync.js
|       |-- service-worker.js
|       |-- manifest.json
|       |-- pwa.js
|
|-- routes/
|   |-- public.js
|   |-- auth.js
|   |-- admin.js
|   |-- field.js
|
|-- scripts/
|   |-- expand-website-editor.js
|
|-- tests/
|   |-- ai-evaluation.js
|   |-- ai-evaluation-results.json
|
|-- utils/
|   |-- email.js
|   |-- gemini.js
|   |-- mfa.js
|   |-- public-stories.js
|   |-- website-content.js
|
|-- views/
|   |-- admin/
|   |-- field/
|   |-- public/
|   |-- partials/
|
|-- index.js
|-- package.json
|-- package-lock.json
|-- .env.example
|-- .gitignore
|-- README.md
Important Application Files
File	Responsibility
index.js	Application initialization, middleware, sessions, and route registration
config/db.js	PostgreSQL connection configuration
routes/public.js	Public pages and inquiry submissions
routes/auth.js	Staff login and MFA
routes/admin.js	Administrative operations
routes/field.js	Field application and synchronization endpoints
middleware/auth.js	Authentication and role authorization
utils/gemini.js	Gemini API integration
utils/email.js	Email delivery
utils/mfa.js	MFA secret encryption and decryption
public/field/offline-db.js	Local offline database
public/field/sync.js	Field entry synchronization
public/field/service-worker.js	Static resource caching


Additional current files:
File	Responsibility
utils/impact-stats.js	Calculates impact baselines and approved adjustments
utils/field-upload.js	Validates and saves field photos and consent
public/field/offline-access.js	Prepares offline recording access
public/field/queue-details.js	Displays queued entry details
public/field/project-filter.js	Supports project filtering
public/field/entry-types.js	Handles field activity form behavior
public/field/offline.html	Offline fallback page


11. Local Installation and Setup
Prerequisites
Before running the application, install or obtain access to:
- A supported Node.js version compatible with the project dependencies
- npm
- Git
- PostgreSQL 13 or newer, or an accessible PostgreSQL RDS instance
- A configured PostgreSQL database
- Valid application environment variables
- An active staff account for administrative access
- A Gemini API key for AI functionality
- SMTP credentials for live email delivery
Step 1: Open the Repository
Clone the team's GitHub repository or open an existing local copy.

Navigate to the project directory:
cd intex_fall2026
Step 2: Install Dependencies
Run:
npm install
For reproducible installations using the existing lock file, use:
npm ci
Step 3: Configure Environment Variables
Create a .env file in the project root.

Example configuration:
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=src_app
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_SSL=false

SESSION_SECRET=your_secure_session_secret
MFA_ENCRYPTION_KEY=your_64_character_hex_key

GEMINI_API_KEY=your_gemini_api_key

EMAIL_MODE=test
EMAIL_FROM=notifications@example.org
STAFF_NOTIFICATION_EMAIL=staff@example.org
For AWS RDS connections requiring certificate verification:
DB_SSL=true
DB_SSL_SERVERNAME=your_rds_endpoint
For live email delivery:
EMAIL_MODE=live
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASSWORD=your_smtp_password
EMAIL_FROM=your_verified_sender_address
Replace all placeholder values with the appropriate configuration.

Never commit real credentials, API keys, encryption keys, or passwords to GitHub.
Generating Security Keys
A secure random session secret can be generated using:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
Run the command separately to generate a unique MFA encryption key.

The MFA encryption key must contain exactly 64 hexadecimal characters.

Store these keys securely and retain them across application deployments.

Changing the MFA encryption key without migrating existing encrypted secrets may prevent staff from authenticating.
Step 4: Configure PostgreSQL
For a new local database, create a database named src_app or use the database name specified in the environment configuration.

Execute database/schema.sql against the new database.

Example:
psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/schema.sql
Apply the required migration files after reviewing their compatibility with the existing schema:
psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/consent-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/contact-email-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/donor-updates-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/public-inquiry-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/session-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/impact-adjustment-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/impact-baseline-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/field-upload-migration.sql

psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/mfa-migration.sql
The commands above are a migration inventory, not a verified clean-install sequence. Review dependencies and existing schema changes before execution; test against a disposable database first.

Optional demonstration data can be installed using:
psql -U postgres -d src_app -v ON_ERROR_STOP=1 -f database/seed.sql
The seed script should only be executed against an appropriate demonstration database.

Do not rerun the foundational schema script against an existing production database.

The seed staff account is intentionally inactive and cannot be used as a working administrator login.

An authorized database administrator must provision the initial active administrator account with the correct role and a bcrypt-hashed password before staff login is available.

Additional staff accounts can subsequently be managed through the administrative portal.
Step 5: Start the Application
Run the development server:
npm run dev
Alternatively:
npm start
The development server is available at:

http://localhost:3000
Application URLs
Page	Local URL
Public website	http://localhost:3000
Contact form	http://localhost:3000/contact
Staff login	http://localhost:3000/staff-login
Admin dashboard	http://localhost:3000/admin
CRM	http://localhost:3000/admin/crm
Field application	http://localhost:3000/field
Field reviews	http://localhost:3000/admin/field-reviews
Content management	http://localhost:3000/admin/content
University management	http://localhost:3000/admin/university
AI assistant	http://localhost:3000/admin/ai-assistant
Staff management	http://localhost:3000/admin/staff
Audit log	http://localhost:3000/admin/audit-log


Administrative and field application routes require authentication. Some routes additionally require specific roles.
12. Email Configuration
The application uses Nodemailer to support email communication.

Email functionality includes:
- Inquiry acknowledgment emails
- Staff inquiry notifications
- Staff-generated replies
Test Mode
Set:
EMAIL_MODE=test
Test mode uses a Nodemailer test account and provides message preview links in the application console.

Test messages are not intended for delivery to actual external recipients.
Live Mode
Set:
EMAIL_MODE=live
Configure the SMTP host, port, username, password, and verified sender address.

Before production launch, SRCA should configure:
- SPF
- DKIM
- DMARC
- A verified organizational sending domain
The current inquiry notification implementation supports a configured staff notification address. Individual assigned-owner notifications should be verified before production handoff.
13. Security and Threat Model
The application incorporates security controls intended to protect organizational information and restrict unauthorized access.
Implemented Security Controls
- Database-backed authentication
- bcrypt password hashing
- Multi-factor authentication
- Encrypted MFA secrets
- Role-based authorization
- Protected administrative routes
- Database-backed sessions
- Secure production session cookies
- Session expiration
- Login rate limiting
- Public inquiry rate limiting
- Honeypot spam protection
- Selected CSRF protections
- Server-side validation
- Parameterized database operations through Knex
- Audit logging
- Consent management
- Environment-based secret configuration
- Optional verified TLS connections to PostgreSQL
Threat Model
Potential Threat	Mitigation
Unauthorized staff access	Password authentication, MFA, and role checks
Password guessing	Login rate limiting and password hashing
Spam submissions	Honeypot protection and request rate limiting
Unauthorized administrative changes	Role-based authorization
SQL injection	Parameterized queries and input validation
Session theft	HTTP-only cookies, expiration, and production HTTPS
Duplicate field submissions	Client-generated identifiers and database checks
Unauthorized publication	Review workflows and consent management
Exposure of credentials	Environment variables and production secret management
AI disclosure of personal information	Anonymization requirements and staff review
Loss of organizational data	Planned automated backups and restore procedures
Unreliable connectivity	Offline storage and synchronization queues


Security controls reduce risk but do not eliminate it. Production deployment should include additional security testing, dependency reviews, and verification of authorization across all sensitive routes.
14. Privacy and Consent
SRCA should collect only information necessary to perform its organizational activities.

Privacy considerations include:
- Contact consent
- Newsletter preferences
- Controlled staff access
- Appropriate storage of organizational records
- Consent for public stories and photographs
- Guardian authorization for photographs involving children
- Withdrawal of consent
- Human review of AI-generated content
- Avoidance of unnecessary personal information in external AI requests
Staff must ensure that information is accurate, appropriately authorized, and suitable for publication.

The public website includes a privacy policy page.

The policy should be reviewed and approved by SRCA before production launch.
15. Accessibility and Low-Bandwidth Design
The application is designed with consideration for users in the Solomon Islands who may rely on inexpensive mobile devices and unreliable internet connections.

Design considerations include:
- Responsive layouts
- Mobile-friendly navigation
- Readable content
- Form labels
- Limited reliance on video
- Offline field entry storage
- Static resource caching
- Photo compression within the field application
- Lightweight browser-based interactions
Performance and Accessibility Targets
The assignment establishes the following targets:
- Mobile-first design
- Less than 1 MB on first load for pages used in-country
- Main content readable within five seconds on throttled slow 3G
- WCAG 2.2 AA accessibility
- Automatic image resizing and compression
- Keyboard-accessible navigation
These targets require additional measurement and validation before full compliance can be claimed.

Public image optimization, accessibility auditing, and slow-network testing remain part of final quality assurance.
16. AWS Deployment
The production solution is intended to be hosted using AWS Elastic Beanstalk with a PostgreSQL RDS database.
Deployment Requirements
- A dedicated VPC with a CIDR range that does not overlap 10.10.0.0/16
- Appropriate public and private subnet configuration
- Multiple Availability Zones
- Load-balanced Elastic Beanstalk environment
- PostgreSQL RDS database
- Restricted security group rules
- Custom DNS hostname
- HTTPS certificate
- HTTP-to-HTTPS redirection
- AWS Secrets Manager integration
- Application health monitoring
- Automated database backups
Production Environment Variables
Production configuration must include:
- NODE_ENV=production
- Database connection settings
- Database TLS configuration
- SESSION_SECRET
- MFA_ENCRYPTION_KEY
- GEMINI_API_KEY
- Email configuration
Database credentials should be stored in AWS Secrets Manager and exposed to the application through the required Elastic Beanstalk environment properties.

Production secrets must not be packaged inside the application deployment bundle.
Network Security
The intended network design allows public users to access the application through the load balancer.

Application instances communicate with the PostgreSQL database through controlled security group rules.

The database should not be unnecessarily exposed to the public internet.

The final deployment configuration must be verified against the actual AWS environment.
Deployment Status
The final production URL, VPC configuration, load balancer configuration, HTTPS settings, Secrets Manager integration, and backup settings must be documented in the separate IS 404 infrastructure handoff deliverable.
17. Reliability and Scalability
Reliability Features
- Persistent PostgreSQL storage
- Database-backed authentication sessions
- Transactional database operations
- Unique identifiers and relational constraints
- Offline field entry storage
- Synchronization retry capabilities
- Duplicate submission prevention
- Content version history
- Manual alternatives to AI-assisted workflows
Scalability Considerations
- Separation of presentation, application, and database layers
- Connection pooling through Knex
- Persistent sessions shared through PostgreSQL
- Load-balanced AWS deployment architecture
- Support for additional application instances
- Database capacity adjustments through AWS RDS
Production scalability depends on the final AWS configuration, database capacity, application performance, and workload.
Backup and Recovery
Before production launch, SRCA should configure automated daily database backups.

The recovery procedure should include:
1. Identify an appropriate database backup or snapshot.
2. Restore the backup into an isolated database instance.
3. Verify database tables and important organizational records.
4. Test application connectivity against the restored database.
5. Confirm authentication and essential administrative workflows.
6. Document the recovery results.
A successful restore test must be completed and recorded before backup recovery is considered verified.
18. Administrative User Guide
Managing an Inquiry
1. Log in through the Staff Login page.
2. Complete multi-factor authentication.
3. Open the CRM.
4. Locate the relevant inquiry or contact.
5. Review the submitted information.
6. Assign an appropriate staff owner.
7. Update the inquiry status.
8. Record notes or prepare a response.
9. Save the changes.
Publishing Website Content
1. Log in using an administrator or editor account.
2. Open Content Management.
3. Select the appropriate page.
4. Make the required changes.
5. Save a draft or preview the changes where supported.
6. Verify the information and any necessary consent.
7. Publish the approved content.
8. Confirm the changes on the public website.
Reviewing a Field Entry
1. Open Field Reviews.
2. Select the submitted field entry.
3. Review the project, metrics, and supporting information.
4. Verify accuracy and applicable consent.
5. Approve or reject the entry.
6. Record any necessary review notes.
Exporting CRM Information
1. Log in using an administrator account.
2. Open the CRM.
3. Apply the appropriate filters.
4. Select the CSV export option.
5. Store the exported file securely.
Exported information may contain personal contact details and must be handled appropriately.
Using the AI Assistant
1. Open the AI Assistant.
2. Select inquiry triage, draft reply, or donor update generation.
3. Provide the necessary anonymized information.
4. Confirm the privacy requirements.
5. Generate the AI response.
6. Review and correct the response.
7. Approve or save the content through the supported workflow.
8. Send or publish externally only after human approval.
Managing Staff Accounts
1. Log in as an administrator.
2. Open Staff Management.
3. Create or select a staff account.
4. Assign the appropriate role.
5. Configure account information.
6. Save the changes.
7. Have the staff member complete MFA enrollment when required.
Recording Field Information
1. Log in to the field application while connected to the internet.
2. Select the appropriate project.
3. Enter the required observation information and metrics.
4. Capture GPS information when available.
5. Record any required consent information.
6. Save or submit the entry.
7. Review the pending synchronization queue if offline.
8. Reconnect to the internet and synchronize supported entries.
9. Confirm successful submission.
Photo-containing entries can synchronize when the backend supports photo storage. Confirm the photos appear with the saved entry before considering synchronization successful.
19. Troubleshooting Runbook
Application Does Not Start
- Confirm Node.js and npm are installed.
- Run npm install or npm ci.
- Confirm the environment variables are configured.
- Check the terminal for error messages.
- Verify the configured port is available.
Database Connection Fails
- Verify the database hostname and port.
- Confirm the database name and credentials.
- Check that PostgreSQL is running.
- Verify network access and security group rules.
- Confirm TLS settings match the database requirements.
- Confirm the required database schema and migrations exist.
A connection timeout commonly indicates a network access or security group problem.
Staff Cannot Log In
- Confirm the staff account exists.
- Confirm the account is active.
- Verify the email address and password.
- Confirm the account has a supported role.
- Verify database connectivity.
- Check whether login rate limiting has been triggered.
MFA Verification Fails
- Confirm the authenticator application contains the correct account.
- Confirm the device date and time are synchronized.
- Wait for a new verification code.
- Verify the configured MFA encryption key.
- Contact an authorized administrator if MFA recovery is required.
MFA should not be bypassed to resolve login problems.
AI Assistant Does Not Respond
- Verify GEMINI_API_KEY is configured.
- Confirm the Gemini service is available.
- Check API usage limits and billing.
- Review the application error logs.
- Verify the submitted input meets privacy requirements.
- Continue the task manually if the service remains unavailable.
Emails Are Not Delivered
- Confirm EMAIL_MODE is configured correctly.
- Verify SMTP credentials.
- Confirm the sender address is authorized.
- Check the application logs.
- Review domain email authentication settings.
- Verify the receiving email address.
In test mode, use the preview URL printed in the application console.
Field Entries Do Not Synchronize
- Confirm the device has internet access.
- Confirm the staff session remains valid.
- Check the pending synchronization queue.
- Attempt manual synchronization.
- Verify the backend is available.
- Confirm database connectivity.
If photographs remain pending, verify that the field-upload migration has been applied and that the server reports photo upload support. Review validation errors and consent information. Preserve local records until successful storage is confirmed.

Do not clear browser storage while unsynchronized entries remain on the device.
AWS Application Is Unavailable
1. Open the AWS Elastic Beanstalk console.
2. Select the application environment.
3. Review environment health.
4. Review recent deployment events.
5. Retrieve application logs.
6. Verify EC2 and load balancer health.
7. Check RDS availability.
8. Verify environment variables and secret access.
9. Confirm DNS and HTTPS configuration.
If a recent deployment caused the issue, consider restoring the previous working application version after evaluating database compatibility.
20. Build Versus Buy Analysis
The project uses a combination of custom development and existing managed services.
CRM
Building a custom CRM provides direct integration with SRCA's inquiry forms, field operations, staff permissions, and organizational reporting.

Configuring an existing CRM could reduce development effort but may require additional integrations and workflow adjustments.

Purchasing a commercial CRM could provide more mature functionality but may introduce subscription costs and unnecessary complexity.

Recommendation: Maintain the custom lightweight CRM while periodically evaluating whether organizational growth justifies a commercial solution.
Website Content Management
A custom content management system allows SRCA staff to update supported website content within the same administrative environment.

An existing CMS could provide more extensive publishing functionality but would require integration with the application's database, permissions, and consent workflows.

A commercial website management platform could simplify maintenance but may limit customization and introduce recurring costs.

Recommendation: Maintain the integrated content management system for the current organizational requirements.
Email
Building an independent email delivery infrastructure would introduce unnecessary maintenance and deliverability challenges.

Configuring an established SMTP provider allows the application to use reliable existing email infrastructure.

Purchasing a larger marketing automation platform may provide additional functionality that SRCA does not currently require.

Recommendation: Use an established SMTP email provider through Nodemailer and configure appropriate domain authentication.

These recommendations should be reviewed against SRCA's actual budget, staffing capabilities, and long-term maintenance requirements.
21. Estimated Operating Costs
The application is designed to minimize unnecessary recurring expenses by using open-source application technologies and shared infrastructure.

Potential recurring expenses include:
Service	Cost Basis
AWS EC2	Instance type, operating hours, and instance count
AWS Application Load Balancer	Operating hours and usage
AWS RDS	Database instance type, storage, and backups
AWS Secrets Manager	Stored secrets and API requests
AWS CloudWatch	Logging and monitoring usage
AWS networking	Data transfer and any applicable gateway costs
Domain registration	Annual domain registration
DNS hosting	Hosted zones and DNS requests
Gemini API	Model usage and token consumption
SMTP provider	Email volume and service plan
Media storage	Storage capacity and transfer usage, if added


### Estimated Monthly Operating Budget

| Service | Estimated Monthly Cost (USD) |
|---|---:|
| AWS Elastic Beanstalk | $0 additional charge |
| Amazon EC2 | $10–25 |
| Application Load Balancer | $18–30 |
| Amazon RDS PostgreSQL | $15–35 |
| Database storage and backups | $3–10 |
| AWS Secrets Manager | $0.50–2 |
| Data transfer | $1–5 |
| DNS and domain | $1–3 |
| Gemini API | $0–5 |
| Email delivery | $0–5 |
| **Total estimated monthly cost** | **$48.50–120** |

These preliminary estimates assume a small nonprofit deployment with low to moderate website traffic, limited database storage, occasional AI requests, and low email volume.

Actual costs depend on the deployed AWS resource sizes, region, network configuration, storage consumption, and external service usage. Additional infrastructure, such as NAT gateways, may increase monthly costs.

SRCA should configure AWS Budgets and billing alerts to monitor operating expenses and prevent unexpected charges.

These figures are planning estimates rather than verified production billing amounts. Final infrastructure costs should be confirmed against the deployed resources and documented in the IS 404 infrastructure handoff.

22. Testing and Quality Assurance
The project requires testing across public, administrative, field, database, security, and infrastructure components.
Public Website Testing
- Verify public navigation.
- Verify contact form validation.
- Verify successful inquiry submissions.
- Verify duplicate contact handling.
- Verify spam protection and rate limiting.
- Verify mobile layouts.
- Verify privacy and consent requirements.
Administrative Testing
- Verify staff login.
- Verify MFA enrollment and authentication.
- Verify administrator, editor, and viewer permissions.
- Verify CRM filtering and updates.
- Verify CSV export restrictions.
- Verify content editing and publishing.
- Verify version restoration.
- Verify field review workflows.
- Verify audit logging.
- Verify university application management.
Field Application Testing
- Verify online field entry submission.
- Verify offline entry storage.
- Verify automatic and manual synchronization.
- Verify GPS capture.
- Verify consent requirements.
- Verify duplicate submission prevention.
- Verify entries remain available after synchronization failures.
- Verify photo upload functionality, including multiple photographs and consent.
- Verify offline reopening, conflict detection and preservation; document remaining resolution limitations.
Required Offline Acceptance Test
The final field application should demonstrate the following:
1. Enable airplane mode on a supported mobile device.
2. Record ten field entries containing photographs.
3. Confirm all ten entries are stored locally.
4. Restore internet connectivity.
5. Synchronize the entries.
6. Confirm all ten entries appear in the administrative portal.
7. Confirm no entries or photographs are lost or duplicated.
This acceptance test is not yet considered complete.
AI Testing
The inquiry classification evaluation has recorded 29 successful classifications out of 30 test inquiries, resulting in 96.67% accuracy.

AI outputs must continue to receive human review.
Infrastructure Testing
- Verify custom DNS resolution.
- Verify HTTPS.
- Verify HTTP-to-HTTPS redirection.
- Verify database connectivity.
- Verify restricted database access.
- Verify application health.
- Verify Secrets Manager integration.
- Verify automated backups.
- Complete and document a database restore test.
Automated Testing Status
The repository includes an AI evaluation script.

A comprehensive automated application test suite is not currently configured. The default npm test command does not execute functional application tests.
23. Git and Development Workflow
The team uses Git and GitHub for collaborative development.

The recommended workflow is:
1. Pull the latest changes from the main branch.
2. Create a feature branch.
3. Implement the assigned feature.
4. Test the changes locally.
5. Commit the changes with a descriptive message.
6. Push the feature branch.
7. Create a pull request.
8. Review the changes.
9. Merge the approved pull request into main.
Example:
git checkout main
git pull origin main
git checkout -b feature/example-feature
After implementing and testing the feature:
git add .
git commit -m "Implement example feature"
git push -u origin feature/example-feature
Sensitive configuration files must remain excluded from version control.
24. Maintaining and Extending the Application
Adding a Public Page
1. Create or update an EJS template in views/public.
2. Add the appropriate route in routes/public.js.
3. Update shared navigation where necessary.
4. Add supporting content management configuration if applicable.
5. Test mobile and desktop layouts.
Adding an Administrative Feature
1. Define the required database changes.
2. Create an appropriate migration.
3. Add the required route in routes/admin.js.
4. Apply authentication and role restrictions.
5. Create or update the administrative EJS template.
6. Validate all submitted information.
7. Add audit logging where appropriate.
8. Test the feature using each relevant staff role.
Modifying the Database
1. Review the current database schema.
2. Create a migration rather than replacing production tables.
3. Back up the database.
4. Test the migration in a development environment.
5. Verify compatibility with existing application functionality.
6. Apply the migration to production after approval.
7. Update the ERD and technical documentation.
Updating External Services
Changes to the AI provider or email service should primarily be managed through their corresponding utility modules and environment configuration.

Any changes involving external data processing must be reviewed for privacy, cost, reliability, and security implications.
25. Current Project Status and Known Limitations
The current implementation provides the foundational public website, administrative CRM, database integration, authentication, MFA, content management, university management, AI assistance, and offline field entry capabilities.

The following items require completion, additional testing, or final verification:
- Verify implemented backend photo synchronization on the deployed database.
- Implement resumable background photo uploads.
- Verify cached offline reopening on representative devices.
- Implement full conflicting-edit resolution.
- Complete the ten-entry airplane mode acceptance test.
- Verify the implemented baseline and approved-adjustment calculations, and confirm public map and metric views use the intended data.
- Verify source references for figures in AI-generated donor updates.
- Expand AI triage automation and classification override tracking where required.
- Verify individual assigned-owner email notifications.
- Review CRUD coverage across applicable database tables.
- Complete public image optimization.
- Verify first-load page sizes.
- Complete slow 3G performance testing.
- Complete WCAG 2.2 AA accessibility testing.
- Verify production email authentication.
- Verify production AWS infrastructure and security settings.
- Complete automated backup configuration and restore testing.
- Complete final operating cost estimates.
- Complete comprehensive integration testing.
- Complete staff handoff acceptance testing.
These limitations should be communicated transparently during the final presentation and addressed according to organizational priorities.
26. Client Handoff
SRCA should receive the following materials and access upon project completion:
- Application source code
- GitHub repository access
- Production website URL
- AWS account and infrastructure access
- Database administration access
- Domain and DNS management access
- AI service account access
- Email service account access
- Administrative account access
- Technical README
- Administrative user guide
- Troubleshooting runbook
- Database schema and migration scripts
- Database normalization documentation
- Final Entity Relationship Diagram
- System architecture diagram
- Data flow diagram
- Infrastructure handoff documentation
- Operating cost estimates
- Security and threat model documentation
- AI evaluation results
- Brand assets and editable source files
- Known limitations and future development recommendations
Production accounts, domains, and organizational data should remain under SRCA's ownership and control.

Credentials should be transferred securely and should not be included in public documentation.
Handoff Acceptance Test
Before final production sign-off, an SRCA staff member should be able to independently:
1. Publish a website update.
2. Approve a field entry.
3. Export CRM information using an authorized administrator account.
The staff member should complete these tasks without developer assistance.
27. IS 404 Infrastructure Deliverable
The separate infrastructure handoff PDF should include:
- Custom production website URL
- Full Elastic Beanstalk saved configuration
- Required AWS CloudShell VPC and subnet command outputs
- Screenshot of the RDS database instance
- GitHub URL to a merged feature branch pull request
- Summary of security, reliability, and scalability
- Labeled AWS architecture diagram
- Availability Zones and subnet configuration
- Elastic Beanstalk EC2 and load balancer components
- Database instance configuration
- Explanation of public internet traffic flow
- Application health monitoring instructions
- Troubleshooting procedures
- Actual PostgreSQL database roles and grants
- Estimated monthly AWS operating cost range
- Cost assumptions
- Optional CloudFormation template, if completed
The infrastructure documentation must reflect the actual deployed environment.

Application roles such as administrator, editor, and viewer are distinct from PostgreSQL database roles and grants.
28. AI Development Disclosure
AI tools were used during the development of this project to assist with technical planning, programming, debugging, security implementation, documentation, and testing.

AI assistance supported tasks such as:
- Understanding technical requirements
- Exploring implementation approaches
- Generating and reviewing code
- Troubleshooting database and application errors
- Implementing authentication and MFA
- Developing administrative functionality
- Developing AI-assisted application features
- Reviewing project requirements
- Preparing technical documentation
The development team is responsible for reviewing AI-assisted work, understanding the implementation, integrating the system components, validating functionality, and testing the final solution.

The final team disclosure must be reviewed and updated by all team members to accurately describe their actual AI use and independent contributions.

Team Contributions and Independent Work

AI tools were used as development assistants rather than replacements for team decision-making, technical understanding, or accountability.

The team's contributions included:

- Analyzing client requirements and identifying organizational pain points.
- Prioritizing features based on client needs, project scope, and development constraints.
- Creating wireframes, system architecture diagrams, data flow diagrams, and database designs.
- Making decisions regarding application architecture, database relationships, and technology selection.
- Integrating the public website, administrative portal, and field application.
- Managing GitHub branches, pull requests, merge conflicts, and team collaboration.
- Configuring AWS infrastructure and database connectivity.
- Reviewing, modifying, debugging, and integrating AI-assisted code.
- Performing manual functional testing and validating application behavior.
- Preparing technical documentation and client handoff materials.

AI assistance supported code generation, debugging, documentation, technical research, and implementation recommendations.

The team remains responsible for the submitted solution, including its functionality, security, accuracy, and documented limitations. AI-generated recommendations and code were subject to team review and modification during development.

All team members should review this disclosure to ensure it accurately represents their individual contributions and use of AI throughout the project.

29. Academic Project Context
This application was developed as part of the Fall 2026 Brigham Young University Information Systems INTEX project, sponsored by KPMG.

The project integrates concepts from:
- IS 401 — Project Management and System Design
- IS 402 — Database Systems
- IS 403 — Business Programming
- IS 404 — IT Infrastructure
The development process incorporates Scrum, relational database design, full-stack application development, cloud infrastructure, security, artificial intelligence, and organizational problem-solving.
30. Conclusion
The SRCA digital platform provides an integrated foundation for establishing the organization's online presence, strengthening donor and partner relationships, improving administrative efficiency, and collecting meaningful field results.

By combining a public website, secure administrative portal, relational database, AI-assisted workflows, and mobile field application, the solution addresses SRCA's operational needs while providing opportunities for continued development.

The long-term objective is to provide SRCA with a secure, maintainable, accessible, and sustainable system that supports its mission of improving lives and creating opportunities throughout the Solomon Islands.

31. Brand Identity and Guidelines

The SRCA digital platform uses a consistent visual identity across the public website, administrative portal, and field application. The design emphasizes trust, community, accessibility, and professionalism.

Brand Color Palette

| Color | HEX Code | Intended Use |
|---|---|---|
| Forest Green | #263C36 | Navigation and primary branding |
| Terracotta | #9B462E | Primary buttons, links, and accents |
| Cream | #F9F6EE | Primary page backgrounds |
| Charcoal | #242D2B | Primary text |
| Gold | #DFAE68 | Highlights and secondary accents |
| Muted Gray | #62645B | Supporting text |
| Warm White | #FFFDF7 | Secondary backgrounds |
| Light Gray | #D9D5C9 | Borders and visual separation |

Typography

- Arial: Primary body text, navigation, forms, and administrative interfaces.
- Georgia: Editorial headings and selected field application headings.
- Sans-serif and serif fallback fonts maintain readability across devices without requiring external font downloads.

Logo Usage

- Use the full SRCA logo for public-facing branding and organizational materials.
- Use a compact brand mark where screen space is limited.
- Maintain the original logo proportions.
- Avoid stretching, distorting, or unnecessarily recoloring the logo.
- Use backgrounds that provide sufficient visual contrast.
- Maintain appropriate spacing around the logo.

Photography Guidelines

- Use authentic imagery that represents Solomon Islands communities respectfully.
- Emphasize community participation, dignity, empowerment, and sustainable development.
- Obtain appropriate consent before publishing identifiable photographs.
- Obtain guardian consent when photographs include minors.
- Remove published photographs when applicable consent is withdrawn.
- Compress and resize images to support low-bandwidth environments.

Brand Asset Locations

- Website logo: public/images/logo.png
- Public website styling: public/css/style.css
- Administrative styling: public/css/admin.css
- Field application styling: public/field/field.css

Editable logo source files and full-color, black, and white logo variations should accompany the final branding handoff in SVG, PNG, and PDF formats.

Brand Ownership and Maintenance

Final branding assets should be transferred to SRCA as part of the client handoff. Future maintainers should preserve visual consistency by using the established color palette, typography, and logo guidelines when introducing new content or functionality.

32. Client Requirements Traceability Matrix

The following matrix connects the client's requested capabilities to the implemented solution and identifies areas requiring additional development or verification.

| Client Requirement | Solution | Status |
|---|---|---|
| Public organizational website | Public-facing EJS pages | Implemented |
| Three organizational pillars | Dedicated pillar pages | Implemented |
| Impact reporting | Database-backed impact metrics | Implemented |
| Interactive impact map | Geographic visualization | Implemented |
| Secure staff authentication | Database-backed authentication and MFA | Implemented |
| Role-based access control | Owner, editor, and viewer permissions | Implemented |
| Contact management | Administrative CRM | Implemented |
| Inquiry management | Inquiry tracking and assignment | Implemented |
| Website content management | CMS with draft and publishing workflows | Implemented |
| Content version history | Version tracking and restoration | Implemented |
| University engagement | University project board | Implemented |
| Consent management | Consent recording and withdrawal workflows | Implemented |
| Offline field data collection | PWA, service worker, and IndexedDB | Implemented |
| Geographic field reporting | GPS coordinate collection | Implemented |
| Field photo collection | Photo capture and compression | Implemented |
| Field data synchronization | Synchronization queue | Implemented |
| Duplicate prevention | Contact and field record validation | Implemented |
| Synchronization conflict resolution | Conflict detection | Partially implemented |
| AI inquiry classification | Gemini API integration | Implemented |
| AI-assisted responses | Draft generation with human review | Implemented |
| AI donor communications | AI-assisted donor update generation | Implemented |
| AI classification evaluation | 30-inquiry accuracy evaluation | Tested: 96.67% |
| Administrative accountability | Audit logging | Implemented |
| Low-bandwidth performance | Image optimization and caching | Requires verification |
| Accessibility compliance | Responsive and accessible interface design | Requires verification |
| Offline acceptance testing | Ten-entry airplane mode test | Requires verification |
| Database backup recovery | Documented recovery procedures | Requires verification |

Status Definitions

- Implemented: The capability is present in the application.
- Tested: The capability has documented evaluation results.
- Partially implemented: Core functionality exists, but additional development is required.
- Requires verification: Implementation or supporting procedures exist, but formal acceptance testing remains outstanding.

This matrix supports transparent communication with SRCA and provides future maintainers with a prioritized starting point for continued development.

Implementation status does not imply that every capability has passed production acceptance testing. Refer to the testing and known limitations sections for additional details.

33. Functional Testing and Acceptance Results

Functional testing is used to verify that the application meets client requirements and behaves as expected across its major components.

| Test | Expected Result | Result |
|---|---|---|
| Staff authentication | Valid credentials grant access | Passed |
| Multi-factor authentication | Valid authenticator code grants access | Passed |
| Role-based permissions | Owner, editor, and viewer permissions are enforced | Passed |
| Contact creation | New contact is stored in the database | Passed |
| Inquiry creation | Inquiry is stored and linked to a contact | Passed |
| Duplicate contact prevention | Existing contact is reused | Passed |
| AI inquiry classification | At least 80% classification accuracy | Passed: 96.67% |
| CMS publishing | Published changes appear on the public website | Requires confirmation |
| CMS version restoration | Previous content can be restored | Requires confirmation |
| Offline data collection | Entries remain stored without connectivity | Requires confirmation |
| Offline synchronization | Queued entries synchronize when connectivity returns | Requires confirmation |
| Ten-entry airplane mode test | All ten entries synchronize without data loss | Pending verification |
| First-load page size | Total transferred data remains under 1 MB | Pending verification |
| Slow 3G performance | Page becomes readable within five seconds | Pending verification |
| Accessibility compliance | Interface meets WCAG 2.2 AA requirements | Pending verification |
| Database backup restoration | Database can be recovered successfully | Pending verification |

Testing Methodology

Testing includes manual functional testing, database verification, authentication testing, permission validation, and AI classification evaluation.

Features requiring additional verification should be prioritized before production adoption. Future maintainers should repeat acceptance tests following significant application or infrastructure changes.

Testing Limitations

The presence of implemented functionality does not guarantee that every possible scenario has been tested. Outstanding verification requirements are documented to ensure transparency during the client handoff.