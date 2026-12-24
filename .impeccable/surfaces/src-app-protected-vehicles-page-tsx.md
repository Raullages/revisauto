---
version: 1
slug: "src-app-protected-vehicles-page-tsx"
primary_target: "src/app/(protected)/vehicles/page.tsx"
related_targets: []
---

# Surface brief — PessoAuto Vehicles

## Scope

Redesign only the authenticated Vehicles listing and its reusable vehicle-card presentation. Keep the shared Dashboard shell, routes, create/edit/detail pages, services, hooks, and data model unchanged.

## Mode

Operate

## Audience and job

Vehicle owners scan their registered vehicles, compare the key identifying and operating details, then open a vehicle or add another.

## Proof

Render the user's live `Vehicle` records from `useVehicles`; show brand, model, year, plate, current kilometres, fuel, and color. Do not hard-code a vehicle, image, or vehicle fact.

## Constraints

Inherit the Dashboard's PessoAuto blue/navy, pale-blue field, white surfaces, typography, shared sidebar/header/bottom navigation, dark mode, and mobile action bar. One vehicle uses the approved horizontal desktop card; two use two columns; three or more use at most three responsive columns; all mobile cards stack vertically. The current vehicle model has no photo field, so use a consistent accessible vehicle-icon fallback rather than fabricated or fixed photography. Preserve the existing empty state and `/vehicles/new`, `/vehicles/[id]` actions.

## Direction contract

**THESIS:** Make each registered vehicle immediately identifiable and its four everyday facts scannable; the card count determines composition, never the vehicle's name or data.

**OWN-WORLD:** Reuse the Dashboard's pale-blue ground, white rounded cards, fine cool borders, deep navy type, PessoAuto blue actions, blue line icons, and identical shared navigation. No new palette, font, surface texture, or vehicle-specific art.

**STORY:** See the vehicle count, scan a card's identity, plate, kilometres, fuel and color, open details, or add another vehicle. Missing photography resolves to a recognizable accessible car symbol.

**FIRST VIEWPORT:** Desktop uses the shared 248px rail and toolbar; the title/count and new-vehicle action share the toolbar. One vehicle gets a wide horizontal card with a left photo/fallback pane and right details. Two get two vertical cards; three or more get a fluid grid capped at three columns. Mobile keeps the shared brand header, title/count, full-width vertical cards, one prominent fixed “Novo veículo” action above the four-item bottom navigation.

**FORM:** `seed: none (pinned)` — “As imagens representam o design aprovado e devem ser seguidas com a maior fidelidade visual possível”; “No mobile, utilize cards verticais”; “Não fixe imagens ou informações de veículos específicos.”

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
