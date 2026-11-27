export type RaceId = 'mayor' | 'councilor' | 'chief';

export type BallotId = RaceId | 'referendum';

export type PolicyTopic =
  | '交通路網'
  | '產業經濟'
  | '育兒教育'
  | '長照社福'
  | '環境治水'
  | '治安市政'
  | '文化觀光';

export interface BallotSummary {
  id: BallotId;
  orderLabel: string;
  title: string;
  subtitle: string;
  paperColorName: string;
  paperSwatchHex: string;
  paperBorderHex: string;
  seatsInfo: string;
  candidateCountLabel: string;
  eligibilityNote: string;
  gazetteSourceUrl: string;
  targetSectionId: string;
}

export interface PlatformGroup {
  heading?: string;
  items: string[];
}

export interface Candidate {
  id: string;
  raceId: RaceId;
  number: number;
  name: string;
  party: string;
  gender: '男' | '女';
  birthRoc: string;
  birthplace: string;
  education: string[];
  experience: string[];
  slogan?: string;
  platformIntro?: string;
  platformGroups: PlatformGroup[];
  topics: PolicyTopic[];
  gazetteNote: string;
}

export interface RaceMeta {
  id: RaceId;
  title: string;
  shortTitle: string;
  districtLabel: string;
  seats: number;
  womenQuota?: number;
  totalCandidates: number;
  ballotColorName: string;
  ballotSwatchHex: string;
  ballotBorderHex: string;
  gazetteTitle: string;
  gazetteUrl: string;
  summaryNote: string;
}

export type ArgumentCategory = 'official' | 'civic' | 'community';

export interface ReferendumArgument {
  id: string;
  side: 'pro' | 'con';
  category: ArgumentCategory;
  categoryLabel: string;
  title: string;
  summary: string;
  sourceAttribution: string;
  sourceDetails: string;
}

export interface DebateSession {
  round: number;
  date: string;
  proSpeaker: string;
  conSpeaker: string;
}

export interface ReferendumInfo {
  caseNumber: number;
  commonName: string;
  ballotColorName: string;
  votingDate: string;
  mainText: string;
  proposer: string;
  legalBasis: string;
  eligibleVoters: number;
  eligibleVotersDate: string;
  passThreshold: number;
  legalEffectTitle: string;
  legalEffectPoints: string[];
  executiveOpinionNote: string;
  debates: DebateSession[];
  argumentsList: ReferendumArgument[];
}

export interface PollingStation {
  code: string;
  name: string;
  address: string;
  neighborhoods: number[];
  neighborhoodDisplay: string;
  includesIndigenous: boolean;
  note?: string;
}
