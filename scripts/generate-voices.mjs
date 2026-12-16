// Keep the familiar entry point while using the current licensed neural generation pipeline.
import {spawnSync} from 'node:child_process';
const result=spawnSync(process.env.PIPER_PYTHON||'python3',['scripts/generate-neural-voices.py',...process.argv.slice(2)],{stdio:'inherit'});if(result.error)console.error(result.error.message);process.exit(result.status??1);
