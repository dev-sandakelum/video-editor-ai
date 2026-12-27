# Speech, captions and final mix

An audio stream can contain effects alone. A caption is text, never synthesized automatically by rendering. For every narrated film create actual audio, schedule it on Voice, and check the spoken words in the exported MP4.

## Generate or import

- narrate({text,start=0,slot,engine='windows',voice,rate='+0%',group=3,style={},volume=1,withCaptions=true}) is async. It returns an array. The first item is Audio with src, bus Voice, transcript and duration. Following items are Caption layers with times. Spread the whole array into layers. Use a distinct phrase for each beat. Leave room at the end for the last word.
- The local Windows engine uses System.Speech via studio/windows.ps1. Optional voice must be installed. Rate is used only by Edge. Whisper analyzes the local WAV for word timing. On first use the recognizer needs its model download. If there is no suitable local voice, use an authorized alternative. Do not transmit private material without permission.
- Edge example: await narrate({text:'Your order is ready.',engine:'edge',voice:'en-US-AriaNeural',rate:'+6%',start:2,slot:3}). This sends the text and settings to Microsoft. It uses the existing edge-tts client. Network access and service availability are required. Edge returns word boundaries. If they are absent the tool tries Whisper. The cached result uses public/speech-*.mp3 or .wav plus timing metadata in .cache/nova. A new script or voice setting creates a new cache key. A too-short slot throws. Rewrite or extend it rather than cutting speech.
- Existing recording: use mediaClip with bus:'Voice', then transcribeClip. For an existing layer, identify speech by listening or local transcription before assigning a bus. Set transcript to the intended spoken content of the selected interval. For word timing, transcribe(file) returns {start,end,word} entries. captions(words,{start,group,style,until}) makes time-aligned layers. Adjust punctuation and line breaks without changing word counts unless regenerating times. Verify names, acronyms and numbers. Caption text can diverge when the recognizer tokenizes differently.
- The already recorded six-scene sample is reusable offline. For an authorized rewrite edit examples/showcase-lines.json then run node examples/record-showcase.mjs. It requests Edge speech for the changed text and writes examples/voices.json. Keep each line within the scene slot and inspect timing afterward. For one-off user work create a new script instead of changing the bundled sample.
- No paid speech, billing changes or auto top-up. ElevenLabs is optional and external. Use only when authorized and the remaining free allowance, request cost and absence of overages have all been verified. Otherwise stay local or use previously authorized Edge.

## Mix

Use the Voice, Effects, Media and Bed channels. Clip volume multiplies project.mix[bus] (default 1). Start voice near 1, effects at .15–.30, user-supplied background near .10. Apply fadeIn/fadeOut in seconds. With duck:true, non-Voice layers dip by up to 74% under active Voice clips, starting .15s before and recovering over .32s. Set bus deliberately. Avoid accidental duplicate narration in imported video and separate audio. Preview on small speakers or inspect the final mix for intelligibility.

Use sound(name,time,gain) to add one of the locally synthesized cues. See inventory.md for names. Edit or move them like other audio clips. Rebuild their sample files only if needed with node build-cues.mjs. Align each effect to an event. Do not copy reference audio.

## Verification and recovery

The CLI requires an active unmuted Voice layer for check and render by default. It probes the rendered streams and duration, then locally transcribes the finished audio and compares each voice interval to its transcript. The score is ordered token overlap divided by expected token count. The review threshold is 54% per scripted clip. An unscripted clip checks for detected words only. This is a diagnostic heuristic, not a guarantee of pronunciation, mix quality or exact wording. Read report.json and listen to mismatches, especially for short lines and non-English audio. A silent, missing, truncated or wrong voice needs repair and a fresh render. Never turn off voice validation just to pass a failed narrated render.

If the user explicitly wants no speech, omit Voice and use --no-voice. That flag skips speech checks and leaves the actual mix intact. To remove existing speech delete or mute its layers and associated spoken captions. For a speech-only audio problem inspect public filenames, source offsets, Voice gain, mute/hidden flags, last-frame cutoff, overlapping cues and missing source files.
