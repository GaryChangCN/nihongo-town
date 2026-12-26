"""只打包白名单文件。压缩包不含玩家存档、测试数据、真 AppID 或密钥。"""
import json
import hashlib
import zipfile
from pathlib import Path

version = json.loads(Path('package.json').read_text())['version']
dest = Path('release') / version
dest.mkdir(parents=True, exist_ok=True)
checks = []
def archive(kind, paths):
    target = dest / f'nihongo-town-{version}-{kind}.zip'
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as out:
        for name, path in sorted(paths.items()):
            info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            out.writestr(info, Path(path).read_bytes())
    with zipfile.ZipFile(target) as z:
        assert z.testzip() is None
        if kind != 'offline':
            assert len([n for n in z.namelist() if n.endswith('.mp3')]) == 795
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    checks.append(f'{digest}  {target.name}\n')
    print(target, target.stat().st_size)

def files(root, extensions):
    return {str(p.relative_to(root)): p for p in Path(root).rglob('*')
            if p.is_file() and p.suffix in extensions and not p.name.startswith('.')}

html = '双击试玩日语小镇.html'
archive('offline', {html:html,'试玩说明.txt':'docs/PILOT.txt','语音署名.txt':'dist/voice/CREDITS.txt'})
archive('web', files('dist', {'.html','.css','.js','.mp3','.txt'}))
game = files('dist-wx',{'.js','.mp3','.txt'})
for name in ('game.json','project.config.json'):
    game[name] = 'dist-wx/'+name
if json.loads(Path(game['project.config.json']).read_text())['appid'] != 'touristappid':
    raise ValueError('分享候选包请先移除 WX_APPID 环境变量')
archive('wechat', game)
(dest/'SHA256SUMS.txt').write_text(''.join(checks))
