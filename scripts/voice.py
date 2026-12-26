"""仅供开发时在本机制作启蒙和 A1 的 VOICEVOX:四国めたん 语音。见 docs/WORKFLOW.md。"""
import io
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile

source = """
import {shelf, phrase, fragments, words, counters} from './src/core/words.ts'
import {chatVoice} from './src/core/neighbors.ts'
import {glossaryVoice} from './src/core/gloss.ts'
import {arcadeVoice} from './src/core/arcade.ts'
import {lessons} from './src/core/course.ts'
import {dialogue} from './src/core/trip.ts'
import {recordings,examples} from './src/core/journey.ts'
const items = lessons.filter(l=>['启蒙','A1'].includes(l.stage)).flatMap(l=>l.items)
const parts = fragments.map(f=>({
  ...f, jp:words[f.clip.slice(0,-4)]?.jp ?? counters.find(c=>c[2]+'.mp3'===f.clip)?.[0]
}))
console.log(JSON.stringify([
  ...items.filter(i=>!i.product),...parts,...glossaryVoice,...chatVoice,...arcadeVoice,
  ...recordings,...examples,...dialogue,...shelf.flatMap(id=>[1,2,3].map(qty=>phrase(id,qty)))
]))
"""
root = Path(".local/vv")
voice = 2
hz = 24000
output = Path("public/voice")
ort = Onnxruntime.load_once(filename=str(next(root.glob("voicevox_onnxruntime*/lib/libvoicevox_onnxruntime.dylib"))))
syn = Synthesizer(ort, OpenJtalk(str(next((root / "voicevox_core/dict").glob("open_jtalk_dic*")))), cpu_num_threads=4)
with VoiceModelFile.open(str(root / "0.vvm")) as model:
    syn.load_voice_model(model)

# 优先使用有词界的正常日文。对字典会读错或存在多个读法的词显式指定读法。
readings = {
    "dates-0": "ついたち", "platform-0": "東京ゆき", "talk-ask4": "ナニイロがいいですか。",
    "talk-ask6": "傘はナニイロがいいですか。", "talk-ask1": "趣味はなんですか。",
    "meet-3": "お名前はなんですか。", "repair-3": "これはなんですか。", "hobby-0": "趣味はなんですか。",
    "pay-2": "レシートは、いりません。", "scene-name-0-0": "お名前は？",
    "scene-name-1-0": "学生ですか。", "scene-name-2-0": "東京に住んでいますか。",
    "payment": "お支払いは？", "scene-store-0-0": "水を一本ください。",
    "scene-store-1-0": "お茶を二本ください。", "scene-store-2-0": "水を三本ください。",
    "scene-sakura-0-3": "東口で待っています。", "scene-sakura-1-3": "西口で待っています。",
    "scene-sakura-2-3": "駅の前で待っています。",
}
checks = {
    "talk-ask0": "ナニオ", "talk-ask1": "ワナン", "talk-ask4": "ナニイロ", "talk-ask6": "ナニイロ",
    "meet-3": "ワナンデス", "repair-3": "ワナンデス", "pay-2": "ワイリマセン",
    "numbers-3": "ハチ", "scene-name-0-3": "ゼロハチ", "play-6-1": "ハンガク",
    "play-8-3": "ニハイ", "play-8-6": "サンバイ", "play-4-5": "シチジハン",
    "family-1": "ハハ", "locate-3": "タイワベ", "model-store": "ロワイリ",
    "dates-0": "ツイタチ", "dates-3": "ヨオカ", "platform-4": "ジハツ",
    "gloss-2-0": "ウエ", "platform-0": "ユキ",
}
digits = dict(zip("ゼロ いち に さん よん ご ろく なな ハチ きゅう".split(), "ゼロ 一 二 三 四 五 六 七 八 九".split()))

def sentence(x, name):
    text = readings.get(name) or x.get("jpLine") or x.get("jp") or x["spoken"]
    text = text.replace("椅子の下", "椅子のした").replace("机の上", "机のうえ")
    pin = name.startswith("play-1-") or re.fullmatch(r"scene-name-\d-3", name)
    if pin:
        text = "、".join(digits[k] for k in x["spoken"].replace("はち","ハチ").split("、"))
    q = syn.create_audio_query(text, voice)
    kana = "".join(m.text for a in q.accent_phrases for m in a.moras)
    if name in checks and checks[name] not in kana:
        raise ValueError((name, text, kana))
    q.speed_scale = .92
    q.pitch_scale = -.048
    q.intonation_scale = .91
    q.pre_phoneme_length = .06
    q.post_phoneme_length = .115
    for part in q.accent_phrases:
        if part.pause_mora:
            part.pause_mora["vowel_length"] = .145 if pin else min(.26, part.pause_mora["vowel_length"])
    return q, kana, text

def synth(query):
    with wave.open(io.BytesIO(syn.synthesis(query,voice)), "rb") as wav:
        assert wav.getframerate()==hz and wav.getnchannels()==1
        return np.frombuffer(wav.readframes(wav.getnframes()),dtype="<i2").astype(float)

