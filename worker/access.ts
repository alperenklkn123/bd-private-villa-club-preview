/**
 * Who is using the panel. Cloudflare Access asks for a code by email before a
 * request gets here; this checks its signature again, so a mistake in the Access
 * settings can't open the panel. (`ctx.access` is not passed to Workers that
 * serve static files.) Who is allowed in is set only in Access, not in this repo.
 */
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose'

export interface AccessEnv {
  /** "https://<team>.cloudflareaccess.com" */
  ACCESS_TEAM?: string
  /** The Access application's audience tag. */
  ACCESS_AUD?: string
}

/** Kept between requests: the keys change every few weeks. */
let remote: { team: string; keys: JWTVerifyGetKey } | undefined

function keysOf(team: string): JWTVerifyGetKey {
  if (remote?.team !== team) remote = { team, keys: createRemoteJWKSet(new URL(`${team}/cdn-cgi/access/certs`)) }
  return remote.keys
}

/** The signed-in editor's address, or null: missing settings close the door too. */
export async function adminEmail(request: Request, env: AccessEnv, keys?: JWTVerifyGetKey): Promise<string | null> {
  const { ACCESS_TEAM: team, ACCESS_AUD: audience } = env
  const token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!team || !audience || !token) return null
  try {
    const { payload } = await jwtVerify(token, keys ?? keysOf(team), {
      issuer: team,
      audience,
      algorithms: ['RS256'],
      requiredClaims: ['exp', 'iat'],
    })
    return typeof payload.email === 'string' && payload.email.includes('@') ? payload.email.toLowerCase() : null
  } catch {
    return null
  }
}
