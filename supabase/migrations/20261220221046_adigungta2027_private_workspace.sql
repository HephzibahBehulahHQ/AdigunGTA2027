-- ADDITIVE PROPOSAL ONLY: not applied. Never replay the installed account migration.
begin;
-- adigungta2027: additive proposal only; requires reviewed installed product-account base.
create table adigungta2027_private.native_projects (
 id uuid primary key default pg_catalog.gen_random_uuid(),
 owner_id uuid not null references adigungta2027_private.product_accounts(user_id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 1 and 120 and title !~ '[[:cntrl:]]'),
 document jsonb not null check (jsonb_typeof(document)='object' and octet_length(document::text)<=1048576),
 revision bigint not null default 1 check (revision between 1 and 9007199254740991),
 created_at timestamptz not null default statement_timestamp(),
 updated_at timestamptz not null default statement_timestamp()
);
create index adigungta2027_native_projects_owner_updated on adigungta2027_private.native_projects(owner_id,updated_at desc,id);
create table adigungta2027_private.profiles (
 owner_id uuid primary key references adigungta2027_private.product_accounts(user_id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=80 and display_name !~ '[[:cntrl:]]'),
 avatar_mime text,
 avatar_bytes bytea,
 revision bigint not null check (revision between 1 and 9007199254740991),
 check ((avatar_mime is null)=(avatar_bytes is null)),
 check (avatar_mime is null or (avatar_mime in ('image/png','image/jpeg','image/webp') and octet_length(avatar_bytes) between 1 and 262144))
);
alter table adigungta2027_private.native_projects enable row level security;
alter table adigungta2027_private.profiles enable row level security;
revoke all on adigungta2027_private.native_projects,adigungta2027_private.profiles from public,anon,authenticated;

