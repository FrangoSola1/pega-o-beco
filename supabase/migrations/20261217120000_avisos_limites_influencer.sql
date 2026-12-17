-- Pega o Beco! — avisos para todos os jogadores (ADM e dono mandam)
-- e limites dos códigos de influencer configurados pelo dono.
-- Precisa dos SQLs de cargos (20261217100000) e do painel do dono (20261217110000) já rodados.
begin;

-- ================= limites dos códigos de influencer =================
create table if not exists beco_promocoes.config_inf (
  id smallint primary key default 1 check (id = 1),
  max_moedas integer not null default 500 check (max_moedas between 0 and 100000),
  max_pranchas integer not null default 3 check (max_pranchas between 0 and 1000),
  max_pessoas integer not null default 500 check (max_pessoas between 1 and 1000000),
  max_codigos integer not null default 30 check (max_codigos between 1 and 1000),
  skins smallint[] not null default '{}',
  prancha_yatta boolean not null default false
);
alter table beco_promocoes.config_inf enable row level security;
revoke all on beco_promocoes.config_inf from public, anon, authenticated;
insert into beco_promocoes.config_inf (id) values (1) on conflict do nothing;

create or replace function public.beco_inf_config()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select case when beco_promocoes.e_inf() or beco_promocoes.e_adm() or beco_promocoes.e_dono() then
    jsonb_build_object('max_moedas', max_moedas, 'max_pranchas', max_pranchas, 'max_pessoas', max_pessoas,
      'max_codigos', max_codigos, 'skins', to_jsonb(skins), 'prancha_yatta', prancha_yatta,
      'meus', (select count(*) from beco_promocoes.codigos where dono = auth.uid()))
  else null end
  from beco_promocoes.config_inf where id = 1;
$$;

create or replace function public.beco_inf_config_salvar(p_moedas integer, p_pranchas integer, p_pessoas integer,
  p_codigos integer, p_skins integer[], p_yatta boolean)
returns text language plpgsql security definer set search_path = ''
as $$
begin
  if not beco_promocoes.e_dono() then return 'sem_permissao'; end if;
  if p_moedas is null or p_moedas not between 0 and 100000
     or p_pranchas is null or p_pranchas not between 0 and 1000
     or p_pessoas is null or p_pessoas not between 1 and 1000000
     or p_codigos is null or p_codigos not between 1 and 1000
     or p_yatta is null
     or exists (select 1 from unnest(coalesce(p_skins, '{}')) s where s is null or s not between 1 and 9) then
    return 'invalido';
  end if;
  update beco_promocoes.config_inf set max_moedas = p_moedas, max_pranchas = p_pranchas, max_pessoas = p_pessoas,
    max_codigos = p_codigos, skins = coalesce(p_skins, '{}')::smallint[], prancha_yatta = p_yatta where id = 1;
  return 'ok';
end;
$$;

-- o influencer agora também pode dar skin / prancha YATTA, se o dono liberar
drop function if exists public.beco_codigo_inf_criar(text, integer, integer, integer);
create or replace function public.beco_codigo_inf_criar(p_codigo text, p_moedas integer, p_pranchas integer,
  p_limite integer, p_skin integer, p_yatta boolean)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  chave text := upper(btrim(p_codigo));
  cfg beco_promocoes.config_inf%rowtype;
