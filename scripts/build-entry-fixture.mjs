import {existsSync,readFileSync,statSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

const output='dist/client/index.html';
const started=Date.now();
const result=spawnSync('npm run build',{stdio:'inherit',shell:true});
const fresh=existsSync(output)&&statSync(output).mtimeMs>=started-1500&&readFileSync(output,'utf8').includes('cookbook-mobile-baseline.mp4');
if(!fresh)process.exit(result.status||1);
