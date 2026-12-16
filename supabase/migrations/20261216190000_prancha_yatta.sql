begin;
alter table beco_promocoes.codigos
  add column prancha_yatta boolean not null default false,
  drop constraint codigos_tem_premio,
  add constraint codigos_tem_premio check (moedas > 0 or pranchas > 0 or skin is not null or prancha_yatta);

create function public.beco_codigo_yatta(p_codigo text, p_moedas integer, p_pranchas integer, p_skin integer)
returns text language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from beco_promocoes.administradores where usuario = auth.uid()) then
    return 'sem_permissao';
  end if;
  insert into beco_promocoes.codigos (codigo, moedas, pranchas, skin, prancha_yatta)
    values (upper(btrim(p_codigo)), p_moedas, p_pranchas, p_skin, true) on conflict do nothing;
  if not found then return 'ja_existe'; end if;
  return 'criado';
exception when check_violation or not_null_violation or numeric_value_out_of_range then
  return 'invalido';
end;
$$;
revoke all on function public.beco_codigo_yatta(text,integer,integer,integer) from public, anon;
grant execute on function public.beco_codigo_yatta(text,integer,integer,integer) to authenticated;

create or replace function public.beco_codigos_estado()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'admin', exists (select 1 from beco_promocoes.administradores where usuario = auth.uid()),
    'moedas', coalesce(sum(r.moedas), 0),
    'pranchas', coalesce(sum(r.pranchas), 0),
    'skins', coalesce(array_agg(distinct r.skin order by r.skin) filter (where r.skin is not null), '{}'),
    'prancha_yatta', coalesce(bool_or(c.prancha_yatta), false)
  )
  from beco_promocoes.resgates r join beco_promocoes.codigos c using (codigo)
  where r.usuario = auth.uid();
$$;

create or replace function public.beco_codigo_resgatar(p_codigo text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  jogador uuid := auth.uid();
  premio beco_promocoes.codigos%rowtype;
  situacao text;
begin
  if jogador is null then return jsonb_build_object('status','sem_conta'); end if;
  select * into premio from beco_promocoes.codigos where codigo = upper(btrim(p_codigo));
  if not found then return jsonb_build_object('status','invalido'); end if;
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
