import glob,zipfile
for j in glob.glob('C:/oracle/sqldeveloper/**/*.jar',recursive=True):
    try: n=zipfile.ZipFile(j).namelist()
    except Exception: continue
    for x in n:
        if x.endswith(('/SqlCli.class','/ScriptExecutor.class','/ScriptRunnerContext.class','/OracleDriver.class')): print(j,x)
