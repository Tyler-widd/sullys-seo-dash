import type { Opportunity } from '../types';

export interface EditableFields {
  title: string;
  meta: string;
  slug: string;
}

const BRAND_FACTS = [
  "Sully's Heating and Air is a family-owned, owner-operated, licensed and insured HVAC company based in Eagle Mountain, Utah.",
  "Founder Chris Sullivan has 20+ years of residential HVAC experience, teaches HVACR at MTECH, and the company offers a work warranty.",
  "Sully's serves Utah County and Salt Lake County, including Eagle Mountain, Lehi, Saratoga Springs, American Fork, Orem, Provo, Sandy, Draper and South Jordan.",
  "Positioning: repair-first diagnostics. Diagnose the system first; recommend repair when repair is safe and practical; replacement only when it makes sense.",
  "Promise: a clear explanation and price before work starts. Same-day and after-hours help when schedule, parts, location and safety conditions allow.",
  "Phone CTA: call or text (801) 599-9007. Tone: plain-English, calm, honest, neighborly, never pushy or fear-based.",
];

export function buildDraftMarkdown(opp: Opportunity, fields: EditableFields): string {
  const lines: string[] = [];
  lines.push(`# ${opp.h1}`);
  lines.push('');
  lines.push(`> **SEO title:** ${fields.title} (${fields.title.length} chars)`);
  lines.push(`> **Meta description:** ${fields.meta} (${fields.meta.length} chars)`);
  lines.push(`> **Slug:** ${fields.slug} · **Primary keyword:** ${opp.targetKeyword} · **Target length:** ${opp.wordTarget} words`);
  lines.push('');
  lines.push('## Intro');
  lines.push('');
  lines.push(opp.intro);
  lines.push('');
  for (const section of opp.outline) {
    lines.push(`## ${section.h2}`);
    lines.push('');
    lines.push(`*Editor note: ${section.notes}*`);
    lines.push('');
    if (section.bullets?.length) {
      for (const b of section.bullets) lines.push(`- ${b}`);
      lines.push('');
    } else if (opp.faqs.length) {
      lines.push('Answer the FAQs listed below in this section.');
      lines.push('');
    }
  }
  lines.push('## Frequently asked questions');
  lines.push('');
  for (const faq of opp.faqs) {
    lines.push(`### ${faq.q}`);
    lines.push('');
    lines.push(faq.a);
    lines.push('');
  }
  lines.push('## Internal links');
  lines.push('');
  for (const link of opp.internalLinks) lines.push(`- [${link.label}](${link.to})`);
  lines.push('');
  lines.push(`**Schema:** ${opp.schema.join(', ')}`);
  lines.push(`**Conversion:** ${opp.conversion}`);
  lines.push('');
  lines.push('---');
  lines.push('Built as a selective starter draft for Sullys Heating and Air. Confirm prices, offers, reviews and technical claims with Chris before publishing. Keep it useful: do not pad.');
  return lines.join('\n');
}

export function buildAiPrompt(opp: Opportunity, fields: EditableFields): string {
  const outline = opp.outline
    .map((s, i) => {
      const bullets = s.bullets?.length ? `\n   Cover: ${s.bullets.join('; ')}` : '';
      return `${i + 1}. ${s.h2} — ${s.notes}${bullets}`;
    })
    .join('\n');
  const faqs = opp.faqs.map((f) => `- Q: ${f.q}\n  A direction: ${f.a}`).join('\n');
  const links = opp.internalLinks.map((l) => `- ${l.label} → ${l.to}`).join('\n');

  return `You are writing one selective, genuinely useful page for Sully's Heating and Air, a family-owned HVAC company in Eagle Mountain, Utah. Write in plain English for Utah homeowners: calm, specific, honest, neighborly, never salesy or fear-based. This is NOT a mass AI article — answer the homeowner's real question and stop.

BRAND FACTS (use only these; do not invent facts)
${BRAND_FACTS.map((f) => `- ${f}`).join('\n')}

PAGE ASSIGNMENT
- Page type: ${opp.cluster}
- Working title: ${opp.title}
- Primary keyword: ${opp.targetKeyword}
- Secondary keywords: ${opp.secondaryKeywords.join(', ')}
- Search intent: ${opp.intent}
- Target length: ${opp.wordTarget} words
- Angle: ${opp.angle}
- Audience: ${opp.audience}
- Conversion goal: ${opp.conversion}

SEO FIELDS
- Title tag (≤60 characters): ${fields.title} (${fields.title.length} chars)
- Meta description (≤160 characters): ${fields.meta} (${fields.meta.length} chars)
- H1: ${opp.h1}
- URL slug: ${fields.slug}

OUTLINE
${outline}

FAQ SECTION (use FAQPage-ready Q&As)
${faqs}

INTERNAL LINKS TO INCLUDE NATURALLY
${links}

SCHEMA TO RECOMMEND
${opp.schema.join(', ')}

HARD RULES
- Lead with the primary answer in the first 100 words. A homeowner should know within seconds whether Sully's can help, how to contact you and what happens next.
- Do NOT pad to hit the word target. Google has no preferred word count. Cut any paragraph that does not help a homeowner decide or act. Service pages should usually land at 700–1,000 focused words; guides at 900–1,200.
- Do NOT invent prices, offers, review quotes, license numbers, years in business, rebate amounts or guarantees. Where a real number is required, write [CONFIRM WITH CHRIS: ...].
- Do not claim same-day or after-hours availability is guaranteed. Say it depends on schedule, parts, location and safety conditions.
- Do not give unsafe DIY gas, refrigerant or electrical instructions. For gas smells, tell readers to leave and call 911 or the gas utility.
- Use H2s from the outline, short paragraphs and descriptive bullets. Include a small "why choose Sullys" proof moment (licensed & insured, 20+ years, MTECH instructor, work warranty, reviews) — one compact block, not repetitive selling.
- Mention Utah County / Salt Lake County and the target city naturally; never keyword-stuff or add near-duplicate city sections.
- End with a clear call to action: call or text (801) 599-9007.

${opp.rolloutNote ? `SCALE NOTE\n${opp.rolloutNote}\n\n` : ''}OUTPUT FORMAT
Return Markdown (MDX-safe, no HTML) with: H1, intro, H2 sections, FAQ H3s, a short schema note (FAQPage + Service/Article + BreadcrumbList) and a list of internal links used.`;
}

export function fileSlug(opp: Opportunity): string {
  const s = opp.slug.replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-');
  return s || opp.id;
}
