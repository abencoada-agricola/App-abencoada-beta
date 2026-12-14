-- PostgreSQL ports of the four documented SQL Server triggers.
CREATE FUNCTION private.fleet_references() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,app,private AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW."FroCodApp" IS DISTINCT FROM OLD."FroCodApp" THEN RAISE EXCEPTION 'Fleet code is immutable' USING ERRCODE='23514'; END IF;
  IF NEW."FroVersaoReferencia"<OLD."FroVersaoReferencia" THEN RAISE EXCEPTION 'Version cannot decrease' USING ERRCODE='23514'; END IF;
  IF NEW."FroVersaoReferencia"=OLD."FroVersaoReferencia" AND ROW(NEW."FroRefKm",NEW."FroRefMot",NEW."FroRefEle",NEW."FroRefOri",NEW."FroRefDat") IS DISTINCT FROM ROW(OLD."FroRefKm",OLD."FroRefMot",OLD."FroRefEle",OLD."FroRefOri",OLD."FroRefDat") THEN NEW."FroVersaoReferencia":=OLD."FroVersaoReferencia"+1; END IF;
  IF NEW."FroTanqueLitros" IS DISTINCT FROM OLD."FroTanqueLitros" THEN
   NEW."FroTanExiste":=1; NEW."FroTanMan":=1; NEW."FroTanLit":=NEW."FroTanqueLitros"; NEW."FroTanDat":=private.now7();
  END IF;
 END IF;
 IF NEW."FroTipo" NOT IN('Trator','Colhedora') THEN NEW."FroMedEle":=0; IF NEW."FroMedMot"=0 THEN NEW."FroMedKm":=1; END IF; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER "TRG_FROTAS_REFERENCIAS" BEFORE INSERT OR UPDATE ON app."FROTAS" FOR EACH ROW EXECUTE FUNCTION private.fleet_references();

CREATE FUNCTION private.location_references() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,app,private AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW."LomVersaoReferencia"<OLD."LomVersaoReferencia" THEN RAISE EXCEPTION 'Version cannot decrease' USING ERRCODE='23514'; END IF;
  IF NEW."LomRegistradoraLeitura" IS DISTINCT FROM OLD."LomRegistradoraLeitura" AND NEW."LomRegistradoraLeitura" IS NOT NULL THEN NEW."LomRegistradoraConferida":=NEW."LomRegistradoraLeitura"; END IF;
  IF NEW."LomVersaoReferencia"=OLD."LomVersaoReferencia" AND ROW(NEW."LomRegistradoraLeitura",NEW."LomRegistradoraConferida") IS DISTINCT FROM ROW(OLD."LomRegistradoraLeitura",OLD."LomRegistradoraConferida") THEN NEW."LomVersaoReferencia":=OLD."LomVersaoReferencia"+1; END IF;
 ELSIF NEW."LomRegistradoraLeitura" IS NOT NULL THEN NEW."LomRegistradoraConferida":=NEW."LomRegistradoraLeitura";
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER "TRG_LOCAIS_MATERIAIS_REFERENCIA" BEFORE INSERT OR UPDATE ON app."LOCAIS_MATERIAIS" FOR EACH ROW EXECUTE FUNCTION private.location_references();

CREATE FUNCTION private.refuel_test() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,app,private AS $$
DECLARE fleet_test smallint; local_test smallint;
BEGIN
 SELECT "FroTeste" INTO fleet_test FROM app."FROTAS" WHERE "FroId"=NEW."FroId";
 SELECT "LomTeste" INTO local_test FROM app."LOCAIS_MATERIAIS" WHERE "LomLocalCodigoApp"=NEW."AbaLocalCodigoApp" AND "LomMaterialCodigoApp"=NEW."AbaMaterialCodigoApp";
 IF NEW."AbaLocalCodigoApp" IS NOT NULL AND fleet_test=1 AND COALESCE(local_test,0)=0 THEN RAISE EXCEPTION 'Use a test location for this fleet' USING ERRCODE='23514'; END IF;
 NEW."AbaTeste":=CASE WHEN fleet_test=1 OR COALESCE(local_test,0)=1 THEN 1 ELSE 0 END;
 RETURN NEW;
END $$;
CREATE TRIGGER "TRG_ABASTECIMENTOS_TESTE" BEFORE INSERT OR UPDATE OF "FroId","AbaLocalCodigoApp","AbaMaterialCodigoApp","AbaTeste" ON app."ABASTECIMENTOS" FOR EACH ROW EXECUTE FUNCTION private.refuel_test();

CREATE FUNCTION private.movement_test() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,app,private AS $$
DECLARE origin_test smallint; destination_test smallint;
BEGIN
 SELECT "LomTeste" INTO origin_test FROM app."LOCAIS_MATERIAIS" WHERE "LomLocalCodigoApp"=NEW."MovLocalCodigoApp" AND "LomMaterialCodigoApp"=NEW."MovMaterialCodigoApp";
 SELECT "LomTeste" INTO destination_test FROM app."LOCAIS_MATERIAIS" WHERE "LomLocalCodigoApp"=NEW."MovDestinoCodigoApp" AND "LomMaterialCodigoApp"=NEW."MovMaterialCodigoApp";
 IF NEW."MovTipo"='transfer' AND COALESCE(origin_test,0)<>COALESCE(destination_test,0) THEN RAISE EXCEPTION 'Locations must share test classification' USING ERRCODE='23514'; END IF;
 NEW."MovTeste":=COALESCE(origin_test,0); RETURN NEW;
END $$;
CREATE TRIGGER "TRG_MOVIMENTOS_TESTE" BEFORE INSERT OR UPDATE OF "MovTipo","MovLocalCodigoApp","MovMaterialCodigoApp","MovDestinoCodigoApp","MovTeste" ON app."MOVIMENTOS" FOR EACH ROW EXECUTE FUNCTION private.movement_test();
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private FROM PUBLIC,anon,authenticated,service_role;
