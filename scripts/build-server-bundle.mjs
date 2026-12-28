// Existing hosted installs run server/index.js from an ESM bundle, not a
// complete up-to-date src/ tree. Keep Discord auth external and leave its
// server-local environment untouched. Only this bundle is needed for 15.9.
import {build} from 'esbuild';
import {resolve,dirname} from 'node:path';
import {mkdirSync} from 'node:fs';
const out=resolve(process.argv[2]||'dist-server/index.js');
if(out===resolve('server/index.js'))throw Error('Refusing to overwrite the repository server entry');
mkdirSync(dirname(out),{recursive:true});
await build({entryPoints:['server/index.js'],outfile:out,bundle:true,platform:'node',target:'node22',format:'esm',external:['ws','./discord-auth.js'],logLevel:'info'});
