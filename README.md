# ReadyCheck

## Project description
ReadyCheck is a MERN web app that helps students and job seekers handle take-home coding assessments.
You paste an assessment email, and ReadyCheck turns it into a checklist with the deadline, tech stack and evaluation weights.
It can also check your GitHub repository and give a readiness score out of 100 before you submit.

**Why I built it:** when I received a 72-hour assessment email with many requirements, I realised how easy it is to miss
a requirement or leak a secret file under time pressure. ReadyCheck makes sure nothing is missed.

## Features
- **Paste an assessment email** and automatically extract:
  - the deadline (e.g. "within 72 hours" or "within 3 days")
  - the tech stack (MongoDB, Express, React, Node, etc.)
  - evaluation weights, with a warning if they don't add up to 100%
  - a checklist of requirements from bullet points
- **Live deadline countdown** (e.g. "1d 20h 39m left")
- **"How you'll be scored"** view with a bar for each evaluation weight
- **Interactive checklist** with a progress bar, saved in MongoDB
- **Status tracking:** received → in progress → submitted → interview → offer / rejected
- **Repo Readiness Checker:** checks a public GitHub repo and scores it out of 100:
  - README exists (15) and has the key sections (25)
  - no `.env` file committed (20)
  - `.gitignore` exists (10)
  - tests are included (10)
  - 5+ commits (10)
  - last commit before the deadline (10)
- **Validation and clear error messages** on both frontend and backend (400 / 404 / 429 / 500)

## Tech stack
- **MongoDB Atlas** + **Mongoose** (database)
- **Express.js** + **Node.js** (backend API)
- **React.js** with **Vite** (frontend)
- **GitHub REST API** (repo readiness checks)
- **Code0 (CodeZero)** VS Code extension (AI-assisted development)

## Application architecture
```
readycheck-mern/
├── server/                        # Node.js + Express backend (port 5000)
│   ├── server.js                  # Express app + MongoDB connection
│   ├── models/Assessment.js       # Database schema
│   ├── controllers/               # Request handling + validation
│   ├── routes/                    # API URLs
│   ├── services/
│   │   ├── emailParser.js         # Reads assessment emails
│   │   └── repoChecker.js         # GitHub readiness checks
│   └── middleware/errorHandler.js # Central error handling
├── client/                        # React frontend (port 5173)
│   ├── vite.config.js             # Forwards /api requests to the backend
│   └── src/
│       ├── api.js                 # All backend calls in one place
│       ├── App.jsx                # Screen navigation
│       └── components/
│           ├── AssessmentList.jsx    # Home: all assessments
│           ├── NewAssessment.jsx     # Paste an email
│           └── AssessmentDetail.jsx  # Countdown, weights, checklist, readiness
└── AI_LOG.md                      # How I used Code0
```

**How it works:** React (port 5173) sends `/api` requests, Vite forwards them to Express (port 5000),
Express uses the services to parse emails or check GitHub, and saves data in MongoDB Atlas.

## API endpoints
| Method | URL | Purpose |
|---|---|---|
| POST | `/api/assessments` | Paste an email and save the parsed assessment |
| GET | `/api/assessments` | List all assessments (nearest deadline first) |
| GET | `/api/assessments/:id` | Get one assessment |
| PATCH | `/api/assessments/:id/checklist/:itemId` | Tick / untick a checklist item |
| PATCH | `/api/assessments/:id/status` | Change status |
| POST | `/api/assessments/:id/readiness` | Check a GitHub repo and save the score |

## Setup and installation
1. Install **Node.js 18+** and create a free **MongoDB Atlas** cluster.
2. Clone the repo and install both parts:
   ```bash
   git clone https://github.com/Rosho007/readycheck.git
   cd readycheck/server
   npm install
   cd ../client
   npm install
   ```
3. Create `server/.env`:
   ```
   MONGO_URI=your-mongodb-atlas-connection-string
   PORT=5000
   ```
4. In MongoDB Atlas → Network Access, add your current IP address.

## How to run
Open **two terminals**:

**Terminal 1 (backend):**
```bash
cd server
node server.js
```
You should see "MongoDB connected" and "Server running on port 5000".

**Terminal 2 (frontend):**
```bash
cd client
npm run dev
```
Then open **http://localhost:5173** in your browser.

**Quick backend tests** (inside `server`, while the backend is running):
```bash
node testRequest.js      # creates a sample assessment
node testReadliness.js   # checks this repo's readiness score
```

## Screenshots
**Home: all assessments**
![Home screen](screenshots/home.png)

**Assessment details: countdown, tech stack and scoring weights**
![Assessment details](screenshots/detail.png)

**Interactive checklist**
![Checklist](screenshots/checklist.png)

**Repo readiness check: this repo scores 100/100**
![Readiness check](screenshots/readiness.png)

## AI development experience (Code0)
I used the Code0 VS Code extension (with the free OpenRouter model) during development.
Full details are in [AI_LOG.md](AI_LOG.md). So far:
1. **Debugging MongoDB connection errors:** Code0 explained the causes of "Invalid connection string" and "bad auth".
2. **Reviewing the email parser:** Code0 found 3 weak points in my regex patterns; I fixed the deadline parsing.
   I also rejected an unsafe Code0 command that tried to search my whole disk.

## Known limitations
- No user login yet (single-user app)
- The email parser works best when requirements are written as bullet points
- GitHub checks work only for public repos, and unauthenticated GitHub API calls are limited to 60 per hour
- MongoDB Atlas only accepts connections from IP addresses on its access list