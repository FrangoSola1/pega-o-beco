begin;

alter table beco_promocoes.codigos
  drop constraint codigos_skin_check,
  add constraint codigos_skin_check check (skin between 1 and 10),
  add constraint miku_uso_unico check (skin <> 10 or (limite is not null and limite = 1));
alter table beco_promocoes.resgates
  drop constraint resgates_skin_check,
  add constraint resgates_skin_check check (skin between 1 and 10);

create table beco_promocoes.modelo_miku (
  id boolean primary key default true check (id),
  glb bytea not null
);
alter table beco_promocoes.modelo_miku enable row level security;
revoke all on beco_promocoes.modelo_miku from public, anon, authenticated;

create function beco_promocoes.protege_codigo_miku()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if not beco_promocoes.e_dono() or new.dono is distinct from auth.uid() then
    raise insufficient_privilege using message = 'Apenas o dono pode emitir códigos da Miku';
  end if;
  return new;
end;
$$;
revoke all on function beco_promocoes.protege_codigo_miku() from public, anon, authenticated;

create trigger protege_codigo_miku
before insert or update on beco_promocoes.codigos
for each row when (new.skin = 10)
execute function beco_promocoes.protege_codigo_miku();

create function public.beco_miku_codigo_criar()
returns text language plpgsql security definer set search_path = ''
as $$
declare
  chave text;
begin
  if not beco_promocoes.e_dono() then return 'sem_permissao'; end if;
  if not exists (select 1 from beco_promocoes.modelo_miku) then return 'miku_indisponivel'; end if;
  loop
    chave := 'MIKU-' || upper(left(replace(gen_random_uuid()::text, '-', ''), 19));
    insert into beco_promocoes.codigos (codigo, moedas, pranchas, skin, limite, dono)
    values (chave, 0, 0, 10, 1, auth.uid()) on conflict do nothing;
    if found then return chave; end if;
  end loop;
end;
$$;

create function public.beco_miku_modelo()
returns text language sql stable security definer set search_path = ''
as $$
  select encode(glb, 'base64')
  from beco_promocoes.modelo_miku
  where exists (
    select 1 from beco_promocoes.resgates
    where usuario = auth.uid() and skin = 10
  );
$$;

revoke all on function public.beco_miku_codigo_criar(), public.beco_miku_modelo() from public, anon, authenticated;
grant execute on function public.beco_miku_codigo_criar(), public.beco_miku_modelo() to authenticated;

commit;
