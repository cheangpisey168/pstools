// Neutral placeholder portrait avatar (SVG data URI — no personal photo included)
window.DEFAULT_PROFILE_PHOTO =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="380" viewBox="0 0 320 380">' +
      '<defs>' +
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#e2e8f0"/>' +
          '<stop offset="100%" stop-color="#cbd5e1"/>' +
        '</linearGradient>' +
        '<linearGradient id="suit" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#1e3a5f"/>' +
          '<stop offset="100%" stop-color="#0f2544"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<rect width="320" height="380" fill="url(#bg)"/>' +
      '<circle cx="160" cy="136" r="54" fill="#64748b"/>' +
      '<path d="M58 380 C62 276 106 232 160 232 C214 232 258 276 262 380 Z" fill="url(#suit)"/>' +
      '<path d="M134 236 L160 286 L186 236 Z" fill="#f8fafc"/>' +
      '<path d="M153 252 L160 286 L167 252 L160 242 Z" fill="#2b4c7e"/>' +
    '</svg>'
  );
