import Script from "next/script"

const GTM_ID = "GTM-K7GRLWMK"

/** Google Tag Manager, which passes visits on to Google Analytics. Live site only. */
export function GoogleTag() {
  if (process.env.NODE_ENV !== "production") return null
  return (
    <>
      {/* `gtm.js` is the event the container's page-view tags wait for. */}
      <Script id="google-tag-start">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });`}
      </Script>
      <Script id="google-tag" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
    </>
  )
}
