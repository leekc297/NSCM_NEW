import zipfile,os
B='Doc/SSP_USAGE'; 
with zipfile.ZipFile('Doc/SSP_USAGE.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr(zipfile.ZipInfo('SSP_USAGE/data/'),'')
    for f in sorted(os.listdir(B)):
        if os.path.isfile(B+'/'+f): z.write(B+'/'+f,'SSP_USAGE/'+f)
print([(i.filename,i.file_size) for i in zipfile.ZipFile('Doc/SSP_USAGE.zip').infolist()])
