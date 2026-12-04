-- Allow anonymous submissions only in the dedicated submissions/ folder.
-- Do not add SELECT, UPDATE, or DELETE policies for public visitors.
create policy "anonymous menu photo submissions"
on storage.objects
for insert
to anon
with check (
  bucket_id = 'gambar_menu'
  and name like 'submissions/%'
);
