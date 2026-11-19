import type { StoryFormData, ImageFormData, VideoClip, BibleCharacter, BibleLocation } from '../types';

// ==================== STORY PROMPT ====================

export function buildStoryPrompt(data: Partial<StoryFormData>): string {
  const lines: string[] = [];

  // Core Concept
  if (data.logline) lines.push(`[LOGLINE] ${data.logline}`);
  if (data.whatIf) lines.push(`[WHAT IF?] ${data.whatIf}`);
  if (data.genres?.length) lines.push(`[GENRE] ${data.genres.join(' | ')}`);
  if (data.subgenreBlend) lines.push(`[SUBGENRE BLEND] ${data.subgenreBlend}`);
  if (data.targetAudience) {
    lines.push(`[AUDIENCE] ${data.targetAudience}${data.maturityRating ? ` / ${data.maturityRating}` : ''}`);
  }

  // Protagonist
  if (data.protagonistName) {
    lines.push(`\n[PROTAGONIST]`);
    lines.push(`Name: ${data.protagonistName}`);
    if (data.protagonistAge) lines.push(`Age: ${data.protagonistAge}`);
    if (data.protagonistPhysical) lines.push(`Physical Description: ${data.protagonistPhysical}`);
    if (data.protagonistAccent) lines.push(`Accent/Region/Class: ${data.protagonistAccent}`);
    if (data.protagonistVoice) lines.push(`Voice Quality: ${data.protagonistVoice}`);
    if (data.protagonistPetPhrases) lines.push(`Pet Phrases: ${data.protagonistPetPhrases}`);
    if (data.protagonistVocabulary) lines.push(`Vocabulary Level: ${data.protagonistVocabulary}`);
    if (data.protagonistCoreFear) lines.push(`Core Fear: ${data.protagonistCoreFear}`);
    if (data.protagonistCoreDesire) lines.push(`Core Desire: ${data.protagonistCoreDesire}`);
    if (data.protagonistDeepestShame) lines.push(`Deepest Shame: ${data.protagonistDeepestShame}`);
    if (data.protagonistSecret) lines.push(`Hidden Secret: ${data.protagonistSecret}`);
    if (data.protagonistFlaw) lines.push(`Major Flaw: ${data.protagonistFlaw}`);
    if (data.protagonistStrength) lines.push(`Unique Strength: ${data.protagonistStrength}`);
    if (data.protagonistOccupation) lines.push(`Occupation: ${data.protagonistOccupation}`);
    if (data.protagonistLivingSituation) lines.push(`Living Situation: ${data.protagonistLivingSituation}`);

    const backstoryMoments = [
      data.protagonistDefiningMoment1,
      data.protagonistDefiningMoment2,
      data.protagonistDefiningMoment3
    ].filter(Boolean);

    if (backstoryMoments.length > 0) {
      lines.push(`Defining Backstory Moments:`);
      backstoryMoments.forEach((moment, i) => {
        const labels = ['The Wound', 'The First Love', 'The Greatest Failure'];
        lines.push(`  ${i + 1}. ${labels[i]}: ${moment}`);
      });
    }
  }

  // Supporting Characters
  if (data.supportingCharacters?.length) {
    lines.push(`\n[SUPPORTING CHARACTERS]`);
    data.supportingCharacters.forEach((char, i) => {
      if (char.name) {
        lines.push(`  ${i + 1}. ${char.name} (${char.role || 'Unspecified role'})`);
        if (char.physicalSignature) lines.push(`     Physical: ${char.physicalSignature}`);
        if (char.psychologicalTic) lines.push(`     Tic: ${char.psychologicalTic}`);
        if (char.hiddenAgenda) lines.push(`     Agenda: ${char.hiddenAgenda}`);
      }
    });
  }

  // Antagonist
  if (data.antagonistType) {
    lines.push(`\n[ANTAGONIST]`);
    lines.push(`Type: ${data.antagonistType}`);

    if (data.antagonistType === 'person') {
      if (data.antagonistName) lines.push(`Name: ${data.antagonistName}`);
      if (data.antagonistPhysical) lines.push(`Physical: ${data.antagonistPhysical}`);
      if (data.antagonistJustification) lines.push(`Justification: ${data.antagonistJustification}`);
      if (data.antagonistHabit) lines.push(`Mundane Habit: ${data.antagonistHabit}`);
      if (data.antagonistFlaw) lines.push(`Fatal Flaw: ${data.antagonistFlaw}`);
      if (data.antagonistPower) lines.push(`Power Over Protagonist: ${data.antagonistPower}`);
    } else {
      if (data.antagonistJustification) lines.push(`Description: ${data.antagonistJustification}`);
    }
  }

  // World/Setting
  const hasWorld = data.timePeriod || data.season || data.locationHierarchy ||
    data.sensorySound || data.sensorySmell || data.sensoryTexture;

  if (hasWorld) {
    lines.push(`\n[WORLD & SETTING]`);
    if (data.timePeriod) lines.push(`Time Period: ${data.timePeriod}`);
    if (data.season) lines.push(`Season/Weather: ${data.season}`);
    if (data.weatherPurpose) lines.push(`Weather's Purpose: ${data.weatherPurpose}`);
    if (data.locationHierarchy) lines.push(`Location: ${data.locationHierarchy}`);

    if (data.sensorySound || data.sensorySmell || data.sensoryTexture) {
      lines.push(`Sensory Landscape:`);
      if (data.sensorySound) lines.push(`  Sound: ${data.sensorySound}`);
      if (data.sensorySmell) lines.push(`  Smell: ${data.sensorySmell}`);
      if (data.sensoryTexture) lines.push(`  Texture: ${data.sensoryTexture}`);
    }

    if (data.societyLaws) lines.push(`Unusual Laws: ${data.societyLaws}`);
    if (data.societyTaboo) lines.push(`Biggest Taboo: ${data.societyTaboo}`);
    if (data.worldHistory) lines.push(`Recent Conflict: ${data.worldHistory}`);
    if (data.worldMyth) lines.push(`Misquoted Myth: ${data.worldMyth}`);
    if (data.foodPoor) lines.push(`Food (Poor): ${data.foodPoor}`);
    if (data.foodRich) lines.push(`Food (Rich): ${data.foodRich}`);
  }

  // Plot Structure
  const hasPlot = data.incitingIncident || data.firstPlotPoint || data.midpointRevelation ||
    data.darkNightSoul || data.climaxDilemma || data.resolutionImage;

  if (hasPlot) {
    lines.push(`\n[PLOT STRUCTURE]`);
    if (data.incitingIncident) lines.push(`Inciting Incident: ${data.incitingIncident}`);
    if (data.firstPlotPoint) lines.push(`First Plot Point (Door of No Return): ${data.firstPlotPoint}`);
    if (data.midpointRevelation) lines.push(`Midpoint Revelation: ${data.midpointRevelation}`);
    if (data.darkNightSoul) lines.push(`Dark Night of the Soul: ${data.darkNightSoul}`);
    if (data.climaxDilemma) lines.push(`Climax Dilemma: ${data.climaxDilemma}`);
    if (data.resolutionImage) lines.push(`Final Image: ${data.resolutionImage}`);
    if (data.fatalElement) lines.push(`Fatal/Tragic Element: ${data.fatalElement}`);
  }

  // Voice & Style
  if (data.pointOfView || data.tense || data.proseStyle) {
    lines.push(`\n[NARRATIVE VOICE & STYLE]`);
    if (data.pointOfView) lines.push(`POV: ${data.pointOfView}`);
    if (data.tense) lines.push(`Tense: ${data.tense}`);
    if (data.proseStyle) lines.push(`Prose Style: ${data.proseStyle}`);
    if (data.forbiddenWords) lines.push(`Forbidden Words: ${data.forbiddenWords}`);
    if (data.mandatoryMotif) lines.push(`Mandatory Motif: ${data.mandatoryMotif}`);
  }

  // Dialogue
  if (data.dialogueRule || data.unspokenSentence || data.silenceBeat) {
    lines.push(`\n[DIALOGUE & SUBTEXT]`);
    if (data.dialogueRule) lines.push(`Rule: ${data.dialogueRule}`);
    if (data.unspokenSentence) lines.push(`Unspoken Sentence: ${data.unspokenSentence}`);
    if (data.silenceBeat) lines.push(`Silence Beat: ${data.silenceBeat}`);
  }

  // Theme
  if (data.centralTheme) {
    lines.push(`\n[THEME & EMOTION]`);
    lines.push(`Central Theme: ${data.centralTheme}`);
    if (data.secondaryThemes) lines.push(`Secondary Themes: ${data.secondaryThemes}`);
    if (data.emotionalTarget) lines.push(`Emotional Target: ${data.emotionalTarget}`);
  }

  return lines.join('\n');
}

