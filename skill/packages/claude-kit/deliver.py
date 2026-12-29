import argparse, base64, json, os, re, shutil, subprocess, tempfile, zipfile
from pathlib import Path

kit = Path(__file__).resolve().parents[1]
runtime = kit / 'runtime'

def initialize(folder):
    shutil.copytree(runtime,folder)
    parts=sorted((kit/'resources').glob('library-*.txt'))
    for name, encoded in json.loads(''.join(p.read_text('ascii') for p in parts)).items():
        dest=(folder/name).resolve()
        if not dest.is_relative_to(folder.resolve()):
            raise ValueError('Invalid resource path')
        dest.parent.mkdir(parents=True,exist_ok=True)
        with dest.open('xb') as stream:
            stream.write(base64.b64decode(encoded,validate=True))

def run(folder, *args):
    subprocess.run(['node', 'studio.js', *args], cwd=folder, check=True)

def deliver(folder, output, silent):
    if not re.fullmatch(r'[A-Za-z0-9_-]+', output.stem) or output.suffix != '.zip':
        raise ValueError('Use a simple filename such as my-film.zip')
    if output.exists():
        raise FileExistsError(output)
    flags = ['--no-voice'] if silent else []
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        root = base / output.stem
        initialize(root)
        for item in ['projects/film','assets']:
            src = folder / item
            if not src.exists() and item == 'NARRATION.md':
                continue
            if src.is_symlink() or any(p.is_symlink() for p in src.rglob('*')):
                raise ValueError('Use local files only')
            if src.is_dir():
                shutil.copytree(src,root/item,dirs_exist_ok=True)
            else:
                shutil.copy2(src,root/item)
        run(root,'build','projects/film/main.js','--out','snapshot')
        shutil.copy2(root/'projects/film/exports/snapshot/project.json',root/'projects/film/project.json')
        run(root,'check','projects/film/project.json',*flags)
        archive = base/'bundle.zip'
        with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
            for f in sorted(root.rglob('*')):
                rel = f.relative_to(root)
                if f.is_file() and not set(rel.parts).intersection(('exports','temp','cache','node_modules','.git')):
                    z.write(f,f.relative_to(base).as_posix())
        with zipfile.ZipFile(archive) as z:
            if z.testzip(): raise ValueError('Damaged ZIP')
            z.extractall(base/'verify')
        run(base/'verify'/root.name,'check','projects/film/project.json',*flags)
        output.parent.mkdir(parents=True,exist_ok=True)
        with output.open('xb') as dest, archive.open('rb') as src:
            shutil.copyfileobj(src,dest)
        print(output)

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('mode',choices=['init','zip'])
    parser.add_argument('folder',type=Path)
    parser.add_argument('output',nargs='?',type=Path)
    parser.add_argument('--silent',action='store_true')
    a=parser.parse_args()
    if a.mode=='init':
        initialize(a.folder)
        (a.folder/'projects/film/assets').mkdir(parents=True,exist_ok=True)
        print(a.folder.resolve())
    elif a.output:
        deliver(a.folder.resolve(),a.output.resolve(),a.silent)
    else:
        parser.error('ZIP destination required')
