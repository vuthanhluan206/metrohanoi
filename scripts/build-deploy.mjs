// Đóng gói bản deploy Apache + PHP vào thư mục deploy/. Chạy: node scripts/build-deploy.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const backend = join(root, 'backend');
const out = join(root, 'deploy');
const web = join(out, 'public');
const database = join(out, 'database');

rmSync(out, { recursive: true, force: true });
mkdirSync(database, { recursive: true });
execSync(`npm run build -- --outDir "${web}" --emptyOutDir`, { cwd: join(root, 'frontend'), stdio: 'inherit' });

// Chỉ chép mã PHP: không mang theo ghi chú, test, SQL hay test-db.php.
const phpOnly = (src) => !/\.(md|sql)$/i.test(src) && basename(src) !== 'test-db.php';
for (const dir of ['api', 'config', 'helpers']) {
    cpSync(join(backend, dir), join(web, dir), { recursive: true, filter: phpOnly });
}
for (const dir of ['config', 'helpers']) {
    writeFileSync(join(web, dir, '.htaccess'), 'Require all denied\n');
}

const apiRules = readFileSync(join(backend, '.htaccess'), 'utf8').replace(/^RewriteEngine On\r?\n/m, '');
writeFileSync(join(web, '.htaccess'), `Options -Indexes
RewriteEngine On

# Giữ header Authorization khi PHP chạy dạng CGI/FPM.
SetEnvIf Authorization "(.+)" HTTP_AUTHORIZATION=$1

# Bỏ dấu # và điền thông tin database của hosting (hoặc đặt biến môi trường trên server).
# SetEnv METRO_DB_HOST 127.0.0.1
# SetEnv METRO_DB_PORT 3306
# SetEnv METRO_DB_NAME metro
# SetEnv METRO_DB_USER metro_app
# SetEnv METRO_DB_PASSWORD "doi-mat-khau"

# Bắt buộc HTTPS khi chạy thật (camera quét QR và crypto cần HTTPS).
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP_HOST} !^(localhost|127[.]0[.]0[.]1)(:[0-9]+)?$
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]

${apiRules.trim()}

# React Router: đường dẫn không phải file và không thuộc /api thì trả index.html.
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_URI} !^/api/
RewriteRule ^ index.html [END]
`);

// Trên GitHub Actions: điền thông tin database từ Secrets vào bản đóng gói (không sửa mã nguồn).
const dbKeys = ['METRO_DB_HOST', 'METRO_DB_USER', 'METRO_DB_PASSWORD', 'METRO_DB_NAME'];
const missing = dbKeys.filter((key) => !process.env[key]);
if (process.env.GITHUB_ACTIONS && missing.length) {
    throw new Error(`Thiếu Secrets: ${missing.join(', ')}`);
}
const dbConfig = join(web, 'config', 'database.php');
let php = readFileSync(dbConfig, 'utf8');
for (const key of dbKeys.filter((name) => process.env[name])) {
    // Chuỗi nháy đơn của PHP: phải thêm \ trước ký tự \ và '
    const value = process.env[key].replace(/[\\']/g, '\\$&');
    const marker = `getenv('${key}') ?: `;
    const pattern = /'[^']*';/y;
    const start = php.indexOf(marker) + marker.length;
    pattern.lastIndex = start;
    if (!php.includes(marker) || !pattern.test(php)) {
        throw new Error(`Không tìm thấy ${key} trong config/database.php`);
    }
    php = `${php.slice(0, start)}'${value}';${php.slice(pattern.lastIndex)}`;
}
writeFileSync(dbConfig, php);

for (const file of ['schema.sql', 'seed.sql', 'upgrade-27.sql']) {
    cpSync(join(backend, 'sql', file), join(database, file));
}
console.log(`\nXong. Web root: ${web}\nSQL (không upload vào web root): ${database}`);
