const MIN_FILL_MS = 2000

/**
 * True when a form submission was not made by a person: the hidden `website`
 * box is filled in, the form was never stamped (the page stamps `renderedAt` when
 * it loads, so a missing one means the form was never opened), or it arrived
 * before anyone could have read and typed it.
 * The caller reports success and writes nothing, so the bot learns nothing.
 */
export const isBotSubmission = ({ website, renderedAt }: { website: string; renderedAt: number }) =>
  !!website || !renderedAt || Date.now() - renderedAt < MIN_FILL_MS
