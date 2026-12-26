'use strict';
// node tools/stamp.js : writes into index.html a short print of every script's contents, so that browsers fetch the
// scripts that changed and never mix old ones with new. Run it before each push.
const fs = require('fs'), path = require('path'), { createHash } = require('crypto'), root = path.join(__dirname, '..'), file = path.join(root, 'index.html');
const print = f => createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8), map = {};
for (const f of fs.readdirSync(path.join(root, 'js')).sort()) if (f.endsWith('.js')) map['./js/' + f] = './js/' + f + '?v=' + print('js/' + f);
const html = fs.readFileSync(file, 'utf8').replace(/<script type="importmap">[^]*?<\/script>/, () => '<script type="importmap">' + JSON.stringify({ imports: map }) + '</script>').replace(/src="js\/main\.js[^"]*"/, () => 'src="js/main.js?v=' + print('js/main.js') + '"');
fs.writeFileSync(file, html); console.log(Object.keys(map).length + ' scripts marked');
