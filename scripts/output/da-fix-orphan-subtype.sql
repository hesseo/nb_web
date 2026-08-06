-- 2차 폴더 없이 1차 폴더에 바로 있던 파일들(sub_type이 subcategory와 동일하게 들어간 것)을
-- '기타'로 통일. 대상: 삼상살회_메인배너 2건(식음료), [마이프로틴]브라이언META_02_v02 1건(건기식)
update images
set sub_type = '기타'
where category = 'DA'
  and subcategory = sub_type;
