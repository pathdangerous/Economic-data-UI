import { create } from 'zustand';

export type FeedbackType = 'OVERALL' | 'MAPPING' | 'UX' | 'SUMMARY' | 'EVENT';
export type FeedbackStatus = 'RECEIVED' | 'IN_REVIEW' | 'RESOLVED';
export type IssueSeverity = 'LOW' | 'MED' | 'HIGH';
export type IssueType = 'Wrong mapping' | 'Wrong source' | 'Missing coverage' | 'Wrong units' | 'Frequency mismatch';

export interface MappingIssue {
  indicator: string;
  issueType: IssueType;
  expectedSource: string | null;
  expectedCode: string | null;
  severity: IssueSeverity;
  notes: string | null;
}

export interface FeedbackItem {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  productRunId: string | null;
  userId: string;
  userName: string;
  userEmail: string | null;
  type: FeedbackType;
  rating: number | null;
  tags: string[];
  comment: string | null;
  issues: MappingIssue[];
  uxRatings: { filters: number; charts: number; performance: number; layout: number } | null;
  eventHelpful: boolean | null;
  eventConfidence: number | null;
  status: FeedbackStatus;
  adminNote: string | null;
}

function fbId() {
  return 'fb_' + Math.random().toString(36).substring(2, 10);
}

const SEED_FEEDBACK: FeedbackItem[] = [
  {
    id: 'fb_seed_01',
    timestamp: '2025-03-10T09:30:00Z',
    productId: 'sub_g7_gdp',
    productName: 'G7 GDP Tracker',
    productRunId: null,
    userId: 'usr_456',
    userName: 'James Chen',
    userEmail: 'jchen@globalfund.com',
    type: 'OVERALL',
    rating: 4,
    tags: ['Accurate', 'Timely'],
    comment: 'Very useful for our quarterly review process. Would appreciate more granular regional breakdowns.',
    issues: [],
    uxRatings: null,
    eventHelpful: null,
    eventConfidence: null,
    status: 'RECEIVED',
    adminNote: null,
  },
  {
    id: 'fb_seed_02',
    timestamp: '2025-03-08T14:15:00Z',
    productId: 'sub_g7_gdp',
    productName: 'G7 GDP Tracker',
    productRunId: null,
    userId: 'usr_789',
    userName: 'Maria Rodriguez',
    userEmail: 'mrodriguez@ecb-advisory.eu',
    type: 'MAPPING',
    rating: null,
    tags: [],
    comment: null,
    issues: [
      {
        indicator: 'gdp_real',
        issueType: 'Wrong source',
        expectedSource: 'Eurostat',
        expectedCode: 'NAIDA_10_GDP',
        severity: 'HIGH',
        notes: 'Eurozone GDP should come from Eurostat, not IMF WEO estimates.',
      },
      {
        indicator: 'cpi_core',
        issueType: 'Frequency mismatch',
        expectedSource: null,
        expectedCode: null,
        severity: 'MED',
        notes: 'Showing quarterly but monthly is available from OECD.',
      },
    ],
    uxRatings: null,
    eventHelpful: null,
    eventConfidence: null,
    status: 'IN_REVIEW',
    adminNote: 'Escalated to data engineering team for source review.',
  },
  {
    id: 'fb_seed_03',
    timestamp: '2025-03-05T11:00:00Z',
    productId: 'sub_brics_inflation',
    productName: 'BRICS+ Inflation Monitor',
    productRunId: null,
    userId: 'usr_321',
    userName: 'Anika Patel',
    userEmail: 'apatel@singhinvest.in',
    type: 'UX',
    rating: null,
    tags: [],
    comment: 'Charts are great but the filter panel could use "select all" for indicators.',
    issues: [],
    uxRatings: { filters: 3, charts: 5, performance: 4, layout: 4 },
    eventHelpful: null,
    eventConfidence: null,
    status: 'RECEIVED',
    adminNote: null,
  },
  {
    id: 'fb_seed_04',
    timestamp: '2025-03-01T16:45:00Z',
    productId: 'sub_g7_gdp',
    productName: 'G7 GDP Tracker',
    productRunId: 'run_abc',
    userId: 'usr_456',
    userName: 'James Chen',
    userEmail: 'jchen@globalfund.com',
    type: 'EVENT',
    rating: null,
    tags: [],
    comment: 'The Red Sea disruption impact estimate on trade seems too aggressive for Japan specifically.',
    issues: [],
    uxRatings: null,
    eventHelpful: false,
    eventConfidence: 2,
    status: 'RESOLVED',
    adminNote: 'Updated model weights for Japan trade exposure. Fixed in v2.3.',
  },
  {
    id: 'fb_seed_05',
    timestamp: '2025-02-28T08:20:00Z',
    productId: 'sub_brics_inflation',
    productName: 'BRICS+ Inflation Monitor',
    productRunId: null,
    userId: 'usr_654',
    userName: 'David Okafor',
    userEmail: 'dokafor@afdb.org',
    type: 'SUMMARY',
    rating: null,
    tags: [],
    comment: 'The event summary for Brazil drought was helpful but missed the impact on sugar futures.',
    issues: [],
    uxRatings: null,
    eventHelpful: true,
    eventConfidence: 3,
    status: 'RECEIVED',
    adminNote: null,
  },
  {
    id: 'fb_seed_06',
    timestamp: '2025-02-20T10:00:00Z',
    productId: 'sub_us_labor',
    productName: 'US Labor Market Dashboard',
    productRunId: null,
    userId: 'usr_789',
    userName: 'Maria Rodriguez',
    userEmail: 'mrodriguez@ecb-advisory.eu',
    type: 'OVERALL',
    rating: 5,
    tags: ['Accurate', 'Timely', 'Clear', 'Actionable'],
    comment: 'Excellent product. Our team relies on this weekly.',
    issues: [],
    uxRatings: null,
    eventHelpful: null,
    eventConfidence: null,
    status: 'RECEIVED',
    adminNote: null,
  },
];

interface FeedbackStore {
  items: FeedbackItem[];
  addFeedback: (item: Omit<FeedbackItem, 'id' | 'timestamp' | 'status' | 'adminNote'>) => FeedbackItem;
  updateStatus: (id: string, status: FeedbackStatus) => void;
  addAdminNote: (id: string, note: string) => void;
  getFeedbackForProduct: (productId: string) => FeedbackItem[];
}

export const useFeedbackStore = create<FeedbackStore>((set, get) => ({
  items: SEED_FEEDBACK,
  addFeedback: (partial) => {
    const item: FeedbackItem = {
      ...partial,
      id: fbId(),
      timestamp: new Date().toISOString(),
      status: 'RECEIVED',
      adminNote: null,
    };
    set(state => ({ items: [item, ...state.items] }));
    return item;
  },
  updateStatus: (id, status) => {
    set(state => ({
      items: state.items.map(fb => fb.id === id ? { ...fb, status } : fb),
    }));
  },
  addAdminNote: (id, note) => {
    set(state => ({
      items: state.items.map(fb => fb.id === id ? { ...fb, adminNote: note } : fb),
    }));
  },
  getFeedbackForProduct: (productId) => {
    return get().items.filter(fb => fb.productId === productId);
  },
}));
