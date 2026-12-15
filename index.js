'use strict';

const {parseDocument, DomUtils} = require('htmlparser2');

function modifyUrl(value, params, options) {
  let parsedUrl;
  try {
    parsedUrl = new URL(value, options.base);
  } catch (err) {
    if (err.code === 'ERR_INVALID_URL' && !options.strict) {
      return value;
    }
    throw err;
  }
  for (const key of Object.keys(params)) {
    if (!parsedUrl.searchParams.has(key) || options.existing === 'overwrite') {
      parsedUrl.searchParams.set(key, params[key]);
    } else if (options.existing === 'append') {
      parsedUrl.searchParams.append(key, params[key]);
    }
  }
  return parsedUrl.toString();
}

// options:
// - base: (String) url base for relative urls
// - existing: (String) one of append/overwrite/ignore for handling existing query parameters
// - strict: (Boolean) throw on invalid urls (default true)
// - htmlparserOptions: (Object) options for htmlparser2. defaults to {decodeEntities: false}
function haq(html, params, options = {}) {
  options = {existing: 'append', strict: true, ...options};
  const parserOptions = {decodeEntities: false, ...options.htmlparserOptions};

  const dom = parseDocument(html, parserOptions);
  for (const a of DomUtils.getElementsByTagName('a', dom)) {
    if (a.attribs.href !== undefined) {
      a.attribs.href = modifyUrl(a.attribs.href, params, options);
    }
  }
  return DomUtils.getOuterHTML(dom, parserOptions);
}

module.exports = haq;
