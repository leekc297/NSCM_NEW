// 2026-11-30 사용자 지시(속도 저하 원인 보완): 다국어 JSON 재생성이 nscm-fe/public/locales 폴더째 지우지 않게 한다(fe_gen_i18n.py 가 node --require 로 싣는다).
//   원인(실측 11-30): FE(Vite)가 그 폴더를 감시하는 중에 폴더가 지워지면 Windows 감시기가 rename 알림을 4초에 20,579번 반복 → Vite CPU 코어 180.4%(11-23 11:26 폴더 재생성 뒤 6.9일 동안 누적 965,305초).
//   동작: KEEP_DIR 폴더에 fs.rmSync 를 부르면 안의 내용만 지우고 폴더는 남긴다. 그 밖의 경로는 원래 함수 그대로.
const fs = require('fs');
const path = require('path');
const keep = process.env.KEEP_DIR ? path.resolve(process.env.KEEP_DIR).toLowerCase() : '';
const orig = fs.rmSync;
fs.rmSync = function (p, opt) {
  if (keep && typeof p === 'string' && path.resolve(p).toLowerCase() === keep && fs.existsSync(p)) {
    for (const n of fs.readdirSync(p)) orig.call(fs, path.join(p, n), opt);
    return undefined;
  }
  return orig.call(fs, p, opt);
};
require('module').syncBuiltinESMExports();