// ==================== IMAGE PROMPT ====================

export function buildImagePrompt(data: Partial<ImageFormData>): string {
  const parts: string[] = [];

  // Subject
  if (data.mainSubject) parts.push(`Subject: ${data.mainSubject}`);
  if (data.action) parts.push(`Action: ${data.action}`);
  if (data.expression) parts.push(`Expression: ${data.expression}`);
  if (data.gaze) parts.push(`Gaze: ${data.gaze}`);
  if (data.secondarySubjects) parts.push(`Secondary: ${data.secondarySubjects}`);

  // Appearance
  if (data.ethnicity) parts.push(`Ethnicity: ${data.ethnicity}`);
  if (data.ageSigns) parts.push(`Age Signs: ${data.ageSigns}`);
  if (data.bodyType) parts.push(`Body: ${data.bodyType}`);
  if (data.hairDescription) parts.push(`Hair: ${data.hairDescription}`);
  if (data.eyesDescription) parts.push(`Eyes: ${data.eyesDescription}`);
  if (data.clothingDescription) parts.push(`Clothing: ${data.clothingDescription}`);
  if (data.propsDescription) parts.push(`Props: ${data.propsDescription}`);

  // Environment
  if (data.locationType) parts.push(`Environment: ${data.locationType}`);
  if (data.weatherAtmosphere) parts.push(`Atmosphere: ${data.weatherAtmosphere}`);
  if (data.groundSurface) parts.push(`Surface: ${data.groundSurface}`);

  // Lighting
  const lightingParts: string[] = [];
  if (data.keyLight) lightingParts.push(`Key: ${data.keyLight}`);
  if (data.rimLight) lightingParts.push(`Rim: ${data.rimLight}`);
  if (data.fillLight) lightingParts.push(`Fill: ${data.fillLight}`);
  if (lightingParts.length) parts.push(`Lighting [${lightingParts.join(' | ')}]`);

  // Color
  if (data.colorPalette) parts.push(`Palette: ${data.colorPalette}`);
  if (data.colorHarmony) parts.push(`Color Harmony: ${data.colorHarmony}`);

  // Depth
  if (data.depthForeground) parts.push(`Foreground: ${data.depthForeground}`);
  if (data.depthMiddleground) parts.push(`Middleground: ${data.depthMiddleground}`);
  if (data.depthBackground) parts.push(`Background: ${data.depthBackground}`);

  // Camera
  if (data.shotType) parts.push(`Shot: ${data.shotType}`);
  if (data.cameraAngle) parts.push(`Angle: ${data.cameraAngle}`);
  if (data.lens) parts.push(`Lens: ${data.lens}`);
  if (data.depthOfField) parts.push(`DOF: ${data.depthOfField}`);
  if (data.framing) parts.push(`Framing: ${data.framing}`);
  if (data.aspectRatio) parts.push(`Aspect Ratio: ${data.aspectRatio}`);

  // Style
  if (data.artMedium) parts.push(`Medium: ${data.artMedium}`);
  if (data.artMovement) parts.push(`Style: ${data.artMovement}`);
  if (data.artistReferences) parts.push(`Artists: ${data.artistReferences}`);
  if (data.textureEmphasis) parts.push(`Texture: ${data.textureEmphasis}`);
  if (data.eraOfTechnique) parts.push(`Era: ${data.eraOfTechnique}`);

  // Mood
  if (data.moodWords) parts.push(`Mood: ${data.moodWords}`);
  if (data.emotionalValence) parts.push(`Emotion: ${data.emotionalValence}`);
  if (data.contrastDirective) parts.push(`Contrast: ${data.contrastDirective}`);
  if (data.colorTemperature) parts.push(`Temperature: ${data.colorTemperature}`);

  // Technical
  if (data.renderQuality?.length) parts.push(`Quality: ${data.renderQuality.join(', ')}`);

  // Reference tweaks
  if (data.tweakInstructions) parts.push(`Reference Deviation: ${data.tweakInstructions}`);

  // Negative prompt
  if (data.negativePrompt) parts.push(`--no ${data.negativePrompt}`);

  return parts.join('. ');
}

