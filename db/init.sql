CREATE TYPE order_status AS ENUM (
    'new', 'awaiting_consultation', 'in_progress', 'clarifying',
    'awaiting_payment', 'production', 'awaiting_delivery', 'delivery', 'done', 'cancelled', 'rejected'
);

CREATE TYPE order_category AS ENUM (
    'cabinet', 'shelf', 'table', 'manicure', 'reception',
    'visage', 'fitting', 'mirror_hanger', 'misc', 'turnkey'
);

CREATE TYPE support_status AS ENUM ('new', 'in_progress', 'resolved');

CREATE TYPE support_topic AS ENUM ('change', 'cancel', 'damaged', 'other');

CREATE TYPE social_status AS ENUM ('new', 'pending_approval', 'approved', 'published', 'failed');

CREATE FUNCTION generate_order_number() RETURNS TEXT AS $$
DECLARE
    alphabet CONSTANT TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    candidate TEXT;
BEGIN
    LOOP
        candidate := '';
        FOR i IN 1..6 LOOP
            candidate := candidate || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
        END LOOP;
        EXIT WHEN NOT EXISTS (SELECT 1 FROM orders WHERE number = candidate);
    END LOOP;
    RETURN candidate;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    telegram_id BIGINT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    phone       TEXT,
    username    TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    number          TEXT NOT NULL UNIQUE DEFAULT generate_order_number() CHECK (number ~ '^[A-Z0-9]{6}$'),
    user_id         UUID NOT NULL REFERENCES users(id),
    category        order_category NOT NULL,
    parameters      JSONB NOT NULL DEFAULT '{}'::jsonb,
    price           NUMERIC(10, 2),
    photo_urls      TEXT[] NOT NULL DEFAULT '{}',
    status          order_status NOT NULL DEFAULT 'new',
    manager_email   TEXT,
    paid_at         TIMESTAMPTZ,
    delivery_address       TEXT,
    delivery_warehouse_ref TEXT,
    tracking_number        TEXT,
    parcel_weight          NUMERIC(6, 2),
    created_at      TIMESTAMPTZ NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS managers (
    email     TEXT PRIMARY KEY,
    name      TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_admin  BOOLEAN NOT NULL DEFAULT false
);

CREATE OR REPLACE FUNCTION assign_manager() RETURNS trigger AS $$
BEGIN
    IF NEW.manager_email IS NULL THEN
        PERFORM pg_advisory_xact_lock(7001);
        SELECT m.email INTO NEW.manager_email
        FROM managers m
        WHERE m.is_active
        ORDER BY
            (SELECT count(*) FROM orders o WHERE o.manager_email = m.email AND o.status NOT IN ('done', 'cancelled', 'rejected')),
            random()
        LIMIT 1;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS orders_assign_manager ON orders;

CREATE TRIGGER orders_assign_manager
    BEFORE INSERT ON orders
    FOR EACH ROW EXECUTE FUNCTION assign_manager();

CREATE TABLE IF NOT EXISTS category_prices (
    category   TEXT PRIMARY KEY,
    base_price NUMERIC(10, 2) NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS warehouses (
    ref              TEXT PRIMARY KEY,
    name             TEXT NOT NULL,
    city_name        TEXT,
    city_ref         TEXT,
    number           TEXT,
    category         TEXT,
    type_ref         TEXT,
    latitude         DOUBLE PRECISION,
    longitude        DOUBLE PRECISION,
    max_place_weight NUMERIC(8, 2),
    max_total_weight NUMERIC(8, 2),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS warehouses_location_idx ON warehouses (latitude, longitude);

CREATE TABLE IF NOT EXISTS order_status_history (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id   UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status     order_status NOT NULL,
    changed_by_email TEXT,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support_requests (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at    TIMESTAMPTZ NOT NULL UNIQUE,
    topic         support_topic NOT NULL,
    order_number  TEXT,
    description   TEXT NOT NULL,
    contact       TEXT NOT NULL,
    photo_urls    TEXT[] NOT NULL DEFAULT '{}',
    status        support_status NOT NULL DEFAULT 'new',
    manager_email TEXT
);

CREATE TABLE IF NOT EXISTS bot_visits (
    telegram_id   BIGINT PRIMARY KEY,
    source        TEXT NOT NULL,
    first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS social_posts (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    number             INTEGER GENERATED ALWAYS AS IDENTITY UNIQUE,
    order_number       TEXT UNIQUE REFERENCES orders(number),
    brief              TEXT NOT NULL,
    photo_url          TEXT NOT NULL,
    caption            TEXT,
    status             social_status NOT NULL DEFAULT 'new',
    publish_at         TIMESTAMPTZ,
    published_at       TIMESTAMPTZ,
    channel_message_id BIGINT,
    error              TEXT,
    manager_email      TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION assign_support_manager() RETURNS trigger AS $$
BEGIN
    IF NEW.manager_email IS NULL THEN
        IF NEW.order_number IS NOT NULL THEN
            SELECT o.manager_email INTO NEW.manager_email FROM orders o WHERE o.number = NEW.order_number;
        END IF;
        IF NEW.manager_email IS NULL THEN
            PERFORM pg_advisory_xact_lock(7002);
            SELECT m.email INTO NEW.manager_email
            FROM managers m
            WHERE m.is_active
            ORDER BY
                (SELECT count(*) FROM support_requests s WHERE s.manager_email = m.email AND s.status <> 'resolved'),
                random()
            LIMIT 1;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS support_assign_manager ON support_requests;

CREATE TRIGGER support_assign_manager
    BEFORE INSERT ON support_requests
    FOR EACH ROW EXECUTE FUNCTION assign_support_manager();