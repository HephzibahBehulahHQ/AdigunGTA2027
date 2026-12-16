const revision=typeof __PUBLIC_REVISION__==='string'?__PUBLIC_REVISION__:'development';
// Keep the origin-relative static path; changing public bytes changes the browser cache key.
export function publicAsset(path){return path+(path.includes('?')?'&':'?')+'v='+revision;}