-- Private privileged implementation is needed to enforce atomic owner quotas and
-- revisions without granting clients direct writes. Every operation derives UID
-- from auth, checks this product's live provider-session binding and scopes rows.
create function adigungta2027_private.workspace_request(operation text,input jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare
 owner uuid := auth.uid();
 project adigungta2027_private.native_projects%rowtype;
 profile adigungta2027_private.profiles%rowtype;
 result jsonb;
 name text;
 native_document jsonb;
 requested_id uuid;
 expected bigint;
 bytes bytea;
 mime text;
begin
 if owner is null or not adigungta2027_private.has_verified_session() then
  raise exception 'verified-account-required' using errcode='42501';
 end if;
 if jsonb_typeof(input) is distinct from 'object' or input ?| array['owner','userID','user_id','email','identityEpoch'] then
  raise exception 'invalid-workspace-request' using errcode='22023';
 end if;
 if operation='project-list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'revision',p.revision,'createdAt',p.created_at,'updatedAt',p.updated_at) order by p.updated_at desc,p.id),'[]'::jsonb)
   into result from adigungta2027_private.native_projects p where p.owner_id=owner;
  return result;
 elsif operation in ('project-read','project-rename','project-delete') then
  requested_id := (input->>'id')::uuid;
  select * into project from adigungta2027_private.native_projects p where p.id=requested_id and p.owner_id=owner for update;
  if not found then raise exception 'project-not-found' using errcode='P0002'; end if;
  if operation='project-read' then return jsonb_build_object('id',project.id,'title',project.title,'document',project.document,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at); end if;
  expected := (input->>'expectedRevision')::bigint;
  if expected is distinct from project.revision then raise exception 'revision-conflict' using errcode='40001'; end if;
  if operation='project-delete' then
   delete from adigungta2027_private.native_projects p where p.id=requested_id and p.owner_id=owner and p.revision=expected;
   return jsonb_build_object('deleted',true);
  end if;
  name := btrim(input->>'title');
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]' then raise exception 'invalid-title' using errcode='22023'; end if;
  update adigungta2027_private.native_projects p set title=name,revision=p.revision+1,updated_at=statement_timestamp() where p.id=requested_id and p.owner_id=owner returning * into project;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 elsif operation='project-save' then
  name := btrim(input->>'title'); native_document := input->'document';
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]'
   or jsonb_typeof(native_document) is distinct from 'object' or octet_length(native_document::text)>1048576
   or native_document->>'format' is distinct from 'AdigunGTA2027/native-game'
   or native_document->'version' is distinct from '1'::jsonb or native_document->>'workspace' is distinct from 'training'
   or native_document->'snapshot'->'version' is distinct from '2'::jsonb or native_document->'snapshot'->>'city' is distinct from 'legacy'
   then raise exception 'invalid-native-project' using errcode='22023'; end if;
  requested_id := (input->>'id')::uuid;
  if requested_id is null then
   if input->>'expectedRevision' is not null then raise exception 'revision-conflict' using errcode='40001'; end if;
   perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('adigungta2027-projects:'||owner::text,0));
   if (select count(*) from adigungta2027_private.native_projects p where p.owner_id=owner)>=200 then raise exception 'project-limit' using errcode='P0001'; end if;
   insert into adigungta2027_private.native_projects(owner_id,title,document) values(owner,name,native_document) returning * into project;
  else
   expected := (input->>'expectedRevision')::bigint;
   update adigungta2027_private.native_projects p set title=name,document=native_document,revision=p.revision+1,updated_at=statement_timestamp()
    where p.id=requested_id and p.owner_id=owner and p.revision=expected returning * into project;
   if not found then raise exception 'revision-conflict' using errcode='40001'; end if;
  end if;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 elsif operation in ('profile-read','profile-write') then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('adigungta2027-profile:'||owner::text,0));
  select * into profile from adigungta2027_private.profiles p where p.owner_id=owner for update;
  if operation='profile-write' then
   expected := (input->>'expectedRevision')::bigint;
   if expected is distinct from coalesce(profile.revision,0) then raise exception 'revision-conflict' using errcode='40001'; end if;
   name := btrim(input->>'displayName');
   if name is null or char_length(name)>80 or name ~ '[[:cntrl:]]' then raise exception 'invalid-profile' using errcode='22023'; end if;
   mime:=profile.avatar_mime; bytes:=profile.avatar_bytes;
   if input ? 'avatar' then
    if input->'avatar'='null'::jsonb then mime:=null;bytes:=null;
    else
     mime:=input->'avatar'->>'mime';bytes:=pg_catalog.decode(input->'avatar'->>'base64','base64');
     if mime is null or bytes is null or octet_length(bytes) not between 1 and 262144 or
      not (mime='image/png' and pg_catalog.encode(substring(bytes from 1 for 8),'hex')='89504e470d0a1a0a'
       or mime='image/jpeg' and pg_catalog.encode(substring(bytes from 1 for 3),'hex')='ffd8ff'
       or mime='image/webp' and pg_catalog.encode(substring(bytes from 1 for 4),'hex')='52494646' and pg_catalog.encode(substring(bytes from 9 for 4),'hex')='57454250')
      then raise exception 'invalid-avatar' using errcode='22023'; end if;
    end if;
   end if;
   insert into adigungta2027_private.profiles(owner_id,display_name,avatar_mime,avatar_bytes,revision) values(owner,name,mime,bytes,expected+1)
    on conflict(owner_id) do update set display_name=excluded.display_name,avatar_mime=excluded.avatar_mime,avatar_bytes=excluded.avatar_bytes,revision=excluded.revision returning * into profile;
  end if;
  return jsonb_build_object('displayName',coalesce(profile.display_name,''),'revision',coalesce(profile.revision,0),'avatar',case when profile.avatar_bytes is null then null else jsonb_build_object('mime',profile.avatar_mime,'base64',replace(pg_catalog.encode(profile.avatar_bytes,'base64'),E'\n','')) end);
 end if;
 raise exception 'invalid-workspace-operation' using errcode='22023';
end;
$function$;
revoke execute on function adigungta2027_private.workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function adigungta2027_private.workspace_request(text,jsonb) to authenticated;
create function public.adigungta2027_workspace_request(operation text,input jsonb)
returns jsonb language sql security invoker set search_path=''
as $wrapper$ select adigungta2027_private.workspace_request(operation,input); $wrapper$;
revoke execute on function public.adigungta2027_workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function public.adigungta2027_workspace_request(text,jsonb) to authenticated;

