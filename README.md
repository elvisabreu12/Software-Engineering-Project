# WHT_RBT (White Rabbit): IT Ticketing System

A helpdesk web app where employees open IT tickets and IT staff manage them. It has three roles, an AI assistant that answers from past solved tickets, similar-ticket suggestions, automatic assignment, and SLA tracking.

| Part | Technology | Runs on |
|------|------------|---------|
| Frontend | HTML, CSS and plain JavaScript (no build step) | any static server (for example VS Code Live Server) |
| Backend API | Python, FastAPI, SQLAlchemy | `http://127.0.0.1:8000` |
| Database | MySQL | your own computer (`localhost:3306`) |
| Chatbot | FastAPI, ChromaDB, Claude API | `http://127.0.0.1:8001` |

```
Browser (frontend)  --->  Backend API :8000  --->  MySQL (TicketingDB)
        |                       |
        |                       +--->  Chatbot :8001  (ChromaDB + Claude)
        +----------------------------------^   (the chat bubble talks to :8001 directly)
```

---

## 1. What you need to install first

- **Python 3.10 or newer** (3.11 or 3.12 are fine). Check with `python3 --version`.
- **MySQL 8** (Server, plus MySQL Workbench if you like a visual tool).
- **Git**.
- **VS Code** with the *Live Server* extension (or any way to serve the `frontend` folder).
- An **Anthropic API key**, only needed for the chatbot. Ask the team lead. The rest of the app works without it.

---

## 2. Get the code

```bash
git clone <the repository URL>
cd "White Rabbit Project"
```

Folder names have spaces, so keep the quotes around paths in the terminal.

---

## 3. Set up the database

Everyone has their **own local copy** of the database. Tickets you create are saved on your computer only, and nobody else sees them. Git shares the code and the SQL files, not the data.

1. Open MySQL Workbench (or the `mysql` command line) and connect to your local server.
2. Run `backend/Ticketing_Database.sql`. This creates the `TicketingDB` database, all the tables, and the 3 roles.
3. Run `backend/seed_data.sql` **once**. This adds test categories, users, tickets and comments. Running it twice creates duplicates.

### Test logins

All three use the password `Test1234!`

| Email | Role |
|-------|------|
| `admin@test.com` | Administrator |
| `agent@test.com` | Agent |
| `user@test.com` | End User |

### Adding a table to an old database

If you already have a database and a new table is added later (like `UserSkills`), **don't drop the database**. Run only the new `CREATE TABLE` statement in a query tab, with `USE TicketingDB;` first.

The `UserSkills` table must look like this. The level column is called `Level` (the backend code expects that name):

```sql
CREATE TABLE UserSkills (
    SkillID INT AUTO_INCREMENT PRIMARY KEY,
    UserID INT NOT NULL,
    Skill VARCHAR(50) NOT NULL,
    Level VARCHAR(20) NOT NULL,

    CONSTRAINT FK_UserSkills_User
    FOREIGN KEY (UserID)
    REFERENCES Users(UserID)
);
```

---

## 4. Set up the backend

All backend commands run inside the `backend` folder.

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements-local.txt
```

> Use **`requirements-local.txt`**. The pinned `requirements.txt` can fail on some Python versions.

### Create the `.env` file

The `.env` file holds your private settings. Create it **inside the `backend` folder**. It is never committed to Git.

```env
DATABASE_URL="mysql+pymysql://YOUR_MYSQL_USER:YOUR_MYSQL_PASSWORD@localhost:3306/TicketingDB"
SECRET_KEY="paste-a-long-random-string-here"
ANTHROPIC_API_KEY="your-anthropic-api-key"
RAGBOT_SYNC_KEY="any-shared-secret-string"
```

| Setting | What it is |
|---------|------------|
| `DATABASE_URL` | How the backend reaches MySQL: `mysql+pymysql://USER:PASSWORD@HOST:PORT/DATABASE`. Use your own MySQL user and password. If your password has special characters like `@` or `#`, URL-encode them (`@` becomes `%40`). |
| `SECRET_KEY` | Signs the login tokens. Make a random one with `python3 -c "import secrets; print(secrets.token_hex(32))"`. Do not share it. |
| `ANTHROPIC_API_KEY` | Lets the chatbot call Claude. Not needed unless you run the chatbot. |
| `RAGBOT_SYNC_KEY` | A shared secret so only the main backend can tell the chatbot to index a new note. Put the same value in the `.env` used by both servers (they share one file here). |

Use plain straight quotes and one setting per line. Don't leave placeholder text such as `<password>` in the values.

**Never commit `.env` or share your keys.** Make sure `.gitignore` lists `.env`, `venv/`, `__pycache__/` and `chroma_data/`.

### Check the database connection

```bash
python3 database.py
```

You should see `✅ Successfully connected to the database!`. If not, see Troubleshooting below.

### Start the API

```bash
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive API docs are at `http://127.0.0.1:8000/docs`.

### Start the chatbot (optional)

Open a **second terminal**, activate the same virtual environment, then:

```bash
cd backend
source venv/bin/activate
uvicorn ragbot:app --port 8001 --reload
```

