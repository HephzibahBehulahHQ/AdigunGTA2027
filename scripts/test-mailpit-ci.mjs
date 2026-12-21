// Dedicated disposable hosted runner only. Never print captured CLI/status output.
import {mkdtemp,mkdir,readFile,writeFile,copyFile,rm,access,chmod} from 'node:fs/promises';
import {tmpdir,homedir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {randomBytes,createHash} from 'node:crypto';
let stage='hosted prerequisites',stack=null,network=null,attemptedStart=false,nss=null,certName=null;
const repository=fileURLToPath(new URL('../',import.meta.url));
const childEnv={...process.env};for(const key of Object.keys(childEnv))if(key.startsWith('SUPABASE_')||key.startsWith('GTA_TEST_'))delete childEnv[key];
function execute(command,args,{cwd=repository,input,env=childEnv,timeout=480000}={}){
 try{return execFileSync(command,args,{cwd,input,env,timeout,maxBuffer:33554432,stdio:[input===undefined?'ignore':'pipe','pipe','pipe']}).toString();}catch(error){if(command===process.execPath&&args[0]==='scripts/test-mailpit-native.mjs'){const safe=String(error.stderr||'');const phase=safe.match(/^FAIL isolated GTA acceptance at stage: ([A-Za-z0-9 /-]{1,120})$/m);if(phase)stage='native acceptance / '+phase[1];const api=safe.match(/^FAIL isolated native API status: ([1-5][0-9]{2})$/m);if(api)console.error('Isolated native API HTTP status: '+api[1]);const provider=safe.match(/^FAIL isolated provider HTTP status: ([1-5][0-9]{2}) path: (\/auth\/v1\/(?:otp|verify|user)|\/rest\/v1\/rpc\/adigungta2027_[a-z_]+)$/m);if(provider)console.error('Isolated provider HTTP status: '+provider[1]+' path: '+provider[2]);const check=safe.match(/^FAIL isolated native check: (return-a-list-count|b-list-isolation|return-a-title|unclassified)$/m);if(check)console.error('Isolated native check: '+check[1]);const operation=safe.match(/^FAIL isolated workspace operation: (project-list|project-read|project-save|project-rename|project-delete|profile-read|profile-write)$/m);if(operation)console.error('Isolated workspace operation: '+operation[1]);const structure=safe.match(/^FAIL isolated UI structure: (\{[^\n]{1,600}\})$/m);if(structure){try{const value=JSON.parse(structure[1]),clean={};for(const key of ['accountOpen','projectsVisible','nativeModalOpen','nativeModalTopLayer','browserReady','cloudReady'])if(typeof value[key]==='boolean')clean[key]=value[key];for(const key of ['browserRows','cloudRows'])if(Number.isInteger(value[key])&&value[key]>=0&&value[key]<=200)clean[key]=value[key];console.error('Isolated UI structure: '+JSON.stringify(clean));}catch{}}}throw Error('Isolated command failed');}
}
function cli(args){return execute('npx',['--yes','--cache','/tmp/gta-native-provider-npm','supabase@3.7.0','--yes','--workdir',stack,'--network-id',network,...args]);}
function selectedStatus(text){const selected={};for(const line of text.split('\n')){const match=line.match(/^(API_URL|PUBLISHABLE_KEY)=(.*)$/);if(match){let value=match[2];if(value.startsWith('"'))value=JSON.parse(value);else if(value.startsWith("'"))value=value.slice(1,-1);selected[match[1]]=value;}}return selected;}
async function main(){
 if(process.env.GITHUB_ACTIONS!=='true'||process.env.RUNNER_OS!=='Linux'||process.env.RUNNER_ENVIRONMENT!=='github-hosted')throw Error('Disposable hosted runner required');
 process.umask(0o077);
 execute('openssl',['version']);execute('psql',['--version']);execute('which',['certutil']);
 const suffix=randomBytes(6).toString('hex'),project='gta-mailpit-'+suffix;stack=await mkdtemp(path.join(tmpdir(),'gta-mailpit-'));network=project+'-network';
 await mkdir(path.join(stack,'supabase','migrations'),{recursive:true});
 const config=JSON.parse(await readFile(path.join(repository,'tests/mailpit/config.json'),'utf8'));config.project_id=project;config.auth.site_url='https://127.0.0.1:5443';
 await writeFile(path.join(stack,'supabase','config.json'),JSON.stringify(config));await copyFile(path.join(repository,'tests/mailpit/otp.html'),path.join(stack,'supabase/otp.html'));await chmod(path.join(stack,'supabase/otp.html'),0o644);
 for(const name of ['20261220120500_adigungta2027_product_accounts.sql','20261220221046_adigungta2027_private_workspace.sql','20261221001148_adigungta2027_named_native_projects.sql'])await copyFile(path.join(repository,'supabase/migrations',name),path.join(stack,'supabase/migrations',name));
 stage='loopback network';execute('docker',['network','create','--driver','bridge','--opt','com.docker.network.bridge.host_binding_ipv4=127.0.0.1',network]);
 stage='isolated Supabase startup';attemptedStart=true;cli(['start','--exclude','realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor']);
 stage='disposable schema reset';cli(['db','reset','--no-seed']);
 stage='mounted OTP templates';const template=await readFile(path.join(stack,'supabase/otp.html'),'utf8');for(const kind of ['confirmation','magic_link','recovery'])if(execute('docker',['exec','supabase_kong_'+project,'cat','/home/kong/templates/email/'+kind+'.html'])!==template)throw Error('Mounted OTP template mismatch');
 // One deliberate startup restart prevents Auth caching link-only defaults before Kong is ready.
 stage='Auth template readiness';execute('docker',['restart','supabase_auth_'+project]);let healthy=false;for(let attempt=0;attempt<30;attempt++){if(execute('docker',['inspect','--format','{{.State.Health.Status}}','supabase_auth_'+project]).trim()==='healthy'){healthy=true;break;}await new Promise(resolve=>setTimeout(resolve,1000));}if(!healthy)throw Error('Isolated Auth did not become healthy');
 stage='published port verification';const containers=JSON.parse(execute('docker',['network','inspect','--format','{{json .Containers}}',network]));
 if(!Object.keys(containers).length)throw Error('No isolated provider containers');
 let published=0;for(const id of Object.keys(containers)){if(!/^[a-f0-9]{64}$/.test(id))throw Error('Unexpected isolated container');const ports=JSON.parse(execute('docker',['inspect','--format','{{json .NetworkSettings.Ports}}',id]));for(const bindings of Object.values(ports||{}))for(const binding of bindings||[]){published++;if(!['127.0.0.1','::1'].includes(binding.HostIp))throw Error('Non-loopback provider binding refused');}}
 if(published<3)throw Error('Required loopback provider ports unavailable');
 stage='local public key selection';const status=selectedStatus(cli(['status','-o','env']));
 if(status.API_URL!=='http://127.0.0.1:54321'||!status.PUBLISHABLE_KEY?.startsWith('sb_publishable_'))throw Error('Unexpected provider status refused');
 const proof=randomBytes(36).toString('hex'),previewProof=randomBytes(36).toString('hex'),secret=randomBytes(36).toString('hex');
 const digest=value=>createHash('sha256').update(value).digest('hex');
 stage='product-only proof seeding';const seed=`insert into adigungta2027_private.account_worker_key(proof_hash) values(decode('${digest(proof)}','hex'));\ninsert into adigungta2027_preview_private.account_worker_key(proof_hash) values(decode('${digest(previewProof)}','hex'));`;
 execute('psql',['-h','127.0.0.1','-p','54322','-U','postgres','-d','postgres','-X','--quiet','-v','ON_ERROR_STOP=1'],{input:seed,env:{...childEnv,PGPASSWORD:'postgres'}});
 stage='trusted disposable TLS';const ca=path.join(stack,'ca.crt'),caKey=path.join(stack,'ca.key'),cert=path.join(stack,'loopback.crt'),key=path.join(stack,'loopback.key'),csr=path.join(stack,'loopback.csr'),extensions=path.join(stack,'loopback.ext');
 execute('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-keyout',caKey,'-out',ca,'-subj','/CN=GTA isolated test CA']);
 execute('openssl',['req','-new','-newkey','rsa:2048','-nodes','-keyout',key,'-out',csr,'-subj','/CN=127.0.0.1']);
 await writeFile(extensions,'basicConstraints=CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\nsubjectAltName=IP:127.0.0.1,DNS:localhost\n');
 execute('openssl',['x509','-req','-in',csr,'-CA',ca,'-CAkey',caKey,'-CAcreateserial','-out',cert,'-days','1','-sha256','-extfile',extensions]);
 nss=path.join(homedir(),'.pki','nssdb');await mkdir(nss,{recursive:true});let exists=true;try{await access(path.join(nss,'cert9.db'));}catch{exists=false;}if(!exists)execute('certutil',['-N','-d','sql:'+nss,'--empty-password']);certName='GTA isolated test CA '+suffix;execute('certutil',['-A','-a','-d','sql:'+nss,'-n',certName,'-t','C,,','-i',ca]);
 stage='native Auth and Mailpit acceptance';const output=execute(process.execPath,['scripts/test-mailpit-native.mjs'],{timeout:900000,env:{...childEnv,NODE_EXTRA_CA_CERTS:ca,GTA_TEST_APP_ORIGIN:'https://127.0.0.1:5443',GTA_TEST_PROVIDER_URL:'https://127.0.0.1:5444',GTA_TEST_MAILPIT_URL:'http://127.0.0.1:54324',GTA_TEST_PUBLISHABLE_KEY:status.PUBLISHABLE_KEY,GTA_TEST_RPC_PROOF:proof,GTA_TEST_ACCOUNT_SECRET:secret,GTA_TEST_TLS_CA:ca,GTA_TEST_TLS_CERT:cert,GTA_TEST_TLS_KEY:key,GTA_TEST_CHROMIUM:'/usr/bin/google-chrome'}});
 const receipt=output.split('\n').map(line=>{try{return JSON.parse(line);}catch{return null;}}).find(value=>value?.provider==='isolated Supabase Auth');if(!receipt||receipt.productionOrPersonalMail!==false||receipt.registration!==true||receipt.sameBrowserABA!==true)throw Error('Native provider receipt missing');
 console.log(JSON.stringify({...receipt,tlsVerification:true,publishedPortsLoopback:true}));
}
try{await main();}catch{console.error('FAIL isolated GTA provider setup at stage: '+stage);process.exitCode=1;}
finally{
 if(certName&&nss)try{execute('certutil',['-D','-d','sql:'+nss,'-n',certName],{timeout:30000});}catch{console.error('Isolated test CA cleanup incomplete');process.exitCode=1;}
 if(attemptedStart)try{cli(['stop','--no-backup']);}catch{console.error('Isolated stack cleanup incomplete');process.exitCode=1;}
 if(network)try{execute('docker',['network','rm',network],{timeout:30000});}catch{console.error('Isolated network cleanup incomplete');process.exitCode=1;}
 if(stack)await rm(stack,{recursive:true,force:true});
}
