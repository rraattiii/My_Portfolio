// Production entry point. Do not import local preview or sample data here.
import {catalog,pages} from './.build/bundle.mjs';
import {collect,cleanup} from './metrics.mjs';
import {serveDashboard,deny} from './private/routes.mjs';
export default {
  async fetch(request,env,ctx) {
    try {
      const path = new URL(request.url).pathname;
      if (path === '/event') return await collect(request,env,catalog,'https://kotchuashvili.com');
      if (!path.startsWith('/analytics/') || !ctx.access || !env.OWNER_EMAIL) return deny();
      const identity = await ctx.access.getIdentity();
      if (!identity?.email || identity.email.toLowerCase() !== env.OWNER_EMAIL.toLowerCase()) return deny();
      return await serveDashboard(request,env.DB,{catalog,pages});
    } catch {return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});}
  },
  async scheduled(event,env) { await cleanup(env.DB); }
};
