"""仅检查易截断的假名录音，不以能量检测判断日语发音是否正确。"""
from array import array
from pathlib import Path
import subprocess
import sys

root = Path('public/voice')
items = sorted(root.glob('hira*.mp3')) + sorted(root.glob('play-0-*.mp3')) + sorted(root.glob('row-*.mp3'))
if len(items) != 101:
    raise ValueError('缺少假名录音')
for file in items:
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(file),'-f','s16le','-ar','24000','-ac','1','-'])
    data = array('h',raw)
    if sys.byteorder!='little':
        data.byteswap()
    # 10ms 一帧。只检查有效发声区，爆破、摩擦辅音允许低能量。
    voiced = [i//240 for i in range(0,len(data),240) if max(map(abs,data[i:i+240]))>320]
    if len(voiced)<12 or voiced[0]>19 or len(data)/240-voiced[-1]>22:
        raise ValueError(f'{file} 短音过短或首尾留白过多')
    if file.name.startswith('play-0-') or file.name=='row-0.mp3':
        if max(b-a-1 for a,b in zip(voiced,voiced[1:]))>6:
            raise ValueError(f'{file} 元音间有超过 60ms 的空白')
print('通过 71 个单音、15 组气球、15 条整行示范的时长与停顿检查')
