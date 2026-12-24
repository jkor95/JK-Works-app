# Saté Works release

- Verify deployed database RLS for websitePublic/sateworks: anonymous read only, authenticated owner write, no cross-owner access. Do not change production during migration.
- Verify exactly one public configuration record; retain defaults on missing or invalid data.
- Test browser editor, preview, calculator, import/export, local draft, JK Works existing editor and login.
- Confirm catering prices and photo rights.
- Enable publish only after permission checks and owner approval; test on staging first.
- Verify deployment and restore point, update changelog and version, run repository checks before merge.

## Price verification
Consumer prices confirmed: 650/800/950/200 cents. Catering 600/675/795/700 cents and minimum 35000 cents remain proposals. No drinks. Verify actual skewer weight and current purchase costs before publishing catering prices.
