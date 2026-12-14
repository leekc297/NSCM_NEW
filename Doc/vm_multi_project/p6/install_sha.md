# 설치 폴더 sha256 대조 (P6, 개선안 20261204194553_SELF)

- 측정 2026-12-04 21:48:58
- 설치 폴더 `C:\Users\LG\.vscode\extensions\marisoft.vibe-manager-2.0.1`
- 대상 = P6 항목 27건 결과 changed_files 중 tools/VibeManager 파일 25개(test 폴더 제외)
- 대조에서 뺀 파일: tools/VibeManager 전체 173개 비교(21:46) 불일치 44개 중 P6 밖 31개(rules 6, design 13, scripts 4, __pycache__ 3, build_vsix.py, WORKLOG.md, CHANGELOG.md, user_checks.json, user_rules.json). CHANGELOG.md 는 VMO 가 기록함
- 저장소 밖 tools/catalog, packs 는 설치 폴더 대상 아님. 마법사가 설치 폴더 기준 `__dirname/..` 로 읽는 위치는 미확인
- 반영 전 같음 12/25, 설치 폴더에 없음 13, 다름 0
- 복사 13개, 덮어쓴 파일 백업 0개(`<파일>.bak_20261204_p6`)

| 파일 | 반영 전 | 저장소 sha256 | 설치 폴더 sha256 | 결과 |
|---|---|---|---|---|
| extension.js | 같음 | 55167fb802f5bc8995bf3004c5ea38546aa6366db95966d356f6ee6dff81d947 | 55167fb802f5bc8995bf3004c5ea38546aa6366db95966d356f6ee6dff81d947 | 같음 |
| orch-agent.js | 같음 | 508a5f81b69efcebac0c7fba77b9fcec105edb21cee1007a863108fdd7a0b6f4 | 508a5f81b69efcebac0c7fba77b9fcec105edb21cee1007a863108fdd7a0b6f4 | 같음 |
| orch-consult.js | 같음 | f717b472d562a109f12d53db471f331db75d61945d3df7e90ac2fe949dcae165 | f717b472d562a109f12d53db471f331db75d61945d3df7e90ac2fe949dcae165 | 같음 |
| package.json | 같음 | 0276f18fbf5ef1c0759135689bff592e70c2ad4394c6dfb25082e6e4e2e8b5be | 0276f18fbf5ef1c0759135689bff592e70c2ad4394c6dfb25082e6e4e2e8b5be | 같음 |
| vibe-ctx.js | 같음 | 727ae7a75444186f367445c842eee6d099a93c6b0f3b1a4333ebfc0ab164f4b0 | 727ae7a75444186f367445c842eee6d099a93c6b0f3b1a4333ebfc0ab164f4b0 | 같음 |
| vm-project-create.js | 같음 | 3c1cb400c26bddb6f783c20e90f42fb6ca203d3b274208568d5cb8dc282aba2f | 3c1cb400c26bddb6f783c20e90f42fb6ca203d3b274208568d5cb8dc282aba2f | 같음 |
| vm-skills.js | 같음 | af070c232981f6f244aba2dcda6d6bdd9547ed43c95179f4f87416f03a768b46 | af070c232981f6f244aba2dcda6d6bdd9547ed43c95179f4f87416f03a768b46 | 같음 |
| vm-tobe-analyze.js | 같음 | 15af97197d54db2d3b1ee53517b0f271e6b89bd9f18ae6123086c9817b55c7cd | 15af97197d54db2d3b1ee53517b0f271e6b89bd9f18ae6123086c9817b55c7cd | 같음 |
| vm-tobe-propose.js | 같음 | 1cb5a4c1ba74f875d86eb5f4a7a88650bcf3d847a55e77b4a158f4a76974251e | 1cb5a4c1ba74f875d86eb5f4a7a88650bcf3d847a55e77b4a158f4a76974251e | 같음 |
| vm-wizard-model.js | 같음 | e09a8753ddca7ac6a100bd986de18d5649d6e9fdd86d42f6df60c37c5e63f804 | e09a8753ddca7ac6a100bd986de18d5649d6e9fdd86d42f6df60c37c5e63f804 | 같음 |
| vm-wizard-panel.js | 같음 | fd7ad3279a33d9efdbde62e03411e9c440ff243d6055b68a2c28281dd8a0aec6 | fd7ad3279a33d9efdbde62e03411e9c440ff243d6055b68a2c28281dd8a0aec6 | 같음 |
| workbench.js | 같음 | b78454da45cb8363c57a127bc3a92516301069c402c3b8b70a3231690c4c19a1 | b78454da45cb8363c57a127bc3a92516301069c402c3b8b70a3231690c4c19a1 | 같음 |
| templates/project/.env.example.tpl | 없음 | 8c8a8e605f59e8743c4543640a89f304bc7de519c6f9e4c021b94c1f856ddb39 | 8c8a8e605f59e8743c4543640a89f304bc7de519c6f9e4c021b94c1f856ddb39 | 같음 |
| templates/project/CLAUDE.md.tpl | 없음 | e0ce110f46d996186b1e48944be7ac3032fef786db8a77068117d40563d09555 | e0ce110f46d996186b1e48944be7ac3032fef786db8a77068117d40563d09555 | 같음 |
| templates/project/README.md | 없음 | ee1f6a28053e19ea8fb928b5e706ffb70d12ca05f3e0974e83945d37cf442cc6 | ee1f6a28053e19ea8fb928b5e706ffb70d12ca05f3e0974e83945d37cf442cc6 | 같음 |
| templates/project/_claude/rules/00-fe-screen.md.tpl | 없음 | d070b2b206938cb6ca9bf3a356d7ecb4e0c0cae8d575c46175cebc6e1e82924f | d070b2b206938cb6ca9bf3a356d7ecb4e0c0cae8d575c46175cebc6e1e82924f | 같음 |
| templates/project/_claude/rules/01-be.md.tpl | 없음 | e4e415582c63d42811be63a612559a5aa32835b5d9799ed9573d4340582f60ee | e4e415582c63d42811be63a612559a5aa32835b5d9799ed9573d4340582f60ee | 같음 |
| templates/project/_claude/rules/02-db-sql.md.tpl | 없음 | 0f24ff8681f4b5c3fdefae8d4603c47673c87334e3d7a086b1938cfe166bfaf2 | 0f24ff8681f4b5c3fdefae8d4603c47673c87334e3d7a086b1938cfe166bfaf2 | 같음 |
| templates/project/_claude/rules/03-analysis-docs.md.tpl | 없음 | 6275260ce8f220c4c96462d22dd08e64a7c36419da6c7e6629e4596071f87b10 | 6275260ce8f220c4c96462d22dd08e64a7c36419da6c7e6629e4596071f87b10 | 같음 |
| templates/project/_claude/settings.draft.json.tpl | 없음 | ec4cfa76165880831cb47ad4fee30c6e360b93bdf73518f5bf46ae0f71fa9e7c | ec4cfa76165880831cb47ad4fee30c6e360b93bdf73518f5bf46ae0f71fa9e7c | 같음 |
| templates/project/harness.default.json | 없음 | 91ac757101af0bc40164d34056e6294463dfbb2796a84cd0da055410068d34a3 | 91ac757101af0bc40164d34056e6294463dfbb2796a84cd0da055410068d34a3 | 같음 |
| templates/project/placeholders.csv | 없음 | 55823c8d75e3428d3888d88182165cd497010bbde3f09266936e87089f1520ea | 55823c8d75e3428d3888d88182165cd497010bbde3f09266936e87089f1520ea | 같음 |
| templates/project/values.nscm.json | 없음 | 997fd64f57fdfa92463653f1f9f7e1b0a4d97a13d7fde4bd58e992a762d70bca | 997fd64f57fdfa92463653f1f9f7e1b0a4d97a13d7fde4bd58e992a762d70bca | 같음 |
| templates/project/vibe/harness.json.tpl | 없음 | 139a597787317a42a60aff9de94f2c0e95597c799a2166340d490adec01af815 | 139a597787317a42a60aff9de94f2c0e95597c799a2166340d490adec01af815 | 같음 |
| templates/project/vibe/rules/README.md.tpl | 없음 | d60e8d350a371e9d9375bfd675346b9ec4bc37b285d611eed91f5cf1be162a40 | d60e8d350a371e9d9375bfd675346b9ec4bc37b285d611eed91f5cf1be162a40 | 같음 |

