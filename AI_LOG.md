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