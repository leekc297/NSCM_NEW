import sys, importlib.util
sys.argv = ['x']
spec = importlib.util.spec_from_file_location('cp', 'C:/Projects/NSCM/tools/CloudPkg/cloud_pkg.py')
cp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cp)


class Fake:
    def __init__(self, dba_ok):
        self.dba_ok = dba_ok
        self.sql = []

    def q(self, sql, **b):
        self.sql.append(sql)
        if 'COUNT(DISTINCT' in sql:
            return [{'GRANTEE': 'SCMD_APP', 'N': 12}, {'GRANTEE': 'SCMP_APP', 'N': 12}]
        if 'DBA_TAB_PRIVS' in sql and not self.dba_ok:
            raise Exception('ORA-00942: table or view does not exist')
        return [{'TABLE_NAME': 'PKG_SSP0046', 'GRANTEE': 'SCMD_APP', 'PRIVS': 'EXECUTE'}]


inl = lambda xs: ','.join("'" + x + "'" for x in xs) or "'~'"
for ok in (True, False):
    c = Fake(ok)
    rows, src = cp.collect_grants(c, ['PKG_SSP0046', 'SP_SSP0046_X'], inl)
    exp = 'DBA_TAB_PRIVS' if ok else 'ALL_TAB_PRIVS'
    assert src == exp, src
    D = {'objects': [{'OBJECT_NAME': 'PKG_SSP0046', 'OBJECT_TYPE': 'PACKAGE'}, {'OBJECT_NAME': 'PKG_SSP0046', 'OBJECT_TYPE': 'PACKAGE BODY'},
                     {'OBJECT_NAME': 'SP_SSP0046_X', 'OBJECT_TYPE': 'PROCEDURE'}, {'OBJECT_NAME': 'TT_SSP0046', 'OBJECT_TYPE': 'TABLE'}],
         'names': ['PKG_SSP0046', 'SP_SSP0046_X', 'TT_SSP0046'], 'grants': rows, 'grants_src': src}
    added, zero = cp.grant_gap(c, 'SSP0046', D, inl)
    got = sorted((a['TABLE_NAME'], a['GRANTEE']) for a in added)
    assert got == [('PKG_SSP0046', 'SCMP_APP'), ('SP_SSP0046_X', 'SCMD_APP'), ('SP_SSP0046_X', 'SCMP_APP')], got
    assert zero == ['SP_SSP0046_X'], zero
    assert ('P.OWNER' if ok else 'P.TABLE_SCHEMA') in c.sql[-1]
    D['grant_added'], D['synonyms'] = added, []
    import datetime
    ctx = {'ID': 'SSP0046', 'db': 'X', 'host': 'H', 'fetched': 'F', 'pkg': 'P', 'built': datetime.datetime.now(), 'tag': 'T'}
    body, n = cp.build_40(ctx, D, {'PKG_SSP0046', 'SP_SSP0046_X'})
    assert n == 4, n
    assert "g('SP_SSP0046_X', 'SCMP_APP', 'EXECUTE');" in body
    assert "g('PKG_SSP0046', 'SCMD_APP', 'EXECUTE');" in body
    assert '-1917' in body
    print(src, 'added', got, 'zero', zero)
print('SELFTEST OK')
