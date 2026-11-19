// ==================== STORY TYPES ====================

export interface SupportingCharacter {
  id: string;
  name: string;
  role: string;
  physicalSignature: string;
  psychologicalTic: string;
  hiddenAgenda: string;
}

export interface StoryFormData {
  // Core Concept
  logline: string;
  whatIf: string;
  genres: string[];
  subgenreBlend: string;
  targetAudience: string;
  maturityRating: string;
  
  // Protagonist
  protagonistName: string;
  protagonistAge: string;
  protagonistPhysical: string;
  protagonistVoice: string;
  protagonistAccent: string;
  protagonistPetPhrases: string;
  protagonistVocabulary: string;
  protagonistCoreFear: string;
  protagonistCoreDesire: string;
  protagonistDeepestShame: string;
  protagonistSecret: string;
  protagonistFlaw: string;
  protagonistStrength: string;
  protagonistOccupation: string;
  protagonistLivingSituation: string;
  protagonistDefiningMoment1: string;
  protagonistDefiningMoment2: string;
  protagonistDefiningMoment3: string;
  
  // Supporting Characters
  supportingCharacters: SupportingCharacter[];
  
  // Antagonist
  antagonistType: 'person' | 'institution' | 'nature' | 'self';
  antagonistName: string;
  antagonistPhysical: string;
  antagonistJustification: string;
  antagonistHabit: string;
  antagonistFlaw: string;
  antagonistPower: string;
  
  // World/Setting
  timePeriod: string;
  season: string;
  locationHierarchy: string;
  weatherDescription: string;
  weatherPurpose: string;
  sensorySound: string;
  sensorySmell: string;
  sensoryTexture: string;
  societyLaws: string;
  societyTaboo: string;
  worldHistory: string;
  worldMyth: string;
  foodPoor: string;
  foodRich: string;
  
  // Plot
  incitingIncident: string;
  firstPlotPoint: string;
  midpointRevelation: string;
  darkNightSoul: string;
  climaxDilemma: string;
  resolutionImage: string;
  fatalElement: string;
  
  // Voice & Style
  pointOfView: string;
  tense: string;
  proseStyle: string;
  forbiddenWords: string;
  mandatoryMotif: string;
  
  // Dialogue
  unspokenSentence: string;
  silenceBeat: string;
  dialogueRule: string;
  
  // Theme
  centralTheme: string;
  secondaryThemes: string;
  emotionalTarget: string;
}

// ==================== IMAGE TYPES ====================

export interface ImageFormData {
  // Subject & Focus
  mainSubject: string;
  action: string;
  expression: string;
  gaze: string;
  secondarySubjects: string;
  
  // Appearance
  ethnicity: string;
  ageSigns: string;
  bodyType: string;
  hairDescription: string;
  eyesDescription: string;
  clothingDescription: string;
  propsDescription: string;
  
  // Environment
  locationType: string;
  weatherAtmosphere: string;
  groundSurface: string;
  keyLight: string;
  rimLight: string;
  fillLight: string;
  colorPalette: string;
  colorHarmony: string;
  depthForeground: string;
  depthMiddleground: string;
  depthBackground: string;
  
  // Composition
  shotType: string;
  cameraAngle: string;
  lens: string;
  depthOfField: string;
  framing: string;
  aspectRatio: string;
  
  // Style
  artMedium: string;
  artMovement: string;
  artistReferences: string;
  textureEmphasis: string;
  eraOfTechnique: string;
  
  // Mood
  moodWords: string;
  emotionalValence: string;
  contrastDirective: string;
  colorTemperature: string;
  
  // Technical
  renderQuality: string[];
  negativePrompt: string;
  
  // Reference
  referenceImage: File | null;
  referenceImagePreview: string | null;
  tweakInstructions: string;
}

// ==================== FLYER TYPES ====================

export interface FlyerFormData {
  // Event Identity
  eventName: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  vibe: string;
  targetAudience: string;
  
  // Layout
  orientation: string;
  gridStructure: string;
  focalHierarchy: string[];
  whiteSpace: number;
  borderTreatment: string;
  
  // Typography
  headingFont: string;
  headingTracking: string;
  subheadingFont: string;
  bodyFont: string;
  fontSizeHeading: string;
  fontSizeSubheading: string;
  fontSizeBody: string;
  typographyEffects: string[];
  specialTypography: string;
  
  // Color
  dominantColor: string;
  accentColors: string[];
  gradientStyle: string;
  paperTexture: string;
  
  // Imagery
  primaryImage: string;
  imageTreatment: string;
  secondaryGraphics: string;
  logoPlacement: string;
  qrCode: string;
  
  // Content
  headline: string;
  subhead: string;
  bodyCopy: string;
  callToAction: string;
  legalLine: string;
  slogan: string;
  
  // Reference
  referenceFlyer: File | null;
  referenceFlyerPreview: string | null;
  preserveElements: string;
  transformElements: string;
  addElements: string;
  removeElements: string;
  deviationPercentage: number;

  // Logo-specific fields (ADD THESE)
  logoStyle: string;
  industryType: string;
  brandPersonality: string;
  designType: string;
}

// ==================== VIDEO TYPES ====================

export interface VideoClip {
  id: string;
  duration: string;
  sceneDescription: string;
  startFrameState: string;
  actionBlock: string;
  endFrameState: string;
  cameraMovement: string;
  transition: string;
  characterBibleId: string;
  locationBibleId: string;
  lightingPreset: string;
}

export interface VideoProject {
  id: string;
  name: string;
  clips: VideoClip[];
  createdAt: number;
}

// ==================== BIBLE TYPES ====================

export interface BibleCharacter {
  id: string;
  name: string;
  description: string;
  outfitBlocks: string;
  seed?: number;
  referenceImage?: string;
}

export interface BibleLocation {
  id: string;
  name: string;
  dimensions: string;
  wallColor: string;
  floorType: string;
  lightingConditions: string;
  fixedProps: string;
  atmosphereDescription: string;
  cameraBlockingZones: string;
}

export interface BibleProp {
  id: string;
  name: string;
  description: string;
  ownerCharacterId: string;
  significance: string;
  appearanceInScenes: string;
}

// ==================== HISTORY TYPES ====================

export interface HistoryItem {
  id: string;
  type: 'story' | 'image' | 'flyer' | 'video' | 'logo';
  prompt: string;
  rawPrompt?: string;
  timestamp: number;
  formData?: any; // Raw form data for reconstructing the form
  metadata?: Record<string, any>;
}

// ==================== APP TYPES ====================

export type Theme = 'light' | 'dark';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}