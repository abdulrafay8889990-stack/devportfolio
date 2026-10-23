from pathlib import Path
import subprocess, zipfile
root=Path.cwd()
out=root/'deploy/rafay-tech-vercel-clean.zip'
raw=subprocess.check_output(['git','ls-files','-z'])
files=[p.decode('utf-8') for p in raw.split(b'\0') if p]
files.append('public/googlee428f0a93a9017ed.html')
selected=[]
for name in sorted(set(files)):
    p=Path(name)
    if name == 'deploy/rafay-tech-vercel-clean.zip' or name.startswith(('output/','tmp/','.git/','node_modules/','.next/','.vercel/')):
        continue
    if name.startswith('.env') and name != '.env.example':
        continue
    if p.is_file(): selected.append((p,name.replace('\\','/')))
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=8) as z:
    for p,name in selected:
        z.write(p,name)
with zipfile.ZipFile(out) as z:
    names=z.namelist()
    bad=[n for n in names if n.startswith('.env') and n!='.env.example']
    if bad: raise SystemExit(f'secret env files found: {bad}')
    if 'public/googlee428f0a93a9017ed.html' not in names: raise SystemExit('Google verification file missing')
    if z.testzip(): raise SystemExit('zip integrity failed')
    print(f'packaged {len(names)} files; google verification included; env files: { [n for n in names if n.startswith(".env")] }; bytes: {out.stat().st_size}')
