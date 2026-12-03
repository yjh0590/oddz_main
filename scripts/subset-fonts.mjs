// 사이트에 직접 둔 폰트를 '자주 쓰는 한글 2,350자(KS X 1001) + 사이트에 쓰인 모든 글자 + 영문·기호'만 남겨 woff2로 줄인다.
// 새 글이나 작품에 드문 글자가 들어가 다른 글꼴로 보이면 이 스크립트를 다시 돌린다.
// 준비: Python에 fonttools·brotli 설치 (pip install fonttools brotli)
// 원본: 자르기 전 원본 폰트는 커밋 e09526a에 있다. 예) git show e09526a:assets/fonts/galmuri/Galmuri11.woff2 > src/Galmuri11.woff2
// 사용: node scripts/subset-fonts.mjs <원본 폰트 폴더> [python 경로]   (저장소 루트에서, 결과는 assets/fonts/의 같은 이름 파일을 덮어씀)
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const [srcDir, py = 'python'] = process.argv.slice(2);
if (!srcDir) { console.error('원본 폰트 폴더를 알려 주세요'); process.exit(1); }
const TARGETS = {
  'MaruBuri-Regular': 'maru-buri', 'MaruBuri-Bold': 'maru-buri', Galmuri11: 'galmuri', 'Galmuri11-Bold': 'galmuri',
  Cafe24Ssurround: 'cafe24-ssurround', 'HakgyoansimDunggeunmisoTTF-R': 'hakgyoansim-dunggeunmiso', 'HakgyoansimDunggeunmisoTTF-B': 'hakgyoansim-dunggeunmiso',
  'Paperlogy-7Bold': 'paperlogy', 'Paperlogy-9Black': 'paperlogy',
};
// 남길 글자: KS X 1001 한글 + 사이트 글에 쓰인 글자
const chars = new Set();
const dec = new TextDecoder('euc-kr');
for (let a = 0xB0; a <= 0xC8; a++) for (let b = 0xA1; b <= 0xFE; b++) { const c = dec.decode(Uint8Array.from([a, b])); if (/^[가-힣]$/.test(c)) chars.add(c); }
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.name.startsWith('.') || ['downloads', 'node_modules', 'fonts', 'shots', 'icons'].includes(e.name) ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
for (const f of walk('.').filter((f) => /\.(html|js|mjs|css|json|md|webmanifest|txt)$/.test(f))) for (const c of readFileSync(f, 'utf8')) if (c.codePointAt(0) > 0x7e) chars.add(c);
const tmp = mkdtempSync(join(tmpdir(), 'oddz-fonts-'));
const textFile = join(tmp, 'chars.txt'); writeFileSync(textFile, [...chars].join(''));
const UNICODES = 'U+0020-007E,U+00A0-00FF,U+2000-206F,U+2190-21FF,U+2460-24FF,U+25A0-25FF,U+2600-26FF,U+2700-27BF,U+3000-303F,U+3131-318E,U+FF01-FF5E';
for (const file of readdirSync(srcDir).filter((f) => /\.(woff2?|ttf|otf)$/.test(f))) {
  const name = basename(file, extname(file)); const dir = TARGETS[name];
  if (!dir) { console.log('건너뜀:', file); continue; }
  const out = join('assets/fonts', dir, `${name}.woff2`);
  execFileSync(py, ['-m', 'fontTools.subset', join(srcDir, file), `--text-file=${textFile}`, `--unicodes=${UNICODES}`, '--flavor=woff2', '--layout-features=*', `--output-file=${out}`], { stdio: 'inherit' });
  console.log('완료:', out, existsSync(out));
}
console.log(`남긴 글자 ${chars.size}자`);
