# KALKI Career Readiness Platform - System Architecture

## Overview
KALKI is a comprehensive AI-powered platform that helps engineering students assess and improve their job readiness through intelligent assessments, personalized learning, and professional tools.

## System Architecture (Block Diagram)

```plantuml
@startuml KALKI_System_Architecture_Block_Diagram
skinparam defaultFontColor #000000
skinparam backgroundColor #FFFFFF
skinparam defaultFontName Arial
skinparam defaultFontSize 12
skinparam shadowing false
skinparam roundcorner 10

title KALKI Career Readiness Platform\nBlock Diagram

' Main Components
rectangle "Frontend\n(Next.js)" as Frontend #87CEEB
rectangle "Backend\n(Node.js)" as Backend #FFD700
rectangle "Database\n(Supabase)" as Database #90EE90
rectangle "AI Services" as AI #FF69B4
rectangle "Storage\n(Cloudinary)" as Storage #87CEEB
rectangle "Real-time\n(Convex)" as Realtime #98FB98

' User Actors
actor "Student" as Student #E8F4F8
actor "TPO" as TPO #90EE90

' Connections
Student --> Frontend : Access Platform
TPO --> Frontend : Manage Students

Frontend --> Backend : API Calls
Backend --> Database : CRUD Operations
Backend --> AI : AI Requests
Backend --> Storage : File Upload/Download
Backend --> Realtime : Live Updates

' Module Boxes
note right of Frontend
  **Modules:**
  • Dashboard
  • Assessment
  • Learning
  • Career Tools
  • Coding Practice
end note

note right of Backend
  **APIs:**
  • Auth
  • Assessment
  • Courses
  • Tools
  • Interviews
end note

@enduml
```

## Use Case Diagram

```plantuml
@startuml KALKI_Use_Case_Diagram
skinparam defaultFontColor #000000
skinparam backgroundColor #FFFFFF
skinparam defaultFontName Arial
skinparam defaultFontSize 12
skinparam shadowing false
skinparam roundcorner 10

title KALKI Platform Use Cases

actor "Student" as Student
actor "TPO" as TPO
actor "AI System" as AI

rectangle "Authentication" {
  usecase "Login" as UC1
  usecase "Register" as UC2
  usecase "Reset Password" as UC3
}

rectangle "Assessment" {
  usecase "Take Assessment" as UC4
  usecase "View Results" as UC5
  usecase "Generate Questions" as UC6
}

rectangle "Learning" {
  usecase "Browse Courses" as UC7
  usecase "Take Course" as UC8
  usecase "Practice Coding" as UC9
}

rectangle "Career Tools" {
  usecase "Build Resume" as UC10
  usecase "Generate Cover Letter" as UC11
  usecase "Create Portfolio" as UC12
}

rectangle "TPO Features" {
  usecase "View Analytics" as UC13
  usecase "Manage Students" as UC14
  usecase "Generate Reports" as UC15
}

' Relationships
Student --> UC1
Student --> UC2
Student --> UC3
Student --> UC4
Student --> UC5
Student --> UC7
Student --> UC8
Student --> UC9
Student --> UC10
Student --> UC11
Student --> UC12

TPO --> UC1
TPO --> UC13
TPO --> UC14
TPO --> UC15

AI --> UC6

@enduml
```

## Sequence Diagram (Assessment Flow)

```plantuml
@startuml KALKI_Assessment_Sequence_Diagram
skinparam defaultFontColor #000000
skinparam backgroundColor #FFFFFF
skinparam defaultFontName Arial
skinparam defaultFontSize 11
skinparam shadowing false
skinparam roundcorner 5

title Assessment Process Sequence

actor "Student" as Student
participant "Frontend" as FE
participant "Backend" as BE
participant "AI Service" as AI
participant "Database" as DB

== Onboarding ==
Student -> FE: Access Platform
FE -> BE: Check Auth Status
BE -> DB: Verify User
DB --> BE: User Data
BE --> FE: Auth Response

== Assessment Start ==
Student -> FE: Start Assessment
FE -> BE: Request Questions
BE -> AI: Generate 30 Questions
AI --> BE: Questions Data
BE -> DB: Save Assessment Record
DB --> BE: Record ID
BE --> FE: Questions + Timer

== During Assessment ==
loop 30 times
    Student -> FE: Submit Answer
    FE -> BE: Save Answer
    BE -> DB: Store Answer
    DB --> BE: Success
    BE --> FE: Next Question
end

== Assessment Complete ==
Student -> FE: Finish Assessment
FE -> BE: Calculate Score
BE -> DB: Get All Answers
DB --> BE: Answer Data
BE -> BE: Score Calculation
BE -> DB: Save Final Score
DB --> BE: Success
BE --> FE: Results Data
FE -> Student: Show Results

@enduml
```

## Class Diagram

```plantuml
@startuml KALKI_Class_Diagram
skinparam defaultFontColor #000000
skinparam backgroundColor #FFFFFF
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam shadowing false
skinparam roundcorner 5

title KALKI Platform Class Diagram

class User {
  - id: String
  - email: String
  - full_name: String
  - role: String
  + login()
  + logout()
  + updateProfile()
}

class Assessment {
  - id: String
  - user_id: String
  - role_id: String
  - status: String
  - score: Number
  + startAssessment()
  + submitAnswer()
  + calculateScore()
}

class Question {
  - id: String
  - role_id: String
  - question_text: String
  - options: Array
  - correct_answer: String
  - difficulty: String
  + generateQuestion()
}

class Course {
  - id: String
  - title: String
  - content: String
  - difficulty: String
  + generateContent()
  + updateProgress()
}

class Resume {
  - id: String
  - user_id: String
  - content: String
  - template: String
  + generatePDF()
  + optimizeATS()
}

class Portfolio {
  - id: String
  - user_id: String
  - projects: Array
  - skills: Array
  + addProject()
  + updateSkills()
}

class TPO {
  - id: String
  - college_id: String
  - permissions: Array
  + viewAnalytics()
  + generateReports()
}

' Relationships
User ||--o{ Assessment : takes
User ||--o{ Course : enrolls
User ||--o{ Resume : creates
User ||--o{ Portfolio : manages
Assessment ||--o{ Question : contains
Question ||--o{ Assessment : belongs_to
TPO --|> User : inherits

@enduml
```

## Technology Stack
- **Frontend**: Next.js 15, React 19, TailwindCSS
- **Backend**: Node.js, Express.js
- **Database**: Supabase PostgreSQL
- **AI**: Groq API, Google Gemini
- **Real-time**: Convex, WebSocket
- **Storage**: Cloudinary
- **Hosting**: Vercel (frontend), Railway (backend)

## Key Features
1. **AI Assessment**: 30-question MCQ test with intelligent scoring
2. **Learning Platform**: AI-generated courses with progress tracking
3. **Career Tools**: Resume builder, cover letter generator, portfolio
4. **Coding Practice**: Interactive environment with Monaco Editor
5. **Mock Interviews**: AI-powered interview simulation
6. **TPO Dashboard**: Analytics and student management

## Data Flow
1. User registers → Profile creation → Role selection
2. Assessment generation → Question delivery → Answer collection
3. Score calculation → Results display → Recommendations
4. Learning access → Course completion → Certificate generation
5. Tool usage → Document creation → Download/Export