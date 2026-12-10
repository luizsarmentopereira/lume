-- Endurece permissões de funções SECURITY DEFINER (aviso do linter do Supabase).
-- Funções de gatilho: ninguém precisa chamá-las pela API; os gatilhos continuam funcionando.
revoke execute on function public.criar_perfil_novo_usuario() from public, anon, authenticated;
revoke execute on function public.proteger_campos_perfil() from public, anon, authenticated;
revoke execute on function public.proteger_vinculo_paciente() from public, anon, authenticated;
revoke execute on function public.registrar_auditoria() from public, anon, authenticated;

-- Funções auxiliares das políticas RLS: só usuários logados (as políticas são "to authenticated").
revoke execute on function public.eh_admin() from public, anon;
revoke execute on function public.eh_clinico() from public, anon;
revoke execute on function public.eh_equipe() from public, anon;
revoke execute on function public.meu_papel() from public, anon;
revoke execute on function public.minha_ficha() from public, anon;
revoke execute on function public.pode_assinar() from public, anon;
grant execute on function public.eh_admin() to authenticated;
grant execute on function public.eh_clinico() to authenticated;
grant execute on function public.eh_equipe() to authenticated;
grant execute on function public.meu_papel() to authenticated;
grant execute on function public.minha_ficha() to authenticated;
grant execute on function public.pode_assinar() to authenticated;
