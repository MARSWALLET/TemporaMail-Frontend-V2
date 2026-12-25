export function revealRemoteImages(html: string): string {
  return html.replace(
    /\bdata-remote-src=(["'])(https?:\/\/[^"']+)\1/gi,
    'src=$1$2$1',
  );
}

export function buildResponsiveEmailSrcDoc(rawSanitizedHtml: string, showRemoteImages: boolean): string {
  const bodyHtml = showRemoteImages ? revealRemoteImages(rawSanitizedHtml) : rawSanitizedHtml;
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      overflow-x: hidden;
      background: #ffffff;
      color: #222429;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      font-size: 14px;
      line-height: 1.65;
      -webkit-text-size-adjust: 100%;
    }
    body {
      padding: 16px;
      word-break: break-word;
      overflow-wrap: anywhere;
    }
    a {
      color: #00a67f;
      word-break: break-word;
    }
    p { margin: 0 0 12px; }
    h1, h2, h3, h4 {
      margin: 16px 0 8px;
      line-height: 1.3;
      color: #111827;
    }
    table {
      max-width: 100% !important;
      width: 100% !important;
      border-collapse: collapse;
    }
    td, th {
      max-width: 100% !important;
      padding: 4px 6px;
      vertical-align: top;
      word-break: break-word;
    }
    img {
      max-width: 100% !important;
      height: auto !important;
      object-fit: contain;
      border-radius: 6px;
      display: inline-block;
    }
    img:not([src]), img[src=""] {
      display: none !important;
    }
    blockquote {
      margin: 12px 0;
      padding: 10px 14px;
      border-left: 3px solid #00c497;
      background: #f8f9fb;
      border-radius: 0 8px 8px 0;
      color: #4b5563;
    }
    hr {
      border: none;
      border-top: 1px solid #e5e7eb;
      margin: 16px 0;
    }
    pre, code {
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
    }
    @media (max-width: 540px) {
      body { padding: 12px; font-size: 13.5px; }
      table, thead, tbody, tr, td, th {
        display: block !important;
        width: 100% !important;
        max-width: 100% !important;
      }
      td, th { padding: 4px 0 !important; }
    }
  </style>
</head>
<body>${bodyHtml}</body>
</html>`;
}
