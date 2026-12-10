-- Static sample cards. reviewed=false: NOT visible in the app until an admin reviews them.
insert into public.cards (subject, grade, prompt_text, blanks, answer_key, reviewed) values
('数学', 3, '7 × 8 = {{1}}，56 ÷ 7 = {{2}}', '[{"n":1},{"n":2}]', '{"1":"56","2":"8"}', false),
('语文', 3, '春眠不觉{{1}}，处处闻啼{{2}}。', '[{"n":1},{"n":2}]', '{"1":"晓","2":"鸟"}', false),
('英语', 4, 'I {{1}} a student. She {{2}} my friend.', '[{"n":1},{"n":2}]', '{"1":"am","2":"is"}', false),
('科学', 5, '水在 {{1}} ℃ 时结冰。', '[{"n":1}]', '{"1":"0"}', false),
('语文', 6, '海内存知己，天涯若{{1}}。', '[{"n":1}]', '{"1":"比邻"}', false);
