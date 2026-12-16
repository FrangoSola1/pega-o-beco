begin;

alter table beco_promocoes.codigos
  drop constraint codigos_skin_check,
  add constraint codigos_skin_check check (skin between 1 and 7);
alter table beco_promocoes.resgates
  drop constraint resgates_skin_check,
  add constraint resgates_skin_check check (skin between 1 and 7);

-- A restrição da tabela define quais skins podem ser distribuídas.
do $$
declare
  original text := pg_get_functiondef('public.beco_codigo_criar(text,integer,integer,integer)'::regprocedure);
  atualizado text;
begin
  atualizado := replace(original, 'p_skin not between 1 and 6', 'p_skin not between 1 and 7');
  if position('p_skin not between 1 and 7' in atualizado) = 0 then
    raise exception 'Verifique a validação de skins em beco_codigo_criar';
  end if;
  execute atualizado;
end;
$$;

commit;
