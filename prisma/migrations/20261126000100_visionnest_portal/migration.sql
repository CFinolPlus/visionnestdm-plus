CREATE TABLE vn_gift (
 id text PRIMARY KEY, workspace text NOT NULL REFERENCES "Workspace"(id) ON DELETE CASCADE,
 title text NOT NULL, body text NOT NULL);
CREATE INDEX vn_gift_ws ON vn_gift(workspace);
CREATE TABLE vn_lead (
 id text PRIMARY KEY, workspace text NOT NULL REFERENCES "Workspace"(id) ON DELETE CASCADE,
 email text NOT NULL, marketing boolean NOT NULL DEFAULT false, withdrawn boolean NOT NULL DEFAULT false,
 created timestamptz NOT NULL DEFAULT now(), UNIQUE(workspace,email));
CREATE TABLE vn_visit (
 ticket text PRIMARY KEY, campaign text NOT NULL REFERENCES "Automation"(id) ON DELETE CASCADE,
 gift text NOT NULL REFERENCES vn_gift(id) ON DELETE CASCADE,
 button text NOT NULL, created timestamptz NOT NULL DEFAULT now(),
 lead text REFERENCES vn_lead(id) ON DELETE SET NULL, registered timestamptz);
CREATE INDEX vn_visit_campaign ON vn_visit(campaign,lead);
CREATE TABLE vn_consent (
 id bigserial PRIMARY KEY, lead text NOT NULL REFERENCES vn_lead(id) ON DELETE CASCADE,
 action text NOT NULL, recorded timestamptz NOT NULL DEFAULT now());
