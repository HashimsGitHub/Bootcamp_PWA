-- Create users table
CREATE TABLE IF NOT EXISTS homehelper_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL COLLATE NOCASE UNIQUE,
    pin TEXT NOT NULL CHECK(length(pin) = 4 AND pin NOT GLOB '*[^0-9]*'),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Create grocery table
CREATE TABLE IF NOT EXISTS grocery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item TEXT NOT NULL,
    quantity TEXT,
    category TEXT DEFAULT 'General',
    purchased INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER REFERENCES homehelper_users(id)
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    start_time TEXT NOT NULL,
    end_time TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER REFERENCES homehelper_users(id)
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'Medium',
    due_date TEXT,
    completed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER REFERENCES homehelper_users(id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_grocery_user ON grocery(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON homehelper_users(username);
