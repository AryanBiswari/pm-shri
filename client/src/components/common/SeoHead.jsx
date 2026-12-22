import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL, DEFAULT_OG_IMAGE } from '../../utils/seoConfig';

export default function SeoHead({
  title,
  description,
  path = '/',
  image,
  lang = 'en',
  noindex = false,
  type = 'website',
  schemas = [],
}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const ogImage = image
    ? image.startsWith('http')
      ? image
      : `${SITE_URL}${image.startsWith('/') ? image : `/${image}`}`
    : DEFAULT_OG_IMAGE;
  const htmlLang = lang === 'hi' ? 'hi' : 'en';
  const ogLocale = lang === 'hi' ? 'hi_IN' : 'en_IN';
  const altLocale = lang === 'hi' ? 'en_IN' : 'hi_IN';

  return (
    <Helmet htmlAttributes={{ lang: htmlLang }}>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />

      {!noindex && (
        <>
          <link rel="canonical" href={canonicalUrl} />
          <link rel="alternate" hrefLang="en-IN" href={canonicalUrl} />
          <link rel="alternate" hrefLang="hi-IN" href={canonicalUrl} />
          <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />
        </>
      )}

      {/* Open Graph / WhatsApp */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content={ogLocale} />
      <meta property="og:locale:alternate" content={altLocale} />
      <meta property="og:site_name" content="PM SHRI Govt Girls High School, Dabra" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Structured Data */}
      {!noindex &&
        schemas.filter(Boolean).map((schemaObj, idx) => (
          <script key={idx} type="application/ld+json">
            {JSON.stringify(schemaObj)}
          </script>
        ))}
    </Helmet>
  );
}
