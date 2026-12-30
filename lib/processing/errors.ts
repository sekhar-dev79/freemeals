/** An error whose message is written for the person using the tool. */
export class ToolError extends Error {
  override name = 'ToolError';
}
export const friendlyMessage = (error: unknown) =>
  error instanceof ToolError
    ? error.message
    : 'Something went wrong with this file. It may be damaged, or too large for this device. Try a different or smaller file.';
