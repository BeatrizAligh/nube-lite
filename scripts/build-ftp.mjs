// Build para hosting por FTP (Apache + PHP): agrega .htaccess y proxy.php a dist/.
import { cpSync } from 'node:fs'

cpSync('deploy/apache', 'dist', { recursive: true })
console.log('dist/ listo para subir por FTP (incluye .htaccess y proxy.php).')
