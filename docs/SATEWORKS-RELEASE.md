# Saté Works release

- Verify deployed database RLS for websitePublic/sateworks: anonymous read only, authenticated owner write, no cross-owner access. Do not change production during migration.
- Verify exactly one public configuration record; retain defaults on missing or invalid data.
- Test browser editor, preview, calculator, import/export, local draft, JK Works existing editor and login.
- Confirm catering prices and photo rights.
- Enable publish only after permission checks and owner approval; test on staging first.
- Verify deployment and restore point, update changelog and version, run repository checks before merge.

## Price verification
Consumer price proposals (owner approval pending): 650/800/950/200 cents. Catering 600/675/795/700 cents and minimum 35000 cents remain proposals. No drinks. Verify actual skewer weight and current purchase costs before publishing catering prices.

## Domain and discovery
Keep noindex until owner approves launch. At launch add canonical URL and sitemap entry, verify robots and metadata. For independent domain copy sateworks assets and shared stylesheet, replace parent-relative JK Works navigation with absolute links, configure DNS/TLS and update canonical URL. Keep database migration paused until owner confirms completion.

## Verified browser baseline
Workflow 51578312685 passed local draft editing, persistent storage and preview. Workflow 51578502039 passed photo URL storage and preview. Both use isolated browser fixtures, not production database access. Final CSS and subsequent changes require fresh checks.

## Launch gate
1. Owner confirms migration complete and identifies active backend.
2. Verify active backend permissions and storage on staging; keep publish/upload disabled until verified.
3. Confirm menu, catering terms, original product photography and allergens.
4. Check current main and deployment restore point, reconcile concurrent changes, run full PR checks.
5. Obtain explicit launch approval before merge or deployment. Remove noindex and add sitemap only at approved launch.

## Additional verified checks
- Workflow 51579022926: import/export and invalid import rejection.
- Workflow 51579390892: email request encoding and broken photo fallback.
- Workflow 51579485202: simulated backend errors, invalid and duplicate records.
- Workflow 51579628204: keyboard navigation, form labels and FAQ interaction.
- Workflow 51579710376: valid online configuration fixture, result pending at documentation time.
These checks do not certify WCAG compliance or actual production connectivity. No production changes during migration.
