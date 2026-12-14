-- Current beta selection verified in the read-only GMAIS browser grid.
-- Existing fleet identities and operations remain untouched.
CREATE TABLE beta_admin."FROTAS_CATALOGO_ATUAL" (
 "Empcod" smallint NOT NULL CHECK ("Empcod"=2),
 "FroCodApp" text NOT NULL REFERENCES app."FROTAS"("FroCodApp"),
 "FilCod" smallint NOT NULL,
 "FcaFonte" text NOT NULL,
 "FcaConsultadoEm" timestamptz NOT NULL,
 PRIMARY KEY ("Empcod","FroCodApp")
);
ALTER TABLE beta_admin."FROTAS_CATALOGO_ATUAL" ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_admin."FROTAS_CATALOGO_ATUAL" FORCE ROW LEVEL SECURITY;
REVOKE ALL ON beta_admin."FROTAS_CATALOGO_ATUAL" FROM PUBLIC,anon,authenticated,service_role;
