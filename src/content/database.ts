/**
 * The Supabase project that keeps the enquiries and the texts changed in the admin page. database/setup.sql prepares it.
 * Both values are public by design: the access rules in setup.sql protect the data. Never put a secret key here.
 * While they are empty, the site has no form and no admin page.
 */
export const database = {
  /** For example https://abcdefgh.supabase.co, with no trailing slash. */
  url: "",
  /** The publishable key, which starts with sb_publishable_. */
  key: "",
};
