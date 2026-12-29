"""Package one editable project. Never traverse links or include previous exports."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import re, sys, time

scope = sys.argv[1]
if not re.fullmatch('[a-z0-9][a-z0-9_-]{0,79}', scope):
    raise ValueError('Invalid project')
folder = Path('projects', scope)
dest = folder / 'exports'
if folder.resolve() != folder.absolute() or dest.resolve() != dest.absolute():
    raise ValueError('Linked project folder')
if not (folder/'project.json').is_file():
    raise ValueError('Save your project first')
dest.mkdir(exist_ok=True)
target = dest / ('project-' + str(time.time_ns()) + '.zip')
with ZipFile(target, 'x', ZIP_DEFLATED) as archive:
    for file in folder.rglob('*'):
        rel = file.relative_to(folder)
        if rel.parts[0] in ('exports','temp') or any(p.startswith('.') for p in rel.parts):
            continue
        if file.is_file() and file.resolve() == file.absolute():
            archive.write(file, (Path(scope)/rel).as_posix())
with ZipFile(target) as archive:
    if archive.testzip() or scope+'/project.json' not in archive.namelist():
        raise ValueError('Archive validation failed')
print(target.as_posix())
