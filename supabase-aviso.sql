-- Mesita de noche: un correo a Inés cada vez que alguien recomienda un libro
-- Antes, guardar en Vault (Supabase > Integrations > Vault) dos secretos, nunca en este repo:
--   resend_clave   clave de API de Resend con permiso solo para enviar
--   aviso_correo   correo que recibe los avisos (con onboarding@resend.dev, el de la cuenta de Resend)

create extension if not exists pg_net;

create or replace function public.avisar_recomendacion() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  clave text; correo text; libro text;
  libros constant jsonb := '{"30": "Conversaciones con Dios", "31": "Mujeres que corren con los lobos", "32": "Muchas vidas, muchos maestros", "33": "Luna roja", "34": "Filosofía andina", "35": "Pariremos con placer", "36": "El arte de filosofar", "37": "El cerebro del niño explicado a los padres", "38": "La maternidad y el encuentro con la propia sombra", "39": "La vida secreta de los árboles", "40": "Piénsalo otra vez", "41": "Tu fertilidad", "42": "Roba como un artista", "43": "Brevísima historia del tiempo", "44": "Apología de Sócrates", "45": "El mundo de Sofía", "46": "Filosofía en viñetas"}';
begin
  -- como mucho 20 avisos por hora, por si alguien abusa
  if (select count(*) from public.reactions where rec is not null and updated_at > now() - interval '1 hour') > 20 then
    return new;
  end if;
  select decrypted_secret into clave from vault.decrypted_secrets where name = 'resend_clave';
  select decrypted_secret into correo from vault.decrypted_secrets where name = 'aviso_correo';
  if clave is null or correo is null then return new; end if;
  libro := coalesce(libros ->> new.book_id::text, 'libro ' || new.book_id);
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || clave),
    body := jsonb_build_object(
      'from', 'Mesita de noche <onboarding@resend.dev>',
      'to', jsonb_build_array(correo),
      'subject', 'Te han recomendado un libro',
      'text', new.rec || E'\n\nLo han escrito en la ficha de ' || libro || E'.\nhttps://curaduria-libros-ineszamora.vercel.app/'
    )
  );
  return new;
exception when others then
  return new; -- si el correo falla, la recomendación se guarda igual
end $$;

revoke execute on function public.avisar_recomendacion() from public, anon, authenticated;

drop trigger if exists avisar_recomendacion_nueva on public.reactions;
create trigger avisar_recomendacion_nueva after insert on public.reactions
  for each row when (new.rec is not null) execute function public.avisar_recomendacion();
drop trigger if exists avisar_recomendacion_cambiada on public.reactions;
create trigger avisar_recomendacion_cambiada after update on public.reactions
  for each row when (new.rec is not null and new.rec is distinct from old.rec) execute function public.avisar_recomendacion();
