from uilib import *; import lib200 as L
c=L.conn(); U='ihlim'; CF2=L.CF[:2]
P={x:'^' for x in 'shipmentQty shipmentDate fromSite newBodId newRouteId newEtdDate newEtaDate newIncoterms newTransportMode newDContry newDPortCode newACountry newAPortCode newCustomerLt newToCountry newToCity editMain editRemark electrodeYn electrodeType originFromDivisionId origionToDivisionId remarks remarks2 remarks3 changeReasonCode changeReasonDetail title erpAttr1 erpAttr2 erpAttr3'.split()}
P.update(activeFlag='I^I',changeType='C',divisionId='82^82',confirmId='^'.join(CF2),shipmentQty='2^6',shipmentDate='20261105^20261105',fromSite='KR00697200_82-P^KR00697200_82-P',newBodId='20137^20137',newRouteId='2012^2012',newEtdDate='20261105^20261105',newEtaDate='20261106^20261106',newIncoterms='DDP^DDP',newTransportMode='TRK^ZZZ',editMain='Y^Y',editRemark='N^N',userId=U,userDeptId='',changeReqNo='',programId='SSP0200',title='Main^Main')
try:
  with sync_playwright() as p:
    b,pg=start(p)
    print(pg.evaluate("async(d)=>{const r=await fetch('/api/SSP0200/main/SAVE_SHIPMENT_REQUEST_DRAFTING/call-proc',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify(d)});return r.status+' '+(await r.text()).slice(0,300)}",P)); b.close()
  print('DB(다른 세션)',L.brief(c)); print('하단',L.bottom(c,U))
finally: print('복원',L.restore(c))
