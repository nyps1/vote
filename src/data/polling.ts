import type { BallotSummary, PollingStation } from '../types/election';

export const VOTING_OVERVIEW = {
  districtFull: '高雄市楠梓區清翔里',
  votingDateDisplay: '2026 年 11 月 28 日（星期六）',
  votingRocDate: '民國 115 年 11 月 28 日',
  votingTime: '08:00 至 16:00',
  villageHistoryNote:
    '清翔里為高雄市 115 年 7 月 1 日行政區里鄰調整後，自原「清豐里」拆分獨立的新設里，共劃分 21 鄰；本次為清翔里設立後首場里長選舉。',
  generalBallotCount: 4,
  youthBallotCount: 1,
};

export const BALLOT_SUMMARIES: BallotSummary[] = [
  {
    id: 'mayor',
    orderLabel: '第 1 張選票',
    title: '高雄市第 5 屆市長',
    subtitle: '直轄市長選舉票',
    paperColorName: '淺黃色',
    paperSwatchHex: '#F3E2A0',
    paperBorderHex: '#BCA356',
    seatsInfo: '應選 1 席',
    candidateCountLabel: '5 位候選人',
    eligibilityNote: '年滿 20 歲且設籍高雄市滿 4 個月（115 年 7 月 28 日前遷入）',
    gazetteSourceUrl:
      'https://eebulletin.cec.gov.tw/115/05%E9%AB%98%E9%9B%84%E5%B8%82/01%E5%B8%82%E9%95%B7/%E9%AB%98%E9%9B%84%E5%B8%82%E5%B8%82%E9%95%B7%E9%81%B8%E8%88%89%E5%85%AC%E5%A0%B1.pdf',
    targetSectionId: 'candidates',
  },
  {
    id: 'councilor',
    orderLabel: '第 2 張選票',
    title: '高雄市議會第 5 屆議員',
    subtitle: '第 4 選舉區（楠梓區、左營區）',
    paperColorName: '白色',
    paperSwatchHex: '#FFFFFF',
    paperBorderHex: '#AEA28C',
    seatsInfo: '應選 9 席（含婦女保障 2 席）',
    candidateCountLabel: '12 位候選人',
    eligibilityNote: '區域選民領白色票；平地原住民領淺藍色票、山地原住民領淺綠色票',
    gazetteSourceUrl:
      'https://eebulletin.cec.gov.tw/115/05%E9%AB%98%E9%9B%84%E5%B8%82/02%E5%B8%82%E8%AD%B0%E5%93%A1/%E9%AB%98%E9%9B%84%E5%B8%82%E7%AC%AC04%E9%81%B8%E8%88%89%E5%8D%80.pdf',
    targetSectionId: 'candidates',
  },
  {
    id: 'chief',
    orderLabel: '第 3 張選票',
    title: '楠梓區清翔里第 5 屆里長',
    subtitle: '新設拆分里首場里長選舉',
    paperColorName: '粉紅色',
    paperSwatchHex: '#F2CED4',
    paperBorderHex: '#BA868F',
    seatsInfo: '應選 1 席',
    candidateCountLabel: '5 位候選人（全數無黨籍）',
    eligibilityNote: '設籍高雄市楠梓區清翔里（原清豐里拆分區域）且符合法定居住期間',
    gazetteSourceUrl:
      'https://eebulletin.cec.gov.tw/115/05%E9%AB%98%E9%9B%84%E5%B8%82/05%E9%87%8C%E9%95%B7/04%E6%A5%A0%E6%A2%93%E5%8D%80/%E6%A5%A0%E6%A2%93%E5%8D%80%E6%B8%85%E7%BF%94%E9%87%8C%E9%87%8C%E9%95%B7.pdf',
    targetSectionId: 'candidates',
  },
  {
    id: 'referendum',
    orderLabel: '第 4 張選票',
    title: '全國性公民投票案第 22 案',
    subtitle: '使用核電振興經濟以廢除非核家園政策',
    paperColorName: '白色',
    paperSwatchHex: '#FFFFFF',
    paperBorderHex: '#AEA28C',
    seatsInfo: '門檻 5,000,959 同意票',
    candidateCountLabel: '本屆全國僅此 1 案，高雄無地方公投',
    eligibilityNote: '年滿 18 歲（民國 97 年 11 月 28 日前出生）且設籍滿 6 個月即可領投',
    gazetteSourceUrl: 'https://www.cec.gov.tw/',
    targetSectionId: 'referendum',
  },
];

