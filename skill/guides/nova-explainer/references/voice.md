# Speech, captions and final mix

An audio stream can contain effects alone. A caption is text, never synthesized automatically by rendering. For every narrated film create actual audio, schedule it on Voice, and check the spoken words in the exported MP4.

## Storage

Keep all generated and imported voice recordings private. Only verified nonverbal Effects qualify for a shared copy. Follow [Asset library](assets.md).

## Optional external narration


Run `node studio.js audio-mode` before selecting a provider. Default auto preserves the normal free-only workflow. Only on explicit request, enable Sound > External audio only or run `node studio.js audio-mode external`. This setting persists locally across projects. Restore with `node studio.js audio-mode auto`. For a single child process set NOVA_EXTERNAL_AUDIO=1 in its environment.

In external mode skip all automatic audio MCP calls and TTS fallbacks. Use the host's own authorized audio output or an existing recording. If missing, request the recording. The setting controls Nova speech and agent instructions, not third-party tool permissions. Existing audio, manual cues, Whisper and verification remain available. The editor imports a file at the playhead via Sound > Import voice. For code use the following with a local recording and a timeline long enough for it.

```js
import { mediaClip, transcribeClip } from '../../studio/system/api.js'
const voice = mediaClip('recording.wav', {bus:'Voice', start:0})
const layers = [voice, ...transcribeClip(voice)]
```

The setting is local to the workspace and follows the empty .nova-external-audio directory. Use the command to change it. NOVA_EXTERNAL_AUDIO=1 overrides the workspace for that process and its children. Remove the override in the launching environment before attempting to restore auto. Existing clips still play. The switch blocks narrate() even on a cache hit, so open a frozen project.json or import the recording directly. No automatic fallback is permitted in external mode.

For Gemini or Antigravity, use a recording produced by the host when available. Confirm the actual file path and duration. Supply transcript on the voice clip when known, correct recognition of product names and commands, and keep normal Voice verification enabled. External mode does not grant provider access.

## Generate in auto mode or import

- narrate({text,start=0,slot,engine='windows',voice,rate='+0%',group=3,style={},volume=1,withCaptions=true}) is async. It returns an array. The first item is Audio with src, bus Voice, transcript and duration. Following items are Caption layers with times. Spread the whole array into layers. Use a distinct phrase for each beat. Leave room at the end for the last word.
- The local Windows engine uses System.Speech via studio/system/windows.ps1. Optional voice must be installed. Rate is used only by Edge. Whisper analyzes the local WAV for word timing. On first use the recognizer needs its model download. If there is no suitable local voice, use an authorized alternative. Do not transmit private material without permission.
- Edge example: await narrate({text:'Your order is ready.',engine:'edge',voice:'en-US-AriaNeural',rate:'+6%',start:2,slot:3}). This sends the text and settings to Microsoft. It uses the existing edge-tts client. Network access and service availability are required. Edge returns word boundaries. If they are absent the tool tries Whisper. The cached result uses projects/PROJECT/assets/speech-*.mp3 or .wav plus timing metadata in projects/PROJECT/temp. A new script or voice setting creates a new cache key. A too-short slot throws. Rewrite or extend it rather than cutting speech.
- Existing recording: use mediaClip with bus:'Voice', then transcribeClip. For an existing layer, identify speech by listening or local transcription before assigning a bus. Set transcript to the intended spoken content of the selected interval. For word timing, transcribe(file) returns {start,end,word} entries. captions(words,{start,group,style,until}) makes time-aligned layers. Adjust punctuation and line breaks without changing word counts unless regenerating times. Verify names, acronyms and numbers. Caption text can diverge when the recognizer tokenizes differently.
- Built-in previews contain no recordings. Add project-specific Voice and Caption layers for narrated work. Never restore old project voices to make a preview run.
- No paid speech, billing changes or auto top-up. Prefer ElevenLabs for new narration through the connected account. Check usage and a cost estimate for the complete script before generating. A payg tier with zero current overage does not establish a free-only cap. Import verified recordings on the Voice bus and transcribe locally. Use only when authorized and the remaining free allowance, request cost and absence of overages have all been verified. Otherwise stay local or use previously authorized Edge.

## Mix

Use Voice for narration, Effects for cues and Media for other production audio. Clip gain multiplies channel gain. Start voice near 1 and effects at .15–.30. Optional duck:true on Media or Effects uses the existing shorter fade. Check intelligibility on small speakers.

## Background music

When asked for background music, use authorized local WAV, MP3, M4A or OGG files. Store them privately. Never copy songs into shared effects, include them in Git, or mix them into narration. An audio import does not require speech generation. Keep audio-mode unchanged.

1. Use Sound → Background music → Import music, or withBackgroundMusic(project, file, options) from studio/system/api.js. The first import starts at zero, covers the current film length and loops short files. Finish timing the film first or adjust the music duration if the edit grows.
2. Keep music on Bed. Its automatic ducking applies even when the clip omits duck or sets it false. The Max volume slider sets project.mix.Bed from 0 to 1, initially 0.30. This is a gain ceiling for each clip, independent of source loudness. Keep clip gain at 1 unless trimming a loud song. Avoid stacking multiple songs. Preserve a zero maximum.
3. For revisions work from the latest project JSON. Use Replace music or call the helper without max. This preserves the clip ID, placement, duration, gain, fades, mixer settings and automation. The new file starts at source offset zero. With multiple Bed clips pass {id: clipId}. Only pass {max: 0.2} or --max 0.2 for an explicit 20% request.
4. Put clean speech on Voice. The local energy scan measures 20 ms blocks and joins pauses shorter than 420 ms. The music starts falling 250 ms before speech, reaches 26% of its usual gain just before the first word, holds 100 ms after speech and recovers over 500 ms. Overlapping voices use the deepest reduction once. A hidden or muted voice does not trigger it. When analysis is unavailable, Nova uses the whole clip. Noise on a mixed Voice track can keep the level down.
5. Check the Music lane, listen to the entrance and exit of each phrase, and verify the final mix normally. Use the Nova render command so pause analysis runs. Retain timed captions for explainers.


```powershell
node studio.js music projects/film/exports/first/project.json track.wav --out scored
node studio.js music projects/film/exports/scored/project.json replacement.mp3 --out revised
node studio.js render projects/film/exports/revised/project.json
```

Use sound(name,time,gain) to add one of the locally synthesized cues. See inventory.md for names. Edit or move them like other audio clips. Rebuild their sample files only if needed with node build-cues.js. Align each effect to an event. Do not copy reference audio.

## Verification and recovery

The CLI requires an active unmuted Voice layer for check and render by default. It probes the rendered streams and duration, then locally transcribes the finished audio and compares each voice interval to its transcript. The score is ordered token overlap divided by expected token count. The review threshold is 54% per scripted clip. An unscripted clip checks for detected words only. This is a diagnostic heuristic, not a guarantee of pronunciation, mix quality or exact wording. Read report.json and listen to mismatches, especially for short lines and non-English audio. A silent, missing, truncated or wrong voice needs repair and a fresh render. Never turn off voice validation just to pass a failed narrated render.

If the user explicitly wants no speech, omit Voice and use --no-voice. That flag skips speech checks and leaves the actual mix intact. To remove existing speech delete or mute its layers and associated spoken captions. For a speech-only audio problem inspect public filenames, source offsets, Voice gain, mute/hidden flags, last-frame cutoff, overlapping cues and missing source files.
