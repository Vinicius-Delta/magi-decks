# Separate Next.js App for Demo Web Experience

The public Demo Web Experience will live in a separate `DemoWeb/` Next.js app instead of inside `GapAssessment/` as an Expo web route. This isolates the shortened demo path from production mobile navigation, local progress storage, and dev-only preview routes while still allowing the demo to reuse MAGI product language and design direction.

**Considered Options**

- Add `/demo` inside `GapAssessment/`: stronger reuse, but higher risk of coupling demo state and routes to production app behavior.
- Create `DemoWeb/` as a separate Next.js app: more setup, but cleaner boundaries for a public, shortened demo.
