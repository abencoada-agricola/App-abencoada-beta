-- Private reference snapshot only. Not the operational app schema or an ERP write-back.
CREATE SCHEMA gmais_beta;
REVOKE ALL ON SCHEMA gmais_beta FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE gmais_beta."MODELO" (
 "ModCod" smallint PRIMARY KEY,
 "ModDes" character(30) NOT NULL
);
CREATE TABLE gmais_beta."FROTAS" (
 "Empcod" smallint NOT NULL CHECK ("Empcod"=2),
 "FroCod" integer NOT NULL,
 "ModCod" smallint REFERENCES gmais_beta."MODELO"("ModCod"),
 "FroFilCod" smallint,
 "FroSta" smallint,
 "FroTip" character(1),
 PRIMARY KEY ("Empcod","FroCod")
);
CREATE TABLE gmais_beta."UNIDAD" (
 "UniCod" character(2) PRIMARY KEY,
 "UniDes" character(15)
);
CREATE TABLE gmais_beta."MATERI" (
 "MatCod" integer PRIMARY KEY,
 "MatDes" character(70),
 "UniCod" character(2) REFERENCES gmais_beta."UNIDAD"("UniCod"),
 "MatSta" smallint
);
CREATE TABLE gmais_beta."LOCEST" (
 "Empcod" smallint NOT NULL CHECK ("Empcod"=2),
 "FilCod" smallint NOT NULL,
 "LocCod" smallint NOT NULL,
 "LocDes" character(40) NOT NULL,
 "LocSta" smallint,
 PRIMARY KEY ("Empcod","FilCod","LocCod")
);
CREATE TABLE gmais_beta."LOCSER" (
 "LseCod" integer PRIMARY KEY,
 "LseDes" character(35)
);
CREATE TABLE gmais_beta."IMPORTACOES" (
 "ImpHash" character(64) PRIMARY KEY,
 "ImpFonte" text NOT NULL CHECK ("ImpFonte"='GMAIS_ABENCOADA'),
 "ImpCapturadoEm" timestamptz NOT NULL,
 "ImpRecebidoEm" timestamptz NOT NULL DEFAULT clock_timestamp(),
 "ImpContagens" jsonb NOT NULL
);
DO $$
DECLARE name text;
BEGIN
 FOR name IN SELECT tablename FROM pg_tables WHERE schemaname='gmais_beta' LOOP
  EXECUTE format('ALTER TABLE gmais_beta.%I ENABLE ROW LEVEL SECURITY',name);
  EXECUTE format('ALTER TABLE gmais_beta.%I FORCE ROW LEVEL SECURITY',name);
 END LOOP;
END $$;
REVOKE ALL ON ALL TABLES IN SCHEMA gmais_beta FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA gmais_beta REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated, service_role;
COMMENT ON SCHEMA gmais_beta IS 'Limited authorized GMAIS cadastre snapshot for beta tests; no automatic synchronization or write-back. Private server access only.';
