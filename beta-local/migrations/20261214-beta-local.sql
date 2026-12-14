-- New, isolated test schema. No production database or historical app installer is used.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF OBJECT_ID('dbo.BETA_AMBIENTE') IS NULL
BEGIN
 CREATE TABLE dbo.BETA_AMBIENTE (AmbId int PRIMARY KEY CHECK(AmbId=1), AmbNome nvarchar(80) NOT NULL);
 INSERT dbo.BETA_AMBIENTE VALUES(1,N'APP_ABENCOADA_BETA_LOCAL');
 CREATE TABLE dbo.BETA_USUARIOS (
  UsuId uniqueidentifier PRIMARY KEY, UsuLogin nvarchar(80) NOT NULL UNIQUE, UsuNome nvarchar(120) NOT NULL,
  UsuPerfil varchar(8) NOT NULL CHECK(UsuPerfil IN('admin','operator')), UsuSalt varchar(64) NOT NULL, UsuHash varchar(128) NOT NULL,
  UsuAbastecimento bit NOT NULL, UsuTransferencia bit NOT NULL, UsuChecklist bit NOT NULL, UsuOcorrencia bit NOT NULL
 );
 CREATE TABLE dbo.BETA_SESSOES (SesHash char(64) PRIMARY KEY, UsuId uniqueidentifier NOT NULL REFERENCES dbo.BETA_USUARIOS, SesExpira datetimeoffset NOT NULL);
 CREATE TABLE dbo.BETA_DISPOSITIVOS (UsuId uniqueidentifier NOT NULL REFERENCES dbo.BETA_USUARIOS, DisId nvarchar(120) NOT NULL, PRIMARY KEY(UsuId,DisId));
 CREATE TABLE dbo.BETA_FROTAS (FroCod nvarchar(40) PRIMARY KEY, FroNome nvarchar(120) NOT NULL, FroCapacidade decimal(18,8) NULL, FroKm bit NOT NULL, FroMotor bit NOT NULL, FroElevador bit NOT NULL);
 CREATE TABLE dbo.BETA_LOCAIS (LocCod nvarchar(40) NOT NULL, MatCod nvarchar(40) NOT NULL, LocNome nvarchar(120) NOT NULL, MatNome nvarchar(120) NOT NULL, LocLeitura decimal(18,8) NOT NULL, PRIMARY KEY(LocCod,MatCod));
 CREATE TABLE dbo.BETA_REGRAS (RegId int PRIMARY KEY CHECK(RegId=1), RegDataFutura bit NOT NULL);
 CREATE TABLE dbo.BETA_PERGUNTAS (PerId uniqueidentifier PRIMARY KEY, FroCod nvarchar(40) NOT NULL REFERENCES dbo.BETA_FROTAS, PerVersao int NOT NULL, PerOrdem int NOT NULL, PerTexto nvarchar(500) NOT NULL);
 CREATE TABLE dbo.BETA_OPERACOES (
  OpeId uniqueidentifier PRIMARY KEY, OpeEnvio uniqueidentifier NOT NULL UNIQUE, UsuId uniqueidentifier NOT NULL REFERENCES dbo.BETA_USUARIOS,
  OpeTipo varchar(12) NOT NULL CHECK(OpeTipo IN('refuel','transfer','occurrence','checklist')), OpeCaptura datetimeoffset NOT NULL,
  OpeRecebimento datetimeoffset NOT NULL, OpeEstado varchar(8) NOT NULL CHECK(OpeEstado IN('active','removed')), OpeHash char(64) NOT NULL,
  FroCod nvarchar(40) NULL, LocCod nvarchar(40) NULL, MatCod nvarchar(40) NULL, OpeDestino nvarchar(40) NULL,
  OpeData date NULL, OpeModo varchar(20) NULL, OpeFrente nvarchar(120) NULL, OpeLitros decimal(18,8) NULL,
  OpeKm decimal(18,8) NULL, OpeMotor decimal(18,8) NULL, OpeElevador decimal(18,8) NULL,
  OpeRegistradoraInicio decimal(18,8) NULL, OpeRegistradoraFim decimal(18,8) NULL,
  OpeNotas nvarchar(4000) NULL, OpeMotivo nvarchar(500) NULL, OpeModeloVersao int NULL
 );
 CREATE TABLE dbo.BETA_RESPOSTAS (OpeId uniqueidentifier NOT NULL REFERENCES dbo.BETA_OPERACOES, PerId uniqueidentifier NOT NULL REFERENCES dbo.BETA_PERGUNTAS, ResEstado varchar(20) NOT NULL, ResTexto nvarchar(500) NOT NULL, ResProvidencia nvarchar(2000) NULL, PRIMARY KEY(OpeId,PerId));
 CREATE TABLE dbo.BETA_AUDITORIA (AudId bigint IDENTITY PRIMARY KEY, UsuId uniqueidentifier NOT NULL REFERENCES dbo.BETA_USUARIOS, OpeId uniqueidentifier NULL REFERENCES dbo.BETA_OPERACOES, AudAcao nvarchar(60) NOT NULL, AudData datetimeoffset NOT NULL DEFAULT SYSDATETIMEOFFSET());
 INSERT dbo.BETA_REGRAS VALUES(1,0);
 INSERT dbo.BETA_FROTAS VALUES(N'BETA-001',N'TRATOR FICTÍCIO BETA',200,0,1,0);
 INSERT dbo.BETA_LOCAIS VALUES(N'BETA-A',N'DIESEL',N'LOCAL FICTÍCIO A',N'DIESEL DE TESTE',100),(N'BETA-B',N'DIESEL',N'LOCAL FICTÍCIO B',N'DIESEL DE TESTE',0);
 INSERT dbo.BETA_PERGUNTAS VALUES('880e8400-e29b-41d4-a716-446655440000',N'BETA-001',1,1,N'ITENS DE TESTE CONFERIDOS?');
END;
COMMIT;
