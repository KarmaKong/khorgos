import {execFileSync} from 'node:child_process';
import path from 'node:path';

function git(...args){
  try{
    return execFileSync('git',args,{cwd:path.resolve(import.meta.dirname,'..'),encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  }catch{
    return '';
  }
}

// A shallow boundary looks like a commit changing every file in the tree.
const fullHistory=git('rev-parse','--is-shallow-repository')==='false';
export function gitDate(file){
  const date=fullHistory ? git('log','-1','--format=%cs','--',file) : '';
  if(!date && process.env.GITHUB_ACTIONS==='true')throw new Error(`Missing Git history for ${file}; use fetch-depth: 0`);
  return date;
}
