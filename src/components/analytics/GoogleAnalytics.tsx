import Script from "next/script";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

/**
 * Google Analytics sends the full page address (and the previous page's) to Google. After sign-in
 * those can hold the person's login tokens, so on such a page it isn't loaded at all. Everything
 * else that reports to Google checks for window.gtag first, so it stays quiet there too.
 */
export function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) {
    return null;
  }

  return (
    <Script id="google-analytics" strategy="afterInteractive">
      {`
        (function () {
          var secret = /token(=|%3D)|[?&#]code=/i;
          if (secret.test(location.href) || secret.test(document.referrer)) return;
          window.dataLayer = window.dataLayer || [];
          window.gtag = function () { window.dataLayer.push(arguments); };
          window.gtag('js', new Date());
          window.gtag('config', '${GA_MEASUREMENT_ID}');
          var tag = document.createElement('script');
          tag.async = true;
          tag.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
          document.head.appendChild(tag);
        })();
      `}
    </Script>
  );
}
