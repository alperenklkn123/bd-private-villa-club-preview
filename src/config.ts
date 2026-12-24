/**
 * Parts of the site that are built but not live yet. Each stays hidden until
 * what it needs is ready; flip the switch to bring it back.
 */
export const features = {
  /**
   * The enquiry form. worker/index.ts mails it to the club; that needs Email
   * Sending and the verified info@ address in Cloudflare (see wrangler.jsonc).
   * While off, the enquiry page shows phone and Instagram contact instead.
   */
  inquiryForm: false,
  /**
   * The member login and panel. They still run on sample data (data/demoMember.ts),
   * so the links and routes stay hidden until the real panel exists.
   */
  memberPanel: false,
}
