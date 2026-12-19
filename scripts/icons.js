// cap sync 직후 자동 실행: 앱 아이콘 복사 + 서명 키 고정 + 버전 번호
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

// 빌드 설정(build.gradle)에 서명 키를 직접 지정 + 빌드 번호를 버전 번호로 사용
const gradle = path.join(__dirname, '..', 'android', 'app', 'build.gradle');
if (fs.existsSync(gradle) && fs.existsSync(ks)) {
  let g = fs.readFileSync(gradle, 'utf8');
  if (!g.includes('englishloop-signing')) {
    g = g.replace(/android \{\n/, `android {
    // englishloop-signing: 항상 같은 키로 서명해야 폰에서 덮어 설치가 됩니다
    signingConfigs {
        debug {
            storeFile file("../../resources/android/debug.keystore")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
`);
    g = g.replace(/versionCode 1\b/, 'versionCode((System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInteger() + 100)');
    fs.writeFileSync(gradle, g);
    console.log('[icons] build.gradle 서명 설정 완료');
  }
}
