import type { ReferendumInfo } from '../types/election';

export const REFERENDUM_22: ReferendumInfo = {
  caseNumber: 22,
  commonName: '「使用核電振興經濟・廢除非核家園」全國性公投',
  ballotColorName: '白色（全國性公民投票案第 22 案）',
  votingDate: '2026 年 11 月 28 日（星期六）08:00–16:00',
  mainText: '你是否支持政府使用『核電』振興經濟，以廢除『非核家園』的能源政策？',
  proposer: '立法院（115 年 8 月 14 日院會通過由中國國民黨團與台灣民眾黨團提出之修正動議）',
  legalBasis: '依《公民投票法》第 15 條第 2 項，由立法院就重大政策之創制或複決提案交付中央選舉委員會辦理。',
  eligibleVoters: 20003835,
  eligibleVotersDate: '中選會 115 年 11 月 24 日正式公告',
  passThreshold: 5000959,
  legalEffectTitle: '通過門檻與《公民投票法》第 30 條法律效力解析',
  legalEffectPoints: [
    '雙重通過條件：有效「同意票」須多於「不同意票」，且有效同意票達全國投票權人總數四分之一以上（20,003,835 × 25% = 5,000,959 票）。',
    '政策拘束效力：依《公民投票法》第 30 條，重大政策公投若通過，總統或權責機關應採取實現該公民投票案內容之必要處置。',
    '實務與法制界線：本案屬能源政策原則性表態，主文未直接指定個別核電廠立即商轉；實務上仍須配合相關法規調整（如《環境基本法》第 23 條）及核安會法定核安、耐震與老化審查程序（綜合中央社、天下雜誌、遠見雜誌解析）。',
  ],
  executiveOpinionNote:
    '依《公民投票法》第 15 條規定，立法院提案交付之公民投票案，不適用行政院另提書面「政府機關意見書」刊登於公投公報之程序；公報刊載立法院提案理由書，政府立場則由行政院指派部會代表於中選會 5 場電視意見發表會陳述。',
  debates: [
    {
      round: 1,
      date: '115 年 11 月 12 日',
      proSpeaker: '牛煦庭（中國國民黨立法委員）',
      conSpeaker: '陳培瑜（民主進步黨立法委員）',
    },
    {
      round: 2,
      date: '115 年 11 月 14 日',
      proSpeaker: '陳中舜（正方代表）',
      conSpeaker: '賴建信（經濟部常務次長／行政院代表）',
    },
    {
      round: 3,
      date: '115 年 11 月 16 日',
      proSpeaker: '黃士修（核能流言終結者創辦人）',
      conSpeaker: '沈佩玲（小民參政歐巴桑聯盟代表）',
    },
    {
      round: 4,
      date: '115 年 11 月 18 日',
      proSpeaker: '洪毓祥（正方代表）',
      conSpeaker: '王守誠（反方代表）',
    },
    {
      round: 5,
      date: '115 年 11 月 20 日',
      proSpeaker: '黃士修（核能流言終結者創辦人）',
      conSpeaker: '鄧宇佑（地球公民基金會發言人）',
    },
  ],
  argumentsList: [
    // PRO ARGUMENTS
    {
      id: 'pro-1',
      side: 'pro',
      category: 'official',
      categoryLabel: '官方理由書與發表會',
      title: '接軌國際綠能標準與 24/7 全天候無碳能源（CFE）',
      summary:
        '主張歐盟已將核能納入《永續金融分類法》綠能範疇，聯合國氣候變遷大會（COP）亦肯定核能對碳中和的貢獻。由於風電與光電受限於氣候間歇性，無法全天候供電，主張以核能作為基載搭配再生能源，達成 24/7 無碳電力。',
      sourceAttribution: '立法院第 22 案提案理由書（中選會公投公報）',
      sourceDetails: '中選會 115 年全國性公民投票公報電子書',
    },
    {
      id: 'pro-2',
      side: 'pro',
      category: 'official',
      categoryLabel: '官方理由書與發表會',
      title: '因應 AI 算力與先進半導體產業倍增用電需求',
      summary:
        '援引輝達（NVIDIA）執行長黃仁勳與特斯拉（Tesla）執行長馬斯克談話，及美國規劃擴大核能發電量之政策，認為台灣作為先進半導體與 AI 資料中心基地，須具備充沛、穩定且低碳的基載電力，並主張將既有核電廠區升級為次世代核能（含 SMR）前瞻科技園區。',
      sourceAttribution: '立法院提案理由書；正方代表牛煦庭、陳中舜、黃士修',
      sourceDetails: '中選會公投公報及第 1、2、3、5 場電視意見發表會',
    },
    {
      id: 'pro-3',
      side: 'pro',
      category: 'civic',
      categoryLabel: '產經與政策評論',
      title: '降低進口燃料依賴與強化能源供應韌性',
      summary:
        '支持論述指出台灣發電結構高度仰賴進口液化天然氣（LNG），面臨國際價格波動與地緣政治運輸風險；保留核電選項有助分散能源風險、穩定電力成本並減緩夜間太陽光電歸零後的供電壓力。',
      sourceAttribution: '遠見雜誌、天下雜誌、關鍵評論網正方觀點彙整',
      sourceDetails: '2026 年 11 月媒體專題報導整理',
    },
    {
      id: 'pro-4',
      side: 'pro',
      category: 'community',
      categoryLabel: '網路社群討論',
      title: '關切電價調漲、供電穩定與國際產業競爭力',
      summary:
        '部分支持「同意」的網友討論指出，面對電價調整壓力與歐美日韓重新擁抱核能的趨勢，若台灣堅持既定非核政策，可能影響高科技廠投資信心與民生負擔，認為能源政策應以科學務實取代意識形態。',
      sourceAttribution: 'PTT（Gossiping 板）、Dcard（時事與心情板）支持同意方常見討論',
      sourceDetails: '2026 年 11 月公開網路社群討論風向整理',
    },
    // CON ARGUMENTS
    {
      id: 'con-1',
      side: 'con',
      category: 'official',
      categoryLabel: '官方理由書與發表會',
      title: '經濟成長與非核轉型並不衝突，核安審查不可跳過',
      summary:
        '指出台灣在能源轉型過渡期間經濟與半導體產業仍穩健成長，官方長期電力規劃已將 AI 產業用電納入估算，並透過多元再生能源、深度節能與儲能系統因應；任何核電機組是否再運轉皆須通過核安會嚴格安全審查，非單憑公投即可取代專業把關。',
      sourceAttribution: '行政院代表（經濟部次長賴建信）與立委陳培瑜',
      sourceDetails: '中選會第 1、2 場電視意見發表會與媒體報導',
    },
    {
      id: 'con-2',
      side: 'con',
      category: 'civic',
      categoryLabel: '產經與政策評論',
      title: '老舊機組耐震安全、核廢料終極處置與真實成本未解',
      summary:
        '反核與環保團體強調台灣地處地震帶，既有老舊核電廠若要延役或重啟，須投入龐大的安全檢測、設備汰換與耐震補強經費，加上高低放射性核廢料最終處置場址至今無著落，且 SMR 等先進核能仍屬研發試驗階段，難以解決短期電力議題。',
      sourceAttribution: '全國廢核行動平台、綠色公民行動聯盟、地球公民基金會發言人鄧宇佑',
      sourceDetails: '各團體公開聲明及第 5 場中選會電視意見發表會',
    },
    {
      id: 'con-3',
      side: 'con',
      category: 'civic',
      categoryLabel: '產經與政策評論',
      title: '質疑主文「一題綁兩事」與國會主導程序正當性',
      summary:
        '公民團體與部分評論者認為，本案由立法院多數直接提案交付，未經公民連署與充分社會審議，且主文將「振興經濟」與「廢除非核家園」包裹為單一選項，可能壓縮對核安、綠能轉型與具體廠址的細緻討論。',
      sourceAttribution: '小民參政歐巴桑聯盟沈佩玲、綠色公民行動聯盟、關鍵評論網反方彙整',
      sourceDetails: '中選會第 3 場意見發表會及公民團體評論',
    },
    {
      id: 'con-4',
      side: 'con',
      category: 'community',
      categoryLabel: '網路社群討論',
      title: '要求具體核廢去處與完整評估，避免淪為口號動員',
      summary:
        '部分傾向「不同意」的網友討論指出，提案方尚未提出明確的核廢料處置方案、廠址共識與財務試算報告，質疑單靠原則性公投無法立即改變供電現況，且對地震頻繁區域重啟老舊核電廠表達安全疑慮。',
      sourceAttribution: 'PTT（Gossiping 板）、Dcard（時事與心情板）支持不同意方常見討論',
      sourceDetails: '2026 年 11 月公開網路社群討論風向整理',
    },
  ],
};
