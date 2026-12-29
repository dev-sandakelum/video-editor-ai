import sys,json,asyncio
sys.path.insert(0,'studio/system/cache/speech')
data=json.loads(sys.stdin.buffer.read())
if sys.argv[1] in ('speak','edge'):
    import os
    if os.getenv('NOVA_EXTERNAL_AUDIO') == '1' or os.path.isdir('.nova-external-audio'):
        sys.exit('External audio only')
    import edge_tts
    async def speak():
        voice=edge_tts.Communicate(data['text'],data.get('voice','en-US-AriaNeural'),
                                   rate=data.get('rate','+0%'),boundary='WordBoundary')
        words=[]
        with open(sys.argv[2],'xb') as audio:
            async for chunk in voice.stream():
                if chunk['type']=='audio':
                    audio.write(chunk['data'])
                elif chunk['type']=='WordBoundary':
                    start=chunk['offset']/1e7
                    words.append(dict(start=start,end=start+chunk['duration']/1e7,word=chunk['text']))
        if sys.argv[1]=='edge':
            print(json.dumps(words))
    asyncio.run(speak())
else:
    from faster_whisper import WhisperModel
    import subprocess,numpy as np
    from pathlib import Path
    cached=list(Path('studio/system/cache/models/models--Systran--faster-whisper-tiny/snapshots').glob('*/model.bin'))
    model=WhisperModel(str(cached[0].parent) if cached else 'tiny',device='cpu',compute_type='int8',download_root='studio/system/cache/models')
    src=sys.argv[2] if sys.argv[1]=='verify' else data.get('file') or data['src']
    audio=subprocess.check_output(['studio/system/cache/tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe','-v','error','-i',src,'-ac','1','-ar','16000','-f','f32le','-'])
    segments,_=model.transcribe(np.frombuffer(audio,dtype=np.float32),word_timestamps=True,condition_on_previous_text=False)
    print(json.dumps([dict(start=w.start,end=w.end,word=w.word) for s in segments for w in s.words]))
