-- Everything the panel saves. Rows are only ever added: the current content of a
-- section is its highest version, and undoing means adding an old value again.
CREATE TABLE revisions (
  section TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  value TEXT NOT NULL CHECK (json_valid(value)),
  saved_at TEXT NOT NULL,
  saved_by TEXT NOT NULL,
  -- Set when this version brought an older one back.
  restored_from INTEGER,
  PRIMARY KEY (section, version)
) STRICT;

CREATE TRIGGER revisions_no_update BEFORE UPDATE ON revisions
BEGIN SELECT RAISE(ABORT, 'revisions are never changed'); END;

CREATE TRIGGER revisions_no_delete BEFORE DELETE ON revisions
BEGIN SELECT RAISE(ABORT, 'revisions are never deleted'); END;
