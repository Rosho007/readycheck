# AI Development Log (Code0)

## 1. Debugging MongoDB connection errors
- **Problem:** My server failed with "Invalid connection string", then "bad auth: authentication failed".
- **How Code0 helped:** Code0 explained that "Invalid connection string" happens when the URI format is broken, for example special characters like @ in the password, and that "bad auth" means a wrong username/password or missing user permissions. It also reminded me to check IP access in Atlas.
- **What I verified myself:** I checked the database user in MongoDB Atlas, removed the < > placeholder, used the correct username, and set a password without special characters.
- **Outcome:** The server connected successfully and showed "MongoDB connected". The password is stored in .env, which is ignored by Git.