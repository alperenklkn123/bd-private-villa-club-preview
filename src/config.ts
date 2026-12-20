/**
 * Parts of the site that are built but not live yet. Each stays hidden until
 * what it needs is ready; flip the switch to bring it back.
 */
export const features = {
  /**
   * The enquiry form. It needs a mailbox to deliver to, and its submit handler
   * must be wired to it before this is turned on: today it sends nothing.
   * While off, the enquiry page shows phone and Instagram contact instead.
   */
  inquiryForm: false,
  /**
   * The member login and panel. They still run on sample data (data/demoMember.ts),
   * so the links and routes stay hidden until the real panel exists.
   */
  memberPanel: false,
}