// ==================== FLYER / LOGO PROMPT ====================

export function buildFlyerPrompt(data: any): string {
  const lines: string[] = [];
  const isLogo = data.designType === 'logo';

  lines.push(isLogo ? `[LOGO DESIGN BRIEF]` : `[FLYER DESIGN BRIEF]`);

  // Brand / Event Name
  if (data.eventName) {
    lines.push(isLogo ? `Brand Name: ${data.eventName}` : `Event: ${data.eventName}`);
  }
  if (data.vibe) lines.push(`Vibe: ${data.vibe}`);
  if (data.targetAudience) lines.push(`Target Audience: ${data.targetAudience}`);

  // Date/Time/Location — only for flyers
  if (!isLogo) {
    const eventDetails = [data.eventDate, data.eventTime, data.eventLocation].filter(Boolean);
    if (eventDetails.length) lines.push(`When/Where: ${eventDetails.join(' | ')}`);
  }

  // Logo-specific fields
  if (isLogo && data.logoStyle) lines.push(`Logo Style: ${data.logoStyle}`);
  if (isLogo && data.industryType) lines.push(`Industry: ${data.industryType}`);
  if (isLogo && data.brandPersonality) lines.push(`Brand Personality: ${data.brandPersonality}`);

  // Layout
  if (data.orientation) lines.push(`Orientation: ${data.orientation}`);
  if (data.gridStructure) lines.push(`Grid: ${data.gridStructure}`);
  if (data.borderTreatment) lines.push(`Border: ${data.borderTreatment}`);

  // Typography
  if (data.headingFont) {
    lines.push(`Heading Font: ${data.headingFont}${data.fontSizeHeading ? ` (${data.fontSizeHeading}pt)` : ''}${data.headingTracking ? ` / Tracking: ${data.headingTracking}` : ''}`);
  }
  if (data.subheadingFont) {
    lines.push(`Subheading Font: ${data.subheadingFont}${data.fontSizeSubheading ? ` (${data.fontSizeSubheading}pt)` : ''}`);
  }
  if (data.bodyFont) lines.push(`Body Font: ${data.bodyFont}`);
  if (data.typographyEffects?.length) lines.push(`Typography Effects: ${data.typographyEffects.join(', ')}`);
  if (data.specialTypography) lines.push(`Special Typographic Moment: ${data.specialTypography}`);

  // Color
  if (data.dominantColor) lines.push(`Dominant Color: ${data.dominantColor}`);
  if (data.accentColors?.length) lines.push(`Accent Colors: ${data.accentColors.join(' | ')}`);
  if (data.gradientStyle) lines.push(`Gradient: ${data.gradientStyle}`);
  if (data.paperTexture) lines.push(`Texture: ${data.paperTexture}`);

  // Content
  if (data.headline) lines.push(`Headline: "${data.headline}"`);
  if (data.subhead) lines.push(`Subhead: "${data.subhead}"`);
  if (data.bodyCopy) lines.push(`Body: "${data.bodyCopy}"`);
  if (data.callToAction && !isLogo) lines.push(`CTA: "${data.callToAction}"`);
  if (data.slogan) lines.push(`Slogan: "${data.slogan}"`);
  if (data.legalLine) lines.push(`Legal: "${data.legalLine}"`);

  // Reference deviations
  const hasDeviations = data.preserveElements || data.transformElements ||
    data.addElements || data.removeElements;
  if (hasDeviations) {
    lines.push(`\n[REFERENCE TWEAKS]`);
    if (data.deviationPercentage !== undefined) lines.push(`Deviation: ${data.deviationPercentage}%`);
    if (data.preserveElements) lines.push(`PRESERVE: ${data.preserveElements}`);
    if (data.transformElements) lines.push(`TRANSFORM: ${data.transformElements}`);
    if (data.addElements) lines.push(`ADD: ${data.addElements}`);
    if (data.removeElements) lines.push(`REMOVE: ${data.removeElements}`);
  }

  return lines.join('\n');
}

