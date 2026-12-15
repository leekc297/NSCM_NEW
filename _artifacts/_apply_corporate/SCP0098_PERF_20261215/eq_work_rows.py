import datetime
LINES = [('40','HQ06','M2','A3000','M2C06'), ('40','NJ01','M6','A9000','M6L26'), ('40','NJ01','M6','A9000','M6L28'), ('40','NJ01','M6','A9000','M6L32')]
def insert(cur):
    rows = []
    d0 = datetime.date(2026, 12, 1)
    NOWORK_VALS = [1, 0, 0.5555, 0.996, 1, None, 2]
    for li, k in enumerate(LINES):
        for i in range(0, 62):
            d = (d0 + datetime.timedelta(days=i)).strftime('%Y%m%d')
            if (i + li) % 3 == 0:
                rows.append(k + ('NO_WORK', d, NOWORK_VALS[(i + li) % len(NOWORK_VALS)], 80 + li if d == '20261201' else None))
            if (i + li) % 4 == 1:
                rows.append(k + ('LOAD_RATE', d, 85.5 + li, None))
            if (i + li) % 5 == 2:
                rows.append(k + ('RAMP_UP', d, 0.9 - li / 10, None))
        if li != 3:
            rows.append(k + ('NO_WORK', '20261201', None, 70.25 + li)) if not any(r[:5] == k and r[5] == 'NO_WORK' and r[6] == '20261201' for r in rows) else None
    cur.executemany("""insert into scp_mst_capa_work (division_id, plant_id, factory_id, operation_id, line_id, measure, yyyymmdd, value, prod_ready_rate,
                       created_by, creation_date, last_updated_by, last_update_date) values (:1,:2,:3,:4,:5,:6,:7,:8,:9,'EQTEST',sysdate,'EQTEST',sysdate)""", rows)
    return len(rows)