같음 25/25, 불일치 0

되돌리기: 이번에 새로 만든 templates/project 파일을 설치 폴더에서 지움. 덮어쓴 파일이 있으면 `.bak_20261204_p6` 사본을 원래 이름으로 복사함. 창 다시 로드는 사람이 함.

재측정: `python %TEMP%\p6_install_sha.py check`

## 마법사 읽는 위치 (개선안 20261204224305_SELF, 2026-12-04 22:50:20)

- 반영 전 22:46:35: 설치 폴더에서 마법사를 열면 팩 폴더 `extensions\packs` 없음, 기능표 `extensions\catalog\scale_profiles.json` 없음, 승인 기록 `~/.vscode/.vibe/skill_approvals.jsonl`, 하위 실행 위치 `~/.vscode`
- 반영: extension.js newProject 가 지금 프로젝트 루트(paths())로 `wizardOpts` 를 만들어 `wp.open(ctx, opts)` 로 넘김. vm-wizard-panel.js 는 opts 를 먼저 쓰고 없으면 종전 값
- 반영 뒤 22:50:13 extension opts 경로: 팩 폴더 `C:\Projects\NSCM\tools\packs` 있음, 기능표 `C:\Projects\NSCM\tools\catalog\scale_profiles.json` 있음, 승인 기록 `C:\Projects\NSCM\.vibe\skill_approvals.jsonl`, 하위 실행 위치 `C:\Projects\NSCM`
- 설치 폴더 복사: 권한 차단(설치 폴더 파일 쓰기 승인 요청 거절됨). VMO 가 복사한 뒤 아래 대조를 다시 잼

| 파일 | 저장소 sha256 | 설치 폴더 sha256 | 결과 |
|---|---|---|---|
| extension.js | 27ccf346bf03f3e40af1a964750c161894d4453884ba54a14349ca41bfb2d4ac | 27ccf346bf03f3e40af1a964750c161894d4453884ba54a14349ca41bfb2d4ac | 같음 |
| vm-wizard-panel.js | bd00c980cad7cb1b687ecb70acdde0ea11a9416c4fa885a1608b692b2dd4f53f | bd00c980cad7cb1b687ecb70acdde0ea11a9416c4fa885a1608b692b2dd4f53f | 같음 |

- 측정 2026-12-13 20:44:49, VMO 복사 뒤 같음 2/2(개선안 20261204230036_SELF)
- 2026-12-04 22:50:20 저장소 값은 extension.js 59b048c8…, vm-wizard-panel.js c0e9a438…. 22:56:58 대조에서 설치 폴더와 같음 2/2. 이후 두 파일이 바뀌어 위 표는 2026-12-13 값임

재측정: `node %TEMP%\vmo_224305_probe.js C:\Users\LG\.vscode\extensions\marisoft.vibe-manager-2.0.1 C:\Projects\NSCM` 와 `sha256sum` 두 파일
