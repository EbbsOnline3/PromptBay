# PromptBay Privacy Policy (Draft)

**Effective date:** To be set before publication  
**Service operator:** To be identified  
**Privacy contact:** To be provided

This draft describes behavior found in the current PromptBay source code. It is not a substitute for confirming actual hosting, provider settings, applicable legal requirements, or operational retention practices. Complete the marked details and verify every statement before publishing.

## Information handled

Depending on which features are used, PromptBay handles:

- Account name, email address, and password submitted during sign-up/sign-in.
- Prompts, generated prompt history, form data, drafts, video-project clips, and continuity Bible entries such as character descriptions, locations, props, and optional reference-image data.
- Preferences and settings, including notification, privacy, and appearance values.
- Feedback rating, category, message, and optional name/email/account identifier.
- Basic API request details visible to the server, including HTTP method and request URL in console logs. The application does not currently implement analytics or advertising SDKs in the inspected source.

Some data is saved in the browser's `localStorage`; some is sent to the API and saved in its SQLite database. Local browser data is specific to that browser profile and may be removed when browser storage is cleared. API database data is held wherever the operator hosts the backend. **Confirm actual production storage, backups, and logs before publication.**

## How information is used

The app uses information to provide account flows, save and retrieve prompts/projects/Bible entries and settings, operate feedback/admin screens, and generate or enhance content. The code currently sends story-generation and prompt-enhancement text to Groq and may send it to DeepSeek when Groq fails. Image-generation prompts are sent to Together AI. These providers process data under their own terms and privacy practices; the operator should link to the applicable provider policies and confirm their retention/training settings.

## Sharing

Content submitted for AI generation is shared with the relevant AI provider as described above. Feedback and account/application records are available to authenticated administrators through the app's admin API. The operator should review production access controls before launch.

The source does not establish the production hosting provider, operator access practices, subprocessors, or legal disclosure requirements. The service operator must document those before release.

## Storage, security, and retention

Browser data, including a signed expiring session token, is stored in `localStorage`. Server-side records are stored in SQLite. Account passwords are hashed with scrypt before storage. The inspected implementation does not define a retention period, automated cleanup schedule, backup lifecycle, encryption-at-rest policy, or production security controls; confirm these for the deployed service before publication.

The account deletion flow requests server-side deletion of the account and associated application records and clears selected browser keys. Deletion does not remove prior database backups or data already processed under external AI provider policies; define retention and deletion practices for those separately.

## Choices and rights

Users can clear some browser-stored data and export selected local data through the UI. Privacy/notification preferences are stored as app settings, but the source does not show a consent-management system or guarantee that each preference changes server/provider behavior. The operator must provide a working way to request access, correction, or deletion and specify any applicable rights and response process.

## Children

The source does not specify an intended minimum age or include age-verification controls. The operator must decide and document an age policy before launch.

## Changes and contact

The operator should publish a revision date and notify users of material changes as required. Contact **[insert service operator and privacy email/address]** with privacy requests or questions.

## Publication checklist

Before publishing, replace all placeholders and confirm: operator identity and jurisdiction; deployment/hosting and data region; all subprocessors and their terms; production logging; AI-provider retention/training settings; backup and deletion timelines; user rights and request workflow; age policy; and security controls. This draft is based on source inspection, not a legal compliance assessment.
