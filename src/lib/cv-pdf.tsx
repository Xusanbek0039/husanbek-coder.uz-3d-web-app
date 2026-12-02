import "server-only";
import path from "path";
import React from "react";
import { Document, Font, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { ResumeData } from "@/lib/resume-data";
import { config } from "@/data/config";

/**
 * Rezyumening PDF ko'rinishi. Ma'lumot src/lib/resume-data.ts dan keladi (sayt bilan bir xil).
 * Shrift: Noto Sans (OFL) — o'zbek lotin (o‘, g‘), kirill va tipografik belgilar uchun.
 */

const FONT_DIR = path.join(process.cwd(), "src", "assets", "fonts");
Font.register({
  family: "NotoSans",
  fonts: [
    { src: path.join(FONT_DIR, "NotoSans-Regular.ttf"), fontWeight: 400 },
    { src: path.join(FONT_DIR, "NotoSans-Bold.ttf"), fontWeight: 700 },
  ],
});
// So'zlarni bo'g'inlarga bo'lib ko'chirmaslik (o'zbek/rus matnida noto'g'ri bo'linadi)
Font.registerHyphenationCallback((word) => [word]);

const ACCENT = "#065f46"; // emerald-800 — sayt rezyumesi bilan bir xil
const INK = "#18181b";
const MUTED = "#52525b";
const LINE = "#e4e4e7";

const s = StyleSheet.create({
  page: { fontFamily: "NotoSans", fontSize: 9, color: "#27272a", paddingTop: 30, paddingBottom: 40, paddingHorizontal: 40, lineHeight: 1.34 },
  header: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 2, borderBottomColor: INK, paddingBottom: 10 },
  name: { fontSize: 24, fontWeight: 700, color: INK, lineHeight: 1.15 },
  title: { fontSize: 12.5, fontWeight: 700, color: ACCENT, marginTop: 2 },
  role: { fontSize: 8.6, color: "#3f3f46", marginTop: 1.5 },
  contacts: { width: 190, alignItems: "flex-end" },
  contact: { fontSize: 8.4, color: MUTED, textDecoration: "none", marginBottom: 1.5 },
  facts: { flexDirection: "row", marginTop: 10 },
  fact: { flex: 1, backgroundColor: "#f4f4f5", borderRadius: 4, paddingVertical: 5, alignItems: "center", marginRight: 6 },
  factValue: { fontSize: 13, fontWeight: 700, color: INK, lineHeight: 1.25 },
  factLabel: { fontSize: 7.4, color: MUTED, textAlign: "center", lineHeight: 1.3 },
  section: { marginTop: 11 },
  h2: { fontSize: 9.4, fontWeight: 700, color: ACCENT, letterSpacing: 1.2, textTransform: "uppercase", borderBottomWidth: 1, borderBottomColor: LINE, paddingBottom: 2, marginBottom: 6 },
  h3: { fontSize: 10, fontWeight: 700, color: INK },
  muted: { color: MUTED },
  small: { fontSize: 8.2, color: MUTED },
  row: { flexDirection: "row" },
  between: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  item: { marginBottom: 6 },
  bulletRow: { flexDirection: "row", marginTop: 1 },
  bullet: { width: 9, color: MUTED },
  bulletText: { flex: 1 },
  link: { color: ACCENT, textDecoration: "underline", fontSize: 8.6 },
  linkMuted: { color: MUTED, textDecoration: "underline", fontSize: 8.6 },
  badge: { fontSize: 7.4, color: "#78350f", backgroundColor: "#fef3c7", borderRadius: 6, paddingHorizontal: 4, marginLeft: 5 },
  current: { fontSize: 7.4, color: ACCENT, backgroundColor: "#d1fae5", borderRadius: 6, paddingHorizontal: 4, marginRight: 5 },
  subhead: { fontSize: 8.2, fontWeight: 700, color: INK, marginTop: 3 },
  outcome: { color: ACCENT, fontWeight: 700, marginTop: 1 },
  cols: { flexDirection: "row", justifyContent: "space-between" },
  col: { width: "48%" },
  footer: { position: "absolute", bottom: 20, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", fontSize: 7.4, color: "#a1a1aa" },
});

const Section = ({ title, children, wrap = true }: { title: string; children: React.ReactNode; wrap?: boolean }) => (
  <View style={s.section} wrap={wrap}>
    <Text style={s.h2} minPresenceAhead={90}>
      {title}
    </Text>
    {children}
  </View>
);

const Bullets = ({ items, color }: { items: string[]; color?: string }) => (
  <View>
    {items.map((text) => (
      <View key={text} style={s.bulletRow} wrap={false}>
        <Text style={s.bullet}>•</Text>
        <Text style={[s.bulletText, color ? { color } : {}]}>{text}</Text>
      </View>
    ))}
  </View>
);

const hostOf = (url: string) => url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

const CvDocument = ({ data, locale }: { data: ResumeData; locale: string }) => {
  const { labels } = data;
  return (
    <Document
      title={`${data.name} — CV`}
      author={data.name}
      subject={data.title}
      keywords="Python, Django, FastAPI, React, CV, Resume"
      creator={config.site}
      producer={config.site}
      language={locale}
    >
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.name}>{data.name}</Text>
            <Text style={s.title}>{data.title}</Text>
            {data.currentRoles.map((r) => (
              <Text key={r.id} style={s.role}>
                <Text style={{ fontWeight: 700 }}>{r.role}</Text> — {r.organization}
              </Text>
            ))}
            <Text style={[s.role, s.muted]}>{data.location}</Text>
          </View>
          <View style={s.contacts}>
            {data.contacts.map((c) => (
              <Link key={c.href} src={c.href} style={s.contact}>
                {c.label}
              </Link>
            ))}
          </View>
        </View>

        <View style={s.facts}>
          {data.facts.map((f, i) => (
            <View key={f.label} style={[s.fact, i === data.facts.length - 1 ? { marginRight: 0 } : {}]}>
              <Text style={s.factValue}>{f.value}</Text>
              <Text style={s.factLabel}>{f.label}</Text>
            </View>
          ))}
        </View>

        <Section title={labels.summary}>
          <Text>{data.summary}</Text>
        </Section>

        <Section title={labels.competencies} wrap={false}>
          <View style={s.row}>
            {data.competencies.map((c, i) => (
              <View
                key={c.id}
                style={{ flex: 1, borderWidth: 1, borderColor: LINE, borderRadius: 4, padding: 6, marginRight: i < data.competencies.length - 1 ? 6 : 0 }}
              >
                <Text style={[s.h3, { fontSize: 9 }]}>{c.title}</Text>
                <Text style={[s.small, { marginTop: 2 }]}>{c.description}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title={labels.experience}>
          {data.experience.map((e) => (
            <View key={e.period + e.title} style={s.item} wrap={false}>
              <View style={s.between}>
                <Text style={s.h3}>{e.title}</Text>
                <View style={[s.row, { alignItems: "center" }]}>
                  {e.current && <Text style={s.current}>{labels.current}</Text>}
                  <Text style={s.small}>{e.period}</Text>
                </View>
              </View>
              <Text style={{ color: "#3f3f46" }}>{e.place}</Text>
              {e.tags && e.tags.length > 0 && <Text style={s.small}>{e.tags.join(" · ")}</Text>}
              {e.items && e.items.length > 0 && <Bullets items={e.items} color="#3f3f46" />}
            </View>
          ))}
        </Section>

        <Section title={labels.projects}>
          {data.projects.map((p) => (
            // Uzun (hissa/imkoniyatlar ro'yxati bor) loyiha sahifalar orasida bo'linishi mumkin
            <View key={p.id} style={s.item} wrap={p.contributions.length + p.capabilities.length > 0}>
              <View style={[s.row, { alignItems: "center", flexWrap: "wrap" }]} minPresenceAhead={60}>
                <Text style={s.h3}>{p.title}</Text>
                {p.inProgress && <Text style={s.badge}>{labels.inProgress}</Text>}
              </View>
              {(p.live || p.github) && (
                <View style={[s.row, { marginTop: 1 }]}>
                  {p.live && (
                    <Link src={p.live} style={[s.link, { marginRight: 10 }]}>
                      {hostOf(p.live)}
                    </Link>
                  )}
                  {p.github && (
                    <Link src={p.github} style={s.linkMuted}>
                      {hostOf(p.github)}
                    </Link>
                  )}
                </View>
              )}
              <Text style={s.small}>
                {p.category}
                {p.role ? ` · ${labels.role}: ${p.role}` : ""}
              </Text>
              <Text style={[s.muted, { marginTop: 1 }]}>{p.description}</Text>
              {p.outcome && <Text style={s.outcome}>{p.outcome}</Text>}
              {p.contributions.length > 0 && (
                <>
                  <Text style={s.subhead}>{labels.contribution}</Text>
                  <Bullets items={p.contributions} color="#3f3f46" />
                </>
              )}
              {p.capabilities.length > 0 && (
                <>
                  <Text style={s.subhead}>{labels.capabilities}</Text>
                  <Bullets items={p.capabilities} color={MUTED} />
                </>
              )}
            </View>
          ))}
        </Section>

        <Section title={labels.skills} wrap={false}>
          {data.skills.map((g) => (
            <View key={g.level} style={[s.row, { marginBottom: 2 }]}>
              <Text style={{ width: 80, fontWeight: 700, color: INK }}>{g.label}</Text>
              <Text style={[{ flex: 1 }, g.level === "familiar" ? s.muted : {}]}>{g.items.join(" · ")}</Text>
            </View>
          ))}
        </Section>

        <View style={s.cols}>
          <View style={s.col}>
            <Section title={labels.education}>
              {data.education.map((e) => (
                <View key={e.period + e.title} style={{ marginBottom: 5 }}>
                  <Text style={[s.h3, { fontSize: 9.4 }]}>{e.place}</Text>
                  <Text style={s.muted}>{e.title}</Text>
                  <Text style={s.small}>{e.period}</Text>
                </View>
              ))}
            </Section>
          </View>
          <View style={s.col}>
            <Section title={labels.languages}>
              {data.languages.map((l) => (
                <View key={l.id} style={[s.between, { marginBottom: 1 }]}>
                  <Text>{l.name}</Text>
                  <Text style={s.muted}>{l.level}</Text>
                </View>
              ))}
            </Section>
            <Section title={labels.achievements}>
              {data.achievements.map((a) =>
                a.href ? (
                  <Link key={a.text} src={a.href} style={{ color: "#27272a", textDecoration: "none", marginBottom: 2 }}>
                    • {a.text}
                  </Link>
                ) : (
                  <Text key={a.text} style={{ marginBottom: 2 }}>
                    • {a.text}
                  </Text>
                )
              )}
            </Section>
          </View>
        </View>

        <View style={s.footer} fixed>
          <Link src={config.site} style={{ color: "#a1a1aa", textDecoration: "none" }}>
            {hostOf(config.site)}
          </Link>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
};

export const renderCvPdf = (data: ResumeData, locale: string): Promise<Buffer> =>
  renderToBuffer(<CvDocument data={data} locale={locale} />);
