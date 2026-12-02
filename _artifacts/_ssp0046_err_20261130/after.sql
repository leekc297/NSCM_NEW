select user_id,count(*) from scm_mgr.scm_mst_titleset_user where program_id=chr(83)||chr(83)||chr(80)||chr(48)||chr(48)||chr(52)||chr(54) group by user_id;