export const QINGXIANG_POLLING_STATIONS: PollingStation[] = [
  {
    code: '0482',
    name: '光鹽基督長老教會（左側）',
    address: '高雄市楠梓區清翔里清平街 52 巷內',
    neighborhoods: [1, 3],
    neighborhoodDisplay: '第 1、3 鄰',
    includesIndigenous: true,
    note: '同時受理清翔里全里原住民選舉人投票。',
  },
  {
    code: '0483',
    name: '仁翔 A 區大樓會議室',
    address: '高雄市楠梓區清翔里常德路 240 巷 23 弄 34 號旁',
    neighborhoods: [2, 4],
    neighborhoodDisplay: '第 2、4 鄰',
    includesIndigenous: false,
  },
  {
    code: '0484',
    name: '光鹽基督長老教會（右側）',
    address: '高雄市楠梓區清翔里清平街 52 巷內',
    neighborhoods: [5, 7, 9],
    neighborhoodDisplay: '第 5、7、9 鄰',
    includesIndigenous: false,
  },
  {
    code: '0485',
    name: '高材生兒童課後照顧服務中心',
    address: '高雄市楠梓區清翔里清安街 63 號',
    neighborhoods: [6, 8, 10, 11],
    neighborhoodDisplay: '第 6、8、10、11 鄰',
    includesIndigenous: false,
  },
  {
    code: '0486',
    name: '伊頓大地幼兒園',
    address: '高雄市楠梓區清翔里旗楠路 837 巷 6 號',
    neighborhoods: [12, 17, 18, 20],
    neighborhoodDisplay: '第 12、17、18、20 鄰',
    includesIndigenous: false,
  },
  {
    code: '0487',
    name: '北國麗景社區大樓後庭',
    address: '高雄市楠梓區清翔里旗楠路 885 號',
    neighborhoods: [13, 14, 19],
    neighborhoodDisplay: '第 13、14、19 鄰',
    includesIndigenous: false,
  },
  {
    code: '0488',
    name: '楠梓高中 1 年 10 班教室',
    address: '高雄市楠梓區清豐里清豐路 19 號',
    neighborhoods: [15, 16, 21],
    neighborhoodDisplay: '第 15、16、21 鄰',
    includesIndigenous: false,
    note: '校址屬清豐里，但本教室專責清翔里第 15、16、21 鄰選民投票。',
  },
];

export interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
  required: boolean;
}

export const VOTING_CHECKLIST: ChecklistItem[] = [
  {
    id: 'id-card',
    label: '國民身分證正本（必備）',
    detail: '健保卡、駕照、護照或手機翻拍照片皆無法替代領票。',
    required: true,
  },
  {
    id: 'stamp',
    label: '個人印章（建議攜帶）',
    detail: '僅供領票時於選舉人名冊蓋章（未帶可簽名或按指印）；嚴禁拿私章蓋選票。',
    required: false,
  },
  {
    id: 'notice',
    label: '投票通知單（建議攜帶）',
    detail: '可加速核對選舉人名冊號次，並確認清翔里新劃分後之指定投開票所。',
    required: false,
  },
  {
    id: 'phone-off',
    label: '進入投票所前將手機關機',
    detail: '依《公職人員選舉罷免法》第 106 條，攜帶未關機手機或攝影器材可處 3 萬至 30 萬元罰鍰。',
    required: true,
  },
  {
    id: 'voting-flow',
    label: '依序「領、領、投」並使用選委會圈選工具',
    detail: '先領地方公職選舉票圈投，再領公投票圈投；離場後不得再次進入，且切勿蓋私章、按指印或塗改。',
    required: true,
  },
];

export const VOTING_LEGAL_RULES = [
  {
    title: '不可亮票或拍攝選票',
    rule: '圈選後不得出示他人，違者可處 2 年以下有期徒刑、拘役或 20 萬元以下罰金；以攝影器材刺探圈選內容處 5 年以下徒刑併科 50 萬元以下罰金。',
  },
  {
    title: '不可撕毀或攜出選票',
    rule: '故意撕毀選票或投入選票以外之物，處 5 千元以上 5 萬元以下罰鍰；攜出選票處 1 年以下徒刑、拘役或 1 萬 5 千元以下罰金。',
  },
  {
    title: '投票所 30 公尺內禁止干擾與競選標示',
    rule: '不可穿戴政黨、候選人旗幟徽章服飾入內，亦不可於投票所四周 30 公尺內喧嚷或勸誘他人投票。',
  },
  {
    title: '陪同幼兒規定',
    rule: '選舉人照顧之 6 歲以下兒童得隨同進入投票所，但不得有妨礙或擾亂投票之行為。',
  },
];