begin
  if not (beco_promocoes.e_inf() or beco_promocoes.e_adm()) then return 'sem_permissao'; end if;
  select * into cfg from beco_promocoes.config_inf where id = 1;
  if chave is null or chave !~ '^[A-Z0-9_-]{4,24}$' or chave ~ '^(ADM|INF)-'
     or p_moedas is null or p_moedas not between 0 and cfg.max_moedas
     or p_pranchas is null or p_pranchas not between 0 and cfg.max_pranchas
     or p_limite is null or p_limite not between 1 and cfg.max_pessoas
     or (p_skin is not null and not (p_skin = any (cfg.skins)))
     or (coalesce(p_yatta, false) and not cfg.prancha_yatta)
     or (p_moedas + p_pranchas = 0 and p_skin is null and not coalesce(p_yatta, false)) then
    return 'invalido';
  end if;
  if (select count(*) from beco_promocoes.codigos where dono = auth.uid()) >= cfg.max_codigos then return 'muitos'; end if;
  insert into beco_promocoes.codigos (codigo, moedas, pranchas, skin, prancha_yatta, limite, dono)
    values (chave, p_moedas, p_pranchas, p_skin, coalesce(p_yatta, false), p_limite, auth.uid()) on conflict do nothing;
  if not found then return 'ja_existe'; end if;
  return 'criado';
end;
$$;

-- ================= avisos =================
create table if not exists beco_promocoes.avisos (
  id bigint generated always as identity primary key,
  texto text not null check (char_length(texto) between 1 and 160),
  autor uuid references auth.users(id) on delete set null,
  nick text,
  cargo text not null check (cargo in ('dono', 'adm')),
  criado timestamptz not null default now(),
  expira timestamptz not null
);
alter table beco_promocoes.avisos enable row level security;
revoke all on beco_promocoes.avisos from public, anon, authenticated;

create or replace function public.beco_aviso_enviar(p_texto text, p_minutos integer)
returns text language plpgsql security definer set search_path = ''
as $$
declare t text := btrim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g'));
begin
  if not (beco_promocoes.e_adm() or beco_promocoes.e_dono()) then return 'sem_permissao'; end if;
  if char_length(t) not between 1 and 160 or p_minutos is null or p_minutos not between 1 and 10080 then return 'invalido'; end if;
  -- no máximo 10 avisos por hora por pessoa
  if (select count(*) from beco_promocoes.avisos where autor = auth.uid() and criado > now() - interval '1 hour') >= 10 then
    return 'muitos_avisos';
  end if;
  insert into beco_promocoes.avisos (texto, autor, nick, cargo, expira)
    values (t, auth.uid(), (select nick from public.contas where id = auth.uid()),
            case when beco_promocoes.e_dono() then 'dono' else 'adm' end,
            now() + make_interval(mins => p_minutos));
  return 'ok';
end;
$$;

-- encerra todos os avisos que ainda estão aparecendo
create or replace function public.beco_aviso_apagar()
returns text language plpgsql security definer set search_path = ''
as $$
begin
  if not (beco_promocoes.e_adm() or beco_promocoes.e_dono()) then return 'sem_permissao'; end if;
  update beco_promocoes.avisos set expira = now() where expira > now();
  return 'ok';
end;
$$;

-- qualquer jogador (até sem conta) lê o aviso que está valendo agora
create or replace function public.beco_aviso_atual()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('id', id, 'texto', texto, 'nick', nick, 'cargo', cargo, 'expira', expira)
  from beco_promocoes.avisos where expira > now() order by id desc limit 1;
$$;

revoke all on function public.beco_inf_config() from public, anon;
revoke all on function public.beco_inf_config_salvar(integer, integer, integer, integer, integer[], boolean) from public, anon;
revoke all on function public.beco_codigo_inf_criar(text, integer, integer, integer, integer, boolean) from public, anon;
revoke all on function public.beco_aviso_enviar(text, integer) from public, anon;
revoke all on function public.beco_aviso_apagar() from public, anon;
revoke all on function public.beco_aviso_atual() from public;
grant execute on function public.beco_inf_config() to authenticated;
grant execute on function public.beco_inf_config_salvar(integer, integer, integer, integer, integer[], boolean) to authenticated;
grant execute on function public.beco_codigo_inf_criar(text, integer, integer, integer, integer, boolean) to authenticated;
grant execute on function public.beco_aviso_enviar(text, integer) to authenticated;
grant execute on function public.beco_aviso_apagar() to authenticated;
grant execute on function public.beco_aviso_atual() to anon, authenticated;

commit;
