# AI Development Log (Code0)

## 1. Debugging MongoDB connection errors
- **Problem:** My server failed with "Invalid connection string", then "bad auth: authentication failed".
- **How Code0 helped:** Code0 explained that "Invalid connection string" happens when the URI format is broken, for example special characters like @ in the password, and that "bad auth" means a wrong username/password or missing user permissions. It also reminded me to check IP access in Atlas.
- **What I verified myself:** I checked the database user in MongoDB Atlas, removed the < > placeholder, used the correct username, and set a password without special characters.
- **Outcome:** The server connected successfully and showed "MongoDB connected". The password is stored in .env, which is ignored by Git.

## 3. Writing unit tests with Code0's Test Writer agent
- **Problem:** I needed automated tests for my email parser (deadline, tech stack, weights and checklist).
- **How Code0 helped:** I selected the Test Writer agent. It created server/tests/emailParser.test.js using Node's built-in test runner, and ran the tests. One test failed and caught a real bug: the checklist kept the line "React.js" because my "skip lines shorter than 8 characters" rule missed a word that is exactly 8 characters long (an off-by-one boundary bug).
- **What I verified myself:** I reviewed every command before allowing it, and cancelled Code0 when it tried to create an extra scratch file (check.js) in my repo. I changed the parser rule to "skip lines with fewer than 3 words", which is more reliable. I also found that one generated test expected no deadline for text that really contained one, so I rewrote the test file myself and checked every test against the parser's actual behaviour.
- **Outcome:** 11 tests, 11 passing. Tests run with `npm test` inside the server folder.

## 4. Security review with Code0's Security Reviewer agent
- **Problem:** Before submitting, I wanted to make sure no passwords or secrets were exposed in my public GitHub repo.
- **How Code0 helped:** I selected the Security Reviewer agent and asked it to check for leaked secrets, the .env and .gitignore setup, input validation, and how GitHub API URLs are built from user input. It ran read-only checks: it searched the whole Git history for any .env file ever committed, listed all tracked files looking for secrets, keys or credentials, and confirmed that server/.env is ignored by .gitignore.
- **What I verified myself:** I reviewed every command before allowing it and only allowed read-only ones. I cancelled a command from an old conversation that tried to run a file that doesn't exist. The review used up the free daily request limit, so I learned to give the agent narrow, specific questions.
- **Outcome:** No .env or secret files were ever committed, and the database password exists only in server/.env on my laptop. My own Repo Readiness Checker confirms this too ("No .env file committed: 20/20"). As an extra precaution I am changing the MongoDB password, because it appeared in screenshots I took during setup.

## 5. Final code review with Code0's PR Reviewer agent
- **Problem:** Before submitting, I wanted an independent review of my controllers, services and React components.
- **How Code0 helped:** I selected the PR Reviewer agent. It listed 6 findings: credentials in server/.env, no check that MONGO_URI exists, the GitHub token pattern, repo URL validation, no retry on GitHub rate limits, and no maximum length for the pasted email.
- **What I verified myself:** I checked each finding against my code instead of accepting the verdict blindly. Finding 1 was a false positive: server/.env is only on my machine, is ignored by .gitignore and was never committed, so deleting it would have broken the app. Findings 3, 4 and 5 were low risk: the GitHub token is optional and read from .env, the URL regex only allows safe characters, and rate limits already show a clear error and are listed as a known limitation.
- **Outcome:** I fixed the real issues: added server/.env.example (a safe template with no real password), made the server stop with a clear message if MONGO_URI is missing, and added a 20,000-character maximum for the pasted email in both the controller and the model. All 11 tests still pass.

## AI development experience (Code0)
I used the Code0 VS Code extension (with the free OpenRouter model) throughout development.
I reviewed every command before allowing it, and checked every suggestion against my own code.
Full details are in [AI_LOG.md](AI_LOG.md).

1. **Debugging MongoDB connection errors:** Code0 explained the causes of "Invalid connection string" and "bad auth".
2. **Reviewing the email parser:** Code0 found 3 weak points in my regex patterns, and I improved the deadline parsing. I rejected an unsafe command that tried to search my whole disk.
3. **Test Writer agent:** generated unit tests that caught a real off-by-one bug in my checklist rule. I fixed the rule and rewrote one incorrect AI-generated test myself. 11 tests now pass.
4. **Security Reviewer agent:** confirmed that no `.env` file or secret was ever committed to Git history.
5. **PR Reviewer agent:** final code review. I fixed the real issues (missing `MONGO_URI` check, a `.env.example` template, a maximum email length) and explained why the other findings were false positives or low risk.