// ==================== VIDEO CLIP PROMPT ====================

export function buildVideoClipPrompt(
  clip: VideoClip,
  character?: BibleCharacter | null,
  location?: BibleLocation | null
): string {
  const parts: string[] = [];

  // Character from Bible
  if (character) {
    parts.push(`[CHARACTER: ${character.name.toUpperCase()}]`);
    parts.push(character.description);
    if (character.outfitBlocks) parts.push(`Outfit: ${character.outfitBlocks}`);
  }

  // Location from Bible
  if (location) {
    parts.push(`[LOCATION: ${location.name.toUpperCase()}]`);
    parts.push(`Dimensions: ${location.dimensions}`);
    parts.push(`Walls: ${location.wallColor}, Floor: ${location.floorType}`);
    parts.push(`Lighting: ${location.lightingConditions}`);
    parts.push(`Fixed Props: ${location.fixedProps}`);
    parts.push(`Atmosphere: ${location.atmosphereDescription}`);
    if (location.cameraBlockingZones) parts.push(`Camera Zones: ${location.cameraBlockingZones}`);
  }

  // Lighting preset
  if (clip.lightingPreset) {
    parts.push(`[LIGHTING: ${clip.lightingPreset}]`);
  }

  // Continuity lock
  if (clip.startFrameState) {
    parts.push(`[START FRAME - Continuity Lock] ${clip.startFrameState}`);
  }

  // Camera
  if (clip.cameraMovement) {
    parts.push(`[CAMERA] ${clip.cameraMovement}`);
  }

  // Action
  if (clip.actionBlock) {
    parts.push(`[ACTION] ${clip.actionBlock}`);
  }

  // End frame
  if (clip.endFrameState) {
    parts.push(`[END FRAME] ${clip.endFrameState}`);
  }

  // Technical
  parts.push(`[DURATION] ${clip.duration} seconds`);
  if (clip.transition) {
    parts.push(`[TRANSITION TO NEXT] ${clip.transition}`);
  }

  return parts.join('\n');
}

export function buildAllVideoClipPrompts(
  clips: VideoClip[],
  characters: BibleCharacter[],
  locations: BibleLocation[]
): string {
  return clips.map((clip, index) => {
    const character = characters.find(c => c.id === clip.characterBibleId) || null;
    const location = locations.find(l => l.id === clip.locationBibleId) || null;
    return `--- CLIP ${index + 1} ---\n${buildVideoClipPrompt(clip, character, location)}`;
  }).join('\n\n');
}