# Software Requirements Specification (SRS)
## IEEE 830-1998 Standard

**Document Version:** 1.0  
**Date:** December 31, 2025  
**Project:** Kyorime (きょりめ) Career Readiness Platform  

---

## 1. Introduction

### 1.1 Purpose
The Kyorime (きょりめ) Career Readiness Platform is a comprehensive web-based system designed to evaluate and enhance the job readiness of engineering students through AI-powered assessments, personalized learning paths, and professional toolkits. The platform serves students, Training and Placement Officers (TPOs), and educational institutions by providing data-driven insights into student preparedness and facilitating career development.

### 1.2 Scope
The Kyorime (きょりめ) platform encompasses the following core functionalities:
- **User Onboarding and Assessment**: Comprehensive profile creation and 30-question MCQ assessment for job readiness evaluation
- **Learning Management System**: AI-generated courses, interactive coding environment, and progress tracking
- **Professional Tools**: Resume builder with LaTeX compilation, cover letter generator, portfolio manager, and project idea suggestions
- **Quiz and Testing System**: AI-powered quiz generation with fullscreen enforcement and real-time feedback
- **TPO Dashboard**: Analytics and management tools for placement officers
- **Real-time Competitions**: Live coding competitions with leaderboards

**Out of Scope:**
- Mobile applications (web-responsive only)
- Offline functionality
- Integration with external job portals
- Video conferencing features

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| AI | Artificial Intelligence |
| API | Application Programming Interface |
| ATS | Applicant Tracking System |
| JWT | JSON Web Token |
| MCQ | Multiple Choice Question |
| PDF | Portable Document Format |
| RLS | Row Level Security |
| SRS | Software Requirements Specification |
| TPO | Training and Placement Officer |
| UI/UX | User Interface/User Experience |

### 1.4 References

1. IEEE Standard for Software Requirements Specifications (IEEE 830-1998)
2. Kyorime (きょりめ) Architecture Document (ARCHITECTURE.md)
3. Kyorime (きょりめ) Implementation Summary (IMPLEMENTATION_SUMMARY.md)
4. Kyorime (きょりめ) Job Readiness Implementation (JOB_READINESS_IMPLEMENTATION.md)
5. Kyorime (きょりめ) Quiz Implementation (QUIZ_IMPLEMENTATION.md)
6. Kyorime (きょりめ) Learning Platform Setup (LEARNING_PLATFORM_SETUP.md)
7. Kyorime (きょりめ) LaTeX Setup (LATEX_SETUP.md)

### 1.5 Overview
The SRS is organized according to IEEE 830-1998 standard. Section 2 provides overall description of the product. Section 3 details specific requirements including functional, non-functional, and interface requirements.

---

## 2. Overall Description

### 2.1 Product Perspective
Kyorime (きょりめ) is a standalone web platform that integrates with external AI services and cloud infrastructure. The system architecture follows a modern web application pattern with:

- **Frontend**: Next.js 15 + React 19 single-page application
- **Backend**: Node.js + Express.js REST API server
- **Database**: Supabase PostgreSQL with Row Level Security
- **AI Services**: Groq API (Qwen models) and Google Gemini for content generation
- **File Storage**: Cloudinary for media assets
- **Real-time Features**: Socket.io for live competitions
- **Deployment**: Vercel (frontend) and Railway/Heroku (backend)

### 2.2 Product Functions
The major functions of Kyorime (きょりめ) include:

1. **User Authentication and Authorization**
   - Email/password authentication
   - Social login options
   - Role-based access control (Student, TPO, Admin)

2. **Student Onboarding and Assessment**
   - Multi-step profile creation
   - Job role selection from predefined categories
   - 30-question MCQ assessment with timer
   - Automated score calculation (0-1000 scale)

3. **Learning and Development**
   - AI-generated course content
   - Interactive coding environment (Monaco Editor)
   - Progress tracking and certificates
   - Live coding competitions

4. **Professional Tools**
   - LaTeX-based resume builder with ATS optimization
   - AI-powered cover letter generation
   - Portfolio management with SEO optimization
   - Project idea suggestions with implementation guides

5. **Quiz and Testing System**
   - AI-generated quizzes with customizable parameters
   - Fullscreen enforcement during exams
   - Real-time scoring and feedback
   - Performance analytics

