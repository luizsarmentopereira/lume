-- Remove todos os dados fictícios de demonstração (rodar antes de usar com pacientes reais).
alter table public.atendimentos disable trigger travar_atendimento;
alter table public.atendimentos disable trigger auditar_atendimentos;
alter table public.pacientes disable trigger auditar_pacientes;

delete from public.orientacoes where paciente_id in (select id from public.pacientes where ficticio);
delete from public.adendos where paciente_id in (select id from public.pacientes where ficticio);
delete from public.anexos where paciente_id in (select id from public.pacientes where ficticio);
delete from public.solicitacoes_agendamento where paciente_id in (select id from public.pacientes where ficticio);
delete from public.atendimentos where paciente_id in (select id from public.pacientes where ficticio);
delete from public.auditoria where paciente_id in (select id from public.pacientes where ficticio);
delete from public.pacientes where ficticio;
delete from auth.users where email like '%@ficticio.lume';

alter table public.atendimentos enable trigger travar_atendimento;
alter table public.atendimentos enable trigger auditar_atendimentos;
alter table public.pacientes enable trigger auditar_pacientes;
