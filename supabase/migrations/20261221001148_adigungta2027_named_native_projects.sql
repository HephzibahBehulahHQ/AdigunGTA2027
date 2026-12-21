-- ADDITIVE UNAPPLIED PROPOSAL. Installed account base and existing data are not replayed.
begin;

alter function adigungta2027_private.workspace_request(text,jsonb) rename to workspace_request_legacy;
revoke execute on function adigungta2027_private.workspace_request_legacy(text,jsonb) from public,anon,authenticated;
create function adigungta2027_private.workspace_request(operation text,input jsonb)
returns jsonb language plpgsql volatile security definer set search_path='' as $body$
declare
 owner uuid := auth.uid();
 project adigungta2027_private.native_projects%rowtype;
 native_document jsonb;
 name text;
 native_id uuid;
 requested_id uuid;
 expected bigint;
begin
 if owner is null or not adigungta2027_private.has_verified_session() then raise exception 'verified-account-required' using errcode='42501'; end if;
 if jsonb_typeof(input) is distinct from 'object' or input ?| array['owner','userID','user_id','email','identityEpoch'] then raise exception 'invalid-workspace-request' using errcode='22023'; end if;
 if operation='project-save' and input->'document'->>'format'='AdigunGTA2027/native-project' then
  name:=btrim(input->>'title');native_document:=input->'document';
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]'
   or native_document->>'title' is distinct from name or jsonb_typeof(native_document->'title') is distinct from 'string'
   or octet_length(native_document::text)>69632 or native_document->'version' is distinct from '1'::jsonb
   or native_document->>'workspace' is distinct from 'training'
   or jsonb_typeof(native_document->'snapshot') is distinct from 'object'
   or native_document->'snapshot'->'version' is distinct from '2'::jsonb or native_document->'snapshot'->>'city' is distinct from 'legacy'
   or jsonb_typeof(native_document->'id') is distinct from 'string'
   or native_document->>'id' !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
   or native_document-array['format','version','id','title','workspace','snapshot'] <> '{}'::jsonb
   then raise exception 'invalid-native-project' using errcode='22023'; end if;
  native_id:=(native_document->>'id')::uuid;requested_id:=(input->>'id')::uuid;
  if requested_id is null then
   if input->>'expectedRevision' is not null then raise exception 'revision-conflict' using errcode='40001'; end if;
   -- Same owner quota lock as the original legacy adigungta2027; no alternate quota lane.
   perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('adigungta2027-projects:'||owner::text,0));
   if (select count(*) from adigungta2027_private.native_projects p where p.owner_id=owner)>=200 then raise exception 'project-limit' using errcode='P0001'; end if;
   begin
    insert into adigungta2027_private.native_projects(id,owner_id,title,document) values(native_id,owner,name,native_document) returning * into project;
   exception when unique_violation then raise exception 'revision-conflict' using errcode='40001'; end;
  else
   if native_id is distinct from requested_id then raise exception 'invalid-native-project' using errcode='22023'; end if;
   expected:=(input->>'expectedRevision')::bigint;
   update adigungta2027_private.native_projects p set title=name,document=native_document,revision=p.revision+1,updated_at=statement_timestamp()
    where p.id=requested_id and p.owner_id=owner and p.revision=expected returning * into project;
   if not found then raise exception 'revision-conflict' using errcode='40001'; end if;
  end if;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 elsif operation='project-rename' then
  requested_id:=(input->>'id')::uuid;expected:=(input->>'expectedRevision')::bigint;name:=btrim(input->>'title');
  select * into project from adigungta2027_private.native_projects p where p.id=requested_id and p.owner_id=owner for update;
  if not found then raise exception 'project-not-found' using errcode='P0002'; end if;
  if expected is distinct from project.revision then raise exception 'revision-conflict' using errcode='40001'; end if;
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]' then raise exception 'invalid-title' using errcode='22023'; end if;
  if project.document->>'format'='AdigunGTA2027/native-game' then
   -- Explicit rename of the verified owner's existing row upgrades its metadata;
   -- original native snapshot bytes/fields and row identity are preserved.
   native_document:=jsonb_build_object('format','AdigunGTA2027/native-project','version',1,'workspace','training','id',project.id,'title',name,'snapshot',project.document->'snapshot');
  elsif project.document->>'format'='AdigunGTA2027/native-project'
   and project.document->>'id'=project.id::text and project.document->>'title'=project.title then
   native_document:=jsonb_set(project.document,'{title}',to_jsonb(name),false);
  else raise exception 'invalid-native-project' using errcode='22023'; end if;
  if octet_length(native_document::text)>69632 then raise exception 'invalid-native-project' using errcode='22023'; end if;
  update adigungta2027_private.native_projects p set title=name,document=native_document,revision=p.revision+1,updated_at=statement_timestamp()
   where p.id=requested_id and p.owner_id=owner returning * into project;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 end if;
 -- Existing profile, list/read/delete and original native-save contracts persist.
 return adigungta2027_private.workspace_request_legacy(operation,input);
end;
$body$;
revoke execute on function adigungta2027_private.workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function adigungta2027_private.workspace_request(text,jsonb) to authenticated;
-- Replace the public invoker to bind the new guarded implementation explicitly.
create or replace function public.adigungta2027_workspace_request(operation text,input jsonb)
returns jsonb language sql volatile security invoker set search_path='' as $body$
 select adigungta2027_private.workspace_request(operation,input);
$body$;
revoke execute on function public.adigungta2027_workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function public.adigungta2027_workspace_request(text,jsonb) to authenticated;