6. **TPO Management Dashboard**
   - Student analytics and progress tracking
   - Placement drive management
   - College-wide performance metrics
   - Report generation

### 2.3 User Characteristics

#### Primary Users - Students
- **Education**: Engineering students (B.Tech/B.E.) in final year
- **Technical Expertise**: Basic computer literacy, varying programming knowledge
- **Usage Frequency**: Regular (daily/weekly) for learning and assessment
- **Goals**: Improve job readiness, build portfolio, prepare for placements

#### Secondary Users - TPOs
- **Education**: Engineering faculty with placement responsibilities
- **Technical Expertise**: Moderate computer skills, familiar with student management systems
- **Usage Frequency**: Daily for monitoring, weekly for reporting
- **Goals**: Track student progress, manage placement activities, generate reports

#### Tertiary Users - Administrators
- **Education**: Technical staff managing the platform
- **Technical Expertise**: Advanced computer skills
- **Usage Frequency**: As needed for maintenance and configuration
- **Goals**: System maintenance, user management, performance monitoring

### 2.4 Constraints

#### Technical Constraints
- **Browser Support**: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- **Device Support**: Desktop and laptop computers (minimum 1920x1080 resolution)
- **Internet Connectivity**: Stable broadband connection required
- **Storage Limits**: 100MB per user for portfolio assets

#### Business Constraints
- **Timeline**: MVP launch within 3 months
- **Budget**: Cloud infrastructure costs within $500/month
- **Compliance**: GDPR compliance for data protection
- **Availability**: 99.5% uptime SLA

#### Regulatory Constraints
- **Data Privacy**: Student data protection under educational institution policies
- **Content Standards**: AI-generated content must be appropriate for educational use
- **Assessment Integrity**: Secure testing environment to prevent cheating

### 2.5 Assumptions and Dependencies

#### Assumptions
- Users have access to modern web browsers and stable internet
- Educational institutions will provide necessary infrastructure
- AI services (Groq, Gemini) will maintain API availability
- LaTeX distribution can be installed on deployment servers

#### Dependencies
- **External Services**:
  - Supabase for database and authentication
  - Groq API for AI content generation
  - Google Gemini API for enhanced AI features
  - Cloudinary for file storage
  - Hugging Face for additional AI models

- **Third-party Libraries**:
  - Next.js and React ecosystem
  - Express.js framework
  - Monaco Editor for code editing
  - Socket.io for real-time features

---

## 3. Specific Requirements

### 3.1 External Interface Requirements

#### 3.1.1 User Interfaces

##### UI-1: Authentication Interface
- **Description**: Login/signup forms with email verification
- **Components**: Email input, password input, social login buttons, forgot password link
- **Validation**: Email format validation, password strength requirements
- **Accessibility**: WCAG 2.1 AA compliance

##### UI-2: Onboarding Interface
- **Description**: Multi-step wizard for new user setup
- **Steps**: Profile form, role selection, assessment introduction
- **Navigation**: Progress indicator, back/next buttons, step validation
- **Responsiveness**: Mobile-friendly design with collapsible steps

##### UI-3: Assessment Interface
- **Description**: 30-question MCQ test with timer
- **Features**: Question navigation, answer selection, time remaining display
- **Security**: Fullscreen enforcement, copy-paste prevention
- **Feedback**: Real-time answer saving, progress indicators

##### UI-4: Dashboard Interface
- **Description**: Main user dashboard with score display and navigation
- **Components**: Score cards, progress charts, quick action buttons
- **Personalization**: Role-based content display
- **Real-time Updates**: Live score and progress synchronization

##### UI-5: Learning Interface
- **Description**: Course browsing and consumption interface
- **Components**: Course catalog, video player, code editor, quiz interface
- **Features**: Progress tracking, bookmarking, offline availability
- **Collaboration**: Discussion forums, peer code review

##### UI-6: Resume Builder Interface
- **Description**: Drag-and-drop resume creation with live preview
- **Templates**: ATS-optimized templates with customization options
- **Export**: PDF generation with LaTeX compilation
- **Validation**: Real-time error checking and suggestions

##### UI-7: TPO Dashboard Interface
- **Description**: Administrative dashboard for placement officers
- **Analytics**: Student performance metrics, placement statistics
- **Management**: Student profiles, placement drives, report generation
- **Filters**: Date ranges, departments, performance thresholds