-- adigungta2027_preview: additive proposal only; requires reviewed installed product-account base.
create table adigungta2027_preview_private.native_projects (
 id uuid primary key default pg_catalog.gen_random_uuid(),
 owner_id uuid not null references adigungta2027_preview_private.product_accounts(user_id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 1 and 120 and title !~ '[[:cntrl:]]'),
 document jsonb not null check (jsonb_typeof(document)='object' and octet_length(document::text)<=1048576),
 revision bigint not null default 1 check (revision between 1 and 9007199254740991),
 created_at timestamptz not null default statement_timestamp(),
 updated_at timestamptz not null default statement_timestamp()
);
create index adigungta2027_preview_native_projects_owner_updated on adigungta2027_preview_private.native_projects(owner_id,updated_at desc,id);
create table adigungta2027_preview_private.profiles (
 owner_id uuid primary key references adigungta2027_preview_private.product_accounts(user_id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=80 and display_name !~ '[[:cntrl:]]'),
 avatar_mime text,
 avatar_bytes bytea,
 revision bigint not null check (revision between 1 and 9007199254740991),
 check ((avatar_mime is null)=(avatar_bytes is null)),
 check (avatar_mime is null or (avatar_mime in ('image/png','image/jpeg','image/webp') and octet_length(avatar_bytes) between 1 and 262144))
);
alter table adigungta2027_preview_private.native_projects enable row level security;
alter table adigungta2027_preview_private.profiles enable row level security;
revoke all on adigungta2027_preview_private.native_projects,adigungta2027_preview_private.profiles from public,anon,authenticated;

