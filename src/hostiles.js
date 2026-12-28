import {shardborn} from './hostile-forms.js';
import {vaultFor} from './vaults.js';
import {guardianModel} from './guardian-art.js';
// Original UGN enemy silhouettes and vault guardians, compiled once per kind.
export function hostiles(scene){
 return m=>{
  const vault=vaultFor(m);
  return vault?guardianModel(scene,m,vault):shardborn(scene,m);
 };
}
