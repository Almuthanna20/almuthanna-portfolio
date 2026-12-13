export type Language = 'en' | 'ar';

export interface LocalizedText {
  en: string;
  ar: string;
}

export type CategoryContentType = 'IMAGE' | 'VIDEO' | 'MIXED';
export type ProjectMediaType = 'IMAGE' | 'VIDEO';
export type AspectRatioOption = 'auto' | '1:1' | '4:5' | '3:4' | '16:9' | '9:16' | '3:2' | '2:3';
export type ImageFitOption = 'cover' | 'contain' | 'original';
export type ProjectDisplaySize = 'auto' | 'featured-large' | 'horizontal-wide' | 'vertical-tall' | 'compact';
export type ShowcaseTransitionStyle = 'crossfade' | 'slide' | 'zoom-reveal';

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  label: string;
}

export interface SkillItem {
  id: string;
  name: LocalizedText;
  level: number;
}

export interface SoftwareItem {
  id: string;
  name: string;
  level: number;
  category: LocalizedText;
}

export interface ExperienceItem {
  id: string;
  role: LocalizedText;
  organization: LocalizedText;
  period: string;
  description: LocalizedText;
}

export interface AchievementItem {
  id: string;
  title: LocalizedText;
  year: string;
  description: LocalizedText;
}

export interface ProfileData {
  fullName: LocalizedText;
  professionalTitle: LocalizedText;
  shortIntro: LocalizedText;
  biography: LocalizedText;
  detailedJourney: LocalizedText;
  profileImageUrl: string;
  aboutImageUrl: string;
  yearsOfExperience: number;
  email: string;
  whatsapp: string;
  phones: string[];
  location: LocalizedText;
  skills: SkillItem[];
  software: SoftwareItem[];
  experience: ExperienceItem[];
  achievements: AchievementItem[];
  socialLinks: SocialLink[];
}

export interface Category {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  slug: string;
  contentType: CategoryContentType;
  thumbnailUrl: string;
  iconName?: string;
  order: number;
  isVisible: boolean;
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
}

 {
  id: string;
  url: string;
  caption?: LocalizedTextexport interface MediaAsset;
  aspectRatio?: AspectRatioOption;
}

export interface VideoAsset {
  id: string;
  url: string;
  posterUrl?: string;
  title?: LocalizedText;
  sourceType: 'upload' | 'external';
}

export interface RatingDistribution {
  '1': number;
  '2': number;
  '3': number;
  '4': number;
  '5': number;
}

export interface RatingSummary {
  average: number;
  count: number;
  distribution: RatingDistribution;
}

export interface Project {
  id: string;
  slug: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  objectives: LocalizedText;
  designProcess: LocalizedText;
  finalResult: LocalizedText;
  categoryId: string;
  mediaType: ProjectMediaType;
  coverImageUrl: string;
  imageFit: ImageFitOption;
  aspectRatio: AspectRatioOption;
  gallery: MediaAsset[];
  videos: VideoAsset[];
  softwareUsed: string[];
  tags: string[];
  creationDate: string;
  isFeatured: boolean;
  isPublished: boolean;
  ratingsEnabled: boolean;
  displayOrder: number;
  displaySize?: ProjectDisplaySize;
  viewCount: number;
  ratingSummary: RatingSummary;
  seoTitle?: LocalizedText;
  seoDescription?: LocalizedText;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRating {
  id: string;
  projectId: string;
  projectTitle: string;
  score: number;
  comment: string;
  isHidden: boolean;
  isFlagged: boolean;
  createdAt: string;
}

export type MessageStatus = 'unread' | 'read' | 'archived';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface ThemeTokens {
  colorPrimary: string;
  colorPrimaryDark: string;
  colorPrimaryShadow: string;
  colorSecondary: string;
  colorAccent: string;
  colorBackground: string;
  colorSurface: string;
  colorCardFeatured: string;
  colorCardHighlight: string;
  colorCardArchive: string;
  colorText: string;
  colorTextDark: string;
  colorMuted: string;
  colorFooterMuted: string;
  colorBorder: string;
  colorButton: string;
  colorButtonText: string;
  colorButtonHover: string;
  colorNavigation: string;
  colorFooter: string;
  colorRatingStar: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  isDefault?: boolean;
  tokens: ThemeTokens;
}

export type HomeSectionId =
  | 'hero'
  | 'videoShowcase'
  | 'featuredProjects'
  | 'categoriesShowcase'
  | 'skillsAndStats'
  | 'recentProjects'
  | 'videoGallery'
  | 'contactCta';

export interface HomeSectionConfig {
  id: HomeSectionId;
  enabled: boolean;
  order: number;
}

export interface HeroShowcaseConfig {
  projectIds: string[];
  autoRotate: boolean;
  intervalMs: number;
  transitionStyle: ShowcaseTransitionStyle;
  pauseOnHover: boolean;
  showIndicators: boolean;
}

export interface SiteSettings {
  siteTitle: LocalizedText;
  siteDescription: LocalizedText;
  tagline: LocalizedText;
  copyrightText: LocalizedText;
  logoUrl: string;
  faviconUrl: string;
  showreelVideoUrl: string;
  showreelPosterUrl: string;
  showreelLeftBadge: LocalizedText;
  showreelRightBadge: LocalizedText;
  defaultLanguage: Language;
  maintenanceMode: boolean;
  analyticsEnabled: boolean;
  activeThemeId: string;
  homeSections: HomeSectionConfig[];
  showcaseConfig?: HeroShowcaseConfig;
}

export interface DailyAnalyticsPoint {
  date: string;
  websiteViews: number;
  uniqueVisitors: number;
  projectViews: number;
}

export interface AnalyticsSummary {
  totalWebsiteViews: number;
  uniqueVisitors: number;
  totalProjectViews: number;
  totalRatings: number;
  totalMessages: number;
  siteRatingSum: number;
  siteRatingCount: number;
  daily: DailyAnalyticsPoint[];
}

export interface ActivityLog {
  id: string;
  action: string;
  detail: string;
  createdAt: string;
}
