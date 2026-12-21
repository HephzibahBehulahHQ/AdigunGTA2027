-- Disposable PostgreSQL after account/workspace fixtures. Never a provider project.
select set_config('fixture.native_document',:'native_document',false);
select set_config('request.jwt.claims',jsonb_build_object('sub','11111111-1111-4111-8111-111111111111','email','a@example.test','session_id','33333333-3333-4333-8333-333333333333','exp',extract(epoch from now())+3600,'amr',jsonb_build_array(jsonb_build_object('method','otp','timestamp',extract(epoch from now()))))::text,false);
set role authenticated;
do $$declare result jsonb; saved jsonb; before jsonb; copied jsonb; invalid jsonb;
 doc jsonb:=jsonb_build_object('format','AdigunGTA2027/native-project','version',1,'workspace','training','id','eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','title','Named A','snapshot',current_setting('fixture.native_document')::jsonb->'snapshot');
begin
 assert public.adigungta2027_verify_product_session(repeat('p',72),'a@example.test',repeat('c',64));
 result:=public.adigungta2027_workspace_request('project-save',jsonb_build_object('title','Named A','document',doc));
 assert result->>'id'=doc->>'id' and result->>'revision'='1';
 saved:=public.adigungta2027_workspace_request('project-read',jsonb_build_object('id',doc->>'id'));
 assert saved->'document'=doc and saved->>'title'=doc->>'title';
 perform public.adigungta2027_workspace_request('project-rename',jsonb_build_object('id',doc->>'id','title','Renamed native A','expectedRevision',1));
 saved:=public.adigungta2027_workspace_request('project-read',jsonb_build_object('id',doc->>'id'));
 assert saved->>'id'=doc->>'id' and saved->>'revision'='2';
 assert saved->'document'->>'title'=saved->>'title' and saved->'document'->>'id'=saved->>'id';
 assert saved->'document'->'snapshot'=doc->'snapshot';before:=saved;
 begin perform public.adigungta2027_workspace_request('project-rename',jsonb_build_object('id',doc->>'id','title','Stale rename','expectedRevision',1));raise exception 'stale rename accepted';exception when serialization_failure then null;end;
 begin perform public.adigungta2027_workspace_request('project-save',jsonb_build_object('id',doc->>'id','title','Named A','document',jsonb_set(doc,'{id}','"ffffffff-ffff-4fff-8fff-ffffffffffff"'),'expectedRevision',2));raise exception 'identity replacement accepted';exception when invalid_parameter_value then null;end;
 assert public.adigungta2027_workspace_request('project-read',jsonb_build_object('id',doc->>'id'))=before;
 copied:=jsonb_set(jsonb_set(saved->'document','{id}','"ffffffff-ffff-4fff-8fff-ffffffffffff"'),'{title}','"Separate named copy"');
 result:=public.adigungta2027_workspace_request('project-save',jsonb_build_object('title','Separate named copy','document',copied));
 assert result->>'id'=copied->>'id' and result->>'id'<>saved->>'id';
 assert (public.adigungta2027_workspace_request('project-read',jsonb_build_object('id',copied->>'id'))->'document'->'snapshot')=doc->'snapshot';
 assert public.adigungta2027_workspace_request('project-read',jsonb_build_object('id',doc->>'id'))=before;
 begin perform public.adigungta2027_workspace_request('project-save',jsonb_build_object('title','Named A','document',doc));raise exception 'duplicate identity overwritten';exception when serialization_failure then null;end;
 foreach invalid in array array[jsonb_set(doc,'{version}','99'),jsonb_set(doc,'{workspace}','"unknown"'),doc||'{"owner":"caller-claim"}'::jsonb,jsonb_set(doc,'{snapshot,padding}',to_jsonb(repeat('x',70000)))] loop
  begin perform public.adigungta2027_workspace_request('project-save',jsonb_build_object('title','Named A','document',invalid));raise exception 'invalid container accepted';exception when invalid_parameter_value then null;end;
 end loop;
 begin perform adigungta2027_private.workspace_request_legacy('project-list','{}');raise exception 'legacy helper execute granted';exception when insufficient_privilege then null;end;
 assert public.adigungta2027_workspace_request('profile-read','{}')->>'displayName'='Profile A';
end$$;
reset role;
select set_config('request.jwt.claims',jsonb_build_object('sub','22222222-2222-4222-8222-222222222222','email','b@example.test','session_id','44444444-4444-4444-8444-444444444444','exp',extract(epoch from now())+3600,'amr',jsonb_build_array(jsonb_build_object('method','otp','timestamp',extract(epoch from now()))))::text,false);
set role authenticated;
do $$declare doc jsonb:=jsonb_build_object('format','AdigunGTA2027/native-project','version',1,'workspace','training','id','eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','title','Foreign attempt','snapshot',current_setting('fixture.native_document')::jsonb->'snapshot');begin
 -- B remains bound from the preceding fixture; fresh verification inserts a new binding.
 assert public.adigungta2027_revoke_product_session();
 assert public.adigungta2027_verify_product_session(repeat('p',72),'b@example.test',repeat('b',64));
 begin perform public.adigungta2027_workspace_request('project-read',jsonb_build_object('id',doc->>'id'));raise exception 'B read A container';exception when no_data_found then null;end;
 begin perform public.adigungta2027_workspace_request('project-rename',jsonb_build_object('id',doc->>'id','title','Foreign attempt','expectedRevision',2));raise exception 'B renamed A container';exception when no_data_found then null;end;
 begin perform public.adigungta2027_workspace_request('project-delete',jsonb_build_object('id',doc->>'id','expectedRevision',2));raise exception 'B deleted A container';exception when no_data_found then null;end;
 begin perform public.adigungta2027_workspace_request('project-save',jsonb_build_object('id',doc->>'id','title','Foreign attempt','document',doc,'expectedRevision',2));raise exception 'B replaced A container';exception when serialization_failure then null;end;
 -- Existing B quota is already 200 legacy projects. Named projects share it.
 begin perform public.adigungta2027_workspace_request('project-save',jsonb_build_object('title','Foreign attempt','document',doc));raise exception 'separate named quota lane';exception when sqlstate 'P0001' then if sqlerrm<>'project-limit' then raise;end if;end;
end$$;
reset role;
do $$begin
 assert not has_function_privilege('authenticated','adigungta2027_private.workspace_request_legacy(text,jsonb)','EXECUTE');
 assert not has_function_privilege('authenticated','adigungta2027_preview_private.workspace_request_legacy(text,jsonb)','EXECUTE');
 assert not has_function_privilege('anon','public.adigungta2027_workspace_request(text,jsonb)','EXECUTE');
 assert not has_table_privilege('authenticated','adigungta2027_private.native_projects','SELECT');
end$$;
select 'PASS: actual named native metadata, atomic rename, stable ID, Save As, bounded validation, failure preservation, own scope and shared quota' as result;
