import { escapeHtml } from './escape'

/** Where the present is opened: Studio's gift page, which unwraps into Studio. */
export const studioPresentUrl = () => `${process.env.NEXT_PUBLIC_BASE_URL}/admin/studio/present`

/** The surprise email that hands Studio over: a wrapped present, and a button to open it. */
export const studioPresentTemplate = (firstName: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>A present for you — The Pops Orchestra</title>
</head>
<body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #000000;">
    <tr>
      <td style="padding: 40px 20px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px; margin: 0 auto;">

          <!-- Logo -->
          <tr>
            <td style="padding: 0 0 36px 0; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.25em; color: #da0032;">The Pops Orchestra</p>
              <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase;">
                <span style="color: #ffffff;">Bradenton </span><span style="color: rgba(255,255,255,0.2);">&amp;</span><span style="color: #ffffff;"> Sarasota</span>
              </h1>
              <table cellpadding="0" cellspacing="0" border="0" style="margin: 14px auto 0 auto;">
                <tr>
                  <td style="width: 32px; height: 1px; background-color: #da0032;"></td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background-color: #0d0d0d; border: 1px solid rgba(255,255,255,0.06);">

              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="height: 2px; background-color: #da0032;"></td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding: 36px 36px 32px 36px; text-align: center;">

                    <!-- The present: a red box with a gold ribbon -->
                    <table cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto 28px auto;" role="presentation">
                      <tr>
                        <td style="width: 112px; height: 22px; background-color: #ff2952; border: 2px solid #b8002a;">
                          <table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
                            <td style="width: 46px;"></td><td style="width: 16px; height: 22px; background-color: #f5c542;"></td><td></td>
                          </tr></table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 0 6px;">
                          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #da0032; border: 2px solid #b8002a; border-top: 0;"><tr>
                            <td style="width: 41px; height: 72px;"></td><td style="width: 16px; background-color: #f5c542;"></td><td></td>
                          </tr></table>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 0 0 12px 0; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.25em; color: #da0032;">A present for you</p>
                    <h2 style="margin: 0 0 20px 0; font-size: 26px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.02em; color: #ffffff; line-height: 1.15;">
                      ${escapeHtml(firstName)}, something is waiting for you
                    </h2>
                    <p style="margin: 0 0 28px 0; font-size: 14px; color: rgba(255,255,255,0.7); line-height: 1.8;">
                      Something new has been wrapped up for <strong style="color: #ffffff;">The Pops Orchestra’s</strong> website, and it’s all yours. Open it whenever you have a minute, on your computer or your phone.
                    </p>

                    <a href="${studioPresentUrl()}" style="display: inline-block; padding: 14px 30px; background-color: #da0032; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.15em;">
                      Open your present
                    </a>

                    <p style="margin: 24px 0 0 0; font-size: 12px; color: rgba(255,255,255,0.35); line-height: 1.7;">
                      If you aren’t signed in, you’ll sign in first, as you do for the dashboard, and the present will be waiting.
                    </p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 0 0 0; text-align: center;">
              <p style="margin: 0; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: rgba(255,255,255,0.15);">
                Wrapped with care by Sqysh · © 2026 The Pops Orchestra of Bradenton &amp; Sarasota
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`
