-- Pega o Beco! — cargos (ADM e Influencer), keys de cargo, tags públicas e códigos de influencer.
-- Precisa do SQL anterior (limite de pessoas por código) já rodado.
begin;

create table if not exists beco_promocoes.influencers (
  usuario uuid primary key references auth.users(id) on delete cascade
);
alter table beco_promocoes.influencers enable row level security;

-- key de cargo: vale para UMA conta só
create table if not exists beco_promocoes.keys (
  chave text primary key,
  cargo text not null check (cargo in ('adm', 'influencer')),
  criada_por uuid references auth.users(id) on delete set null,
  criada_em timestamptz not null default now(),
  usada_por uuid references auth.users(id) on delete set null,
  usada_em timestamptz
);
alter table beco_promocoes.keys enable row level security;

-- código pode ter dono (o influencer que criou ou que recebeu do ADM)
alter table beco_promocoes.codigos
  add column if not exists dono uuid references auth.users(id) on delete set null;

create or replace function beco_promocoes.e_adm() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from beco_promocoes.administradores where usuario = auth.uid()) $$;
create or replace function beco_promocoes.e_inf() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from beco_promocoes.influencers where usuario = auth.uid()) $$;
revoke all on function beco_promocoes.e_adm() from public, anon, authenticated;
revoke all on function beco_promocoes.e_inf() from public, anon, authenticated;

create or replace function public.beco_codigos_estado()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'admin', beco_promocoes.e_adm(),
    'influencer', beco_promocoes.e_inf(),
    'moedas', coalesce(sum(r.moedas), 0),
    'pranchas', coalesce(sum(r.pranchas), 0),
    'skins', coalesce(array_agg(distinct r.skin order by r.skin) filter (where r.skin is not null), '{}'),
    'prancha_yatta', coalesce(bool_or(c.prancha_yatta), false)
  )
  from beco_promocoes.resgates r join beco_promocoes.codigos c using (codigo)
  where r.usuario = auth.uid();
$$;

-- tags que aparecem do lado do nick (qualquer um pode ler: nick e cargo são públicos)
create or replace function public.beco_tags()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_object_agg(lower(c.nick), case when a.usuario is not null then 'adm' else 'inf' end), '{}'::jsonb)
  from public.contas c
  left join beco_promocoes.administradores a on a.usuario = c.id
  left join beco_promocoes.influencers i on i.usuario = c.id
  where a.usuario is not null or i.usuario is not null;
$$;
revoke all on function public.beco_tags() from public;
grant execute on function public.beco_tags() to anon, authenticated;

-- ADM cria key de ADM ou de influencer
create or replace function public.beco_key_criar(p_cargo text)
returns text language plpgsql security definer set search_path = ''
as $$
declare k text;
begin
  if not beco_promocoes.e_adm() then return 'sem_permissao'; end if;
  if p_cargo is null or p_cargo not in ('adm', 'influencer') then return 'invalido'; end if;
  k := (case p_cargo when 'adm' then 'ADM-' else 'INF-' end)
       || upper(substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 12));
  insert into beco_promocoes.keys (chave, cargo, criada_por) values (k, p_cargo, auth.uid());
  return k;
end;
$$;

-- ADM tira o cargo de alguém pelo nick (não dá para tirar o próprio)
create or replace function public.beco_cargo_tirar(p_nick text)
returns text language plpgsql security definer set search_path = ''
as $$
declare u uuid;
begin
  if not beco_promocoes.e_adm() then return 'sem_permissao'; end if;
  select id into u from public.contas where lower(nick) = lower(btrim(p_nick));
  if u is null then return 'nao_achou'; end if;
  if u = auth.uid() then return 'invalido'; end if;
  delete from beco_promocoes.administradores where usuario = u;
  delete from beco_promocoes.influencers where usuario = u;
  return 'ok';
end;
$$;

