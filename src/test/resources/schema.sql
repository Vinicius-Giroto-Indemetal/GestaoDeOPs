create table if not exists e900cop (codemp number, codfil number, numorp number, numped number, codpro varchar(14), sitorp varchar(1), codori varchar(3), qtdprv number);
create table if not exists e900qdo (codemp number, codori varchar(3), numorp number, codpro varchar(14), seqipd number);
create table if not exists e120ipd (codemp number, codfil number, numped number, codpro varchar(14), seqipd number, datent date, qtdped number, vlrlpr number);
create table if not exists e120ped (codemp number, codfil number, numped number, codcli number);
create table if not exists e075pro (codemp number, codpro varchar(14), despro varchar(100), codfam varchar(6), larpro number, usu_diapro number, usu_numcar number, usu_tamesq number, usu_esphor number, altpro number, usu_espver number, usu_qtdetq number);
create table if not exists e085cli (codcli number, nomcli varchar(100));
create table if not exists e900cmo (codemp number, codori varchar(3), numorp number, seqcmp number, codcmp varchar(14), codder varchar(7), qtdprv number);
create table if not exists e012fam (codemp number, codfam varchar(6), desfam varchar(50));
