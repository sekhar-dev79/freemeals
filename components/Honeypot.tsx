/** A field people never see. Spam bots fill it in, and the server quietly drops what they send. */
export const Honeypot = () => (
  <div className="visually-hidden" aria-hidden="true">
    <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
  </div>
);
