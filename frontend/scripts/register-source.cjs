// Run the existing browser-independent source modules from Node without a second
// implementation of normalization or simulation. No production bundle dependency.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');
const source = path.resolve(__dirname, '../src');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...rest) {
  return resolve.call(this, name.startsWith('@/') ? path.join(source, name.slice(2)) : name, ...rest);
};
const loadJs = require.extensions['.js'];
require.extensions['.js'] = function (mod, filename) {
  if (!filename.startsWith(source + path.sep)) return loadJs(mod, filename);
  const result = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename, babelrc: false, configFile: false,
    plugins: ['@babel/plugin-transform-modules-commonjs'],
  });
  mod._compile(result.code, filename);
};
