import shutil, os, sys
tag = sys.argv[1]
d = os.path.join('.vibe', 'logs', 'fg_' + tag)
os.makedirs(d, exist_ok=True)
for s in 'DMF0003 DMF0005 DMF0006 DMF0021 DMF0042 DMF0044 DMF0049 SSP0015 SSP0021 SSP0060'.split():
    shutil.copy(f'Doc/asisfacts/screens/{s}/lock_rules.csv', f'{d}/{s}.csv')
print(d, len(os.listdir(d)))
