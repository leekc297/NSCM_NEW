import pathlib,sys
O=pathlib.Path('out'); A,B=sys.argv[1:3]; bad=0; n=0
for f in sorted(O.glob(A+'_*.tsv')):
    g=O/(B+f.name[len(A):]); n+=1
    if not g.exists(): print('없음',g.name); bad+=1; continue
    x,y=f.read_text(encoding='utf-8').split('\n'),g.read_text(encoding='utf-8').split('\n')
    s='같음' if x==y else '정렬 뒤 같음' if sorted(x)==sorted(y) else '다름'; bad+=s=='다름'; print(f.name[len(A)+1:-4],len(x)-1,s)
print('파일',n,'다름',bad)
