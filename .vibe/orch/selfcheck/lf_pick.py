import json,sys
d=json.load(open(sys.argv[1],encoding='utf-8'))
print('at',d.get('at'),'totals',d.get('totals'))
for k,v in (d.get('ignored') or {}).items():
    if '콤보 변경' in k: print('ignored',k[:30],v)
tk=['DefColumns.Customer)','DefColumns.CustomerN)','DefColumns.Team)','DefColumns.Measure)','DefColumns.ScmSiteIdN)']
n=c=0
for g in d['clusters']:
    w=g.get('what','')
    if g['kind']=='L2' and any(('e.Column == siMain.GetColumnIndex('+t) in w or ('iCol == siMain.GetColumnIndex('+t) in w for t in tk):
        n+=1;c+=g['count'];print(' ',g['key'],'|',w,g['count'],g['screens'],g['refs'][:2])
print('target groups',n,'count',c)
