// cap sync 직후 자동 실행: 앱 아이콘 복사 + 서명 키 고정
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'resources', 'android', 'res');
const dst = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');
if (!fs.existsSync(dst)) { console.log('[icons] android 폴더 없음 - 건너뜀'); process.exit(0); }
let n = 0;
(function copy(s, d) {
  for (const f of fs.readdirSync(s)) {
    const a = path.join(s, f), b = path.join(d, f);
    if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); copy(a, b); }
    else { fs.copyFileSync(a, b); n++; }
  }
})(src, dst);
console.log('[icons] 앱 아이콘 ' + n + '개 파일 복사 완료');

// 서명 키 고정: 빌드할 때마다 같은 키를 써야 폰에서 업데이트 설치(덮어쓰기)가 됩니다
const os = require('os');
const ks = path.join(__dirname, '..', 'resources', 'android', 'debug.keystore');
if (fs.existsSync(ks)) {
  const dir = path.join(os.homedir(), '.android');
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(ks, path.join(dir, 'debug.keystore'));
  console.log('[icons] 서명 키 고정 완료');
}