The first start is slow because it downloads a small local embedding model (internet needed). The bot answers only from past tickets' internal IT notes. If the chatbot is off, everything else still works. Saving a note just prints a message instead of indexing it. To rebuild the bot's knowledge by hand, send `POST http://127.0.0.1:8001/sync-knowledge-base` (you can do this from the `/docs` page).

---

## 5. Start the frontend

The frontend is plain files in the `frontend` folder, so you only need to serve them.

**VS Code Live Server (easiest):** right-click `frontend/homepage.html` and choose *Open with Live Server*. It opens on port 5500.

**Or from the terminal:**
```bash
cd frontend
python3 -m http.server 3000
```
Then open `http://localhost:3000/homepage.html`.

> The backend only accepts requests from these addresses: ports **3000, 3001, 5500 and 8080** on `localhost` or `127.0.0.1`. If you serve the frontend on another port you will get a CORS error. Add that port in `backend/main.py` (the `allow_origins` list).

The frontend finds the backend through one line at the top of `frontend/app.js`:
```js
const API = "http://127.0.0.1:8000";
```
The chat bubble uses the chatbot address in `frontend/chat-widget.js`.

Log in with one of the test accounts above.

---

## 6. How it works

- **Roles**: 1 = End User, 2 = Agent, 3 = Administrator. The backend checks the role on every request. Hiding a button in the page is only for convenience.
- **Login**: `POST /login` checks the bcrypt-hashed password and returns a token (valid for 60 minutes). The page keeps it in the browser and sends it as `Authorization: Bearer <token>`.
- **Tickets**: end users see only their own tickets. Agents and admins see all of them and can change status and assignment.
- **Comments**: normal comments are visible to the ticket's owner. *Internal comments* are for agents and admins only.
- **Similar tickets and incidents**: the backend compares ticket text to find look-alike tickets and groups of open tickets that look like one shared problem (admin dashboard).
- **Auto-assign and SLA**: when a ticket is created, the backend tries to match it to the best agent using the skills saved in agent profiles (if nobody fits, it stays unassigned). There is also an SLA summary endpoint for staff.
- **Chatbot**: answers using only the internal notes written on past tickets, and tells the user to open a ticket when it doesn't know.
- **Dashboards**: the admin and user dashboards open the ticket lists inside the page (they use an embedded frame). The page address remembers which list is open, so a refresh keeps you there.
- **Themes**: light, dark, or match the device. Chosen on the Settings page and saved in the browser.

### Folder map

```
backend/
  main.py             all API routes (tickets, comments, users, profile...)
  models.py           database tables as Python classes
  database.py         connection to MySQL (reads DATABASE_URL)
  security.py         password hashing and login tokens
  similarity.py       similar-ticket matching
  assigning.py        auto-assign logic
  Sla.py              SLA calculations
  ragbot.py           the chatbot server (port 8001)
  Ticketing_Database.sql, seed_data.sql   database setup
  requirements-local.txt                  Python packages
frontend/
  homepage.html, about.html               public pages
  loginpage.html, registerpage.html       sign in / sign up
  user_Dash.html, admin_Dash.html         dashboards
  TIcket_Q.html                           ticket lists and the New Ticket form
  ticket.html                             one ticket's details and comments
  staff.html, employees.html              admin pages
  profile.html, settings.html             profile, password, theme
  app.js                                  shared code (API calls, sidebar, theme)
  theme.css, dark.css, dash.css           styles
  chat-widget.js                          the chat bubble
```

---

## 7. Troubleshooting

| Problem | Likely cause and fix |
|---------|----------------------|
| `Could not reach the server. Is the backend running?` | The backend isn't running, **or** it crashed on that request (a crash looks the same in the browser). Check the terminal where `uvicorn` runs for the real error. |
| Error mentioning an unknown column or table | Your database is missing a newer table or column. Run the matching `CREATE TABLE` from the SQL file (see "Adding a table to an old database"). |
| `python-dotenv could not parse statement` | A line in `.env` is malformed. One `NAME="value"` per line, straight quotes, no placeholder text, no blank values. |
| `Expected string or URL` / `NoneType` for `DATABASE_URL` | `.env` is missing, in the wrong folder, or `DATABASE_URL` is empty. It must be in `backend/`. |
| `Access denied for user` | Wrong MySQL user or password in `DATABASE_URL`. |
| `ModuleNotFoundError: No module named 'jwt'` (or another package) | The virtual environment isn't active, or packages weren't installed. Run `source venv/bin/activate` and `pip install -r requirements-local.txt`. |
| `uvicorn: command not found` | The virtual environment isn't active. Activate it first. |
| CORS error in the browser console | The frontend is on a port the backend doesn't allow. Use 5500, 3000, 3001 or 8080, or add yours in `main.py`. |
| Page looks unchanged after an update | The browser is showing an old saved copy. Hard refresh with Cmd+Shift+R (Ctrl+Shift+R on Windows). |
| Chat bubble gives an error | The chatbot server on port 8001 isn't running, or `ANTHROPIC_API_KEY` is missing. |

---
