from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import subprocess,tempfile,sys,base64,json,shutil
src=Path(__file__).resolve().parent
repo=src.parents[2]
target=src.parent/'claude.skill'
files=['studio.js','package.json','package-lock.json','AGENTS.md','CLAUDE.md','GEMINI.md','README.md']
for name in ['assets','studio/ui','studio/motion','studio/system','skill/guides','.agents/skills','.claude/skills']:
    for file in (repo/name).rglob('*') if name!='studio/system' else (repo/name).glob('*'):
        if file.is_file() and not file.is_symlink() and file.name!='flow-portrait.png' and '.hyperframes' not in file.parts:
            files.append(file.relative_to(repo).as_posix())
with ZipFile(target,'w',ZIP_DEFLATED) as z:
    z.write(src/'SKILL.md','nova-studio/SKILL.md')
    z.write(src/'deliver.py','nova-studio/scripts/deliver.py')
    resources={}
    for name in sorted(files):
        p=Path(name)
        if name.startswith('assets/') or p.name=='SKILL.md':
            resources[name]=base64.b64encode((repo/p).read_bytes()).decode('ascii')
        else:
            z.write(repo/p,'nova-studio/runtime/'+name)
    # Keep individual data files small and expose only one skill entry point.
    data=json.dumps(resources,separators=(',',':'))
    for i in range(0,len(data),900000):
        z.writestr(f'nova-studio/resources/library-{i//900000:03}.txt',data[i:i+900000])
    for dest,data in {
        'projects/film/main.js':"""import {blank, socialScene, agentScene} from '../../studio/system/api.js'
export default {...blank, name:'The review', seconds:10, dots:false, layers:[
  ...socialScene('Fan',0,{brand:'Studio'}),
  ...agentScene('Agent QA',4,{agent:'Review team'})
]}
""",
        'studio/.nova-external-audio/README.md':'External audio mode. Keep voice recordings in projects/film/assets.',
        'START.md':"""# Open your project

Extract the entire folder. Use Node 22 and Python 3. On Windows with Chrome installed, run npm ci then npm run tools. These commands require internet. Run npm start and select film in Projects.

For a visual or effects-only export run node studio.js render projects/film/project.json --no-voice. For narrated projects omit --no-voice. See projects/film/exports. Rendering paths target Windows.

The editable source is projects/film/main.js. Editor saves update projects/film/project.json. See skill/guides/nova-explainer.
"""
    }.items():
        z.writestr('nova-studio/runtime/'+dest,data)
with tempfile.TemporaryDirectory() as tmp:
    with ZipFile(target) as z:
        if len(z.infolist())>200: raise ValueError('Claude file limit exceeded')
        print('Skill entries:',len(z.infolist()))
        z.extractall(tmp)
    script=Path(tmp)/'nova-studio/scripts/deliver.py'
    args=[sys.executable,str(script)]
    subprocess.run(args+['init','sample'],cwd=tmp,check=True)
    for name in files:
        if (Path(tmp)/'sample'/name).read_bytes()!=(repo/name).read_bytes():
            raise ValueError('Incorrect restored file: '+name)
    subprocess.run(args+['zip','sample','demo.zip','--silent'],cwd=tmp,check=True)
    with ZipFile(Path(tmp)/'demo.zip') as z:
        assert 'demo/projects/film/project.json' in z.namelist()
        assert 'demo/projects/film/main.js' in z.namelist()
    shutil.copyfile(target,src.parent/'claude-skill.zip')
    print(target,target.stat().st_size)