alter function adigungta2027_preview_private.workspace_request(text,jsonb) rename to workspace_request_legacy;
revoke execute on function adigungta2027_preview_private.workspace_request_legacy(text,jsonb) from public,anon,authenticated;
create function adigungta2027_preview_private.workspace_request(operation text,input jsonb)
returns jsonb language plpgsql volatile security definer set search_path='' as $body$
declare
 owner uuid := auth.uid();
 project adigungta2027_preview_private.native_projects%rowtype;
 native_document jsonb;
 name text;
 native_id uuid;
 requested_id uuid;
 expected bigint;
begin
 if owner is null or not adigungta2027_preview_private.has_verified_session() then raise exception 'verified-account-required' using errcode='42501'; end if;
 if jsonb_typeof(input) is distinct from 'object' or input ?| array['owner','userID','user_id','email','identityEpoch'] then raise exception 'invalid-workspace-request' using errcode='22023'; end if;
 if operation='project-save' and input->'document'->>'format'='AdigunGTA2027/native-project' then
  name:=btrim(input->>'title');native_document:=input->'document';
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]'
   or native_document->>'title' is distinct from name or jsonb_typeof(native_document->'title') is distinct from 'string'
   or octet_length(native_document::text)>69632 or native_document->'version' is distinct from '1'::jsonb
   or native_document->>'workspace' is distinct from 'training'
   or jsonb_typeof(native_document->'snapshot') is distinct from 'object'
   or native_document->'snapshot'->'version' is distinct from '2'::jsonb or native_document->'snapshot'->>'city' is distinct from 'legacy'
   or jsonb_typeof(native_document->'id') is distinct from 'string'
   or native_document->>'id' !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
   or native_document-array['format','version','id','title','workspace','snapshot'] <> '{}'::jsonb
   then raise exception 'invalid-native-project' using errcode='22023'; end if;
  native_id:=(native_document->>'id')::uuid;requested_id:=(input->>'id')::uuid;
  if requested_id is null then
   if input->>'expectedRevision' is not null then raise exception 'revision-conflict' using errcode='40001'; end if;
   -- Same owner quota lock as the original legacy adigungta2027_preview; no alternate quota lane.
   perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('adigungta2027_preview-projects:'||owner::text,0));
   if (select count(*) from adigungta2027_preview_private.native_projects p where p.owner_id=owner)>=200 then raise exception 'project-limit' using errcode='P0001'; end if;
   begin
    insert into adigungta2027_preview_private.native_projects(id,owner_id,title,document) values(native_id,owner,name,native_document) returning * into project;
   exception when unique_violation then raise exception 'revision-conflict' using errcode='40001'; end;
  else
   if native_id is distinct from requested_id then raise exception 'invalid-native-project' using errcode='22023'; end if;
   expected:=(input->>'expectedRevision')::bigint;
   update adigungta2027_preview_private.native_projects p set title=name,document=native_document,revision=p.revision+1,updated_at=statement_timestamp()
    where p.id=requested_id and p.owner_id=owner and p.revision=expected returning * into project;
   if not found then raise exception 'revision-conflict' using errcode='40001'; end if;
  end if;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 elsif operation='project-rename' then
  requested_id:=(input->>'id')::uuid;expected:=(input->>'expectedRevision')::bigint;name:=btrim(input->>'title');
  select * into project from adigungta2027_preview_private.native_projects p where p.id=requested_id and p.owner_id=owner for update;
  if not found then raise exception 'project-not-found' using errcode='P0002'; end if;
  if expected is distinct from project.revision then raise exception 'revision-conflict' using errcode='40001'; end if;
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]' then raise exception 'invalid-title' using errcode='22023'; end if;
  if project.document->>'format'='AdigunGTA2027/native-game' then
   -- Explicit rename of the verified owner's existing row upgrades its metadata;
   -- original native snapshot bytes/fields and row identity are preserved.
   native_document:=jsonb_build_object('format','AdigunGTA2027/native-project','version',1,'workspace','training','id',project.id,'title',name,'snapshot',project.document->'snapshot');
  elsif project.document->>'format'='AdigunGTA2027/native-project'
   and project.document->>'id'=project.id::text and project.document->>'title'=project.title then
   native_document:=jsonb_set(project.document,'{title}',to_jsonb(name),false);
  else raise exception 'invalid-native-project' using errcode='22023'; end if;
  if octet_length(native_document::text)>69632 then raise exception 'invalid-native-project' using errcode='22023'; end if;
  update adigungta2027_preview_private.native_projects p set title=name,document=native_document,revision=p.revision+1,updated_at=statement_timestamp()
   where p.id=requested_id and p.owner_id=owner returning * into project;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 end if;
 -- Existing profile, list/read/delete and original native-save contracts persist.
 return adigungta2027_preview_private.workspace_request_legacy(operation,input);
end;
$body$;
revoke execute on function adigungta2027_preview_private.workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function adigungta2027_preview_private.workspace_request(text,jsonb) to authenticated;
-- Replace the public invoker to bind the new guarded implementation explicitly.
create or replace function public.adigungta2027_preview_workspace_request(operation text,input jsonb)
returns jsonb language sql volatile security invoker set search_path='' as $body$
 select adigungta2027_preview_private.workspace_request(operation,input);
$body$;
revoke execute on function public.adigungta2027_preview_workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function public.adigungta2027_preview_workspace_request(text,jsonb) to authenticated;

commit;
