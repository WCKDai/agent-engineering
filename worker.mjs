// CREED is now Invincible (https://invincible.run). Every CREED host redirects there, mapping the
// URLs agents and people already use to their Invincible equivalents. The worker name and routes stay
// the same so existing deployments and DNS remain manageable.
const TARGET = 'https://invincible.run';
const REDIRECT_HOSTS = new Set(['creed.sh', 'www.creed.sh', 'adamant.cc', 'www.adamant.cc']);

export function invincibleLocation(pathname, search) {
  const keep = (path) => `${TARGET}${path}${search}`;
  if (pathname === '/creed.md' || pathname === '/AGENTS.md') return keep('/STANDARD.md');
  if (pathname === '/llms.txt' || pathname === '/agents.json') return keep('/llms.txt');
  if (pathname.startsWith('/downloads/')) return keep('/invincible-kit.zip');
  const skill = pathname.match(/^\/skills\/([a-z0-9-]+)\/SKILL\.md$/);
  if (skill) return keep(`/kit/skills/${skill[1]}/SKILL.md`);
  const reference = pathname.match(/^\/references\/([a-z0-9-]+\.md)$/);
  if (reference) return keep(`/kit/references/${reference[1]}`);
  if (pathname === '/docs/gaps.html') return keep('/kit/docs/GAPS.md');
  return keep('/');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (REDIRECT_HOSTS.has(url.hostname)) {
      return Response.redirect(invincibleLocation(url.pathname, url.search), 308);
    }
    // workers.dev previews still serve the archived CREED site.
    return env.ASSETS.fetch(request);
  },
};
