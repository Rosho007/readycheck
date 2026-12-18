# AI Development Log (Code0)

## 1. Debugging MongoDB connection errors
- **Problem:** My server failed with "Invalid connection string", then "bad auth: authentication failed".
- **How Code0 helped:** (write in your words what Code0 explained)
- **What I verified myself:** I checked the database user in MongoDB Atlas, removed the < > placeholder, used the correct username, and set a password without special characters like @.
- **Outcome:** The server connected successfully and showed "MongoDB connected". The password is stored in .env, which is ignored by Git.
