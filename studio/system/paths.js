import path from 'node:path'
process.env.HYPERFRAMES_FFMPEG_PATH=path.resolve('studio/system/cache/tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
process.env.HYPERFRAMES_FFPROBE_PATH=path.resolve('node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe')
process.env.PATH=[path.resolve('studio/system/cache/tools/node_modules/@ffmpeg-installer/win32-x64'),path.resolve('node_modules/@remotion/compositor-win32-x64-msvc'),process.env.PATH].join(path.delimiter)
process.env.HYPERFRAMES_BROWSER_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'
