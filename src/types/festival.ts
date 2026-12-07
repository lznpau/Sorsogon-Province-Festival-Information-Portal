export interface Festival {
  id: string;
  title: string;
  municipality: string;
  date: string;
  category: string;
  summary: string;
  description: string;
  history?: string;
}

export type FeedbackStatus = 'pending' | 'approved' | 'rejected';

export interface FeedbackItem {
  id: string;
  authorUid?: string;
  name: string;
  email?: string;
  message: string;
  imageUrl?: string;
  status?: FeedbackStatus;
  likes?: number;
  likedByCurrentUser?: boolean;
  createdAt?: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'approved' | 'rejected';
  title: string;
  detail: string;
  timeLabel: string;
  group: 'TODAY' | 'YESTERDAY';
  unread: boolean;
}

export type PortalRole = 'admin' | 'organizer';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ProposedEntityType = 'festival' | 'municipality';

export type ProposedAction = 'create' | 'update' | 'delete';

export interface ProposedCatalogChange {
  id: string;
  entityType: ProposedEntityType;
  action: ProposedAction;
  targetId?: string;
  payload: Record<string, unknown>;
  submittedByEmail: string;
  submittedByUid: string;
  status: ApprovalStatus;
}

export interface MunicipalityInfo {
  id: string;
  name: string;
  districtOrNote?: string;
  highlightFestival?: string;
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface OrganizerApplication {
  id: string;
  applicantUid: string;
  applicantEmail: string;
  organizationName: string;
  municipalityOrScope: string;
  credentialNote: string;
  status: ApplicationStatus;
}