-- Private privileged implementation is needed to enforce atomic owner quotas and
-- revisions without granting clients direct writes. Every operation derives UID
-- from auth, checks this product's live provider-session binding and scopes rows.
create function adigungta2027_preview_private.workspace_request(operation text,input jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare
 owner uuid := auth.uid();
 project adigungta2027_preview_private.native_projects%rowtype;
 profile adigungta2027_preview_private.profiles%rowtype;
 result jsonb;
 name text;
 native_document jsonb;
 requested_id uuid;
 expected bigint;
 bytes bytea;
 mime text;
begin
 if owner is null or not adigungta2027_preview_private.has_verified_session() then
  raise exception 'verified-account-required' using errcode='42501';
 end if;
 if jsonb_typeof(input) is distinct from 'object' or input ?| array['owner','userID','user_id','email','identityEpoch'] then
  raise exception 'invalid-workspace-request' using errcode='22023';
 end if;
 if operation='project-list' then
  select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'revision',p.revision,'createdAt',p.created_at,'updatedAt',p.updated_at) order by p.updated_at desc,p.id),'[]'::jsonb)
   into result from adigungta2027_preview_private.native_projects p where p.owner_id=owner;
  return result;
 elsif operation in ('project-read','project-rename','project-delete') then
  requested_id := (input->>'id')::uuid;
  select * into project from adigungta2027_preview_private.native_projects p where p.id=requested_id and p.owner_id=owner for update;
  if not found then raise exception 'project-not-found' using errcode='P0002'; end if;
  if operation='project-read' then return jsonb_build_object('id',project.id,'title',project.title,'document',project.document,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at); end if;
  expected := (input->>'expectedRevision')::bigint;
  if expected is distinct from project.revision then raise exception 'revision-conflict' using errcode='40001'; end if;
  if operation='project-delete' then
   delete from adigungta2027_preview_private.native_projects p where p.id=requested_id and p.owner_id=owner and p.revision=expected;
   return jsonb_build_object('deleted',true);
  end if;
  name := btrim(input->>'title');
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]' then raise exception 'invalid-title' using errcode='22023'; end if;
  update adigungta2027_preview_private.native_projects p set title=name,revision=p.revision+1,updated_at=statement_timestamp() where p.id=requested_id and p.owner_id=owner returning * into project;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 elsif operation='project-save' then
  name := btrim(input->>'title'); native_document := input->'document';
  if name is null or char_length(name) not between 1 and 120 or name ~ '[[:cntrl:]]'
   or jsonb_typeof(native_document) is distinct from 'object' or octet_length(native_document::text)>1048576
   or native_document->>'format' is distinct from 'AdigunGTA2027/native-game'
   or native_document->'version' is distinct from '1'::jsonb or native_document->>'workspace' is distinct from 'training'
   or native_document->'snapshot'->'version' is distinct from '2'::jsonb or native_document->'snapshot'->>'city' is distinct from 'legacy'
   then raise exception 'invalid-native-project' using errcode='22023'; end if;
  requested_id := (input->>'id')::uuid;
  if requested_id is null then
   if input->>'expectedRevision' is not null then raise exception 'revision-conflict' using errcode='40001'; end if;
   perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('adigungta2027_preview-projects:'||owner::text,0));
   if (select count(*) from adigungta2027_preview_private.native_projects p where p.owner_id=owner)>=200 then raise exception 'project-limit' using errcode='P0001'; end if;
   insert into adigungta2027_preview_private.native_projects(owner_id,title,document) values(owner,name,native_document) returning * into project;
  else
   expected := (input->>'expectedRevision')::bigint;
   update adigungta2027_preview_private.native_projects p set title=name,document=native_document,revision=p.revision+1,updated_at=statement_timestamp()
    where p.id=requested_id and p.owner_id=owner and p.revision=expected returning * into project;
   if not found then raise exception 'revision-conflict' using errcode='40001'; end if;
  end if;
  return jsonb_build_object('id',project.id,'title',project.title,'revision',project.revision,'createdAt',project.created_at,'updatedAt',project.updated_at);
 elsif operation in ('profile-read','profile-write') then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('adigungta2027_preview-profile:'||owner::text,0));
  select * into profile from adigungta2027_preview_private.profiles p where p.owner_id=owner for update;
  if operation='profile-write' then
   expected := (input->>'expectedRevision')::bigint;
   if expected is distinct from coalesce(profile.revision,0) then raise exception 'revision-conflict' using errcode='40001'; end if;
   name := btrim(input->>'displayName');
   if name is null or char_length(name)>80 or name ~ '[[:cntrl:]]' then raise exception 'invalid-profile' using errcode='22023'; end if;
   mime:=profile.avatar_mime; bytes:=profile.avatar_bytes;
   if input ? 'avatar' then
    if input->'avatar'='null'::jsonb then mime:=null;bytes:=null;
    else
     mime:=input->'avatar'->>'mime';bytes:=pg_catalog.decode(input->'avatar'->>'base64','base64');
     if mime is null or bytes is null or octet_length(bytes) not between 1 and 262144 or
      not (mime='image/png' and pg_catalog.encode(substring(bytes from 1 for 8),'hex')='89504e470d0a1a0a'
       or mime='image/jpeg' and pg_catalog.encode(substring(bytes from 1 for 3),'hex')='ffd8ff'
       or mime='image/webp' and pg_catalog.encode(substring(bytes from 1 for 4),'hex')='52494646' and pg_catalog.encode(substring(bytes from 9 for 4),'hex')='57454250')
      then raise exception 'invalid-avatar' using errcode='22023'; end if;
    end if;
   end if;
   insert into adigungta2027_preview_private.profiles(owner_id,display_name,avatar_mime,avatar_bytes,revision) values(owner,name,mime,bytes,expected+1)
    on conflict(owner_id) do update set display_name=excluded.display_name,avatar_mime=excluded.avatar_mime,avatar_bytes=excluded.avatar_bytes,revision=excluded.revision returning * into profile;
  end if;
  return jsonb_build_object('displayName',coalesce(profile.display_name,''),'revision',coalesce(profile.revision,0),'avatar',case when profile.avatar_bytes is null then null else jsonb_build_object('mime',profile.avatar_mime,'base64',replace(pg_catalog.encode(profile.avatar_bytes,'base64'),E'\n','')) end);
 end if;
 raise exception 'invalid-workspace-operation' using errcode='22023';
end;
$function$;
revoke execute on function adigungta2027_preview_private.workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function adigungta2027_preview_private.workspace_request(text,jsonb) to authenticated;
create function public.adigungta2027_preview_workspace_request(operation text,input jsonb)
returns jsonb language sql security invoker set search_path=''
as $wrapper$ select adigungta2027_preview_private.workspace_request(operation,input); $wrapper$;
revoke execute on function public.adigungta2027_preview_workspace_request(text,jsonb) from public,anon,authenticated;
grant execute on function public.adigungta2027_preview_workspace_request(text,jsonb) to authenticated;

commit;
