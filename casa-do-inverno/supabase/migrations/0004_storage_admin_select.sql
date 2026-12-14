-- O remove() do Storage só apaga objetos que o usuário consegue ler (SELECT).
-- Sem esta policy, o admin "apagava" fotos e recebia [] sem erro: os arquivos ficavam no bucket.
-- O bucket é público para leitura por URL; esta policy só libera listar/apagar via API para admins.
create policy "admins read images" on storage.objects
  for select to authenticated using (bucket_id = 'product-images' and (select private.is_admin()));
