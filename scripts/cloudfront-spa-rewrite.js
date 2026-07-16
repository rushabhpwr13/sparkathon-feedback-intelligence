// CloudFront Function (runtime: cloudfront-js-2.0) — viewer-request event.
//
// Purpose: make client-side SPA routing work on direct/deep links.
// The bundle is a single-page app served from S3 (origin path /app). Only
// /app/index.html and the hashed asset files actually exist in the bucket.
// When someone opens a deep link like https://<dist>/overview directly,
// CloudFront would ask S3 for /app/overview, which does not exist -> 403/404.
//
// This function rewrites any request whose final path segment has no file
// extension (i.e. an app route, not a real asset) to /index.html, so S3
// returns the SPA shell and the React Router resolves the route in the browser.
//
// IMPORTANT: attach this ONLY to the DEFAULT cache behavior (the S3 origin).
// The /sparkathon/* behavior points at the EC2 API origin and must not be
// rewritten — keeping this off that behavior leaves API calls untouched.

function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // Root request is handled by DefaultRootObject (index.html).
  if (uri === '/') {
    return request;
  }

  // Real asset? Leave it alone (e.g. /assets/index-abc123.js, /favicon.ico).
  var lastSegment = uri.split('/').pop();
  if (lastSegment.indexOf('.') !== -1) {
    return request;
  }

  // Extension-less path => client-side route. Serve the SPA entry point.
  request.uri = '/index.html';
  return request;
}