#### 3.1.2 Hardware Interfaces
- **HI-1**: Local file system access for resume PDF generation
- **HI-2**: Webcam access for assessment integrity (future feature)
- **HI-3**: Printer access for document printing

#### 3.1.3 Software Interfaces

##### SI-1: Supabase Database Interface
- **Protocol**: PostgreSQL connection via Supabase client
- **Authentication**: JWT token-based authentication
- **Operations**: CRUD operations with RLS policies
- **Real-time**: Subscription to database changes

##### SI-2: AI Service Interfaces
- **Groq API**: REST API for content generation
  - Endpoint: `https://api.groq.com/openai/v1/chat/completions`
  - Models: Qwen2.5-72B-Instruct, Qwen2-72B-Instruct
  - Rate Limits: 30 requests/minute
- **Google Gemini API**: REST API for enhanced AI features
  - Authentication: API key
  - Models: gemini-pro, gemini-pro-vision

##### SI-3: File Storage Interface
- **Cloudinary**: Cloud-based media storage
- **Operations**: Upload, transform, deliver images and documents
- **Integration**: Direct upload from frontend, backend processing

##### SI-4: Email Service Interface
- **Supabase Auth**: Built-in email verification and password reset
- **Templates**: Custom email templates for notifications
- **Deliverability**: SMTP configuration for institutional emails

#### 3.1.4 Communication Interfaces

##### CI-1: REST API Interface
- **Protocol**: HTTP/HTTPS with JSON payloads
- **Authentication**: Bearer token (JWT)
- **Rate Limiting**: 100 requests/minute per user
- **Error Handling**: Standardized error response format

##### CI-2: WebSocket Interface
- **Library**: Socket.io for real-time features
- **Events**: Competition updates, live leaderboards, notifications
- **Security**: Token-based authentication for socket connections

##### CI-3: Webhook Interface
- **Purpose**: External service integrations (future)
- **Events**: Assessment completion, course enrollment
- **Security**: HMAC signature verification

### 3.2 Functional Requirements

#### 3.2.1 Authentication and Authorization

##### FR-AUTH-1: User Registration
- **Description**: Allow new users to create accounts
- **Inputs**: Email, password, full name
- **Processing**: Email verification, password hashing, profile creation
- **Outputs**: Account creation confirmation, verification email
- **Pre-conditions**: Valid email format, strong password
- **Post-conditions**: User profile created, verification pending

##### FR-AUTH-2: User Login
- **Description**: Authenticate existing users
- **Inputs**: Email, password
- **Processing**: Credential verification, JWT token generation
- **Outputs**: Authentication token, user profile data
- **Error Handling**: Invalid credentials, account locked

##### FR-AUTH-3: Role-Based Access Control
- **Description**: Control access based on user roles
- **Roles**: Student, TPO, Admin
- **Permissions**: Read/write access to respective features
- **Implementation**: Database-level RLS policies

#### 3.2.2 Assessment System

##### FR-ASS-1: Profile Management
- **Description**: Create and manage user profiles
- **Fields**: Personal info, college details, contact information
- **Validation**: Required fields, data format validation
- **Security**: College information locked after first save

##### FR-ASS-2: Role Selection
- **Description**: Allow users to select target job roles
- **Options**: 8 predefined roles (Full Stack Developer, Data Scientist, etc.)
- **Processing**: Store primary and secondary role preferences
- **Impact**: Assessment questions tailored to selected role

##### FR-ASS-3: Assessment Generation
- **Description**: Generate 30-question assessment based on role
- **Composition**: 10 basic, 10 intermediate, 10 advanced questions
- **Source**: Pre-defined question bank in database
- **Randomization**: Question order randomization

##### FR-ASS-4: Assessment Execution
- **Description**: Conduct timed assessment with security measures
- **Duration**: 30 minutes total
- **Features**: Question navigation, answer saving, time tracking
- **Security**: Prevent cheating through fullscreen enforcement

##### FR-ASS-5: Score Calculation
- **Description**: Calculate job readiness score from assessment results
- **Algorithm**: Weighted scoring (Basic: 30%, Intermediate: 40%, Advanced: 30%)
- **Range**: 0-1000 points
- **Categories**: Coding, Aptitude, Interview, Resume, Project scores

