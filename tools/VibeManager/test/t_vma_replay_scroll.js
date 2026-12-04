// 2026-12-04 사용자 지시 '리로드 후 vma 선택하면 scroll 이 한참 되네요. 바로 맨 마지막으로 향해 있도록' 시험(소스 확인)
//   실측(Edge, 실제 기록 4002건): 고치기 전 화면 위치 바뀜 20번, 고친 뒤 0번, 끝 위치 맨 아래
//   사용: node test/t_vma_replay_scroll.js <VibeManager 폴더>
'use strict';
const fs = require('fs'); const path = require('path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let ok = true; const chk = (n, c) => { console.log(c ? 'PASS' : 'FAIL', n); if (!c) ok = false; };
const wb = fs.readFileSync(path.join(dir, 'workbench.js'), 'utf8');
const rp = wb.slice(wb.indexOf('async function vmaReplay('), wb.indexOf('function open(api, opts)'));
chk('① 복원 앞뒤 알림(vma:replay on, off), 그 사이에 기록 보냄', rp.indexOf("{ type: 'vma:replay', on: true, n: list.length }") > 0 && rp.indexOf("{ type: 'vma:replay', on: false }") > rp.indexOf('for (let i = 0; i < list.length; i += 200)'));
chk('② 웹뷰 = 복원 중 Console 가림, 끝에 맨 아래로 한 번 옮기고 보임, 끝 알림 없으면 20초 뒤 보임', wb.includes("else if(m.type==='vma:replay'){rplSet(!!m.on);}") && wb.includes("c.classList.toggle('rpl',on);if(on){rplT=setTimeout(function(){rplSet(false);},20000);return;}") && wb.includes('chatPin=null;chatWasStick=true;c.scrollTop=c.scrollHeight;') && wb.includes('#chat.rpl{visibility:hidden}'));
chk('③ 복원 중에는 따라가기 스크롤 멈춤(글이 붙을 때, 크기가 바뀔 때)', wb.includes('new MutationObserver(ms=>{if(q||rplOn||!chatWasStick||pinOnly(ms))return;') && wb.includes('if(el===c){if(chatWasStick&&!rplOn)requestAnimationFrame(()=>chatScroll(true));}'));
console.log(ok ? 'ALL PASS' : 'SOME FAIL'); process.exit(ok ? 0 : 1);
