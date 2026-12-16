---
version: 1
slug: "otected-dashboard-dashboardpageclient-tsx-548caabe"
primary_target: "src/app/(protected)/dashboard/DashboardPageClient.tsx"
related_targets: []
---

# Surface brief — PessoAuto Dashboard

## Scope

Redesign only the authenticated Dashboard content and shared application shell needed to match the approved desktop/mobile references. Do not redesign the content of Vehicles, Maintenance, Fuel, Profile, or Premium pages.

## Mode

Operate

## Audience and job

Motoristas e proprietários consultam o estado do veículo, priorizam alertas de manutenção e registram abastecimentos ou serviços.

## Proof

Use live PessoAuto vehicle, maintenance, fuel, notification, and subscription data through existing hooks and services. Do not fabricate vehicle details or commercial claims.

## Constraints

Keep the approved blue/navy, white, and pale-blue visual language, the left desktop sidebar, mobile bottom navigation, existing brand assets, dark-mode behavior, notification behavior, billing gates, and all product routes. On mobile, maintenance and fuel registration actions appear only in the fixed action bar above bottom navigation. The supplied vehicle/garage photograph is not available in the repository; reserve its space without substituting another image or illustration.

## Direction contract

**THESIS:** Put the owner's current vehicle and its next useful action at the center of the operational dashboard; avoid a generic financial analytics landing page.

**OWN-WORLD:** Follow the supplied references: pale blue page ground, white rounded panels, deep navy text, saturated PessoAuto blue actions, and red/amber status treatment. Reuse the existing logo and Geist sans family; use the existing Lucide line-icon family for controls and status cues.

**STORY:** Recognize the vehicle, understand pending or imminent maintenance, scan recent service, then register a maintenance or fuel event. Premium messaging remains secondary and only appears for free-plan users.

**FIRST VIEWPORT:** Desktop: 248px left rail, 84px content toolbar, wide 276px vehicle hero with text/actions left and a reserved vehicle-image region right, three-part metrics strip, two equal alert/history panels, then the existing Premium banner. Mobile: 80px brand/notification header, Dashboard heading, vehicle card with reserved photo region and live details, compact three-metric strip, stacked alert/history panels; pin the two registration actions above the four-item bottom navigation.

**FORM:** `seed: none (pinned)` — “As imagens representam o design aprovado e devem ser seguidas com a maior fidelidade visual possível”; “Não reinterpretar o design nem adicionar elementos visuais que não estejam nas referências.”

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
