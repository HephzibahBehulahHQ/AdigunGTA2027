"""Disposable PostgreSQL only; no provider connection, host mounts or published ports."""
import pathlib,subprocess,time
root=pathlib.Path(__file__).resolve().parents[1]
name='gta-private-workspace-isolation'
image='postgres:16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93'
base=['docker','--host=unix:///var/run/docker.sock']
def run(args,**kw):return subprocess.run(base+args,check=True,**kw)
run(['run','--rm','--detach','--name',name,'--network','none','--memory','256m','--cpus','1','--tmpfs','/var/lib/postgresql/data:rw','-e','POSTGRES_PASSWORD=disposable-test-only',image],stdout=subprocess.DEVNULL)
try:
 for _ in range(60):
  if subprocess.run(base+['exec',name,'pg_isready','-h','127.0.0.1','-U','postgres'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0:break
  time.sleep(0.5)
 else:raise RuntimeError('PostgreSQL readiness timeout')
 paths=['supabase/migrations/20261220120500_adigungta2027_product_accounts.sql','supabase/migrations/20261220221046_adigungta2027_private_workspace.sql','tests/account-schema.sql','tests/account-workspace-schema.sql','supabase/migrations/20261221001148_adigungta2027_named_native_projects.sql','tests/account-workspace-container.sql']
 for folder in ['supabase/migrations','tests']:run(['exec',name,'mkdir','-p','/work/'+folder])
 for filename in paths:run(['cp',str(root/filename),name+':/work/'+filename])
 node="import{createState,snapshot}from'./web/src/simulation.js';import{nativeProjectDocument}from'./web/src/accounts/native-project.js';console.log(JSON.stringify(nativeProjectDocument(snapshot(createState()))));"
 document=subprocess.check_output(['node','--input-type=module','-e',node],cwd=root,text=True).strip()
 for filename in ['tests/account-schema.sql',paths[1],'supabase/migrations/20261221001148_adigungta2027_named_native_projects.sql','tests/account-workspace-schema.sql','tests/account-workspace-container.sql']:
  run(['exec',name,'psql','-h','127.0.0.1','-U','postgres','-v','ON_ERROR_STOP=1','-v','native_document='+document,'-f','/work/'+filename])
finally:run(['stop',name],stdout=subprocess.DEVNULL)