-- ADM entrega um código (ex.: de Garou) para um influencer divulgar
create or replace function public.beco_codigo_entregar(p_codigo text, p_nick text)
returns text language plpgsql security definer set search_path = ''
as $$
declare u uuid;
begin
  if not beco_promocoes.e_adm() then return 'sem_permissao'; end if;
  select id into u from public.contas where lower(nick) = lower(btrim(p_nick));
  if u is null then return 'nao_achou'; end if;
  if not exists (select 1 from beco_promocoes.influencers where usuario = u)
     and not exists (select 1 from beco_promocoes.administradores where usuario = u) then
    return 'nao_influencer';
  end if;
  update beco_promocoes.codigos set dono = u where codigo = upper(btrim(p_codigo));
  if not found then return 'invalido'; end if;
  return 'ok';
end;
$$;

-- influencer cria código próprio, com prêmio pequeno e limite obrigatório
create or replace function public.beco_codigo_inf_criar(p_codigo text, p_moedas integer, p_pranchas integer, p_limite integer)
returns text language plpgsql security definer set search_path = ''
as $$
declare chave text := upper(btrim(p_codigo));
begin
  if not (beco_promocoes.e_inf() or beco_promocoes.e_adm()) then return 'sem_permissao'; end if;
  if chave is null or chave !~ '^[A-Z0-9_-]{4,24}$' or chave ~ '^(ADM|INF)-'
     or p_moedas is null or p_moedas not between 0 and 500
     or p_pranchas is null or p_pranchas not between 0 and 3
     or p_moedas + p_pranchas = 0
     or p_limite is null or p_limite not between 1 and 500 then
    return 'invalido';
  end if;
  if (select count(*) from beco_promocoes.codigos where dono = auth.uid()) >= 30 then return 'muitos'; end if;
  insert into beco_promocoes.codigos (codigo, moedas, pranchas, limite, dono)
    values (chave, p_moedas, p_pranchas, p_limite, auth.uid()) on conflict do nothing;
  if not found then return 'ja_existe'; end if;
  return 'criado';
end;
$$;

-- códigos do influencer (criados por ele ou entregues pelo ADM), com quantas pessoas já usaram
create or replace function public.beco_meus_codigos()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'codigo', c.codigo, 'moedas', c.moedas, 'pranchas', c.pranchas, 'skin', c.skin,
    'prancha_yatta', c.prancha_yatta, 'limite', c.limite,
    'usados', (select count(*) from beco_promocoes.resgates r where r.codigo = c.codigo)
  ) order by c.codigo), '[]'::jsonb)
  from beco_promocoes.codigos c
  where c.dono = auth.uid();
$$;

-- resgatar: primeiro vê se é uma key de cargo; senão é um código normal (com limite de pessoas)
create or replace function public.beco_codigo_resgatar(p_codigo text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  jogador uuid := auth.uid();
  premio beco_promocoes.codigos%rowtype;
  chave_cargo beco_promocoes.keys%rowtype;
  situacao text;
begin
  if jogador is null then return jsonb_build_object('status','sem_conta'); end if;

  select * into chave_cargo from beco_promocoes.keys where chave = upper(btrim(p_codigo)) for update;
  if found then
    if chave_cargo.usada_por is not null then
      return jsonb_build_object('status', case when chave_cargo.usada_por = jogador then 'ja_resgatado' else 'key_usada' end);
    end if;
    if chave_cargo.cargo = 'adm' then
      insert into beco_promocoes.administradores (usuario) values (jogador) on conflict do nothing;
    else
      insert into beco_promocoes.influencers (usuario) values (jogador) on conflict do nothing;
    end if;
    update beco_promocoes.keys set usada_por = jogador, usada_em = now() where chave = chave_cargo.chave;
    return public.beco_codigos_estado() || jsonb_build_object('status', 'cargo', 'cargo', chave_cargo.cargo);
  end if;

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

revoke all on function public.beco_key_criar(text) from public, anon;
revoke all on function public.beco_cargo_tirar(text) from public, anon;
revoke all on function public.beco_codigo_entregar(text, text) from public, anon;
revoke all on function public.beco_codigo_inf_criar(text, integer, integer, integer) from public, anon;
revoke all on function public.beco_meus_codigos() from public, anon;
grant execute on function public.beco_key_criar(text) to authenticated;
grant execute on function public.beco_cargo_tirar(text) to authenticated;
grant execute on function public.beco_codigo_entregar(text, text) to authenticated;
grant execute on function public.beco_codigo_inf_criar(text, integer, integer, integer) to authenticated;
grant execute on function public.beco_meus_codigos() to authenticated;

commit;
