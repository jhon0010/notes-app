CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username);

ALTER TABLE notes ADD COLUMN IF NOT EXISTS user_id BIGINT;

INSERT INTO users (username, password_hash)
VALUES ('admin', crypt('ensolvers', gen_salt('bf')))
ON CONFLICT (username) DO NOTHING;

UPDATE notes
SET user_id = (SELECT id FROM users WHERE username = 'admin')
WHERE user_id IS NULL;

ALTER TABLE notes
    ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE notes
    ADD CONSTRAINT fk_notes_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