##### FR-ASS-6: Results Display
- **Description**: Present assessment results with detailed breakdown
- **Components**: Overall score, category scores, skill gaps, recommendations
- **Visualization**: Charts, progress bars, comparative analysis

#### 3.2.3 Learning Management System

##### FR-LMS-1: Course Generation
- **Description**: AI-powered course creation based on skill gaps
- **Inputs**: Topic, difficulty level, target audience
- **Processing**: Use Groq API to generate course content
- **Outputs**: Structured course with chapters, quizzes, assignments

##### FR-LMS-2: Course Consumption
- **Description**: Interactive course learning experience
- **Features**: Video content, code examples, interactive quizzes
- **Tracking**: Progress monitoring, completion certificates
- **Personalization**: Adaptive learning based on assessment results

##### FR-LMS-3: Coding Environment
- **Description**: Integrated development environment for practice
- **Components**: Monaco Editor, multiple language support
- **Features**: Code execution, debugging, version control integration
- **Security**: Sandboxed execution using VM2

##### FR-LMS-4: Live Competitions
- **Description**: Real-time coding competitions
- **Features**: Leaderboards, time limits, peer comparison
- **Technology**: Socket.io for real-time updates
- **Scoring**: Automated evaluation with partial credit

#### 3.2.4 Professional Tools

##### FR-TOOLS-1: Resume Builder
- **Description**: Create ATS-optimized resumes
- **Templates**: Multiple professional templates
- **Features**: Drag-and-drop editing, live preview
- **Export**: PDF generation using LaTeX compilation
- **Optimization**: ATS-friendly formatting and keywords

##### FR-TOOLS-2: Cover Letter Generator
- **Description**: AI-powered cover letter creation
- **Inputs**: Job description, user profile, company information
- **Processing**: Use AI to generate personalized content
- **Customization**: Edit and refine generated content

##### FR-TOOLS-3: Portfolio Manager
- **Description**: Showcase projects and achievements
- **Features**: Project uploads, GitHub integration, SEO optimization
- **Templates**: Professional portfolio layouts
- **Analytics**: View tracking and engagement metrics

##### FR-TOOLS-4: Project Ideas Generator
- **Description**: Suggest relevant project ideas
- **Inputs**: User skills, target role, technology preferences
- **Processing**: AI analysis of user profile and market trends
- **Outputs**: Detailed project proposals with implementation guides

#### 3.2.5 Quiz System

##### FR-QUIZ-1: Quiz Generation
- **Description**: Create custom quizzes using AI
- **Parameters**: Topic, difficulty, number of questions, time limit
- **Processing**: Use Qwen model to generate questions and answers
- **Storage**: Save quiz structure in database

##### FR-QUIZ-2: Quiz Execution
- **Description**: Secure quiz taking environment
- **Security**: Fullscreen mode enforcement, exit detection
- **Features**: Question navigation, answer tracking, timer
- **Auto-submit**: On fullscreen exit or time expiration

##### FR-QUIZ-3: Quiz Evaluation
- **Description**: Automated scoring and feedback generation
- **Processing**: Compare answers, calculate percentage
- **AI Feedback**: Generate personalized feedback using Llama model
- **Storage**: Save attempt results and analytics

#### 3.2.6 TPO Dashboard

##### FR-TPO-1: Student Analytics
- **Description**: Comprehensive student performance tracking
- **Metrics**: Assessment scores, course completion, activity logs
- **Visualization**: Charts, graphs, comparative analysis
- **Filters**: By department, batch, performance level

##### FR-TPO-2: Placement Management
- **Description**: Manage placement activities and drives
- **Features**: Company profiles, job postings, application tracking
- **Communication**: Bulk notifications, interview scheduling
- **Reports**: Placement statistics, success rates

##### FR-TPO-3: Report Generation
- **Description**: Generate various reports for stakeholders
- **Types**: Student progress, placement statistics, course analytics
- **Formats**: PDF, Excel, dashboard views
- **Scheduling**: Automated report generation and distribution

### 3.3 Performance Requirements

#### 3.3.1 Response Time
- **Page Load Time**: < 3 seconds for initial page load
- **API Response Time**: < 1 second for simple operations, < 5 seconds for AI operations
- **Assessment Submission**: < 10 seconds for score calculation
- **File Upload**: < 30 seconds for 10MB files

