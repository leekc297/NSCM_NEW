// 2026-12-07 사용자 지시 'VM의 모든 창에서 바탕화면이나 객체가 없는 빈공간을 더블클릭 했을 때, 현재의 스크롤이 맨 밑이 아니면 맨 밑으로 이동,
//   맨 밑에서 더블 클릭시에는 VSCROLL 을 제일 상단으로 이동'
//   tiptheme.inject() 가 VM 의 모든 웹뷰(VMO, VMW, VMU, VMA, 사이드바 메뉴, 프롬프트, 설정, 이력, 흐름, 현황판, 마법사)에 함께 넣음
//   빈 공간 판정(아래 중 하나라도 맞으면 객체 = 동작 안 함)
//     - 단추, 입력칸, 링크, 선택 상자, 표 행/칸, 목록 항목, 그림, 편집 가능 칸, role(button, tab, menuitem, option, row, gridcell, treeitem, link), tabindex 가진 요소, data-nodbl 안
//     - 누른 점 바로 아래 글자가 있음(caretRangeFromPoint 로 글자 상자 확인)
//     - 누른 점과 스크롤 영역 사이에 테두리나 배경색이 있는 상자(카드, 칩 등)가 있고 그 상자가 스크롤 영역 넓이의 절반 미만
//     - 다른 처리기가 이미 더블클릭을 처리함(defaultPrevented)
//   스크롤 대상 = 누른 점에서 가장 가까운 세로 스크롤 영역. 없으면 문서 전체, 문서도 스크롤이 없으면 동작 안 함(다른 영역을 움직이지 않음)
//   분할 막대(role=separator)는 자기 더블클릭(기본 너비, 높이)이 있어 객체로 봄
//   같은 날 사용자 보충 'VMA, VMU 의 경우에는 CONSOLE 창의 빈공간을 더블 클릭 하면 동작, VMO, VMW 의 경우에는 바탕화면이나 BOARD 외 공간을 더블클릭하면 동작':
//     페이지에 data-dbl-area 가 있으면 그 안에서만 동작하고 그 안의 스크롤 영역만 움직임(VMU, VMA = #chat Console).
//     VMO, VMW 는 data-dbl-area 없음 = 바탕과 카드(상자) 밖 빈 공간에서 동작, 카드 안은 객체로 봄
//   맨 밑 판정 = 남은 높이 4px 이하
'use strict';
const JS = `<script id="vmdbl-js">(function(){if(window.__vmdbl)return;window.__vmdbl=1;
var OBJ='a,button,input,textarea,select,option,label,summary,img,svg,canvas,video,audio,iframe,tr,td,th,li,[contenteditable=""],[contenteditable="true"],[role=button],[role=tab],[role=menuitem],[role=option],[role=row],[role=gridcell],[role=treeitem],[role=link],[role=checkbox],[role=switch],[role=slider],[role=separator],[role=tablist],[tabindex],[onclick],[ondblclick],[data-nodbl]';
function canY(el){if(!el||el.nodeType!==1)return false;var s=getComputedStyle(el);return /(auto|scroll|overlay)/.test(s.overflowY)&&el.scrollHeight>el.clientHeight+1;}
function docEl(){return document.scrollingElement||document.documentElement;}
function scroller(el){for(var n=el;n&&n!==document.body&&n!==document.documentElement;n=n.parentElement){if(canY(n))return n;}
  var d=docEl();if(d.scrollHeight>d.clientHeight+1)return d;
  return null;}
function onText(x,y){var r=null;try{r=document.caretRangeFromPoint?document.caretRangeFromPoint(x,y):null;}catch(e){r=null;}if(!r||!r.startContainer||r.startContainer.nodeType!==3)return false;
  var t=r.startContainer,o=r.startOffset,len=t.data.length;for(var k=Math.max(0,o-1);k<=Math.min(len-1,o);k++){if(!/\\S/.test(t.data.charAt(k)))continue;var q=document.createRange();q.setStart(t,k);q.setEnd(t,k+1);var rs=q.getClientRects();for(var j=0;j<rs.length;j++){var b=rs[j];if(x>=b.left-1&&x<=b.right+1&&y>=b.top-1&&y<=b.bottom+1)return true;}}return false;}
function boxed(el){var s=getComputedStyle(el);var bg=s.backgroundColor;var hasBg=bg&&bg!=='transparent'&&!/rgba\\([^)]*,\\s*0\\)$/.test(bg);var hasBd=['Top','Right','Bottom','Left'].some(function(k){return parseFloat(s['border'+k+'Width'])>0&&s['border'+k+'Style']!=='none';});return hasBg||hasBd||(s.boxShadow&&s.boxShadow!=='none');}
function isEmpty(e,sc){var t=e.target;if(!t||t.nodeType!==1)t=t&&t.parentElement;if(!t)return false;
  if(t.closest(OBJ))return false;if(onText(e.clientX,e.clientY))return false;
  var sa=0;if(sc){var sr=sc===docEl()?{width:innerWidth,height:innerHeight}:sc.getBoundingClientRect();sa=sr.width*sr.height;}
  for(var n=t;n&&n!==sc&&n!==document.body&&n!==document.documentElement;n=n.parentElement){if(!boxed(n))continue;var r=n.getBoundingClientRect();if(!sa||r.width*r.height<sa*0.5)return false;}
  return true;}
window.addEventListener('dblclick',function(e){if(e.defaultPrevented||e.button!==0)return;var t=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);if(!t)return;
  var sc=null;if(document.querySelector('[data-dbl-area]')){var ar=t.closest('[data-dbl-area]');if(!ar)return;for(var n=t;n;n=n.parentElement){if(canY(n)){sc=n;break;}if(n===ar)break;}if(!sc)return;}else sc=scroller(t);
  if(!sc)return;if(!isEmpty(e,sc))return;
  var bottom=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-4;
  try{var sel=getSelection();if(sel&&!sel.isCollapsed)sel.removeAllRanges();}catch(x){} /* 빈 공간 더블클릭이 옆 낱말을 고른 것은 지움 */
  sc.scrollTo({top:bottom?0:sc.scrollHeight,behavior:'smooth'});window.__vmdblLast={el:sc.id||sc.tagName,to:bottom?'top':'bottom',at:Date.now()};},false);
})();</script>`;
module.exports = { JS };
