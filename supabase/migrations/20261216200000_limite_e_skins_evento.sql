-- Limite de pessoas por código + skins do evento (Faísca = 8, Garou = 9) como prêmio de código.
begin;

alter table beco_promocoes.codigos
  drop constraint codigos_skin_check,
  add constraint codigos_skin_check check (skin between 1 and 9);
alter table beco_promocoes.resgates
  drop constraint resgates_skin_check,
  add constraint resgates_skin_check check (skin between 1 and 9);

do $$
declare
  original text := pg_get_functiondef('public.beco_codigo_criar(text,integer,integer,integer)'::regprocedure);
  atualizado text;
begin
  atualizado := replace(original, 'p_skin not between 1 and 7', 'p_skin not between 1 and 9');
  if position('p_skin not between 1 and 9' in atualizado) = 0 then
    raise exception 'Verifique a validação de skins em beco_codigo_criar';
  end if;
  execute atualizado;
end;
$$;

-- vazio (null) = qualquer quantidade de pessoas
alter table beco_promocoes.codigos
  add column if not exists limite integer check (limite between 1 and 1000000);

create or replace function public.beco_codigo_limite(p_codigo text, p_limite integer)
returns text language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from beco_promocoes.administradores where usuario = auth.uid()) then
    return 'sem_permissao';
  end if;
  if p_limite is not null and p_limite not between 1 and 1000000 then return 'invalido'; end if;
  update beco_promocoes.codigos set limite = p_limite where codigo = upper(btrim(p_codigo));
  if not found then return 'invalido'; end if;
  return 'ok';
end;
$$;
revoke all on function public.beco_codigo_limite(text,integer) from public, anon;
grant execute on function public.beco_codigo_limite(text,integer) to authenticated;

create or replace function public.beco_codigo_resgatar(p_codigo text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  jogador uuid := auth.uid();
  premio beco_promocoes.codigos%rowtype;
  situacao text;
begin
  if jogador is null then return jsonb_build_object('status','sem_conta'); end if;
  -- "for update" faz dois resgates ao mesmo tempo esperarem um ao outro, então o limite nunca passa
  select * into premio from beco_promocoes.codigos where codigo = upper(btrim(p_codigo)) for update;
  if not found then return jsonb_build_object('status','invalido'); end if;
  if premio.limite is not null
     and not exists (select 1 from beco_promocoes.resgates where codigo = premio.codigo and usuario = jogador)
     and (select count(*) from beco_promocoes.resgates where codigo = premio.codigo) >= premio.limite then
    return jsonb_build_object('status','esgotado');
  end if;
  insert into beco_promocoes.resgates (usuario, codigo, moedas, pranchas, skin)
    values (jogador, premio.codigo, premio.moedas, premio.pranchas, premio.skin) on conflict do nothing;
  situacao := case when found then 'resgatado' else 'ja_resgatado' end;
  return public.beco_codigos_estado() || jsonb_build_object(
    'status', situacao, 'premio_moedas', premio.moedas, 'premio_pranchas', premio.pranchas,
    'premio_skin', premio.skin, 'premio_yatta', premio.prancha_yatta
  );
end;
$$;

commit;