#### 3.3.2 Throughput
- **Concurrent Users**: Support 1000 simultaneous users
- **API Requests**: Handle 10,000 requests per minute
- **Database Queries**: Support 500 concurrent database connections
- **File Storage**: Handle 100 concurrent file uploads

#### 3.3.3 Resource Utilization
- **Memory Usage**: < 512MB per server instance
- **CPU Usage**: < 70% average utilization
- **Storage**: < 100GB total for user-generated content
- **Bandwidth**: < 10GB/month for content delivery

### 3.4 Design Constraints

#### 3.4.1 Software Constraints
- **Frontend Framework**: Next.js 15 with React 19
- **Backend Framework**: Node.js with Express.js
- **Database**: PostgreSQL via Supabase
- **AI Integration**: Groq and Google Gemini APIs
- **Deployment**: Vercel (frontend), Railway/Heroku (backend)

#### 3.4.2 Hardware Constraints
- **Server Requirements**: Minimum 2GB RAM, 2 CPU cores
- **Client Requirements**: Modern browser with JavaScript enabled
- **Network Requirements**: Minimum 5Mbps internet connection

#### 3.4.3 Standards Compliance
- **Web Standards**: HTML5, CSS3, ES2022
- **Security Standards**: OWASP Top 10 compliance
- **Accessibility**: WCAG 2.1 AA compliance
- **API Standards**: RESTful API design principles

### 3.5 Software System Attributes

#### 3.5.1 Security
- **Authentication**: JWT-based authentication with refresh tokens
- **Authorization**: Role-based access control with database-level security
- **Data Protection**: Encryption at rest and in transit
- **Input Validation**: Server-side validation for all user inputs
- **Rate Limiting**: API rate limiting to prevent abuse
- **Audit Logging**: Comprehensive logging of security events

#### 3.5.2 Reliability
- **Availability**: 99.5% uptime SLA
- **Fault Tolerance**: Graceful error handling and recovery
- **Data Backup**: Daily automated backups with 30-day retention
- **Disaster Recovery**: Multi-region deployment capability

#### 3.5.3 Usability
- **User Interface**: Intuitive, responsive design
- **Navigation**: Consistent navigation patterns
- **Feedback**: Clear error messages and success notifications
- **Accessibility**: Screen reader support, keyboard navigation
- **Performance**: Fast loading times and smooth interactions

#### 3.5.4 Portability
- **Browser Compatibility**: Support for modern browsers
- **Device Compatibility**: Responsive design for desktop and tablet
- **Platform Independence**: Web-based, no platform-specific dependencies

#### 3.5.5 Maintainability
- **Code Structure**: Modular, well-documented codebase
- **Version Control**: Git-based version control with branching strategy
- **Documentation**: Comprehensive API and code documentation
- **Testing**: Unit tests, integration tests, and end-to-end tests

### 3.6 Other Requirements

#### 3.6.1 Legal Requirements
- **Data Privacy**: GDPR compliance for EU users
- **Terms of Service**: Clear terms and conditions
- **Content Ownership**: User-generated content ownership rights
- **Intellectual Property**: Protection of platform IP and user data

#### 3.6.2 Ethical Requirements
- **AI Content**: Ensure AI-generated content is appropriate and unbiased
- **Assessment Integrity**: Fair and secure assessment environment
- **Data Usage**: Transparent data collection and usage policies
- **User Rights**: Right to data access, correction, and deletion

#### 3.6.3 Operational Requirements
- **Monitoring**: Real-time system monitoring and alerting
- **Logging**: Comprehensive audit logs for compliance
- **Backup**: Automated daily backups with disaster recovery
- **Support**: 24/7 technical support for critical issues

---

## Appendices

### Appendix A: Database Schema
[Refer to database schema files in backend/database/]

### Appendix B: API Documentation
[Refer to controller and route files in backend/src/]

### Appendix C: User Interface Mockups
[Refer to component files in frontend1/components/]

### Appendix D: Test Cases
[To be developed during implementation phase]

### Appendix E: Deployment Guide
[Refer to SETUP_GUIDE.md and deployment documentation]

---

**End of Software Requirements Specification**

**Approval Signatures:**

Project Manager: ___________________________ Date: ____________

Technical Lead: ___________________________ Date: ____________

Product Owner: ___________________________ Date: ____________

Client Representative: ___________________________ Date: ____________