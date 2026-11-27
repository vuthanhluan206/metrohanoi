PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fullname TEXT NOT NULL CHECK (length(fullname) BETWEEN 1 AND 100),
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  wallet_balance NUMERIC NOT NULL DEFAULT 0 CHECK (wallet_balance >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN'))
);

CREATE TABLE lines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE'))
);

CREATE TABLE stations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  line_id INTEGER NOT NULL REFERENCES lines(id),
  name TEXT NOT NULL,
  order_index INTEGER NOT NULL CHECK (order_index > 0),
  UNIQUE (line_id, order_index)
);

CREATE TABLE ticket_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('SINGLE', 'DAILY', 'MONTHLY')),
  price NUMERIC NOT NULL CHECK (price > 0),
  valid_days INTEGER NOT NULL CHECK (valid_days > 0),
  requires_priority INTEGER NOT NULL DEFAULT 0 CHECK (requires_priority IN (0, 1))
);

CREATE TABLE relatives (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  fullname TEXT NOT NULL,
  birth_date TEXT NOT NULL,
  relationship TEXT NOT NULL,
  deleted_at TEXT,
  UNIQUE (id, user_id)
);

CREATE TABLE priority_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  relative_id INTEGER,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  rejection_reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at TEXT,
  reviewed_by INTEGER REFERENCES users(id),
  FOREIGN KEY (relative_id, user_id) REFERENCES relatives(id, user_id)
);

CREATE TABLE tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  ticket_type_id INTEGER NOT NULL REFERENCES ticket_types(id),
  line_id INTEGER NOT NULL REFERENCES lines(id),
  qr_code TEXT NOT NULL UNIQUE,
  origin_station_id INTEGER REFERENCES stations(id),
  destination_station_id INTEGER REFERENCES stations(id),
  purchase_price NUMERIC NOT NULL CHECK (purchase_price > 0),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'USED', 'EXPIRED')),
  purchased_at TEXT NOT NULL DEFAULT (datetime('now')),
  valid_from TEXT NOT NULL,
  expires_at TEXT NOT NULL CHECK (expires_at > valid_from),
  used_at TEXT,
  relative_id INTEGER REFERENCES relatives(id),
  passenger_name TEXT,
  UNIQUE (id, user_id),
  CHECK (
    (origin_station_id IS NULL AND destination_station_id IS NULL)
    OR (origin_station_id IS NOT NULL AND destination_station_id IS NOT NULL AND origin_station_id <> destination_station_id)
  ),
  CHECK ((status = 'USED' AND used_at IS NOT NULL) OR (status <> 'USED' AND used_at IS NULL)),
  CHECK (used_at IS NULL OR used_at >= valid_from)
);

CREATE TABLE trips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  line_id INTEGER NOT NULL REFERENCES lines(id),
  trip_code TEXT NOT NULL UNIQUE,
  direction TEXT NOT NULL CHECK (direction IN ('OUTBOUND', 'INBOUND')),
  departure_time TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 100 CHECK (capacity BETWEEN 1 AND 10000),
  status TEXT NOT NULL DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'RUNNING', 'COMPLETED', 'CANCELLED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE journeys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER NOT NULL REFERENCES tickets(id),
  origin_station_id INTEGER NOT NULL REFERENCES stations(id),
  destination_station_id INTEGER REFERENCES stations(id),
  checked_in_at TEXT NOT NULL DEFAULT (datetime('now')),
  checked_out_at TEXT,
  checked_in_by INTEGER NOT NULL REFERENCES users(id),
  checked_out_by INTEGER REFERENCES users(id),
  active_ticket_id INTEGER GENERATED ALWAYS AS (
    CASE WHEN checked_out_at IS NULL THEN ticket_id ELSE NULL END
  ) VIRTUAL,
  UNIQUE (active_ticket_id),
  CHECK (destination_station_id IS NULL OR destination_station_id <> origin_station_id),
  CHECK (
    (destination_station_id IS NULL AND checked_out_at IS NULL AND checked_out_by IS NULL)
    OR (destination_station_id IS NOT NULL AND checked_out_at IS NOT NULL AND checked_out_by IS NOT NULL)
  ),
  CHECK (checked_out_at IS NULL OR checked_out_at >= checked_in_at)
);

CREATE TABLE wallet_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  ticket_id INTEGER,
  type TEXT NOT NULL CHECK (type IN ('TOPUP', 'BUY_TICKET', 'REFUND')),
  amount NUMERIC NOT NULL CHECK (amount > 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  idempotency_key TEXT NOT NULL CHECK (length(trim(idempotency_key)) > 0),
  UNIQUE (user_id, idempotency_key),
  FOREIGN KEY (ticket_id, user_id) REFERENCES tickets(id, user_id),
  CHECK (
    (type = 'TOPUP' AND ticket_id IS NULL)
    OR (type IN ('BUY_TICKET', 'REFUND') AND ticket_id IS NOT NULL)
  )
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE sos_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  issue_type TEXT NOT NULL,
  station_id INTEGER REFERENCES stations(id),
  trip_id INTEGER REFERENCES trips(id),
  carriage_number INTEGER,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RESOLVED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  resolved_at TEXT,
  resolved_by INTEGER REFERENCES users(id)
);

CREATE INDEX idx_tickets_user_time ON tickets(user_id, purchased_at);
CREATE INDEX idx_trips_departure ON trips(departure_time, line_id);
CREATE INDEX idx_journeys_ticket_time ON journeys(ticket_id, checked_in_at);
CREATE INDEX idx_transactions_user_time ON wallet_transactions(user_id, created_at);
CREATE INDEX idx_priority_owner ON priority_applications(user_id, relative_id, status);
CREATE INDEX idx_sos_status_time ON sos_alerts(status, created_at);
