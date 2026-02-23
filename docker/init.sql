-- Enable useful PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- pg_trgm enables fast ILIKE/similarity search on product names
-- uuid-ossp enables uuid_generate_v4() for primary keys
