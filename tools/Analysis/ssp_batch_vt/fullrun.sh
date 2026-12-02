#!/bin/bash
cd /c/Projects/NSCM/tools/Analysis/ssp_batch_vt; export PYTHONIOENCODING=utf8
python vt.py block > facts/full_block.log 2>&1
for g in CUTOFF P40 PACKER EE ALLESS RCV_WMS RCV_MES RCV_SCS ERP SEND KPI SMS MAIL DNM; do python vt.py run $g > facts/full_$g.log 2>&1; echo "$g $(date +%H:%M:%S) $(grep -c 'RESTORED PASS' facts/full_$g.log)" >> facts/full_progress.log; done
while [ "$(date +%H%M)" -lt 2201 ]; do sleep 20; done
[ "$(date +%H)" = "22" ] && python vt.py run SMS-05,SMS-16,SMS-17,SMS-18,SMS-22 > facts/full_SMS22.log 2>&1
python vt.py unblock > facts/full_unblock.log 2>&1
python baseline.py cmp > facts/full_baseline.log 2>&1
echo "END $(date +%H:%M:%S)" >> facts/full_progress.log
