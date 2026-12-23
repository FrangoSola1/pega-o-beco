-- Zuri Volt (skin 11) como prêmio de código. A Miku (10) continua só com o código próprio do dono.
begin;

alter table beco_promocoes.codigos
  drop constraint codigos_skin_check,
  add constraint codigos_skin_check check (skin between 1 and 11);
alter table beco_promocoes.resgates
  drop constraint resgates_skin_check,
  add constraint resgates_skin_check check (skin between 1 and 11);

do $$
declare
  original text := pg_get_functiondef('public.beco_codigo_criar(text,integer,integer,integer)'::regprocedure);
  atualizado text;
begin
  atualizado := replace(original, 'p_skin not between 1 and 9', 'p_skin not in (1, 2, 3, 4, 5, 6, 7, 8, 9, 11)');
  if position('p_skin not in (1, 2, 3, 4, 5, 6, 7, 8, 9, 11)' in atualizado) = 0 then
    raise exception 'Verifique a validação de skins em beco_codigo_criar';
  end if;
  execute atualizado;
end;
$$;

commit;
