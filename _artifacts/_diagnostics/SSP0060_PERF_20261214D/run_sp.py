import sys,os,subprocess,pathlib,glob,time,shutil
sys.path.insert(0,r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
H=pathlib.Path(__file__).resolve().parent/'run'; exe=sorted(glob.glob(r'C:\oracle\instantclient_*\sqlplus.exe'))[-1]; u,p,d=ora.conn_info(); env=dict(os.environ,NLS_LANG='KOREAN_KOREA.AL32UTF8')
for f in sys.argv[1:]:
    tag,src=f.split('=',1); t=H/(tag+'.sql'); s=pathlib.Path(src).read_text(encoding='utf-8'); t.write_text(s.rstrip()+'\nEXIT\n',encoding='utf-8',newline='\n'); a=time.time()
    r=subprocess.run([exe,'-S','-L',f'{u}/"{p}"@{d}','@'+tag+'.sql'],cwd=H,env=env,capture_output=True,timeout=150,stdin=subprocess.DEVNULL)
    out=r.stdout.decode('utf-8','replace'); (H/(tag+'.log')).write_text(out,encoding='utf-8'); bad=[l for l in out.splitlines() if l.startswith(('ORA-','PLS-','SP2-')) or '] 오류' in l]
    print(f'{tag} rc {r.returncode} {time.time()-a:.1f}s 오류줄 {len(bad)}',bad[:4],flush=True)