def encode(file, sound):
    peak = np.max(abs(sound))
    if peak < 400:
        raise ValueError(f"{file} 音量异常 {peak}")
    pcm = (sound * min(26600 / peak, 4000 / np.std(sound))).astype("<i2")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","s16le","-ar",str(hz),"-ac","1","-i","-",
                    "-b:a","96k",str(output/file)],input=pcm.tobytes(),check=True)

def wanted(file):
    return ("--missing" not in sys.argv or not (output/file).exists()) and (
        "--match" not in sys.argv or re.search(sys.argv[sys.argv.index("--match")+1], file))

def sentences():
    for x in json.loads(subprocess.check_output(["node","--input-type=module","-e",source])):
        clip=x["clip"]
        if x.get("skill")=="kana" or clip.startswith("play-0-") or not wanted(clip):
            continue
        query, kana, text=sentence(x,clip[:-4])
        print(clip,kana,text,flush=True)
        if "--audit" not in sys.argv:
            encode(clip,synth(query))

def katakana(text):
    return "".join(chr(ord(c)+96) if "ぁ"<=c<="ゖ" else c for c in text).replace("ヂ","ジ").replace("ヅ","ズ")

def vowels(text):
    # 元音串整段生成。前后各放一个引导音，只保留中间稳定发声，
    # 让孤立的ウ、ン也有完整响度。发音之间保留自然过渡，不插入静音。
    head = "ア" if text[0] != "ア" else "オ"
    tail = "オ" if text[-1] != "オ" else "ア"
    q = syn.create_audio_query_from_kana(head + text + tail + "'", voice)
    q.pre_phoneme_length = .08
    q.post_phoneme_length = .1
    moras = q.accent_phrases[0].moras
    single = len(text)==1
    beat = .32 if single else .265
    contour = [5.29,5.24,5.14] if single else [
        5.36,5.27,*[5.34-.022*j for j in range(len(text)-2)],5.20,5.12
    ]
    for i,mora in enumerate(moras):
        mora.vowel_length = .22 if i in (0,len(moras)-1) else beat
        mora.pitch = contour[i]
    left = .045 if single else .033
    right = .048 if single else .045
    x=synth(q)[round((.30+left)*hz):round((.30+beat*len(text)-right)*hz)].copy()
    n=round(hz*.038)
    x[:n] *= np.sin(np.linspace(0,np.pi/2,n))**2
    x[-2*n:] *= np.cos(np.linspace(0,np.pi/2,2*n))**2
    # 各拍中央估算响度，再平滑连接增益，避免小音量的い、う消失。
    centers=[round(hz*((j+.5)*beat-left)) for j in range(len(text))]
    energy=[np.std(x[c-2000:c+2000]) for c in centers]
    if min(energy)<100:
        raise ValueError(f"{text} 发声过轻 {energy}")
    x*=np.interp(np.arange(len(x)),centers,3900/np.array(energy))
    for j in range(1,len(text)):
        at=round(hz*(j*beat-left))
        x[at-n:at+n]*=1-.55*np.hanning(2*n)
    return np.pad(x,(round(.04*hz),round(.07*hz)))

def kana_sound(text):
    if all(c in "アイウエオン" for c in text):
        return vowels(text)
    q=syn.create_audio_query_from_kana(text+"'",voice)
    q.pre_phoneme_length=.065
    q.post_phoneme_length=.08
    for i,a in enumerate(q.accent_phrases[0].moras):
        d=float(np.clip(a.consonant_length,.075,.145)) if a.consonant_length else 0
        if d:
            a.consonant_length=d
        if len(text)==1:
            a.vowel_length=.325-d
            a.pitch=5.31
        else:
            a.vowel_length=.264-d
            a.pitch=5.27 if i==0 else 5.18 if i==len(text)-1 else 5.42-.034*i
    return synth(q)

def kana():
    from shutil import copyfile
    js="""
    import {rows} from './src/core/reading.ts'
    import {lessons} from './src/core/course.ts'
    import {packs} from './src/core/arcade.ts'
    console.log(JSON.stringify([...rows,...packs[0],...lessons.flatMap(l=>l.items).filter(i=>i.skill==='kana')]))
    """
    cache={}
    for item in json.loads(subprocess.check_output(["node","--input-type=module","-e",js])):
        clip=item["clip"]
        if not wanted(clip):
            continue
        text=katakana(item["spoken"])
        if not re.fullmatch("[ァ-ン]+",text):
            raise ValueError(text)
        if text in cache:
            copyfile(output/cache[text],output/clip)
        else:
            encode(clip,kana_sound(text))
            cache[text]=clip
        print(clip,text,flush=True)

if __name__=="__main__":
    if "--kana" not in sys.argv:
        sentences()
    if "--audit" not in sys.argv and "--sentences" not in sys.argv:
        kana()
