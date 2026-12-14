-- Generated from the documented SQL Server catalog (structure only).
-- Never run on SQL Server. PostgreSQL domains preserve SQL bit and datetimeoffset(7) transport.
CREATE SCHEMA app; CREATE SCHEMA app_auth; CREATE SCHEMA private;
CREATE DOMAIN private.sql_bit AS smallint CHECK(VALUE IN (0,1));
CREATE FUNCTION private.valid_datetimeoffset7(value text) RETURNS boolean LANGUAGE plpgsql IMMUTABLE STRICT AS $$
BEGIN
 IF value !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,7})?(Z|[+-]\d{2}:\d{2})$' THEN RETURN false; END IF;
 PERFORM value::timestamptz; RETURN true;
EXCEPTION WHEN OTHERS THEN RETURN false; END $$;
CREATE DOMAIN private.datetimeoffset7 AS text CHECK(private.valid_datetimeoffset7(VALUE));
CREATE FUNCTION private.now7() RETURNS private.datetimeoffset7 LANGUAGE sql VOLATILE AS $$ SELECT (to_char(clock_timestamp() AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US')||'0Z')::private.datetimeoffset7 $$;
CREATE FUNCTION private.text_length(value text) RETURNS integer LANGUAGE sql IMMUTABLE STRICT AS $$ SELECT char_length(value) $$;
CREATE FUNCTION private.sql_len(value text) RETURNS integer LANGUAGE sql IMMUTABLE STRICT AS $$ SELECT char_length(rtrim(value,' ')) $$;
CREATE FUNCTION private.utf16_bytes(value text) RETURNS integer LANGUAGE sql IMMUTABLE STRICT AS $$ SELECT COALESCE(sum(CASE WHEN ascii(ch)>65535 THEN 4 ELSE 2 END),0)::integer FROM regexp_split_to_table(value,'') ch $$;

CREATE TABLE "app"."ABASTECIMENTOS" (
 "AbaId" uuid NOT NULL,
 "FroId" integer NOT NULL,
 "AbaData" date NOT NULL,
 "AbaOperadorNome" text NOT NULL CHECK(private.utf16_bytes("AbaOperadorNome")<=240),
 "UsuId" uuid,
 "AbaHorimetroMotor" numeric(18,8),
 "AbaHorimetroElevador" numeric(18,8),
 "AbaQuilometragem" numeric(18,8),
 "AbaLitros" numeric(18,8) NOT NULL,
 "AbaAssinaturaLegada" text,
 "AbaObservacoes" text NOT NULL DEFAULT ('') CHECK(private.utf16_bytes("AbaObservacoes")<=4000),
 "AbaCapturadoEm" private.datetimeoffset7 NOT NULL,
 "AbaRecebidoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "AbaOrigemAssinaturaLegada" text DEFAULT ('account') CHECK(private.utf16_bytes("AbaOrigemAssinaturaLegada")<=16),
 "AbaModoCapturaLegado" text DEFAULT ('quick') CHECK(private.utf16_bytes("AbaModoCapturaLegado")<=10),
 "AbaAbastecimentoAnteriorId" uuid,
 "AbaLocalCodigoApp" text CHECK(private.utf16_bytes("AbaLocalCodigoApp")<=60),
 "AbaMaterialCodigoApp" text CHECK(private.utf16_bytes("AbaMaterialCodigoApp")<=60),
 "AbaRegistradoraInicial" numeric(28,8),
 "AbaRegistradoraFinal" numeric(28,8),
 "AbaTanqueLitrosNaCaptura" numeric(28,8),
 "AbaExcessoTanqueConfirmado" private.sql_bit NOT NULL DEFAULT ((0)),
 "AbaTeste" private.sql_bit NOT NULL DEFAULT ((0)),
 "AbaRemovidoEm" private.datetimeoffset7,
 "AbaRemovidoPorId" uuid,
 "AbaRemovidoPorNome" text CHECK(private.utf16_bytes("AbaRemovidoPorNome")<=240),
 "AbaMotivoRemocao" text CHECK(private.utf16_bytes("AbaMotivoRemocao")<=2000),
 "AbaModoAbastecimento" varchar(8),
 "AbaFrenteTrabalhoDescricao" text CHECK(private.utf16_bytes("AbaFrenteTrabalhoDescricao")<=240),
 "AbaMedExiste" private.sql_bit NOT NULL,
 "AbaMedKm" private.sql_bit,
 "AbaMedMot" private.sql_bit,
 "AbaMedEle" private.sql_bit,
 "AbaAntExiste" private.sql_bit NOT NULL,
 "AbaAntKm" numeric(28,8),
 "AbaAntMot" numeric(28,8),
 "AbaAntEle" numeric(28,8),
 "AbaAntDat" private.datetimeoffset7,
 CONSTRAINT "PK_ABASTECIMENTOS" PRIMARY KEY ("AbaId"),
 CONSTRAINT "CK_ABASTECIMENTOS_26" CHECK ("AbaModoCapturaLegado"='full' OR "AbaModoCapturaLegado"='quick'),
 CONSTRAINT "CK_ABASTECIMENTOS_27" CHECK ("AbaHorimetroElevador">=(0) AND "AbaHorimetroElevador"<=(1000000000)),
 CONSTRAINT "CK_ABASTECIMENTOS_28" CHECK ("AbaHorimetroMotor">=(0) AND "AbaHorimetroMotor"<=(1000000000)),
 CONSTRAINT "CK_ABASTECIMENTOS_29" CHECK ("AbaQuilometragem">=(0) AND "AbaQuilometragem"<=(1000000000)),
 CONSTRAINT "CK_ABASTECIMENTOS_30" CHECK ("AbaLitros">(0) AND "AbaLitros"<=(1000000000)),
 CONSTRAINT "CK_ABASTECIMENTOS_32" CHECK ("AbaModoCapturaLegado"='quick' OR "AbaModoCapturaLegado"='full'),
 CONSTRAINT "CK_ABASTECIMENTOS_39" CHECK (private.text_length("AbaObservacoes")<=(1000)),
 CONSTRAINT "CK_ABASTECIMENTOS_40" CHECK ("AbaOrigemAssinaturaLegada"='declared' OR "AbaOrigemAssinaturaLegada"='account'),
 CONSTRAINT "CK_ABASTECIMENTOS_42" CHECK ("AbaFrenteTrabalhoDescricao" IS NULL OR private.utf16_bytes("AbaFrenteTrabalhoDescricao")<=(240)),
 CONSTRAINT "CK_ABASTECIMENTOS_ModoLegadoCompativel" CHECK ("AbaModoCapturaLegado" IS NULL OR "AbaModoCapturaLegado"='quick'),
 CONSTRAINT "CK_ABASTECIMENTOS_OrigemLegadaCompativel" CHECK ("AbaOrigemAssinaturaLegada" IS NULL OR "AbaOrigemAssinaturaLegada"='account' AND "UsuId" IS NOT NULL)
);

CREATE TABLE "app"."CHECKLIST_MODELOS" (
 "FroId" integer NOT NULL,
 "CmoVersao" integer NOT NULL,
 "CmoCriadoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "CmoCriadorId" uuid NOT NULL,
 "CmoPerguntasInformadas" private.sql_bit NOT NULL,
 CONSTRAINT "PK_CHECKLIST_MODELOS" PRIMARY KEY ("FroId","CmoVersao"),
 CONSTRAINT "CK_CHECKLIST_MODELOS_1" CHECK ("CmoVersao">(0))
);

CREATE TABLE "app"."CHECKLIST_PERGUNTAS" (
 "FroId" integer NOT NULL,
 "CmoVersao" integer NOT NULL,
 "CpeOrdem" integer NOT NULL,
 "CpePerguntaId" text CHECK(private.utf16_bytes("CpePerguntaId")<=72),
 "CpeTexto" text CHECK(private.utf16_bytes("CpeTexto")<=2000),
 CONSTRAINT "PK_CHECKLIST_PERGUNTAS" PRIMARY KEY ("FroId","CmoVersao","CpeOrdem")
);

CREATE TABLE "app"."CHECKLIST_PROVIDENCIAS" (
 "ChkId" uuid NOT NULL,
 "CprPerguntaChave" text NOT NULL CHECK(private.utf16_bytes("CprPerguntaChave")<=72),
 "CprObservacoes" text CHECK(private.utf16_bytes("CprObservacoes")<=4000),
 "CprResponsavelNome" text CHECK(private.utf16_bytes("CprResponsavelNome")<=240),
 "CprResponsavelId" uuid,
 "CprResolvidoEm" private.datetimeoffset7,
 CONSTRAINT "PK_CHECKLIST_PROVIDENCIAS" PRIMARY KEY ("ChkId","CprPerguntaChave"),
 CONSTRAINT "CK_CHECKLIST_PROVIDENCIAS_CprObservacoes_Unicode" CHECK (private.text_length("CprObservacoes")<=(1000))
);

CREATE TABLE "app"."CHECKLIST_RESPOSTAS" (
 "ChkId" uuid NOT NULL,
 "CreOrdem" integer NOT NULL,
 "CreRespostaIdLegado" text CHECK(private.utf16_bytes("CreRespostaIdLegado")<=72),
 "CrePerguntaId" text CHECK(private.utf16_bytes("CrePerguntaId")<=72),
 "CrePerguntaTexto" text CHECK(private.utf16_bytes("CrePerguntaTexto")<=2000),
 "CreSituacao" text CHECK(private.utf16_bytes("CreSituacao")<=16),
 CONSTRAINT "PK_CHECKLIST_RESPOSTAS" PRIMARY KEY ("ChkId","CreOrdem")
);

CREATE TABLE "app"."CHECKLISTS" (
 "ChkId" uuid NOT NULL,
 "FroId" integer NOT NULL,
 "CmoVersao" integer NOT NULL,
 "UsuId" uuid NOT NULL,
 "ChkOperadorNome" text NOT NULL CHECK(private.utf16_bytes("ChkOperadorNome")<=240),
 "ChkCapturadoEm" private.datetimeoffset7 NOT NULL,
 "ChkRecebidoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "ChkClassificacao" text NOT NULL CHECK(private.utf16_bytes("ChkClassificacao")<=16),
 "ChkRespostasInformadas" private.sql_bit NOT NULL,
 "ChkProvidenciasInformadas" private.sql_bit NOT NULL,
 CONSTRAINT "PK_CHECKLISTS" PRIMARY KEY ("ChkId"),
 CONSTRAINT "CK_CHECKLISTS_2" CHECK ("ChkClassificacao"='CRITICO' OR "ChkClassificacao"='ATENCAO' OR "ChkClassificacao"='PERFEITO')
);

CREATE TABLE "app"."CONFIGURACOES" (
 "CfgId" text NOT NULL CHECK(private.utf16_bytes("CfgId")<=128),
 "CfgInformada" private.sql_bit NOT NULL,
 "CfgPermiteDataFutura" private.sql_bit,
 "CfgConfereMedidores" private.sql_bit,
 "CfgChecklistAtivo" private.sql_bit,
 CONSTRAINT "PK_CONFIGURACOES" PRIMARY KEY ("CfgId")
);

CREATE TABLE "app"."FROTAS" (
 "FroCodApp" text NOT NULL CHECK(private.utf16_bytes("FroCodApp")<=640),
 "FroNome" text NOT NULL CHECK(private.utf16_bytes("FroNome")<=100),
 "FroTipo" varchar(15) NOT NULL,
 "FroAtivo" private.sql_bit NOT NULL DEFAULT ((1)),
 "FroModeloDescricao" text NOT NULL DEFAULT ('') CHECK(private.utf16_bytes("FroModeloDescricao")<=240),
 "FroTanqueLitros" numeric(18,8),
 "FroTeste" private.sql_bit NOT NULL DEFAULT ((0)),
 "FroVersaoReferencia" bigint NOT NULL DEFAULT ((0)),
 "FroMedExiste" private.sql_bit NOT NULL,
 "FroMedKm" private.sql_bit,
 "FroMedMot" private.sql_bit,
 "FroMedEle" private.sql_bit,
 "FroRefExiste" private.sql_bit NOT NULL,
 "FroRefKm" numeric(28,8),
 "FroRefMot" numeric(28,8),
 "FroRefEle" numeric(28,8),
 "FroRefOri" text,
 "FroRefDat" private.datetimeoffset7,
 "FroTanExiste" private.sql_bit NOT NULL,
 "FroTanMan" private.sql_bit,
 "FroTanLit" numeric(28,8),
 "FroTanDat" private.datetimeoffset7,
 "FroId" integer GENERATED BY DEFAULT AS IDENTITY NOT NULL,
 CONSTRAINT "PK_FROTAS" PRIMARY KEY ("FroId"),
 CONSTRAINT "CK_FROTAS_14" CHECK ("FroMedExiste"=(1) AND "FroMedKm" IS NOT NULL AND "FroMedMot" IS NOT NULL AND "FroMedEle" IS NOT NULL AND ("FroMedKm"=(1) OR "FroMedMot"=(1) OR "FroMedEle"=(1)) AND ("FroTipo"='Colhedora' OR "FroTipo"='Trator' OR "FroMedEle"=(0))),
 CONSTRAINT "CK_FROTAS_15" CHECK (private.text_length("FroModeloDescricao")<=(120)),
 CONSTRAINT "CK_FROTAS_16" CHECK ("FroVersaoReferencia">=(0)),
 CONSTRAINT "CK_FROTAS_17" CHECK ("FroTanqueLitros">(0) AND "FroTanqueLitros"<=(100000))
);

CREATE TABLE "app"."LOCAIS_MATERIAIS" (
 "LomLocalCodigoApp" text NOT NULL CHECK(private.utf16_bytes("LomLocalCodigoApp")<=60),
 "LomMaterialCodigoApp" text NOT NULL CHECK(private.utf16_bytes("LomMaterialCodigoApp")<=60),
 "LomNome" text NOT NULL DEFAULT ('') CHECK(private.utf16_bytes("LomNome")<=160),
 "LomMaterialDescricao" text NOT NULL DEFAULT ('') CHECK(private.utf16_bytes("LomMaterialDescricao")<=280),
 "LomRegistradoraLeitura" numeric(18,8),
 "LomAtualizadoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "LomRegistradoraConferida" numeric(18,8),
 "LomTeste" private.sql_bit NOT NULL DEFAULT ((0)),
 "LomMedidorSimulado" private.sql_bit NOT NULL DEFAULT ((0)),
 "LomVersaoReferencia" bigint NOT NULL DEFAULT ((0)),
 CONSTRAINT "PK_LOCAIS_MATERIAIS" PRIMARY KEY ("LomLocalCodigoApp","LomMaterialCodigoApp"),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_4" CHECK ("LomRegistradoraLeitura">=(0) AND "LomRegistradoraLeitura"<=(1000000000)),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_5" CHECK ("LomRegistradoraConferida">=(0) AND "LomRegistradoraConferida"<=(1000000000)),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_6" CHECK (private.text_length("LomLocalCodigoApp")>=(1) AND private.text_length("LomLocalCodigoApp")<=(30) AND "LomLocalCodigoApp" ~ '^[0-9]+$'),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_7" CHECK (private.text_length("LomMaterialCodigoApp")>=(1) AND private.text_length("LomMaterialCodigoApp")<=(30) AND "LomMaterialCodigoApp" ~ '^[0-9]+$'),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_8" CHECK ("LomVersaoReferencia">=(0)),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_LomMaterialDescricao_Unicode" CHECK (private.text_length("LomMaterialDescricao")<=(70)),
 CONSTRAINT "CK_LOCAIS_MATERIAIS_LomNome_Unicode" CHECK (private.text_length("LomNome")<=(40))
);

CREATE TABLE "app"."MATERIAIS" (
 "MatMaterialCodigoApp" text NOT NULL CHECK(private.utf16_bytes("MatMaterialCodigoApp")<=60),
 "MatMaterialDescricao" text NOT NULL CHECK(private.utf16_bytes("MatMaterialDescricao")<=280),
 CONSTRAINT "PK_MATERIAIS" PRIMARY KEY ("MatMaterialCodigoApp"),
 CONSTRAINT "CK_MATERIAIS_9" CHECK (private.text_length("MatMaterialCodigoApp")>=(1) AND private.text_length("MatMaterialCodigoApp")<=(30) AND "MatMaterialCodigoApp" ~ '^[0-9]+$'),
 CONSTRAINT "CK_MATERIAIS_MatMaterialDescricao_Unicode" CHECK (private.text_length("MatMaterialDescricao")<=(70))
);

CREATE TABLE "app"."MOVIMENTOS" (
 "MovId" uuid NOT NULL,
 "UsuId" uuid NOT NULL,
 "MovOperadorNome" text NOT NULL CHECK(private.utf16_bytes("MovOperadorNome")<=240),
 "MovTipo" varchar(10) NOT NULL,
 "MovLocalCodigoApp" text CHECK(private.utf16_bytes("MovLocalCodigoApp")<=60),
 "MovMaterialCodigoApp" text CHECK(private.utf16_bytes("MovMaterialCodigoApp")<=60),
 "MovDestinoCodigoApp" text CHECK(private.utf16_bytes("MovDestinoCodigoApp")<=60),
 "MovObservacoes" text CHECK(private.utf16_bytes("MovObservacoes")<=8000),
 "MovCapturadoEm" private.datetimeoffset7 NOT NULL,
 "MovRecebidoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "MovRegistradoraInicial" numeric(28,8),
 "MovRegistradoraFinal" numeric(28,8),
 "MovLitrosTransferidos" numeric(28,8),
 "MovTemFoto" private.sql_bit NOT NULL DEFAULT ((0)),
 "MovTeste" private.sql_bit NOT NULL DEFAULT ((0)),
 "MovRemovidoEm" private.datetimeoffset7,
 "MovRemovidoPorId" uuid,
 "MovRemovidoPorNome" text CHECK(private.utf16_bytes("MovRemovidoPorNome")<=240),
 "MovMotivoRemocao" text CHECK(private.utf16_bytes("MovMotivoRemocao")<=2000),
 "FroId" integer,
 CONSTRAINT "PK_MOVIMENTOS" PRIMARY KEY ("MovId"),
 CONSTRAINT "CK_MOVIMENTOS_10" CHECK ("MovTipo"='occurrence' OR "MovTipo"='transfer'),
 CONSTRAINT "CK_MOVIMENTOS_11" CHECK ("MovTipo"='occurrence' OR "MovLocalCodigoApp" IS NOT NULL AND (private.text_length("MovLocalCodigoApp")>=(1) AND private.text_length("MovLocalCodigoApp")<=(30) AND "MovLocalCodigoApp" ~ '^[0-9]+$') AND "MovMaterialCodigoApp" IS NOT NULL AND (private.text_length("MovMaterialCodigoApp")>=(1) AND private.text_length("MovMaterialCodigoApp")<=(30) AND "MovMaterialCodigoApp" ~ '^[0-9]+$')),
 CONSTRAINT "CK_MOVIMENTOS_13" CHECK ("MovRegistradoraInicial" IS NULL AND "MovRegistradoraFinal" IS NULL AND "MovLitrosTransferidos" IS NULL OR "MovTipo"='transfer' AND "MovRegistradoraInicial">=(0) AND "MovRegistradoraFinal">="MovRegistradoraInicial" AND "MovRegistradoraFinal"<=(1000000000) AND "MovLitrosTransferidos"=("MovRegistradoraFinal"-"MovRegistradoraInicial")),
 CONSTRAINT "CK_MOVIMENTOS_MovObservacoes_Unicode" CHECK (private.text_length("MovObservacoes")<=(2000))
);

CREATE TABLE "app"."USUARIOS_PERFIS" (
 "PrfEmail" text NOT NULL CHECK(private.utf16_bytes("PrfEmail")<=640),
 "PrfNome" text NOT NULL CHECK(private.utf16_bytes("PrfNome")<=240),
 "PrfPerfil" text NOT NULL CHECK(private.utf16_bytes("PrfPerfil")<=16),
 "PrfLogin" text NOT NULL CHECK(private.utf16_bytes("PrfLogin")<=60),
 "PrfPermissoesInformadas" private.sql_bit NOT NULL,
 "PrfPermiteAbastecimento" private.sql_bit,
 "PrfPermiteTransferencia" private.sql_bit,
 "PrfPermiteChecklist" private.sql_bit,
 "PrfPermiteOcorrencia" private.sql_bit,
 CONSTRAINT "PK_USUARIOS_PERFIS" PRIMARY KEY ("PrfEmail"),
 CONSTRAINT "CK_USUARIOS_PERFIS_18" CHECK (private.sql_len("PrfNome")>=(2) AND private.sql_len("PrfNome")<=(120)),
 CONSTRAINT "CK_USUARIOS_PERFIS_19" CHECK ("PrfPerfil"='operator' OR "PrfPerfil"='admin'),
 CONSTRAINT "CK_USUARIOS_PERFIS_20" CHECK (private.sql_len("PrfLogin")>=(3) AND private.sql_len("PrfLogin")<=(30)),
 CONSTRAINT "CK_USUARIOS_PERFIS_21" CHECK ("PrfPermissoesInformadas"=(1) AND "PrfPermiteAbastecimento" IS NOT NULL AND "PrfPermiteTransferencia" IS NOT NULL AND "PrfPermiteChecklist" IS NOT NULL AND "PrfPermiteOcorrencia" IS NOT NULL),
 CONSTRAINT "CK_USUARIOS_PERFIS_22" CHECK ("PrfEmail"=lower("PrfEmail")),
 CONSTRAINT "CK_USUARIOS_PERFIS_23" CHECK (private.text_length("PrfNome")>=(2) AND private.text_length("PrfNome")<=(120)),
 CONSTRAINT "CK_USUARIOS_PERFIS_25" CHECK (private.text_length("PrfLogin")>=(3) AND private.text_length("PrfLogin")<=(30) AND left("PrfLogin",1) ~ '^[a-z0-9]$' AND "PrfLogin" ~ '^[a-z0-9_.-]+$')
);

CREATE TABLE "app_auth"."SESSOES" (
 "SesTokenHash" text NOT NULL CHECK(private.utf16_bytes("SesTokenHash")<=128),
 "UsuId" uuid NOT NULL,
 "SesExpiraEm" private.datetimeoffset7 NOT NULL,
 CONSTRAINT "PK_SESSOES" PRIMARY KEY ("SesTokenHash")
);

CREATE TABLE "app_auth"."USUARIOS" (
 "UsuId" uuid NOT NULL,
 "UsuEmail" text NOT NULL CHECK(private.utf16_bytes("UsuEmail")<=640),
 "UsuSenhaHash" text CHECK(private.utf16_bytes("UsuSenhaHash")<=600),
 "UsuTrocaSenhaObrigatoria" private.sql_bit NOT NULL DEFAULT ((0)),
 "UsuSenhaTemporariaExpiraEm" private.datetimeoffset7,
 CONSTRAINT "PK_USUARIOS" PRIMARY KEY ("UsuId"),
 CONSTRAINT "CK_USUARIOS_43" CHECK ("UsuTrocaSenhaObrigatoria"=(0) AND "UsuSenhaTemporariaExpiraEm" IS NULL OR "UsuTrocaSenhaObrigatoria"=(1) AND "UsuSenhaTemporariaExpiraEm" IS NOT NULL)
);

CREATE TABLE "private"."DISPOSITIVOS" (
 "UsuId" uuid NOT NULL,
 "DisDispositivoId" uuid NOT NULL,
 "DisEmail" text NOT NULL CHECK(private.utf16_bytes("DisEmail")<=640),
 "DisTokenHash" bytea NOT NULL CHECK(octet_length("DisTokenHash")<=32),
 "DisExpiraEm" private.datetimeoffset7 NOT NULL,
 CONSTRAINT "PK_DISPOSITIVOS" PRIMARY KEY ("UsuId","DisDispositivoId")
);

CREATE TABLE "private"."ENVIOS_AVISOS" (
 "UsuId" uuid NOT NULL,
 "EnvComandoId" uuid NOT NULL,
 "EavOrdem" integer NOT NULL,
 "EavCodigo" text CHECK(private.utf16_bytes("EavCodigo")<=128),
 CONSTRAINT "PK_ENVIOS_AVISOS" PRIMARY KEY ("UsuId","EnvComandoId","EavOrdem")
);

CREATE TABLE "private"."ENVIOS_RECIBOS" (
 "UsuId" uuid NOT NULL,
 "EnvComandoId" uuid NOT NULL,
 "EnvOperacaoId" uuid NOT NULL,
 "EnvTipo" varchar(10) NOT NULL,
 "EnvNormalizacaoVersao" integer NOT NULL,
 "EnvComandoDigest" bytea NOT NULL CHECK(octet_length("EnvComandoDigest")<=32),
 "EnvRecebidoEm" private.datetimeoffset7 NOT NULL,
 "EnvAvisosInformados" private.sql_bit NOT NULL,
 CONSTRAINT "PK_ENVIOS_RECIBOS" PRIMARY KEY ("UsuId","EnvComandoId"),
 CONSTRAINT "CK_ENVIOS_RECIBOS_47" CHECK (octet_length("EnvComandoDigest")=(32)),
 CONSTRAINT "CK_ENVIOS_RECIBOS_48" CHECK ("EnvTipo"='checklist' OR "EnvTipo"='occurrence' OR "EnvTipo"='transfer' OR "EnvTipo"='refuel'),
 CONSTRAINT "CK_ENVIOS_RECIBOS_49" CHECK ("EnvNormalizacaoVersao">(0))
);

CREATE TABLE "private"."MEDIDORES_CORRECOES" (
 "CorId" bigint GENERATED BY DEFAULT AS IDENTITY NOT NULL,
 "CorTipo" varchar(8) NOT NULL,
 "FroId" integer,
 "CorLocalCodigoApp" text CHECK(private.utf16_bytes("CorLocalCodigoApp")<=60),
 "CorMaterialCodigoApp" text CHECK(private.utf16_bytes("CorMaterialCodigoApp")<=60),
 "CorMotivo" text NOT NULL CHECK(private.utf16_bytes("CorMotivo")<=2000),
 "CorAutorId" uuid NOT NULL,
 "CorAutorNome" text NOT NULL CHECK(private.utf16_bytes("CorAutorNome")<=240),
 "CorVersaoAnterior" bigint NOT NULL,
 "CorVersaoPosterior" bigint NOT NULL,
 "CorCapturadoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "CorAntExiste" private.sql_bit NOT NULL,
 "CorAntKm" numeric(28,8),
 "CorAntMot" numeric(28,8),
 "CorAntEle" numeric(28,8),
 "CorAntLoc" numeric(28,8),
 "CorAntOri" text,
 "CorAntDat" private.datetimeoffset7,
 "CorPosExiste" private.sql_bit NOT NULL,
 "CorPosKm" numeric(28,8),
 "CorPosMot" numeric(28,8),
 "CorPosEle" numeric(28,8),
 "CorPosLoc" numeric(28,8),
 "CorPosOri" text,
 "CorPosDat" private.datetimeoffset7,
 CONSTRAINT "PK_MEDIDORES_CORRECOES" PRIMARY KEY ("CorId"),
 CONSTRAINT "CK_MEDIDORES_CORRECOES_45" CHECK ("CorTipo"='fleet' AND "FroId" IS NOT NULL AND "CorLocalCodigoApp" IS NULL AND "CorMaterialCodigoApp" IS NULL OR "CorTipo"='location' AND "FroId" IS NULL AND "CorLocalCodigoApp" IS NOT NULL AND "CorMaterialCodigoApp" IS NOT NULL),
 CONSTRAINT "CK_MEDIDORES_CORRECOES_46" CHECK ("CorVersaoAnterior">=(0) AND "CorVersaoPosterior">"CorVersaoAnterior")
);

CREATE TABLE "private"."REGISTROS_AUDITORIA" (
 "AudId" bigint GENERATED BY DEFAULT AS IDENTITY NOT NULL,
 "AudRegistroId" uuid NOT NULL,
 "AudTipo" varchar(10) NOT NULL,
 "AudAcao" text NOT NULL CHECK(private.utf16_bytes("AudAcao")<=100),
 "AudMotivo" text CHECK(private.utf16_bytes("AudMotivo")<=2000),
 "AudAutorId" uuid NOT NULL,
 "AudAutorNome" text NOT NULL CHECK(private.utf16_bytes("AudAutorNome")<=240),
 "AudCapturadoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 CONSTRAINT "PK_REGISTROS_AUDITORIA" PRIMARY KEY ("AudId")
);

CREATE TABLE "private"."TENTATIVAS_LOGIN" (
 "TlgChaveControle" text NOT NULL CHECK(private.utf16_bytes("TlgChaveControle")<=640),
 "TlgJanelaInicioEm" private.datetimeoffset7 NOT NULL,
 "TlgTentativas" integer NOT NULL,
 CONSTRAINT "PK_TENTATIVAS_LOGIN" PRIMARY KEY ("TlgChaveControle")
);

CREATE TABLE "private"."USUARIOS_ACESSOS_AUDITORIA" (
 "AuaId" bigint GENERATED BY DEFAULT AS IDENTITY NOT NULL,
 "AuaEmail" text NOT NULL CHECK(private.utf16_bytes("AuaEmail")<=640),
 "AuaAutorId" uuid NOT NULL,
 "AuaAutorNome" text NOT NULL CHECK(private.utf16_bytes("AuaAutorNome")<=240),
 "AuaCapturadoEm" private.datetimeoffset7 NOT NULL DEFAULT private.now7(),
 "AuaAntExiste" private.sql_bit NOT NULL,
 "AuaAntId" uuid,
 "AuaAntNome" text CHECK(private.utf16_bytes("AuaAntNome")<=240),
 "AuaAntEmail" text CHECK(private.utf16_bytes("AuaAntEmail")<=640),
 "AuaAntUsuario" text CHECK(private.utf16_bytes("AuaAntUsuario")<=60),
 "AuaAntPerfil" text CHECK(private.utf16_bytes("AuaAntPerfil")<=60),
 "AuaAntEstado" text CHECK(private.utf16_bytes("AuaAntEstado")<=60),
 "AuaAntAcao" text CHECK(private.utf16_bytes("AuaAntAcao")<=60),
 "AuaAntRemovido" private.sql_bit,
 "AuaAntPermAbas" private.sql_bit,
 "AuaAntPermTrans" private.sql_bit,
 "AuaAntPermChk" private.sql_bit,
 "AuaAntPermOcor" private.sql_bit,
 "AuaAntPermExiste" private.sql_bit,
 "AuaPosExiste" private.sql_bit NOT NULL,
 "AuaPosId" uuid,
 "AuaPosNome" text CHECK(private.utf16_bytes("AuaPosNome")<=240),
 "AuaPosEmail" text CHECK(private.utf16_bytes("AuaPosEmail")<=640),
 "AuaPosUsuario" text CHECK(private.utf16_bytes("AuaPosUsuario")<=60),
 "AuaPosPerfil" text CHECK(private.utf16_bytes("AuaPosPerfil")<=60),
 "AuaPosEstado" text CHECK(private.utf16_bytes("AuaPosEstado")<=60),
 "AuaPosAcao" text CHECK(private.utf16_bytes("AuaPosAcao")<=60),
 "AuaPosRemovido" private.sql_bit,
 "AuaPosPermAbas" private.sql_bit,
 "AuaPosPermTrans" private.sql_bit,
 "AuaPosPermChk" private.sql_bit,
 "AuaPosPermOcor" private.sql_bit,
 "AuaPosPermExiste" private.sql_bit,
 CONSTRAINT "PK_USUARIOS_ACESSOS_AUDITORIA" PRIMARY KEY ("AuaId")
);

CREATE INDEX "IX_ABASTECIMENTOS_3" ON "app"."ABASTECIMENTOS" ("FroId");

CREATE INDEX "IX_ABASTECIMENTOS_4" ON "app"."ABASTECIMENTOS" ("UsuId");

CREATE INDEX "IX_ABASTECIMENTOS_5" ON "app"."ABASTECIMENTOS" ("AbaRecebidoEm" DESC);

CREATE INDEX "IX_CHECKLISTS_1" ON "app"."CHECKLISTS" ("FroId","ChkRecebidoEm" DESC);

CREATE UNIQUE INDEX "UQ_FROTAS_CodigoApp" ON "app"."FROTAS" ("FroCodApp");

CREATE UNIQUE INDEX "UQ_USUARIOS_PERFIS_2" ON "app"."USUARIOS_PERFIS" ("PrfLogin");

CREATE UNIQUE INDEX "UQ_USUARIOS_6" ON "app_auth"."USUARIOS" ("UsuEmail");

CREATE UNIQUE INDEX "UQ_DISPOSITIVOS_7" ON "private"."DISPOSITIVOS" ("DisTokenHash");

CREATE UNIQUE INDEX "UQ_ENVIOS_RECIBOS_8" ON "private"."ENVIOS_RECIBOS" ("EnvOperacaoId");

ALTER TABLE "app"."ABASTECIMENTOS" ADD CONSTRAINT "FK_ABASTECIMENTOS_4" FOREIGN KEY ("FroId") REFERENCES "app"."FROTAS" ("FroId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."ABASTECIMENTOS" ADD CONSTRAINT "FK_ABASTECIMENTOS_5" FOREIGN KEY ("AbaAbastecimentoAnteriorId") REFERENCES "app"."ABASTECIMENTOS" ("AbaId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."ABASTECIMENTOS" ADD CONSTRAINT "FK_ABASTECIMENTOS_6" FOREIGN KEY ("UsuId") REFERENCES "app_auth"."USUARIOS" ("UsuId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."CHECKLIST_MODELOS" ADD CONSTRAINT "FK_CHECKLIST_MODELOS_1" FOREIGN KEY ("FroId") REFERENCES "app"."FROTAS" ("FroId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."CHECKLIST_PERGUNTAS" ADD CONSTRAINT "FK_CHECKLIST_PERGUNTAS_9" FOREIGN KEY ("FroId","CmoVersao") REFERENCES "app"."CHECKLIST_MODELOS" ("FroId","CmoVersao") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."CHECKLIST_PROVIDENCIAS" ADD CONSTRAINT "FK_CHECKLIST_PROVIDENCIAS_8" FOREIGN KEY ("ChkId") REFERENCES "app"."CHECKLISTS" ("ChkId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."CHECKLIST_RESPOSTAS" ADD CONSTRAINT "FK_CHECKLIST_RESPOSTAS_10" FOREIGN KEY ("ChkId") REFERENCES "app"."CHECKLISTS" ("ChkId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."CHECKLISTS" ADD CONSTRAINT "FK_CHECKLISTS_2" FOREIGN KEY ("FroId","CmoVersao") REFERENCES "app"."CHECKLIST_MODELOS" ("FroId","CmoVersao") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."MOVIMENTOS" ADD CONSTRAINT "FK_MOVIMENTOS_3" FOREIGN KEY ("FroId") REFERENCES "app"."FROTAS" ("FroId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app_auth"."SESSOES" ADD CONSTRAINT "FK_SESSOES_7" FOREIGN KEY ("UsuId") REFERENCES "app_auth"."USUARIOS" ("UsuId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "private"."ENVIOS_AVISOS" ADD CONSTRAINT "FK_ENVIOS_AVISOS_11" FOREIGN KEY ("UsuId","EnvComandoId") REFERENCES "private"."ENVIOS_RECIBOS" ("UsuId","EnvComandoId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "private"."ENVIOS_RECIBOS" ADD CONSTRAINT "FK_ENVIOS_RECIBOS_14" FOREIGN KEY ("UsuId") REFERENCES "app_auth"."USUARIOS" ("UsuId") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "app"."ABASTECIMENTOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."ABASTECIMENTOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."CHECKLIST_MODELOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."CHECKLIST_MODELOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."CHECKLIST_PERGUNTAS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."CHECKLIST_PERGUNTAS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."CHECKLIST_PROVIDENCIAS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."CHECKLIST_PROVIDENCIAS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."CHECKLIST_RESPOSTAS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."CHECKLIST_RESPOSTAS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."CHECKLISTS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."CHECKLISTS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."CONFIGURACOES" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."CONFIGURACOES" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."FROTAS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."FROTAS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."LOCAIS_MATERIAIS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."LOCAIS_MATERIAIS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."MATERIAIS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."MATERIAIS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."MOVIMENTOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."MOVIMENTOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app"."USUARIOS_PERFIS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app"."USUARIOS_PERFIS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app_auth"."SESSOES" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app_auth"."SESSOES" FORCE ROW LEVEL SECURITY;

ALTER TABLE "app_auth"."USUARIOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "app_auth"."USUARIOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."DISPOSITIVOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."DISPOSITIVOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."ENVIOS_AVISOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."ENVIOS_AVISOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."ENVIOS_RECIBOS" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."ENVIOS_RECIBOS" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."MEDIDORES_CORRECOES" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."MEDIDORES_CORRECOES" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."REGISTROS_AUDITORIA" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."REGISTROS_AUDITORIA" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."TENTATIVAS_LOGIN" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."TENTATIVAS_LOGIN" FORCE ROW LEVEL SECURITY;

ALTER TABLE "private"."USUARIOS_ACESSOS_AUDITORIA" ENABLE ROW LEVEL SECURITY; ALTER TABLE "private"."USUARIOS_ACESSOS_AUDITORIA" FORCE ROW LEVEL SECURITY;

REVOKE ALL ON SCHEMA "app" FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON ALL TABLES IN SCHEMA "app" FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON ALL FUNCTIONS IN SCHEMA "app" FROM PUBLIC,anon,authenticated,service_role;

REVOKE ALL ON SCHEMA "app_auth" FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON ALL TABLES IN SCHEMA "app_auth" FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON ALL FUNCTIONS IN SCHEMA "app_auth" FROM PUBLIC,anon,authenticated,service_role;

REVOKE ALL ON SCHEMA "private" FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON ALL TABLES IN SCHEMA "private" FROM PUBLIC,anon,authenticated,service_role; REVOKE ALL ON ALL FUNCTIONS IN SCHEMA "private" FROM PUBLIC,anon,authenticated,service_role;
