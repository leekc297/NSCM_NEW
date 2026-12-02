SELECT b.division_id
     , b.BOD_ID
     , b.bod_type
     , b.from_site
     , b.d_country
     , b.d_port_code
     , b.a_country
     , b.a_port_code
     , b.to_country
     , b.to_city
     , b.hub_sloc
     , b.to_site
     , b.incoterms
     , b.ssp_incoterms -- 20200901 PJ20202001R  법인간 거래 Incoterms 동기화
     , b.transport_mode
     , b.route_id
     , b.priority
     , b.days_mon
     , b.days_tue
     , b.days_wed
     , b.days_thu
     , b.days_fri
     , b.days_sat
     , b.days_sun
     , b.safety_stock
     , b.lt_departure_inland
     , b.lt_wait_shipping
     , b.lt_voyage
     , b.lt_lay_off_clearance
     , b.lt_arrival_inland
     , b.lt_total		--2021.05.03 lt_before, lt_after 추가
     --20180402 추가 항차 LeadTime
     , b.ship_lt_total		--2021.05.03 lt_before 추가
     , b.bod_valid_yn
     , b.route_valid_yn
     , b.lt_type
     , b.lt_total_origin
     , b.ship_lt_total_origin
     -- 20200901 PJ20202001R  법인간 거래 Incoterms 동기화
     , b.lt_total_ssp		--2021.05.03 lt_after 추가
     -- 20200901 PJ20202001R  법인간 거래 Incoterms 동기화
     , b.ship_lt_total_ssp
     , b.before_lt		--2021.05.03 추가
     , b.after_lt		--2021.05.03 추가
     , b.org_lt_total	--2021.05.03 추가
     --20180402 추가 항차 LeadTime
     , b.org_ship_lt_total	--2021.05.03 추가
     -- 20200901 PJ20202001R  법인간 거래 Incoterms 동기화
     , b.org_lt_total_ssp	--2021.05.03 추가
     , b.add_after_lt_total	    --2021.05.03 추가
     , b.segment3					--2021.05.03 추가
     , b.ssp_segment3	--2021.05.03 추가
     , b.from_yyyymmdd	--2021.06.07 추가
     , b.to_yyyymmdd	--2021.06.07 추가
  FROM SCP_MST_BOD_N_V b
 WHERE 1=1
   AND b.from_yyyymmdd <= TO_CHAR(SYSDATE, 'YYYYMMDD')
   AND b.to_yyyymmdd   >= TO_CHAR(SYSDATE, 'YYYYMMDD')