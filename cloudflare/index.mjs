// Product-owned proposals; no live game route is attached.
import account from './account.mjs';
import workspace from './workspace.mjs';
export default {fetch(request,env){return new URL(request.url).pathname==='/api/workspace'?workspace.fetch(request,env):account.fetch(request,env)}};
