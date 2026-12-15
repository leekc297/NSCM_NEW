cd /c/Projects/NSCM; D=_artifacts/_diagnostics/SCP_FIXED_PERF_20261215; P=PR_SCP_ANL_RTF_SIMULATION_FIXED
python -u $D/10_mkcopy.py $D/$P.ASIS.sql $P ZT_RTFS_FIXED_PERF
python -u tools/Gen/batch_perf_bench.py run ZT_RTFS_FIXED_PERF --args $D/args_rtf82.json --result-sql $D/result_rtf82.sql --agg --label RTF82_BASE1 --dir $D --timeout 1700 > $D/72_run_RTF82_BASE1.out 2>&1; echo base rc=$?
python -u $D/10_mkcopy.py $D/$P.TOBE.sql $P ZT_RTFS_FIXED_PERF
python -u tools/Gen/batch_perf_bench.py run ZT_RTFS_FIXED_PERF --args $D/args_rtf82.json --result-sql $D/result_rtf82.sql --agg --label RTF82_AFTER1 --dir $D --timeout 1700 > $D/73_run_RTF82_AFTER1.out 2>&1; echo after rc=$?
