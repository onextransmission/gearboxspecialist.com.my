import vehicleData from '../../assets/vehicle_database.json';
import transmissionData from '../../assets/transmission_profiles.json';
import issuesData from '../../assets/known_issues.json';
import specsData from '../../assets/maintenance_specs.json';

// --- Lookup maps ---
const specsMap = new Map(
  (specsData as any).specs.map((s: any) => [s.variant_id, s])
);
const issuesMap = new Map(
  (issuesData as any).issues.map((i: any) => [i.id, i])
);
const transmissionMap = new Map(
  (transmissionData as any).transmissions.map((t: any) => [t.id, t])
);

// --- Stat counters ---
export const stats = {
  brands: (vehicleData as any).metadata.total_brands as number,
  models: (vehicleData as any).metadata.total_models as number,
  variants: (vehicleData as any).metadata.total_variants as number,
  issues: (issuesData as any).metadata.total_issues as number,
  profiles: (transmissionData as any).metadata.total_profiles as number,
};

// --- Brands → Models → Variants (enriched, auto-only) ---
export const brands = (vehicleData as any).brands.map((brand: any) => ({
  id: brand.id,
  name: brand.name,
  models: brand.models.map((model: any) => ({
    id: model.id,
    name: model.name,
    variants: model.variants
      .filter((v: any) => !/MT/.test(v.gearbox_type))
      .map((v: any) => {
        const spec = specsMap.get(v.id);
        const gearboxIssues = (v.known_issue_ids || [])
          .map((kid: string) => issuesMap.get(kid))
          .filter((i: any) => i && i.category === 'transmission_gearbox');
        return {
          id: v.id,
          label: v.label,
          gearboxType: v.gearbox_type,
          gearboxFamily: v.gearbox_family,
          yearFrom: v.year_from,
          yearTo: v.year_to,
          fluid: spec?.transmission_fluid?.oem_spec || '—',
          neverUse: spec?.transmission_fluid?.NEVER_use || [],
          changeInterval: spec?.transmission_fluid?.change_interval_km,
          issueCount: gearboxIssues.length,
        };
      }),
  })),
})).filter((b: any) => b.models.some((m: any) => m.variants.length > 0));

// --- Transmission issues (real problems, not false positives) ---
export const transmissionIssues = (issuesData as any).issues.filter(
  (i: any) => i.category === 'transmission_gearbox' && !i.is_false_positive_suppression
);

// --- Featured known issues for the showcase ---
const featuredIds = [
  'KI-PER-4AT-SHIFT-DELAY',
  'KI-PRO-X50-DCT-SHUDDER',
  'KI-HON-CVT-JUDDER',
  'KI-TOY-VIOS-CVT-JUDDER',
  'KI-PER-4AT-TORQUE-CONV',
];
export const featuredIssues = featuredIds
  .map((id) => issuesMap.get(id))
  .filter(Boolean)
  .map((i: any) => ({
    id: i.id,
    title: i.title,
    explanation: i.consumer_explanation,
    severity: i.severity,
    isFalsePositive: i.is_false_positive_suppression,
    costRange: (i.repair_cost_myr || [0, 0]) as [number, number],
    action: i.recommended_action,
  }));

// --- Temperature comparisons ---
export const tempComparisons = (transmissionData as any).transmissions
  .filter(
    (t: any) =>
      t.pid_baselines?.transmission_fluid_temp?.city_traffic_typical &&
      Array.isArray(t.pid_baselines.transmission_fluid_temp.city_traffic_typical)
  )
  .map((t: any) => ({
    id: t.id,
    family: t.family,
    type: t.type,
    cityTraffic: t.pid_baselines.transmission_fluid_temp.city_traffic_typical as [number, number],
    concernTemp: t.concern_temp as number,
    criticalTemp: t.critical_temp as number,
  }));

// --- Fluid warnings (deduplicated by OEM spec) ---
export const fluidWarnings = (() => {
  const out: any[] = [];
  const seen = new Set<string>();

  for (const brand of (vehicleData as any).brands) {
    for (const model of brand.models) {
      for (const v of model.variants) {
        if (/MT/.test(v.gearbox_type)) continue;
        const spec = specsMap.get(v.id);
        const tf = spec?.transmission_fluid;
        if (!tf?.NEVER_use?.length) continue;
        const key = `${brand.id}-${tf.type}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          brand: brand.name,
          gearboxType: v.gearbox_type,
          fluidType: tf.type,
          correct: tf.oem_spec,
          neverUse: tf.NEVER_use,
        });
      }
    }
  }
  return out;
})();

// --- Transmission profiles grouped by type ---
export const transmissionsByType = (() => {
  const grouped: Record<string, any[]> = {};

  for (const t of (transmissionData as any).transmissions) {
    if (t.type === 'manual') continue;
    const label = t.type.toUpperCase();
    if (!grouped[label]) grouped[label] = [];

    const cars: string[] = [];
    if (t.used_by_variants) {
      for (const vid of t.used_by_variants) {
        for (const brand of (vehicleData as any).brands) {
          for (const model of brand.models) {
            for (const v of model.variants) {
              if (v.id === vid) {
                const name = `${brand.name} ${model.name}`;
                if (!cars.includes(name)) cars.push(name);
              }
            }
          }
        }
      }
    }

    grouped[label].push({
      id: t.id,
      family: t.family,
      manufacturer: t.manufacturer,
      cars: cars.slice(0, 6),
    });
  }
  return grouped;
})();

// --- Pricing (aggregated from transmission issues) ---
export const pricingData = transmissionIssues
  .filter((i: any) => i.repair_cost_myr[1] > 0)
  .map((i: any) => ({
    label: i.title,
    min: i.repair_cost_myr[0] as number,
    max: i.repair_cost_myr[1] as number,
  }))
  .sort((a: any, b: any) => a.min - b.min);

// --- Symptom categories + issue mapping ---
export const symptomCategories = [
  { id: 'tersentak', label: 'Gear tersentak', keywords: ['judder', 'shudder', 'upshift', 'shift quality'] },
  { id: 'rpm', label: 'RPM naik, kereta lambat', keywords: ['belt', 'ratio', 'revs'] },
  { id: 'tak-masuk', label: 'Gear tak masuk', keywords: ['solenoid', 'limp'] },
  { id: 'bergetar', label: 'Kereta bergetar', keywords: ['torque converter', 'vibrat', 'shudder', 'bearing'] },
  { id: 'panas', label: 'Gearbox panas', keywords: ['overheat', 'heat-soak', 'cooler'] },
  { id: 'bunyi', label: 'Bunyi bising', keywords: ['whine', 'noise', 'bearing', 'buzz'] },
  { id: 'slip', label: 'Gear slip / gelincir', keywords: ['slip', 'belt', 'clutch wear', 'burnout', 'glazing'] },
  { id: 'kasar', label: 'Gear kasar / berat', keywords: ['harsh', 'clunky', 'shift quality', 'jerky', 'sluggish'] },
];

export const symptomIssueMap: Record<string, any[]> = Object.fromEntries(
  symptomCategories.map((cat) => [
    cat.id,
    transmissionIssues
      .filter((issue: any) => {
        const blob = `${issue.id} ${issue.title} ${issue.root_cause || ''} ${issue.consumer_explanation || ''}`.toLowerCase();
        return cat.keywords.some((kw) => new RegExp('\\b' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(blob));
      })
      .map((i: any) => ({
        id: i.id,
        title: i.title,
        explanation: i.consumer_explanation,
        costRange: i.repair_cost_myr,
        severity: i.severity,
      })),
  ])
);

// --- Ticker facts ---
export const tickerFacts = [
  `${stats.variants} varian kereta dalam database`,
  `${stats.profiles} profil transmisi didokumentasikan`,
  `${stats.issues} masalah dianalisis`,
  'Tukar CVT fluid setiap 40,000 km',
  'Jangan guna ATF dalam gearbox CVT',
  'Suhu CVT normal di KL: 80–110°C',
  'Honda CVT: HCF-2 sahaja',
  'Nissan CVT: NS-3 sahaja',
];

// ============================================================
// INNER PAGE DATA
// ============================================================

// --- Vehicle page data: getModelData(brandId, modelName) ---
function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function getVehiclePages() {
  const pages: any[] = [];
  for (const brand of (vehicleData as any).brands) {
    for (const model of brand.models) {
      const autoVariants = model.variants.filter((v: any) => !/MT/.test(v.gearbox_type));
      if (autoVariants.length === 0) continue;

      const modelSlug = slugify(model.name);
      const variants = autoVariants.map((v: any) => {
        const spec = specsMap.get(v.id);
        const transProfile = transmissionMap.get(v.transmission_profile_id);
        const issues = (v.known_issue_ids || [])
          .map((kid: string) => issuesMap.get(kid))
          .filter(Boolean);
        const gearboxIssues = issues.filter((i: any) => i.category === 'transmission_gearbox');
        const otherIssues = issues.filter((i: any) => i.category !== 'transmission_gearbox');

        return {
          id: v.id,
          label: v.label,
          gearboxType: v.gearbox_type,
          gearboxFamily: v.gearbox_family,
          yearFrom: v.year_from,
          yearTo: v.year_to,
          fluid: spec?.transmission_fluid?.oem_spec || '—',
          fluidType: spec?.transmission_fluid?.type || '—',
          neverUse: spec?.transmission_fluid?.NEVER_use || [],
          changeInterval: spec?.transmission_fluid?.change_interval_km,
          fluidCapacity: spec?.transmission_fluid?.capacity_liters,
          tempRange: transProfile?.pid_baselines?.transmission_fluid_temp?.city_traffic_typical,
          concernTemp: transProfile?.concern_temp,
          criticalTemp: transProfile?.critical_temp,
          gearboxIssues: gearboxIssues.map((i: any) => ({
            id: i.id,
            title: i.title,
            explanation: i.consumer_explanation,
            severity: i.severity,
            isFalsePositive: i.is_false_positive_suppression,
            costRange: i.repair_cost_myr || [0, 0],
            action: i.recommended_action,
          })),
          otherIssues: otherIssues.map((i: any) => ({
            id: i.id,
            title: i.title,
            explanation: i.consumer_explanation,
            severity: i.severity,
            isFalsePositive: i.is_false_positive_suppression,
          })),
        };
      });

      pages.push({
        brandId: brand.id,
        brandName: brand.name,
        modelId: model.id,
        modelName: model.name,
        modelSlug,
        slug: `${brand.id}/${modelSlug}`,
        variants,
      });
    }
  }
  return pages;
}

// --- Brand hub pages ---
export function getBrandPages() {
  return (vehicleData as any).brands
    .filter((b: any) => b.models.some((m: any) => m.variants.some((v: any) => !/MT/.test(v.gearbox_type))))
    .map((brand: any) => ({
      brandId: brand.id,
      brandName: brand.name,
      models: brand.models
        .filter((m: any) => m.variants.some((v: any) => !/MT/.test(v.gearbox_type)))
        .map((m: any) => ({
          name: m.name,
          slug: slugify(m.name),
          variantCount: m.variants.filter((v: any) => !/MT/.test(v.gearbox_type)).length,
        })),
    }));
}

// --- Symptom pages ---
export const symptomPages = [
  { slug: 'gear-tersentak', title: 'Gear Tersentak', description: 'Gear kereta anda tersentak atau jerking semasa tukar gear? Ini punca biasa dan cara baiki.', keywords: ['judder', 'shudder', 'upshift', 'shift quality'], faq: [{ q: 'Kenapa gear kereta saya tersentak?', a: 'Gear tersentak biasanya disebabkan oleh valve body yang rosak, solenoid shift yang haus, atau minyak gearbox yang sudah kotor. Ini menghalang gear daripada tukar dengan lancar.' }, { q: 'Berapa kos baiki gear tersentak?', a: 'Bergantung kepada punca. Tukar minyak gearbox RM 150–500, repair valve body RM 800–2,500, overhaul RM 2,500–8,000.' }, { q: 'Bolehkah saya terus bawa kereta kalau gear tersentak?', a: 'Boleh untuk jarak pendek, tetapi jangan abaikan. Gear tersentak yang berterusan boleh merosakkan komponen lain dalam gearbox dan menyebabkan kos repair yang lebih tinggi.' }] },
  { slug: 'gear-tak-masuk', title: 'Gear Tak Masuk', description: 'Gear kereta tak boleh masuk atau susah nak engage? Ketahui punca dan penyelesaian.', keywords: ['solenoid', 'limp'], faq: [{ q: 'Kenapa gear kereta saya tak masuk?', a: 'Punca biasa termasuk solenoid shift yang rosak, paras minyak gearbox rendah, atau gearbox masuk limp mode (mod perlindungan). Diagnosis OBD diperlukan untuk kenal pasti punca tepat.' }, { q: 'Apa itu limp mode gearbox?', a: 'Limp mode adalah mod perlindungan di mana komputer kereta menghadkan gearbox kepada satu gear sahaja (biasanya gear 3) untuk mengelakkan kerosakan lebih teruk. Ini berlaku apabila sensor mengesan masalah serius.' }] },
  { slug: 'gear-slip', title: 'Gear Slip / Gelincir', description: 'Gear kereta terasa slip atau gelincir? Ini mungkin tanda gearbox anda perlukan perhatian.', keywords: ['slip', 'belt', 'clutch wear', 'burnout', 'glazing'], faq: [{ q: 'Apa tanda gear slip?', a: 'RPM naik tetapi kereta tidak memecut, gear tukar sendiri tanpa sebab, atau terasa seperti kereta kehilangan kuasa seketika semasa memandu.' }, { q: 'Adakah gear slip berbahaya?', a: 'Ya, gear slip boleh menyebabkan gearbox overheat dan kerosakan total jika dibiarkan. Sebaik sahaja terasa gear slip, dapatkan diagnosis segera.' }] },
  { slug: 'gear-kasar', title: 'Gear Kasar / Keras', description: 'Gear kereta kasar atau keras bila tukar? Ini masalah biasa dan cara fix.', keywords: ['harsh', 'clunky', 'shift quality', 'jerky', 'sluggish'], faq: [{ q: 'Kenapa gear kereta saya kasar?', a: 'Gear kasar biasanya disebabkan oleh minyak gearbox yang sudah kotor atau rendah, solenoid yang haus, atau masalah pada valve body. Calibration TCM yang tidak betul juga boleh menyebabkan gear kasar.' }, { q: 'Tukar minyak gearbox boleh selesaikan gear kasar?', a: 'Dalam banyak kes, ya. Minyak gearbox yang bersih membantu lancarkan tukar gear. Tetapi jika masalah pada komponen mekanikal, tukar minyak sahaja tidak mencukupi.' }] },
  { slug: 'rpm-naik-kereta-lambat', title: 'RPM Naik Kereta Lambat', description: 'RPM naik tapi kereta lambat? Ini tanda gearbox mungkin bermasalah.', keywords: ['belt', 'ratio', 'revs'], faq: [{ q: 'Kenapa RPM naik tapi kereta lambat?', a: 'Ini biasanya tanda gear slip — gearbox tidak memindahkan kuasa enjin ke roda dengan berkesan. Untuk CVT, belt mungkin haus. Untuk AT, clutch pack mungkin perlu diganti.' }, { q: 'Adakah ini masalah enjin atau gearbox?', a: 'Kebanyakan kes RPM naik tanpa pecutan adalah masalah gearbox, bukan enjin. Diagnosis OBD boleh mengesahkan dengan melihat RPM input vs output gearbox.' }] },
  { slug: 'gear-bunyi', title: 'Gear Bunyi Bising', description: 'Gearbox kereta bunyi bising, whining atau berdengung? Ketahui punca di sini.', keywords: ['whine', 'noise', 'bearing', 'buzz'], faq: [{ q: 'Kenapa gearbox kereta saya bunyi?', a: 'Bunyi whining biasanya dari bearing yang haus atau pump yang bermasalah. Bunyi clunking semasa tukar gear mungkin dari planetary gear set. Bunyi buzzing mungkin dari torque converter.' }, { q: 'Adakah bunyi gearbox tanda kerosakan serius?', a: 'Tidak semestinya, tetapi jangan abaikan. Bunyi gearbox yang baru muncul biasanya menunjukkan komponen yang mula haus. Lebih awal ditangani, lebih murah kos repair.' }] },
  { slug: 'kereta-bergetar', title: 'Kereta Bergetar', description: 'Kereta bergetar waktu pecut atau tukar gear? Ini masalah gearbox yang biasa.', keywords: ['torque converter', 'vibrat', 'shudder', 'bearing'], faq: [{ q: 'Kenapa kereta saya bergetar pada 40-60 km/j?', a: 'Getaran pada kelajuan 40–60 km/j biasanya disebabkan oleh lockup clutch torque converter yang haus. Ini sangat biasa pada Perodua Myvi, Alza, Bezza, dan Axia dengan gearbox 4AT.' }, { q: 'Berapa kos tukar torque converter?', a: 'Harga tukar torque converter biasanya RM 1,500–3,000 termasuk alat ganti dan kos pemasangan.' }] },
  { slug: 'minyak-gear-bocor', title: 'Minyak Gear Bocor', description: 'Minyak gearbox bocor? Jangan abaikan — ini boleh rosakkan gearbox anda.', keywords: ['leak', 'seal', 'gasket'], faq: [{ q: 'Apa tanda minyak gearbox bocor?', a: 'Tompok minyak merah/coklat di bawah kereta (biasanya di tengah atau belakang enjin), paras minyak gearbox yang semakin rendah, atau bau minyak hangit.' }, { q: 'Adakah minyak gear bocor berbahaya?', a: 'Ya. Minyak gearbox rendah menyebabkan gearbox overheat, gear tersentak, dan akhirnya kerosakan total. Bocor kecil boleh dibaiki dengan tukar seal (RM 200–500).' }] },
  { slug: 'gear-reverse-tersentak', title: 'Gear Reverse Tersentak', description: 'Gear reverse tersentak atau bunyi? Ketahui punca dan kos baiki.', keywords: ['reverse', 'engage'], faq: [{ q: 'Kenapa gear reverse kereta saya tersentak?', a: 'Gear reverse tersentak biasanya disebabkan oleh reverse clutch yang haus atau valve body yang bermasalah. Minyak gearbox yang kotor juga boleh menyebabkan engage reverse yang kasar.' }, { q: 'Berapa kos baiki gear reverse yang tersentak?', a: 'Jika punca adalah minyak kotor, tukar minyak RM 150–500 mungkin cukup. Jika reverse clutch rosak, overhaul diperlukan (RM 2,500–8,000).' }] },
  { slug: 'kereta-tak-boleh-jalan', title: 'Kereta Tak Boleh Jalan', description: 'Kereta langsung tak boleh jalan? Ini mungkin gearbox failure total.', keywords: ['total', 'stuck', 'protection', 'burnout'], faq: [{ q: 'Kenapa kereta saya tak boleh jalan langsung?', a: 'Kereta tak boleh jalan boleh disebabkan oleh gearbox failure total, torque converter rosak, atau masalah pada shaft. Diagnosis diperlukan untuk kenal pasti punca sebenar.' }, { q: 'Bolehkah gearbox yang failure total dibaiki?', a: 'Bergantung kepada tahap kerosakan. Sesetengah kes boleh di-overhaul (RM 2,500–8,000). Jika kerosakan terlalu teruk, gearbox perlu ditukar (RM 3,000–12,000).' }] },
];

export function getSymptomData(slug: string) {
  const page = symptomPages.find((p) => p.slug === slug);
  const keywords = page?.keywords || [slug.replace(/-/g, ' ')];

  const issues = (issuesData as any).issues
    .filter((i: any) => i.category === 'transmission_gearbox' && !i.is_false_positive_suppression)
    .filter((i: any) => {
      const blob = `${i.id} ${i.title} ${i.root_cause || ''} ${i.consumer_explanation || ''}`.toLowerCase();
      return keywords.some((kw: string) => new RegExp('\\b' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(blob));
    })
    .map((i: any) => {
      const carNames: string[] = [];
      for (const vid of (i.applies_to?.variant_ids || [])) {
        for (const brand of (vehicleData as any).brands) {
          for (const model of brand.models) {
            for (const v of model.variants) {
              if (v.id === vid) {
                const n = `${brand.name} ${model.name}`;
                if (!carNames.includes(n)) carNames.push(n);
              }
            }
          }
        }
      }
      return {
        id: i.id,
        title: i.title,
        explanation: i.consumer_explanation,
        severity: i.severity,
        costRange: i.repair_cost_myr || [0, 0],
        action: i.recommended_action,
        cars: carNames,
      };
    });

  return issues;
}

// --- Transmission type pages ---
export function getTransmissionTypePages() {
  const types = [
    { slug: 'cvt', title: 'CVT (Continuously Variable Transmission)', filter: 'cvt' },
    { slug: 'automatic-4at', title: '4-Speed Automatic (4AT)', filter: 'at', gears: [4] },
    { slug: 'dct-dual-clutch', title: 'DCT Dual-Clutch Transmission', filter: 'dct' },
    { slug: '6at-8at', title: '6AT / 8AT Multi-Speed Automatic', filter: 'at', gears: [6, 8] },
  ];

  return types.map((type) => {
    const profiles = (transmissionData as any).transmissions.filter((t: any) => {
      if (t.type !== type.filter) return false;
      if (type.gears && !type.gears.includes(t.gear_count)) return false;
      return true;
    });

    const cars: { brand: string; model: string; variant: string; gearboxFamily: string }[] = [];
    for (const p of profiles) {
      for (const vid of (p.used_by_variants || [])) {
        for (const brand of (vehicleData as any).brands) {
          for (const model of brand.models) {
            for (const v of model.variants) {
              if (v.id === vid) {
                cars.push({
                  brand: brand.name,
                  model: model.name,
                  variant: v.label,
                  gearboxFamily: v.gearbox_family,
                });
              }
            }
          }
        }
      }
    }

    const issues = (issuesData as any).issues
      .filter((i: any) => i.category === 'transmission_gearbox')
      .filter((i: any) => {
        return (i.applies_to?.variant_ids || []).some((vid: string) =>
          profiles.some((p: any) => (p.used_by_variants || []).includes(vid))
        );
      })
      .map((i: any) => ({
        id: i.id,
        title: i.title,
        explanation: i.consumer_explanation,
        severity: i.severity,
        isFalsePositive: i.is_false_positive_suppression,
        costRange: i.repair_cost_myr || [0, 0],
      }));

    const fluidSpecs = profiles.map((p: any) => ({
      family: p.family,
      fluid: p.fluid_type,
      capacity: p.fluid_capacity_liters,
      interval: p.fluid_change_interval_km,
    }));

    const temps = profiles
      .filter((p: any) => p.pid_baselines?.transmission_fluid_temp?.city_traffic_typical)
      .map((p: any) => ({
        family: p.family,
        cityTraffic: p.pid_baselines.transmission_fluid_temp.city_traffic_typical,
        concernTemp: p.concern_temp,
      }));

    return {
      ...type,
      profiles: profiles.map((p: any) => ({ id: p.id, family: p.family, manufacturer: p.manufacturer })),
      cars,
      issues,
      fluidSpecs,
      temps,
    };
  });
}

// --- Testimonials ---
export const testimonials = [
  { name: 'Ahmad R.', car: 'Perodua Myvi 1.5 CVT 2019', area: 'Shah Alam', text: 'Gearbox Myvi saya tersentak teruk, siap masuk limp mode. OneX overhaul dalam 4 hari — sekarang lancar macam baru. Harga pun berpatutan.', rating: 5 },
  { name: 'Siti N.', car: 'Honda City 1.5 CVT 2020', area: 'Petaling Jaya', text: 'CVT City saya judder teruk waktu pagi. Dah hantar 2 bengkel lain tak settle. OneX diagnose valve body — terus okay lepas repair.', rating: 5 },
  { name: 'Razman K.', car: 'Proton X50 1.5T DCT 2021', area: 'Subang Jaya', text: 'X50 saya jerking low speed. OneX explain yang mana normal, mana yang kena repair. Sangat telus dan jujur. Recommended.', rating: 5 },
  { name: 'Farah A.', car: 'Toyota Vios 1.5 CVT 2018', area: 'Klang', text: 'Minyak CVT Vios saya dah hitam, gear kasar. Lepas tukar minyak di OneX, terus lancar balik. Diorang guna fluid yang betul je.', rating: 5 },
  { name: 'Hakim Z.', car: 'Perodua Alza 1.5 4AT 2015', area: 'Puchong', text: 'Alza bergetar 40-60 km/j. OneX kata torque converter — tukar dalam 2 hari. Harga fair, siap bagi waranti. Tak menyesal.', rating: 5 },
  { name: 'Nurul H.', car: 'Proton Saga 1.3 CVT 2022', area: 'Cyberjaya', text: 'Saga CVT saya bunyi whining. Diagnostic dekat OneX cuma RM80, diorang explain dengan detail. Lepas repair, senyap balik.', rating: 5 },
  { name: 'Kelvin T.', car: 'Nissan Almera 1.0T CVT 2021', area: 'Ampang', text: 'CVT Almera terasa slip naik bukit. OneX check, rupanya belt dah haus. Overhaul siap dalam 5 hari. Sekarang naik Genting pun okay.', rating: 5 },
  { name: 'Aisyah M.', car: 'Perodua Bezza 1.3 CVT 2020', area: 'Cheras', text: 'Bezza saya gear tak masuk D. OneX diagnose solenoid rosak, repair dalam sehari. Cepat dan profesional.', rating: 5 },
];

// --- Vehicle FAQ data (for FAQPage schema on vehicle pages) ---
export function getVehicleFaq(brandName: string, modelName: string, variants: any[]) {
  const mainVariant = variants[0];
  const hasMultipleTypes = new Set(variants.map((v: any) => v.gearboxType)).size > 1;
  const faq: { q: string; a: string }[] = [];

  faq.push({
    q: `Gearbox ${brandName} ${modelName} guna minyak apa?`,
    a: `${brandName} ${modelName} guna ${mainVariant.fluid}. ${mainVariant.neverUse?.length ? `JANGAN guna ${mainVariant.neverUse[0]} — boleh rosakkan gearbox.` : ''}`,
  });
  faq.push({
    q: `Berapa kos overhaul gearbox ${modelName}?`,
    a: `Kos overhaul gearbox ${modelName} bergantung kepada masalah: repair valve body/solenoid RM 800–2,500, overhaul penuh RM 2,500–8,000. Hubungi kami untuk quotation tepat.`,
  });
  faq.push({
    q: `Apa tanda gearbox ${modelName} rosak?`,
    a: `Tanda biasa termasuk gear tersentak, RPM naik tapi kereta lambat, bunyi bising dari gearbox, gear slip, atau minyak gearbox bocor. Dapatkan diagnostic awal untuk elak kerosakan lebih teruk.`,
  });
  if (mainVariant.changeInterval) {
    faq.push({
      q: `Bila perlu tukar minyak gearbox ${modelName}?`,
      a: `Tukar minyak gearbox ${modelName} setiap ${mainVariant.changeInterval?.toLocaleString()} km. Guna fluid yang betul — ${mainVariant.fluid}.`,
    });
  }
  return faq;
}

// --- Pricing pages data ---
export function getPricingPages() {
  const brandPrices: any[] = [];
  for (const brand of (vehicleData as any).brands) {
    const rows: any[] = [];
    for (const model of brand.models) {
      for (const v of model.variants) {
        if (/MT/.test(v.gearbox_type)) continue;
        const issues = (v.known_issue_ids || []).map((kid: string) => issuesMap.get(kid)).filter((i: any) => i && i.category === 'transmission_gearbox');
        for (const issue of issues) {
          rows.push({
            model: model.name,
            variant: v.label,
            gearboxType: v.gearbox_type,
            gearboxFamily: v.gearbox_family,
            problem: issue.title,
            min: issue.repair_cost_myr?.[0] || 0,
            max: issue.repair_cost_myr?.[1] || 0,
          });
        }
        if (issues.length === 0) {
          rows.push({
            model: model.name,
            variant: v.label,
            gearboxType: v.gearbox_type,
            gearboxFamily: v.gearbox_family,
            problem: 'Servis am / tukar minyak',
            min: 150,
            max: 500,
          });
        }
      }
    }
    if (rows.length > 0) {
      brandPrices.push({ brandId: brand.id, brandName: brand.name, rows });
    }
  }
  return brandPrices;
}

// --- Guide / Panduan pages ---
export const guidePages = [
  {
    slug: 'tanda-gearbox-rosak',
    title: 'Tanda-Tanda Gearbox Kereta Rosak',
    description: 'Ketahui 10 tanda awal gearbox kereta anda bermasalah. Jangan tunggu sampai rosak teruk — kenal pasti simptom awal dan jimat kos repair.',
    content: `Gearbox adalah antara komponen paling mahal dalam kereta anda. Kos repair boleh mencecah ribuan ringgit jika dibiarkan rosak teruk. Berita baiknya — gearbox jarang rosak secara tiba-tiba. Ia akan memberikan tanda-tanda amaran awal yang boleh anda perasan jika anda tahu apa yang perlu diperhatikan.\n\nBerikut adalah 10 tanda utama gearbox kereta anda mungkin bermasalah:`,
    sections: [
      { heading: '1. Gear Tersentak Semasa Tukar', text: 'Jika anda merasakan hentakan atau "jerking" semasa kereta tukar gear — terutamanya dari gear 1 ke 2, atau 2 ke 3 — ini tanda valve body atau solenoid shift mungkin bermasalah. Dalam kes CVT, ia mungkin menunjukkan masalah pada valve body atau belt yang mula haus.' },
      { heading: '2. RPM Naik Tapi Kereta Lambat', text: 'Apabila anda pijak minyak dan RPM naik tinggi tetapi kereta tidak memecut dengan sewajarnya, ini tanda gear slip. Untuk CVT, belt mungkin haus dan tidak dapat menghantar kuasa dengan berkesan. Untuk AT biasa, clutch pack mungkin perlu diganti.' },
      { heading: '3. Bunyi Bising dari Gearbox', text: 'Bunyi whining, buzzing, atau clunking yang baru muncul dari bahagian bawah kereta biasanya menunjukkan komponen dalam gearbox yang mula haus. Bunyi whining sering berkaitan dengan bearing atau pump gearbox.' },
      { heading: '4. Minyak Gearbox Bocor', text: 'Tompok minyak merah atau coklat di bawah kereta anda adalah tanda minyak gearbox bocor. Ini biasanya disebabkan oleh seal atau gasket yang haus. Minyak gearbox rendah boleh menyebabkan overheating dan kerosakan serius.' },
      { heading: '5. Gear Lambat Masuk atau Tak Masuk', text: 'Jika anda perasan kelewatan antara menekan pedal gas dan kereta mula bergerak, atau gear langsung tak masuk — ini mungkin masalah solenoid, fluid rendah, atau gearbox masuk limp mode.' },
      { heading: '6. Kereta Bergetar pada Kelajuan Tertentu', text: 'Getaran yang terasa pada kelajuan 40-60 km/j sering disebabkan oleh lockup clutch torque converter yang haus. Ini sangat biasa pada Perodua Myvi, Alza, Bezza, dan Axia dengan gearbox 4AT.' },
      { heading: '7. Lampu Check Engine / Amaran Menyala', text: 'Lampu check engine yang menyala bersama masalah gearbox menunjukkan komputer kereta telah mengesan fault code berkaitan transmisi. Jangan abaikan — dapatkan diagnosis OBD-II segera.' },
      { heading: '8. Bau Hangit dari Gearbox', text: 'Bau minyak terbakar dari bahagian bawah kereta boleh bermakna minyak gearbox sudah tercemar atau gearbox overheating. Ini perlukan perhatian segera kerana overheating boleh merosakkan komponen dalaman.' },
      { heading: '9. Gear Reverse Bermasalah', text: 'Jika gear reverse tersentak, lambat engage, atau langsung tak masuk — ini biasanya menunjukkan masalah pada reverse clutch atau valve body.' },
      { heading: '10. Getaran Semasa Cold Start', text: 'Untuk kereta CVT, getaran ringan dalam 1-2 minit pertama selepas start enjin waktu pagi mungkin normal. Tetapi jika getaran berterusan lebih dari 5 minit, ia mungkin tanda masalah pada CVT belt atau valve body.' },
    ],
    closing: 'Jika kereta anda menunjukkan mana-mana tanda di atas, jangan tunggu sehingga masalah menjadi lebih teruk. Dapatkan diagnosis awal — ia jauh lebih murah daripada repair yang terlambat.',
    faq: [
      { q: 'Berapa lama gearbox kereta boleh tahan?', a: 'Dengan penyelenggaraan yang betul, gearbox CVT boleh tahan 150,000-200,000 km, manakala AT 4-speed boleh tahan lebih lama. Kunci utama ialah tukar minyak gearbox secara berkala.' },
      { q: 'Adakah tanda-tanda ini bermakna gearbox perlu ditukar?', a: 'Tidak semestinya. Kebanyakan masalah gearbox boleh dibaiki tanpa perlu tukar unit — contohnya repair valve body, tukar solenoid, atau tukar minyak. Hanya kes kerosakan teruk yang memerlukan tukar gearbox.' },
      { q: 'Bolehkah saya terus bawa kereta jika ada tanda gearbox rosak?', a: 'Untuk jarak pendek dan masalah ringan (seperti gear sedikit kasar), biasanya boleh. Tetapi jangan abaikan — masalah kecil boleh menjadi besar jika dibiarkan.' },
    ],
  },
  {
    slug: 'cara-jaga-gearbox',
    title: 'Cara Jaga Gearbox Supaya Tahan Lama',
    description: 'Panduan lengkap penjagaan gearbox kereta di Malaysia. 7 tips untuk pastikan gearbox CVT, AT, dan DCT anda tahan lama dalam cuaca panas Malaysia.',
    content: `Gearbox kereta anda bekerja keras setiap hari — terutamanya dalam keadaan trafik bandar Malaysia yang penuh dengan stop-and-go. Cuaca panas tropika juga menambah tekanan pada gearbox. Tetapi dengan penjagaan yang betul, gearbox anda boleh tahan bertahun-tahun tanpa masalah besar.`,
    sections: [
      { heading: '1. Tukar Minyak Gearbox Mengikut Jadual', text: 'Ini adalah langkah paling penting. Minyak gearbox CVT perlu ditukar setiap 40,000 km, AT setiap 60,000 km. Di Malaysia, dengan cuaca panas dan trafik jam yang teruk, kami mengesyorkan tukar lebih awal — setiap 30,000-40,000 km untuk CVT.' },
      { heading: '2. Guna Minyak Gearbox Yang Betul', text: 'JANGAN guna minyak gearbox yang salah. Honda CVT mesti guna HCF-2, Nissan CVT mesti guna NS-3, Perodua CVT mesti guna Toyota CVT Fluid FE. Guna fluid yang salah boleh rosakkan gearbox dalam masa beberapa minggu.' },
      { heading: '3. Panaskan Kereta Sebelum Berjalan', text: 'Biarkan enjin idle selama 30-60 saat sebelum mula memandu, terutamanya waktu pagi. Ini memberi masa minyak gearbox untuk beredar dan melincirkan komponen dalaman sebelum dibebankan.' },
      { heading: '4. Berhenti Sepenuhnya Sebelum Tukar ke Reverse', text: 'Jangan tukar dari D ke R atau sebaliknya semasa kereta masih bergerak. Ini meletakkan tekanan besar pada clutch pack dan valve body. Pastikan kereta berhenti sepenuhnya.' },
      { heading: '5. Elakkan Neutral Coasting', text: 'Jangan letak gear pada N semasa kereta bergerak (neutral coasting). Ini memutuskan aliran fluid ke komponen gearbox, menyebabkan ia berputar tanpa pelinciran yang mencukupi.' },
      { heading: '6. Jangan Bebankan Gearbox Secara Berlebihan', text: 'Elakkan memandu dengan beban berlebihan secara berterusan. Jika anda sering bawa muatan berat atau tow, pertimbangkan untuk tukar minyak gearbox lebih kerap. Naik bukit panjang pun boleh panaskan gearbox.' },
      { heading: '7. Perhatikan Tanda-Tanda Awal', text: 'Jika gear mula terasa sedikit kasar, jangan abaikan. Check minyak gearbox — jika hitam atau berbau hangit, tukar segera. Diagnosis awal jauh lebih murah daripada overhaul.' },
    ],
    closing: 'Penjagaan gearbox tidaklah rumit — kuncinya ialah minyak gearbox yang betul, pada masa yang betul. Ini sahaja sudah boleh mengelakkan 80% masalah gearbox.',
    faq: [
      { q: 'Berapa kerap perlu servis gearbox?', a: 'Tukar minyak gearbox setiap 40,000 km (CVT) atau 60,000 km (AT). Di Malaysia dengan cuaca panas, kami sarankan 30,000-40,000 km untuk CVT.' },
      { q: 'Adakah gearbox CVT lebih cepat rosak?', a: 'Tidak semestinya. CVT yang dijaga dengan baik boleh tahan 150,000+ km. Kunci utama ialah guna fluid yang betul dan tukar mengikut jadual.' },
      { q: 'Cuaca panas Malaysia punya kesan kat gearbox?', a: 'Ya. Suhu ambien 28-38°C bermakna gearbox sentiasa beroperasi pada suhu yang lebih tinggi. Fluid degradation lebih cepat. Sebab itu tukar minyak perlu lebih kerap.' },
    ],
  },
  {
    slug: 'beza-cvt-dan-at',
    title: 'Beza CVT dan AT — Mana Satu Lagi Tahan?',
    description: 'Perbezaan antara gearbox CVT dan AT (automatik konvensional). Kelebihan, kelemahan, kos repair, dan mana yang lebih sesuai untuk pemanduan di Malaysia.',
    content: `Ramai pemilik kereta keliru antara CVT dan AT. Keduanya adalah gearbox automatik, tetapi cara ia berfungsi sangat berbeza — dan ini mempengaruhi prestasi, kos penyelenggaraan, dan ketahanan jangka panjang.`,
    sections: [
      { heading: 'Apa Itu AT (Automatic Transmission)?', text: 'AT atau automatic transmission konvensional menggunakan set gear planet (planetary gear set) dan torque converter untuk menukar gear. Ia mempunyai bilangan gear yang tetap — contohnya 4-speed, 6-speed, atau 8-speed. Anda akan terasa "tukar gear" semasa memandu kerana gear bertukar dari satu ke satu.' },
      { heading: 'Apa Itu CVT (Continuously Variable Transmission)?', text: 'CVT menggunakan dua pulley dan belt (atau chain) untuk menukar nisbah gear secara berterusan — tanpa "gear" yang tetap. Ia boleh mencari nisbah yang paling efisien pada setiap kelajuan, menjadikan pemanduan lebih lancar dan jimat minyak.' },
      { heading: 'Kereta Mana Guna Apa di Malaysia?', text: 'Kebanyakan kereta Perodua baru (Myvi, Bezza, Axia, Ativa) guna CVT. Perodua lama guna 4AT. Proton Saga CVT, X50/X70/S70 guna DCT. Honda City/Civic/HR-V guna CVT. Toyota Vios baru guna CVT, lama guna 4AT.' },
      { heading: 'Mana Lebih Jimat Minyak?', text: 'CVT menang dari segi jimat minyak kerana ia boleh kekalkan enjin pada RPM paling efisien. Perbezaan boleh mencecah 10-15% berbanding AT konvensional.' },
      { heading: 'Mana Lebih Tahan Lama?', text: 'AT konvensional (terutamanya 4-speed) secara umumnya lebih tahan lama kerana reka bentuk yang lebih ringkas. CVT memerlukan penjagaan minyak yang lebih ketat — guna fluid yang salah boleh rosakkan CVT dalam masa singkat.' },
      { heading: 'Kos Repair — CVT vs AT', text: 'Repair CVT biasanya lebih mahal: overhaul CVT RM 3,000–8,000 vs overhaul 4AT RM 2,500–5,000. Belt CVT yang perlu ditukar sahaja sudah RM 3,000–7,000. Tetapi AT 4-speed pula ada masalah torque converter (RM 1,500–3,000).' },
      { heading: 'Kesimpulan: Mana Lebih Baik?', text: 'Tiada jawapan mutlak. CVT lebih jimat minyak dan lancar, tetapi perlukan penjagaan lebih teliti. AT lebih tahan lasak tetapi kurang efisien. Yang penting — jaga minyak gearbox anda tanpa mengira jenis.' },
    ],
    closing: 'Kedua-dua CVT dan AT boleh tahan lama jika dijaga dengan betul. Kunci utama: tukar minyak gearbox mengikut jadual dengan fluid yang betul.',
    faq: [
      { q: 'CVT atau AT, mana lebih mahal nak repair?', a: 'Secara umum, CVT lebih mahal untuk repair besar (overhaul RM 3,000-8,000) berbanding AT 4-speed (RM 2,500-5,000). Tetapi kos penyelenggaraan rutin (tukar minyak) hampir sama.' },
      { q: 'Kenapa CVT terasa lain dari AT biasa?', a: 'CVT tidak mempunyai "gear" tetap, jadi tiada hentakan tukar gear. Enjin akan kekal pada RPM tertentu dan kereta memecut secara linear — ramai orang rasa "pelik" pada mulanya, tapi ini normal.' },
      { q: 'Bolehkah CVT di-convert ke AT?', a: 'Tidak praktikal dan sangat mahal. Setiap kereta direka khas untuk jenis gearbox tertentu. Lebih baik jaga CVT anda dengan betul.' },
    ],
  },
  {
    slug: 'bila-tukar-minyak-gearbox',
    title: 'Bila Perlu Tukar Minyak Gearbox?',
    description: 'Jadual tukar minyak gearbox untuk semua jenis kereta di Malaysia. CVT, AT, DCT — bila perlu tukar dan apa tanda minyak gearbox dah perlu ditukar.',
    content: `Minyak gearbox adalah nyawa gearbox kereta anda. Ia berfungsi sebagai pelincir, penyejuk, dan medium hidraulik — tanpa minyak yang bersih dan mencukupi, gearbox anda tidak boleh berfungsi dengan betul.`,
    sections: [
      { heading: 'Jadual Tukar Minyak Mengikut Jenis Gearbox', text: 'CVT: Setiap 40,000 km (atau 30,000 km di Malaysia kerana cuaca panas). AT 4-speed: Setiap 60,000 km. DCT (basah): Setiap 40,000–60,000 km. DCT (kering): Tidak perlu tukar fluid, tetapi clutch perlu diperiksa. AT 6/8-speed: Setiap 60,000–80,000 km.' },
      { heading: 'Tanda Minyak Gearbox Perlu Ditukar', text: 'Warna minyak: Baru — merah/merah jambu. Kotor — coklat gelap/hitam. Bau: Minyak baru tiada bau kuat. Minyak lama berbau hangit. Prestasi gear: Jika gear mula kasar atau tersentak, minyak mungkin sudah perlu ditukar.' },
      { heading: 'Jenis Fluid Mengikut Jenama', text: 'Perodua CVT: Toyota CVT Fluid FE. Honda CVT: Honda HCF-2 sahaja. Nissan CVT: Nissan NS-3. Proton X50/X70 DCT: Geely DCT Fluid (wet clutch). Toyota CVT: Toyota CVT Fluid FE. AT konvensional: ATF Dexron III atau IV (semak manual).' },
      { heading: 'Bahaya Guna Minyak Yang Salah', text: 'Ini bukan sekadar nasihat — guna minyak yang salah boleh MEMUSNAHKAN gearbox anda. CVT fluid berbeza sepenuhnya dari ATF. Jika bengkel isi ATF dalam CVT, belt dan pulley boleh rosak dalam beberapa ribu km. Pastikan anda tahu apa fluid yang digunakan.' },
      { heading: 'Kenapa di Malaysia Perlu Tukar Lebih Kerap?', text: 'Cuaca Malaysia (28-38°C sepanjang tahun) bermakna gearbox beroperasi pada suhu baseline yang lebih tinggi. Trafik bandar yang banyak stop-and-go menambah lagi beban haba. Fluid degradasi lebih cepat dalam keadaan ini.' },
    ],
    closing: 'Jangan tunggu sampai gearbox rosak. Tukar minyak gearbox mengikut jadual adalah pelaburan kecil yang boleh jimat ribuan ringgit.',
    faq: [
      { q: 'Berapa harga tukar minyak gearbox?', a: 'RM 150–500 bergantung jenis fluid dan kapasiti. CVT fluid biasanya lebih mahal dari ATF biasa.' },
      { q: 'Boleh saya tukar minyak gearbox sendiri?', a: 'Kami tidak sarankan kecuali anda berpengalaman. Guna fluid yang salah atau paras yang tidak tepat boleh merosakkan gearbox. Lebih selamat hantar ke bengkel yang tahu spec kereta anda.' },
      { q: 'Apa jadi kalau saya tak pernah tukar minyak gearbox?', a: 'Minyak gearbox yang tidak pernah ditukar akan tercemar dengan serpihan logam, kehilangan sifat pelinciran, dan akhirnya menyebabkan kerosakan pada valve body, clutch, dan komponen dalaman lain.' },
    ],
  },
  {
    slug: 'overhaul-vs-tukar-gearbox',
    title: 'Overhaul vs Tukar Gearbox — Mana Lebih Jimat?',
    description: 'Perbandingan kos dan kebaikan overhaul gearbox berbanding tukar gearbox baru/recon. Panduan untuk buat keputusan yang betul.',
    content: `Apabila gearbox anda rosak teruk, anda akan dihadapkan dengan dua pilihan: overhaul (baiki) atau tukar (ganti). Keputusan ini melibatkan ribuan ringgit, jadi penting untuk faham perbezaan sebelum memilih.`,
    sections: [
      { heading: 'Apa Itu Overhaul Gearbox?', text: 'Overhaul bermaksud membuka gearbox sedia ada, memeriksa setiap komponen, dan menggantikan bahagian yang rosak. Komponen yang masih baik dikekalkan. Ini biasanya lebih murah kerana hanya bahagian rosak yang diganti.' },
      { heading: 'Apa Itu Tukar Gearbox?', text: 'Tukar gearbox bermaksud menggantikan keseluruhan unit dengan gearbox lain — sama ada recon (rebuilt) atau baru dari pengeluar. Ini biasanya dipilih apabila kerosakan terlalu meluas untuk di-overhaul.' },
      { heading: 'Perbandingan Kos', text: 'Overhaul: RM 2,500–8,000. Gearbox recon: RM 3,000–8,000. Gearbox baru: RM 8,000–15,000+. Overhaul biasanya lebih murah, TETAPI jika kerosakan melibatkan lebih 70% komponen, overhaul mungkin tidak ekonomikal.' },
      { heading: 'Bila Patut Overhaul?', text: 'Overhaul sesuai apabila: masalah pada komponen tertentu (valve body, solenoid, seal), housing masih baik, gearbox baru pertama kali bermasalah, dan kos overhaul kurang dari 60% harga gearbox recon.' },
      { heading: 'Bila Patut Tukar?', text: 'Tukar gearbox sesuai apabila: housing retak atau rosak teruk, gear set utama rosak, kerosakan melibatkan lebih 70% komponen, gearbox pernah di-overhaul sebelum ini dan masalah berulang, atau kos overhaul melebihi 60% harga unit recon.' },
      { heading: 'Tips: Jangan Tertipu', text: 'Sesetengah bengkel akan terus cadangkan tukar gearbox kerana margin keuntungan lebih tinggi. Sentiasa dapatkan diagnosis yang telus — minta tengok komponen yang rosak. Bengkel yang jujur akan jelaskan kenapa overhaul atau tukar lebih sesuai.' },
    ],
    closing: 'Keputusan antara overhaul dan tukar bergantung pada tahap kerosakan. Sentiasa dapatkan diagnosis profesional sebelum memutuskan.',
    faq: [
      { q: 'Overhaul atau tukar gearbox, mana lebih murah?', a: 'Overhaul biasanya lebih murah (RM 2,500–8,000) berbanding tukar gearbox (RM 3,000–15,000+). Tetapi jika kerosakan terlalu teruk, overhaul mungkin membazir kerana masalah akan berulang.' },
      { q: 'Berapa lama waranti overhaul gearbox?', a: 'Waranti bergantung pada bengkel dan jenis kerja. Kami di OneX Transmission memberikan waranti untuk semua kerja overhaul. Hubungi kami untuk butiran.' },
      { q: 'Gearbox recon boleh dipercayai?', a: 'Ya, jika dari pembekal yang reputable. Gearbox recon yang baik telah dibuka, diperiksa, dan semua bahagian haus diganti. Pastikan ada waranti.' },
    ],
  },
  {
    slug: 'minyak-gearbox-yang-betul',
    title: 'Minyak Gearbox Yang Betul Untuk Kereta Anda',
    description: 'Panduan lengkap jenis minyak gearbox untuk semua kereta di Malaysia. CVT fluid, ATF, DCT fluid — guna yang betul, elakkan yang salah.',
    content: `Minyak gearbox bukan semuanya sama. Setiap jenis gearbox (CVT, AT, DCT) memerlukan fluid yang berbeza, dan guna yang salah boleh memusnahkan gearbox anda. Panduan ini membantu anda tahu minyak yang betul untuk kereta anda.`,
    sections: [
      { heading: 'Jenis-Jenis Minyak Gearbox', text: 'ATF (Automatic Transmission Fluid): Untuk gearbox AT konvensional. Jenis biasa: Dexron III, Dexron VI. CVT Fluid: Khas untuk gearbox CVT. BUKAN ATF. Contoh: Toyota CVT Fluid FE, Honda HCF-2, Nissan NS-3. DCT Fluid: Untuk dual-clutch transmission. Wet clutch DCT berbeza dari dry clutch DCT.' },
      { heading: 'Fluid Mengikut Jenama Kereta di Malaysia', text: 'Perodua (CVT): Toyota CVT Fluid FE — JANGAN guna ATF. Perodua (4AT): ATF Dexron III. Honda (CVT): Honda HCF-2 sahaja — JANGAN guna CVT fluid lain. Nissan (CVT): Nissan NS-3 — JANGAN guna NS-2 atau generic. Toyota (CVT): Toyota CVT Fluid FE. Proton X50/X70/S70 (DCT): Geely DCT Fluid khusus wet clutch.' },
      { heading: 'AMARAN: Fluid Yang JANGAN Digunakan', text: 'JANGAN guna ATF Dexron dalam CVT. JANGAN guna CVT fluid generic dalam Honda CVT. JANGAN guna NS-2 dalam kereta Nissan yang memerlukan NS-3. JANGAN guna ATF atau CVT fluid dalam DCT wet clutch. Kesilapan ini boleh merosakkan gearbox dalam masa beberapa ribu km.' },
      { heading: 'Macam Mana Nak Tahu Fluid Kereta Anda?', text: 'Semak manual pemilik kereta. Buka bonnet dan cari sticker spesifikasi pada badan kereta. Tanya bengkel yang berpengalaman — pastikan mereka tunjukkan botol fluid sebelum isi. Jika ragu, hubungi kami dengan model dan tahun kereta anda.' },
      { heading: 'Kenapa Harga Fluid Berbeza?', text: 'OEM fluid (dari pengeluar kereta) biasanya lebih mahal tetapi dijamin serasi. Generic fluid lebih murah tetapi mungkin tidak memenuhi spesifikasi tepat. Untuk CVT dan DCT, kami sangat sarankan guna OEM fluid — jangan ambil risiko.' },
    ],
    closing: 'Minyak gearbox yang betul bukan pilihan — ia adalah keperluan. Satu kesilapan fluid boleh bermakna bil repair ribuan ringgit.',
    faq: [
      { q: 'Boleh guna minyak gearbox universal?', a: 'Tidak digalakkan, terutamanya untuk CVT dan DCT. Setiap pengeluar mereka bentuk fluid khusus untuk gearbox mereka. "Universal" fluid mungkin tidak memenuhi spesifikasi tepat.' },
      { q: 'Berapa harga minyak gearbox OEM?', a: 'CVT fluid OEM biasanya RM 80-150 per liter. Kapasiti CVT biasanya 4-6 liter. ATF biasa lebih murah, sekitar RM 30-60 per liter.' },
      { q: 'Bagaimana saya tahu bengkel guna fluid yang betul?', a: 'Minta tengok botol fluid sebelum mereka mula kerja. Pastikan label sepadan dengan spesifikasi kereta anda. Bengkel yang jujur tidak akan keberatan menunjukkan.' },
    ],
  },
  {
    slug: 'pilih-bengkel-gearbox',
    title: 'Cara Pilih Bengkel Gearbox Yang Betul',
    description: 'Panduan memilih bengkel gearbox terbaik di Malaysia. 7 kriteria penting, red flags, dan soalan yang perlu ditanya sebelum hantar kereta.',
    content: `Bukan semua bengkel mahir dalam kerja gearbox. Gearbox adalah komponen yang kompleks dan memerlukan kepakaran khusus. Memilih bengkel yang salah boleh bermakna wang terbuang dan masalah yang berulang.`,
    sections: [
      { heading: '1. Pengkhususan dalam Gearbox', text: 'Pilih bengkel yang memang mengkhusus dalam kerja gearbox, bukan bengkel am yang "juga boleh buat gearbox". Bengkel pakar gearbox mempunyai pengalaman, alat, dan pengetahuan khusus yang bengkel am tidak ada.' },
      { heading: '2. Alat Diagnostik Profesional', text: 'Bengkel yang serius mesti ada alat diagnostik OBD-II yang mampu membaca fault code transmisi dan monitor data masa nyata. Tanpa alat ini, bengkel hanya meneka — dan tekaan yang salah bermakna wang anda terbuang.' },
      { heading: '3. Penjelasan Telus Sebelum Repair', text: 'Bengkel yang baik akan jelaskan apa masalah sebenar, apa pilihan repair, dan berapa kos anggaran SEBELUM mula kerja. Jika bengkel terus cadangkan tukar gearbox tanpa diagnosis, itu red flag.' },
      { heading: '4. Waranti Kerja', text: 'Pastikan bengkel memberikan waranti untuk kerja yang dilakukan. Bengkel yang yakin dengan kualiti kerja mereka tidak akan takut untuk beri waranti.' },
      { heading: '5. Review dan Testimoni', text: 'Semak Google Review, Facebook, dan tanya rakan yang pernah servis gearbox. Pengalaman orang lain adalah indikator terbaik kualiti bengkel.' },
      { heading: '6. Harga Telus', text: 'Bengkel yang baik akan berikan quotation bertulis sebelum mula kerja. Jika bengkel enggan berikan harga anggaran, atau harga berubah-ubah selepas siap, ini tanda buruk.' },
      { heading: '7. Guna Alat Ganti Berkualiti', text: 'Tanyakan sama ada bengkel guna alat ganti OEM, OEM-equivalent, atau aftermarket. Untuk komponen kritikal seperti solenoid dan seal, OEM-equivalent adalah pilihan terbaik dari segi harga dan kualiti.' },
    ],
    closing: 'Jangan hanya pilih bengkel paling murah. Kos repair gearbox yang murah tetapi tidak betul akan jadi lebih mahal apabila masalah berulang.',
    faq: [
      { q: 'Macam mana nak tahu bengkel gearbox tu bagus?', a: 'Lihat review Google (4.5+ bintang), tanya adakah alat OBD-II, minta quotation bertulis, dan pastikan ada waranti kerja. Bengkel yang yakin tidak akan takut untuk jelaskan proses kerja.' },
      { q: 'Bengkel murah atau mahal yang lebih baik?', a: 'Harga bukan satu-satunya faktor. Bengkel murah yang guna fluid salah atau tidak diagnose dengan betul akan menyebabkan masalah berulang — akhirnya lebih mahal. Pilih bengkel yang telus dan berpengalaman.' },
      { q: 'Boleh saya bawa sendiri alat ganti?', a: 'Sesetengah bengkel membenarkan. Tetapi pastikan alat ganti memenuhi spesifikasi yang betul. Jika anda beli alat ganti yang salah, ia boleh merosakkan gearbox.' },
    ],
  },
];

// --- Blog posts data ---
export const blogPosts = [
  {
    slug: '5-tanda-cvt-myvi-bermasalah',
    title: '5 Tanda CVT Myvi Anda Bermasalah',
    description: 'Perodua Myvi CVT anda tersentak, bunyi, atau RPM naik? Ini 5 tanda gearbox CVT Myvi bermasalah dan apa yang perlu dilakukan.',
    date: '2026-04-15',
    category: 'Panduan',
    relatedModel: 'perodua/myvi',
    content: `Perodua Myvi adalah kereta paling popular di Malaysia — dan sejak 2018, semua Myvi baru dilengkapi gearbox CVT (Daihatsu Super CVT-i). CVT ini secara umumnya reliable, tetapi selepas 80,000-100,000 km, masalah boleh mula timbul jika penyelenggaraan tidak dijaga.\n\nBerikut adalah 5 tanda gearbox CVT Myvi anda mungkin bermasalah:`,
    sections: [
      { heading: '1. Getaran Waktu Pagi (Cold Shudder)', text: 'Ini masalah yang sangat biasa pada CVT Myvi. Kereta bergetar atau "shudder" dalam 1-3 minit pertama selepas start enjin waktu pagi, terutamanya semasa peralihan dari pegun ke bergerak. Ini disebabkan oleh CVT belt yang perlu masa untuk sesuaikan diri pada suhu rendah. Jika getaran hilang selepas beberapa minit, ia mungkin masih dalam had normal. Tetapi jika semakin teruk atau berterusan lebih lama, valve body mungkin perlu diperiksa.' },
      { heading: '2. Gear Tersentak dari Pegun', text: 'Jika Myvi anda tersentak atau "jerk" semasa mula bergerak dari pegun — terutamanya dari N/P ke D — ini biasanya tanda valve body atau solenoid yang bermasalah. Minyak CVT yang kotor juga boleh menyebabkan masalah ini.' },
      { heading: '3. RPM Naik Tapi Kereta Lambat', text: 'Ini tanda serius — CVT belt mungkin mula slip. Apabila belt tidak dapat mencengkam pulley dengan baik, kuasa enjin tidak dipindahkan ke roda dengan berkesan. Pijak minyak, RPM naik ke 3,000-4,000 tapi kereta accelerate perlahan. Ini perlukan perhatian segera.' },
      { heading: '4. Bunyi Whining dari Gearbox', text: 'Bunyi "whining" atau "buzzing" yang baru muncul dari kawasan gearbox — terutamanya semasa memecut — boleh menunjukkan bearing atau pump CVT yang mula haus. Ini bukan emergency tetapi perlu dipantau.' },
      { heading: '5. Lampu Check Engine Menyala', text: 'Jika lampu check engine menyala bersama mana-mana simptom di atas, komputer kereta telah mengesan masalah serius. Fault code biasa untuk CVT Myvi termasuk masalah torque converter, shift solenoid, atau abnormal gear ratio. Dapatkan diagnostic OBD-II segera.' },
    ],
    closing: 'CVT Myvi boleh tahan lama jika dijaga — kuncinya ialah tukar minyak CVT setiap 40,000 km dengan Toyota CVT Fluid FE. JANGAN guna ATF dalam CVT Myvi.',
    faq: [
      { q: 'Berapa kos repair CVT Myvi?', a: 'Tukar minyak: RM 200-400. Repair valve body: RM 800-2,500. Overhaul CVT: RM 3,000-7,000. Kos bergantung pada tahap kerosakan.' },
      { q: 'CVT Myvi guna minyak apa?', a: 'Toyota CVT Fluid FE. JANGAN guna ATF Dexron atau minyak gear biasa. Minyak yang salah boleh rosakkan CVT belt dan pulley.' },
    ],
  },
  {
    slug: 'proton-x50-dct-jerking-normal-ke',
    title: 'Proton X50 DCT Jerking — Normal Ke Rosak?',
    description: 'X50 anda jerking low speed? Ini penjelasan pakar — mana yang normal, mana yang perlu repair. DCT Proton X50 bukan masalah selalu.',
    date: '2026-04-12',
    category: 'Panduan',
    relatedModel: 'proton/x50',
    content: `Proton X50 menggunakan gearbox 7-speed DCT (Dual-Clutch Transmission) dari Getrag. Ramai pemilik X50 merungut tentang "jerking" pada kelajuan rendah — tetapi adakah ini benar-benar masalah, atau normal untuk DCT?`,
    sections: [
      { heading: 'Apa Itu DCT?', text: 'DCT berbeza dari CVT dan AT biasa. Ia menggunakan dua clutch — satu untuk gear ganjil (1, 3, 5, 7) dan satu untuk gear genap (2, 4, 6). Pertukaran gear sangat pantas kerana gear seterusnya sudah "ready". Tetapi pada kelajuan rendah, clutch perlu engage dan disengage berkali-kali — dan di sinilah "jerking" boleh berlaku.' },
      { heading: 'Jerking Yang NORMAL pada X50', text: 'Sedikit hentakan pada kelajuan rendah (bawah 20 km/j), terutamanya semasa crawling dalam trafik, adalah NORMAL untuk DCT. Ini berlaku kerana clutch bertukar antara gear 1 dan 2. Ramai pemilik kereta Eropah (VW, Audi) yang juga guna DCT mengalami perkara sama. Ini bukan tanda rosak.' },
      { heading: 'Jerking Yang BUKAN Normal', text: 'Anda perlu risau jika: hentakan sangat kuat dan kerap, jerking berlaku pada semua kelajuan (bukan hanya low speed), ada bunyi "clunking" kuat semasa tukar gear, lampu amaran menyala di dashboard, atau kereta terasa hilang kuasa seketika semasa memecut. Ini mungkin tanda masalah pada mechatronic unit atau clutch pack.' },
      { heading: 'Kos Repair DCT X50', text: 'Tukar minyak DCT: RM 300-600. Repair mechatronic unit: RM 3,000-8,000. Tukar clutch pack: RM 2,000-5,000. Ini termasuk komponen paling mahal dalam X50 — sebab itu penjagaan minyak DCT penting.' },
      { heading: 'Tips Penjagaan DCT X50', text: 'Tukar minyak DCT setiap 40,000-60,000 km. Guna Geely DCT Fluid khusus wet clutch sahaja. Elakkan "creeping" dalam trafik — lebih baik brake penuh dan lepas. Biarkan kereta panas sebelum pandu agresif.' },
    ],
    closing: 'Kebanyakan kes "jerking" X50 adalah normal untuk DCT. Tetapi jika simptom berubah atau bertambah teruk, dapatkan diagnosis untuk pastikan semuanya okay.',
    faq: [
      { q: 'X50 DCT jerking normal ke?', a: 'Sedikit jerking pada kelajuan bawah 20 km/j dalam trafik adalah normal untuk DCT 7-speed. Ini bukan tanda rosak. Tetapi jerking kuat pada semua kelajuan memerlukan pemeriksaan.' },
      { q: 'Berapa kos tukar minyak DCT X50?', a: 'RM 300-600 bergantung sama ada full change atau partial. Guna Geely DCT Fluid yang khusus untuk wet clutch.' },
    ],
  },
  {
    slug: 'kos-overhaul-gearbox-perodua-2026',
    title: 'Berapa Kos Overhaul Gearbox Perodua? (2026)',
    description: 'Harga terkini overhaul gearbox Perodua 2026 — Myvi, Bezza, Axia, Alza, Ativa, Aruz. Kos repair mengikut jenis masalah dan gearbox.',
    date: '2026-04-08',
    category: 'Harga',
    relatedModel: 'perodua',
    content: `Perodua adalah jenama kereta paling popular di Malaysia, dan gearbox Perodua antara yang paling kerap kami repair. Berikut adalah anggaran kos overhaul dan repair gearbox Perodua terkini untuk tahun 2026.`,
    sections: [
      { heading: 'Perodua Myvi CVT (2018+)', text: 'Gearbox: Daihatsu Super CVT-i. Tukar minyak CVT: RM 200-400. Repair valve body: RM 800-2,500. Overhaul CVT (termasuk belt): RM 3,000-7,000. Tukar minyak perlu setiap 40,000 km — ini cara paling murah untuk elak masalah besar.' },
      { heading: 'Perodua Myvi/Axia/Bezza/Alza 4AT (lama)', text: 'Gearbox: Daihatsu-Aisin 4-speed AT. Tukar minyak ATF: RM 150-300. Repair solenoid shift: RM 500-1,500. Tukar torque converter: RM 1,500-3,000. Overhaul penuh: RM 2,500-5,000. Masalah biasa: gear tersentak (solenoid) dan kereta bergetar 40-60 km/j (torque converter).' },
      { heading: 'Perodua Ativa D-CVT (2021+)', text: 'Gearbox: Daihatsu D-CVT (Split Gear). Tukar minyak: RM 250-450. Repair: RM 1,000-3,000. Overhaul: RM 3,500-8,000. D-CVT masih baru di pasaran, jadi kes overhaul masih jarang — tetapi tukar minyak tetap kritikal.' },
      { heading: 'Perodua Aruz 4AT', text: 'Gearbox: Daihatsu-Aisin 4-speed AT. Kos serupa dengan Myvi 4AT. Masalah biasa: gearbox panas dalam trafik kerana Aruz lebih berat. Tukar minyak setiap 50,000 km.' },
      { heading: 'Kenapa Harga Berbeza?', text: 'Kos overhaul bergantung kepada: tahap kerosakan, alat ganti yang perlu diganti, jenis gearbox (CVT lebih mahal dari 4AT), dan sama ada guna OEM atau aftermarket parts.' },
    ],
    closing: 'Penjagaan minyak gearbox adalah cara paling murah untuk elak overhaul. Tukar minyak RM 200-400 boleh jimat RM 3,000-8,000 overhaul.',
    faq: [
      { q: 'Perodua mana paling kerap kena masalah gearbox?', a: 'Perodua Myvi 4AT (2005-2017) paling kerap — masalah solenoid dan torque converter. Myvi CVT (2018+) masalah valve body dan cold shudder. Masalah bergantung pada penyelenggaraan.' },
      { q: 'Ada waranti overhaul gearbox Perodua?', a: 'Ya, kami berikan waranti untuk semua kerja overhaul. Tempoh waranti bergantung pada jenis kerja dan alat ganti.' },
    ],
  },
  {
    slug: 'minyak-cvt-jangan-silap-guna',
    title: 'Minyak Gearbox CVT — Jangan Silap Guna!',
    description: 'Panduan minyak CVT untuk kereta Malaysia. CVT fluid bukan ATF — silap guna boleh rosakkan gearbox. Ketahui fluid yang betul untuk kereta anda.',
    date: '2026-04-01',
    category: 'Amaran',
    relatedModel: '',
    content: `Ini bukan sekadar nasihat — ini amaran serius. Guna minyak gearbox yang salah dalam CVT boleh MEMUSNAHKAN gearbox kereta anda. Dan ia berlaku lebih kerap dari yang anda sangka.`,
    sections: [
      { heading: 'CVT Fluid Bukan ATF', text: 'CVT fluid dan ATF (Automatic Transmission Fluid) adalah dua benda yang berbeza sepenuhnya. CVT fluid direka khas untuk belt/chain dan pulley system. ATF direka untuk clutch pack dan planetary gear set. Jika bengkel isi ATF dalam CVT, belt akan slip, pulley akan rosak, dan gearbox boleh failure dalam beberapa ribu km.' },
      { heading: 'Kes Sebenar: Myvi CVT Rosak Sebab Fluid Salah', text: 'Kami pernah terima Perodua Myvi CVT 2019 yang gearbox rosak teruk — pemilik baru tukar minyak di bengkel biasa. Rupanya bengkel isi ATF Dexron III. Dalam masa 5,000 km, belt CVT haus teruk dan memerlukan overhaul penuh RM 5,000. Semua kerana minyak yang salah.' },
      { heading: 'Fluid Yang Betul Untuk Setiap CVT', text: 'Perodua (Myvi, Bezza, Axia, Alza, Ativa): Toyota CVT Fluid FE. Honda (City, Civic, HR-V, CR-V): Honda HCF-2 SAHAJA. Nissan (Almera, X-Trail, Serena): Nissan NS-3 SAHAJA. Toyota (Vios, Camry): Toyota CVT Fluid FE. Proton (Saga CVT, Persona CVT): Semak manual — jangan assume.' },
      { heading: 'Red Flags di Bengkel', text: 'Hati-hati jika: bengkel kata "semua CVT fluid sama je", mereka guna drum besar tanpa label jelas, harga tukar minyak CVT terlalu murah (bawah RM 150), atau mereka tidak tanya model dan tahun kereta anda sebelum pilih fluid.' },
      { heading: 'Apa Nak Buat?', text: 'Sentiasa tanya bengkel fluid apa yang akan digunakan. Minta tengok botol. Pastikan label sepadan dengan spesifikasi kereta anda. Jika ragu, datang ke bengkel pakar gearbox — kami tahu fluid yang betul untuk setiap kereta.' },
    ],
    closing: 'Satu botol fluid yang salah boleh bermakna bil repair ribuan ringgit. Jangan ambil risiko dengan gearbox CVT anda.',
    faq: [
      { q: 'Macam mana nak tahu bengkel guna fluid betul?', a: 'Minta tengok botol fluid sebelum kerja dimulakan. Label mesti sepadan dengan spesifikasi kereta anda. Bengkel yang baik tidak keberatan tunjukkan.' },
      { q: 'Apa jadi kalau dah terisi ATF dalam CVT?', a: 'Drain segera dan flush dengan CVT fluid yang betul. Jika dah jalan jauh, dapatkan diagnosis untuk semak kerosakan pada belt dan pulley.' },
    ],
  },
  {
    slug: 'honda-city-cvt-judder',
    title: 'Honda City CVT Judder — Punca & Cara Fix',
    description: 'Honda City CVT anda judder atau bergetar? Ini punca sebenar dan cara fix. Jangan abaikan — ia boleh jadi lebih teruk.',
    date: '2026-03-25',
    category: 'Panduan',
    relatedModel: 'honda/city',
    content: `Honda City (GN2, 2020+) dan model sebelumnya yang menggunakan CVT sering dilaporkan mengalami "judder" — getaran yang terasa semasa peralihan kelajuan rendah. Ini masalah yang agak biasa pada Honda CVT.`,
    sections: [
      { heading: 'Apa Itu CVT Judder?', text: 'CVT judder adalah getaran atau "shudder" yang terasa semasa kereta bergerak pada kelajuan rendah (biasanya 20-40 km/j) atau semasa peralihan dari pegun ke bergerak. Ia terasa seperti kereta "tersekat-sekat" atau "bergetar ringan".' },
      { heading: 'Punca CVT Judder Honda City', text: 'Punca utama: minyak CVT yang sudah lama dan tercemar, start clutch dalam CVT yang mula haus, valve body yang bermasalah, atau software TCM yang perlu dikemaskini. Honda CVT menggunakan start clutch (bukan torque converter) yang lebih sensitif terhadap kualiti fluid.' },
      { heading: 'Cara Fix', text: 'Langkah 1: Tukar minyak CVT dengan Honda HCF-2 (JANGAN guna fluid lain). Dalam banyak kes, tukar minyak sahaja sudah menyelesaikan masalah. Langkah 2: Jika masih judder, start clutch mungkin perlu diperiksa. Langkah 3: Jika serius, valve body repair mungkin diperlukan.' },
      { heading: 'Kos Repair CVT Judder Honda City', text: 'Tukar minyak CVT (HCF-2): RM 250-500. Repair start clutch: RM 1,500-3,000. Repair valve body: RM 800-2,500. Overhaul CVT: RM 3,000-7,000.' },
      { heading: 'Penting: Guna HCF-2 Sahaja', text: 'Honda CVT direka khusus untuk fluid Honda HCF-2. JANGAN guna CVT fluid lain — walaupun bengkel kata "serasi". Honda CVT sangat sensitif terhadap jenis fluid, dan guna yang salah boleh memburukkan masalah.' },
    ],
    closing: 'CVT judder Honda City biasanya boleh diselesaikan dengan tukar minyak CVT yang betul. Jangan tunggu sehingga ia menjadi lebih teruk.',
    faq: [
      { q: 'Honda City CVT judder — normal ke rosak?', a: 'Judder ringan yang hilang selepas tukar minyak CVT biasanya bukan masalah besar. Tetapi judder yang berterusan walaupun minyak baru mungkin tanda start clutch atau valve body bermasalah.' },
      { q: 'Boleh saya tukar minyak CVT Honda di mana-mana bengkel?', a: 'Boleh, TETAPI pastikan bengkel guna Honda HCF-2 sahaja. Jangan guna CVT fluid lain walaupun label kata "universal" atau "compatible".' },
    ],
  },
  {
    slug: 'vios-gear-tersentak',
    title: 'Toyota Vios Gear Tersentak — Ini Puncanya',
    description: 'Toyota Vios anda gear tersentak? Ini punca sebenar berdasarkan jenis gearbox — CVT atau 4AT. Cara diagnose dan kos repair.',
    date: '2026-03-18',
    category: 'Panduan',
    relatedModel: 'toyota/vios',
    content: `Toyota Vios adalah antara kereta paling popular di Malaysia untuk Grab dan e-hailing. Dengan penggunaan intensif, masalah gearbox tidak boleh dielakkan. Yang penting — tahu punca dan bertindak awal.`,
    sections: [
      { heading: 'Vios CVT (2019+) — Gear Tersentak', text: 'Vios baru guna Toyota K-CVT. Gear tersentak biasanya disebabkan minyak CVT yang kotor atau valve body issue. Tukar minyak CVT dengan Toyota CVT Fluid FE setiap 40,000 km. Jika masih tersentak selepas tukar minyak, valve body mungkin perlu diperiksa.' },
      { heading: 'Vios AT (lama, pre-2019) — Gear Tersentak', text: 'Vios lama guna Aisin U340E 4-speed AT. Masalah biasa: shift solenoid haus menyebabkan tukar gear kasar, dan torque converter lockup clutch haus menyebabkan getaran. Kedua-dua masalah ini berkaitan dengan usia dan penjagaan minyak.' },
      { heading: 'Kos Repair Mengikut Punca', text: 'Tukar minyak: RM 150-400. Repair solenoid (4AT): RM 500-1,500. Repair valve body: RM 800-2,500. Tukar torque converter (4AT): RM 1,500-3,000. Overhaul: RM 2,500-7,000.' },
      { heading: 'Tips untuk Pemandu Grab/e-hailing', text: 'Kereta Grab/e-hailing digunakan lebih intensif — tukar minyak gearbox lebih kerap (setiap 30,000 km). Monitor gear shift quality. Dapatkan diagnostic setiap 6 bulan sebagai pencegahan.' },
    ],
    closing: 'Vios adalah kereta reliable, tetapi penjagaan gearbox perlu dijaga — terutamanya untuk penggunaan e-hailing yang intensif.',
    faq: [
      { q: 'Vios guna gearbox apa?', a: 'Vios 2019+ guna Toyota K-CVT. Vios lama (pre-2019) guna Aisin U340E 4-speed AT. Kedua-dua perlu minyak yang berbeza.' },
      { q: 'Berapa kerap Vios Grab perlu tukar minyak gearbox?', a: 'Setiap 30,000 km untuk penggunaan intensif (Grab/e-hailing). Kegunaan biasa setiap 40,000 km (CVT) atau 60,000 km (4AT).' },
    ],
  },
  {
    slug: 'bezza-cvt-vs-4at',
    title: 'Perodua Bezza CVT vs 4AT — Mana Satu Lagi Tahan?',
    description: 'Perbandingan gearbox Perodua Bezza CVT dan 4AT. Mana lebih tahan, mana lebih jimat repair, dan cara jaga kedua-duanya.',
    date: '2026-03-11',
    category: 'Perbandingan',
    relatedModel: 'perodua/bezza',
    content: `Perodua Bezza ada dua varian gearbox — 1.0L dengan 4AT dan 1.3L dengan CVT. Ramai pemilik Bezza tertanya: mana satu lebih tahan lama?`,
    sections: [
      { heading: 'Bezza 1.0L 4AT', text: 'Guna Daihatsu-Aisin 4-speed AT. Gearbox ini ringkas dan tahan lasak. Masalah biasa: solenoid shift (selepas 100,000+ km) dan torque converter (80,000-120,000 km). Kos repair lebih murah — overhaul RM 2,500-5,000.' },
      { heading: 'Bezza 1.3L CVT', text: 'Guna Daihatsu Super CVT-i. Lebih smooth dan jimat minyak. Masalah biasa: cold shudder, valve body issue. Kos repair lebih tinggi — overhaul RM 3,000-7,000. TETAPI jika dijaga (tukar minyak setiap 40,000 km), masalah boleh dielakkan.' },
      { heading: 'Perbandingan Ketahanan', text: '4AT secara umumnya lebih tahan lasak kerana reka bentuk ringkas. CVT lebih smooth dan efisien, tetapi lebih sensitif kepada kualiti fluid. Untuk pengguna biasa, kedua-duanya reliable jika dijaga.' },
      { heading: 'Perbandingan Kos Penyelenggaraan', text: 'Tukar minyak: 4AT RM 150-300, CVT RM 200-400. Repair biasa: 4AT RM 500-2,000, CVT RM 800-3,000. Overhaul: 4AT RM 2,500-5,000, CVT RM 3,000-7,000. CVT sedikit lebih mahal secara keseluruhan.' },
    ],
    closing: 'Kedua-dua Bezza 4AT dan CVT boleh tahan lama — kunci utama ialah penyelenggaraan minyak gearbox yang betul dan berkala.',
    faq: [
      { q: 'Bezza mana lebih sesuai untuk Grab?', a: 'Bezza 1.3 CVT lebih jimat minyak dan smooth untuk Grab. Tetapi pastikan tukar minyak CVT setiap 30,000-40,000 km kerana penggunaan intensif.' },
      { q: 'Bezza 4AT masih dijual?', a: 'Ya, Bezza 1.0L masih menggunakan 4AT. Ia pilihan yang baik untuk yang mahukan gearbox ringkas dan murah senggara.' },
    ],
  },
  {
    slug: 'saga-gearbox-problem',
    title: 'Proton Saga Gearbox Problem — Semua Yang Perlu Tahu',
    description: 'Masalah gearbox Proton Saga CVT dan 4AT. Simptom, punca, kos repair, dan tips penjagaan untuk Saga 2016+.',
    date: '2026-03-04',
    category: 'Panduan',
    relatedModel: 'proton/saga',
    content: `Proton Saga (2016+) menggunakan gearbox dari Punch Powertrain — sama ada 4AT atau CVT bergantung pada varian. Berikut adalah masalah biasa dan cara mengatasinya.`,
    sections: [
      { heading: 'Saga 4AT (Punch 4-speed)', text: 'Masalah biasa: solenoid shift haus selepas 100,000+ km menyebabkan gear kasar, dan torque converter lockup issue. Kos repair: solenoid RM 500-1,500, overhaul RM 2,500-5,000.' },
      { heading: 'Saga CVT (Punch CVT)', text: 'Masalah biasa: judder pada kelajuan rendah (CVT belt issue), bunyi whining (bearing/pump). Kos repair: tukar minyak RM 200-400, repair valve body RM 800-2,500, overhaul RM 3,000-7,000.' },
      { heading: 'Tips Penjagaan Saga', text: 'Tukar minyak gearbox setiap 40,000 km. Guna fluid yang betul untuk jenis gearbox anda. Elakkan neutral coasting. Panaskan kereta sebelum drive.' },
      { heading: 'Masalah Berkaitan Enjin (Bukan Gearbox)', text: 'Proton Saga VVT ada masalah idle kasar dan stalling — ini masalah enjin (ISC valve), bukan gearbox. Tetapi ramai pemilik keliru dan ingat gearbox bermasalah. Diagnosis OBD boleh bezakan.' },
    ],
    closing: 'Proton Saga secara umumnya reliable — masalah gearbox biasanya berkaitan penyelenggaraan. Jaga minyak, jaga gearbox.',
    faq: [
      { q: 'Saga CVT atau 4AT mana lebih tahan?', a: '4AT lebih tahan dari segi mekanikal. CVT lebih smooth dan jimat minyak tetapi memerlukan penjagaan minyak yang lebih teliti.' },
      { q: 'Kenapa Saga saya idle kasar?', a: 'Idle kasar Saga VVT biasanya masalah ISC valve (enjin), bukan gearbox. Dapatkan diagnosis OBD untuk pastikan.' },
    ],
  },
  {
    slug: 'suhu-gearbox-cvt-normal',
    title: 'Suhu Gearbox CVT Normal Berapa? (Cuaca Malaysia)',
    description: 'Suhu normal gearbox CVT dalam cuaca panas Malaysia. Data sebenar untuk semua jenama — bila perlu risau dan bila okay.',
    date: '2026-02-25',
    category: 'Teknikal',
    relatedModel: '',
    content: `Ramai pemilik kereta risau tentang gearbox overheating — terutamanya dalam trafik jam KL dan cuaca panas Malaysia. Tapi berapa sebenarnya suhu normal, dan bila perlu risau?`,
    sections: [
      { heading: 'Suhu Normal CVT di Malaysia', text: 'Dalam trafik bandar biasa (suhu ambien 28-38°C), suhu CVT normal adalah antara 70-110°C. Ini lebih tinggi daripada negara sejuk kerana baseline suhu kita sudah tinggi. Suhu ini diukur melalui sensor fluid temperature dalam gearbox.' },
      { heading: 'Suhu Mengikut Jenama', text: 'Perodua Super CVT-i: 70-105°C (traffic biasa), concern pada 115°C, kritikal pada 125°C. Honda CVT: 75-110°C, concern pada 120°C. Nissan Jatco CVT: 65-100°C, concern pada 110°C, kritikal pada 120°C. Toyota K-CVT: 70-105°C, concern pada 115°C.' },
      { heading: 'Bila Gearbox Anda Overheating?', text: 'Concern zone: 110-120°C — gearbox mula bekerja di luar had selesa. Fluid degradation mula pantas. Danger zone: 120°C+ — kerosakan aktif sedang berlaku. Fluid breakdown, seal haus, komponen dalaman terjejas. Setiap 10°C melebihi suhu normal mengurangkan jangka hayat fluid secara dramatik.' },
      { heading: 'Situasi Yang Panaskan Gearbox', text: 'Trafik jam berpanjangan (stop-and-go). Naik bukit panjang (Cameron, Genting). Bawa muatan berat. Minyak gearbox sudah lama dan kurang berkesan sebagai penyejuk. AC on full blast (menambah beban enjin).' },
      { heading: 'Cara Kurangkan Risiko Overheating', text: 'Tukar minyak gearbox mengikut jadual. Pastikan radiator dan kipas berfungsi baik. Elakkan memandu agresif dalam trafik. Jika terpaksa naik bukit lama, beri gearbox masa sejuk di atas sebelum turun.' },
    ],
    closing: 'Dalam cuaca Malaysia, gearbox memang beroperasi pada suhu lebih tinggi. Ini normal. Yang penting — jaga minyak gearbox supaya ia terus berfungsi sebagai pelincir DAN penyejuk.',
    faq: [
      { q: 'Macam mana nak check suhu gearbox?', a: 'Gunakan OBD-II scanner yang boleh baca PID suhu transmisi. Sesetengah app seperti Torque Pro boleh paparkan suhu ini melalui adapter Bluetooth OBD-II.' },
      { q: 'Gearbox panas waktu naik Genting normal ke?', a: 'Suhu boleh naik ke 105-115°C semasa naik bukit lama. Ini masih okay jika tidak melebihi 120°C. Beri masa gearbox sejuk di atas sebelum turun.' },
    ],
  },
  {
    slug: 'axia-gearbox-rosak',
    title: 'Gearbox Perodua Axia Rosak — Tanda & Kos',
    description: 'Masalah gearbox Perodua Axia — tanda kerosakan, punca biasa, dan kos repair 2026. 4AT dan CVT.',
    date: '2026-02-18',
    category: 'Panduan',
    relatedModel: 'perodua/axia',
    content: `Perodua Axia adalah kereta entry-level paling popular di Malaysia. Dengan harga berpatutan, ia menjadi pilihan ramai — tetapi gearbox juga perlukan perhatian.`,
    sections: [
      { heading: 'Axia 4AT (2014-2023)', text: 'Menggunakan Daihatsu-Aisin 4-speed AT yang sama dengan Myvi lama. Masalah biasa: gear tersentak (solenoid shift), kereta bergetar 40-60 km/j (torque converter), dan gear lambat masuk selepas cold start.' },
      { heading: 'Axia CVT (2023+)', text: 'Model Axia terbaru menggunakan CVT. Masalah biasa: cold shudder (normal dalam 1-2 minit) dan sensitivity terhadap kualiti fluid. Masih terlalu baru untuk ada banyak data repair.' },
      { heading: 'Kos Repair Gearbox Axia', text: 'Tukar minyak: RM 150-400. Repair solenoid (4AT): RM 500-1,500. Tukar torque converter (4AT): RM 1,500-2,500. Repair valve body: RM 800-2,000. Overhaul: RM 2,500-6,000.' },
      { heading: 'Tips Jimat untuk Pemilik Axia', text: 'Axia adalah kereta ekonomi — jadi servis pun kena bijak. Tukar minyak gearbox mengikut jadual (jangan skip). Ini kos kecil yang boleh elakkan kos besar. Jangan tunggu sampai gearbox rosak baru hantar bengkel.' },
    ],
    closing: 'Axia adalah kereta reliable jika dijaga. Penjagaan minyak gearbox secara berkala adalah pelaburan terbaik untuk kereta entry-level.',
    faq: [
      { q: 'Axia 4AT sering kena masalah apa?', a: 'Masalah paling biasa: gear tersentak (solenoid haus) dan kereta bergetar pada 40-60 km/j (torque converter lockup clutch haus). Kedua-dua berkaitan dengan usia penggunaan.' },
      { q: 'Berapa umur gearbox Axia boleh tahan?', a: 'Dengan penyelenggaraan betul, 4AT Axia boleh tahan 150,000-200,000+ km. Kunci: tukar minyak setiap 50,000-60,000 km.' },
    ],
  },
  {
    slug: 'almera-cvt-masalah',
    title: 'Nissan Almera CVT — Masalah & Penyelesaian',
    description: 'Masalah CVT Nissan Almera di Malaysia. Jatco CVT7 judder, overheating, dan kos repair. Cara jaga CVT Almera supaya tahan.',
    date: '2026-02-11',
    category: 'Panduan',
    relatedModel: 'nissan/almera',
    content: `Nissan Almera (N18, 2020+) turbo menggunakan Jatco CVT7 — CVT yang juga digunakan dalam beberapa model Nissan lain di seluruh dunia. Ia reliable jika dijaga, tetapi ada masalah biasa yang perlu anda tahu.`,
    sections: [
      { heading: 'Jatco CVT7 — Apa Yang Perlu Tahu', text: 'CVT7 adalah generasi terbaru CVT Jatco. Ia lebih advanced dari CVT sebelumnya (yang ada masalah di beberapa model Nissan lama). Tetapi ia masih sensitif kepada kualiti dan jenis fluid.' },
      { heading: 'Masalah Biasa CVT Almera', text: 'Judder pada kelajuan rendah (biasanya fluid related). Bunyi whining pada kelajuan tinggi (bearing). Hesitation semasa memecut (valve body). Overheating dalam trafik jam lama (normal jika bawah 110°C).' },
      { heading: 'PENTING: Guna NS-3 Sahaja', text: 'Nissan Almera CVT MESTI guna Nissan NS-3 fluid. JANGAN guna NS-2 (untuk model lama), generic CVT fluid, atau ATF. NS-3 direka khas untuk CVT7 — guna fluid lain boleh merosakkan CVT.' },
      { heading: 'Kos Repair CVT Almera', text: 'Tukar minyak (NS-3): RM 300-500. Repair valve body: RM 800-2,500. Overhaul CVT: RM 3,000-8,000. Belt replacement: RM 3,000-6,000.' },
    ],
    closing: 'CVT Almera turbo boleh tahan lama — kunci utama ialah NS-3 fluid dan tukar setiap 40,000 km. Jangan compromise pada fluid.',
    faq: [
      { q: 'Almera CVT guna minyak apa?', a: 'Nissan NS-3 sahaja. JANGAN guna NS-2, generic CVT fluid, atau ATF.' },
      { q: 'CVT Almera boleh tahan berapa lama?', a: 'Dengan penjagaan NS-3 fluid setiap 40,000 km, CVT Almera boleh tahan 150,000+ km tanpa masalah besar.' },
    ],
  },
  {
    slug: 'beza-cvt-at-dct',
    title: 'Beza CVT, AT, dan DCT — Mana Paling Tahan?',
    description: 'Perbandingan lengkap CVT vs AT vs DCT. Kelebihan, kelemahan, kos repair, dan mana yang paling sesuai untuk pemandu Malaysia.',
    date: '2026-02-04',
    category: 'Perbandingan',
    relatedModel: '',
    content: `Dalam pasaran kereta Malaysia 2026, tiga jenis gearbox automatik mendominasi: CVT, AT (Automatic Transmission), dan DCT (Dual-Clutch Transmission). Masing-masing ada kelebihan dan kelemahan — mari kita bandingkan.`,
    sections: [
      { heading: 'CVT — Lancar & Jimat', text: 'Digunakan oleh: Perodua (Myvi, Bezza, Axia, Ativa), Honda (City, Civic, HR-V), Toyota (Vios), Nissan (Almera), Proton (Saga, Persona). Kelebihan: Paling jimat minyak, pemanduan sangat lancar. Kelemahan: Kos repair lebih tinggi, sensitif kepada fluid, "feel" berbeza dari AT.' },
      { heading: 'AT — Tahan Lasak & Murah', text: 'Digunakan oleh: Perodua lama (Myvi, Bezza, Axia 4AT), Toyota (Vios lama), Mitsubishi (Xpander). Juga 6AT dan 8AT pada kereta mewah. Kelebihan: Reka bentuk ringkas, tahan lama, kos repair lebih rendah. Kelemahan: Kurang jimat minyak, tukar gear boleh dirasai.' },
      { heading: 'DCT — Pantas & Sporty', text: 'Digunakan oleh: Proton X50, X70, S70 (Getrag 7DCT wet clutch). Kelebihan: Tukar gear sangat pantas, feel sukan, efisien. Kelemahan: Jerking pada kelajuan rendah (normal untuk DCT), kos repair mechatronic sangat mahal.' },
      { heading: 'Perbandingan Kos Repair', text: 'Overhaul CVT: RM 3,000-8,000. Overhaul 4AT: RM 2,500-5,000. Repair DCT mechatronic: RM 3,000-8,000. Tukar clutch pack DCT: RM 2,000-5,000. AT 4-speed secara umumnya paling murah untuk repair.' },
      { heading: 'Mana Yang Paling Tahan di Malaysia?', text: 'Dalam keadaan cuaca panas dan trafik jam Malaysia: AT 4-speed paling tahan lasak, CVT paling jimat minyak tapi perlukan penjagaan teliti, DCT paling pantas tapi kos repair tertinggi. Tiada jawapan mutlak — yang penting ialah penjagaan yang betul.' },
    ],
    closing: 'Setiap jenis gearbox ada tempatnya. CVT untuk jimat, AT untuk tahan, DCT untuk prestasi. Jaga minyak — itu kunci utama.',
    faq: [
      { q: 'Mana yang paling sesuai untuk Malaysia?', a: 'Untuk penggunaan harian bandar, CVT paling jimat dan lancar. Untuk tahan lama tanpa risau, AT 4-speed. Untuk feel sporty, DCT. Semua boleh tahan jika dijaga.' },
      { q: 'Kenapa DCT mahal nak repair?', a: 'DCT menggunakan mechatronic unit (gabungan mekanikal dan elektronik) yang sangat kompleks. Alat ganti mahal dan memerlukan kepakaran khusus.' },
    ],
  },
];

// --- Location pages ---
export const locationPages = [
  { slug: 'shah-alam', name: 'Shah Alam', distance: '15 minit', description: 'Bengkel gearbox terbaik berdekatan Shah Alam. Overhaul, repair, tukar minyak gearbox CVT, AT, DCT untuk semua kereta. Hanya 15 minit dari pusat Shah Alam.', directions: 'Dari Shah Alam, ikut Federal Route 2 menuju Klang. Bengkel kami terletak berhampiran persimpangan Kg Jawa, hanya 15 minit perjalanan.', highways: 'Federal Route 2, NKVE', landmarks: 'Berdekatan Stadium Shah Alam dan Persiaran Kayangan. Selepas Plaza Tol Setia Alam, terus ke arah Klang selama 10 minit.', popularCars: 'Ramai pelanggan dari Shah Alam menghantar kereta Perodua Myvi, Honda City, dan Proton X50 — model yang paling popular di kawasan perumahan Shah Alam.', faq: [{ q: 'Berapa jauh bengkel dari Shah Alam?', a: 'Hanya 15 minit melalui Federal Route 2 dari pusat Shah Alam. Juga boleh melalui NKVE.' }, { q: 'Bengkel gearbox mana yang terbaik di Shah Alam?', a: 'OneX Transmission di Klang adalah bengkel gearbox pakar terdekat dari Shah Alam, dengan pengalaman lebih 2,400 gearbox yang telah dibaiki dan menggunakan diagnosis OBD-II profesional.' }] },
  { slug: 'klang', name: 'Klang', distance: '5 minit', description: 'Pakar gearbox di Klang. Servis CVT, AT, DCT untuk Perodua, Proton, Toyota, Honda dan semua jenama. Terletak di Kg Jawa, hanya 5 minit dari pusat bandar.', directions: 'Terletak di Klang sendiri, di kawasan Kg Jawa. Hanya 5 minit dari pusat bandar Klang.', highways: 'Jalan Kapar, Persiaran Raja Muda Musa', landmarks: 'Di kawasan Kg Jawa, berdekatan Jalan Hj Abdul Manan. Mudah diakses dari Klang Sentral dan Klang Parade.', popularCars: 'Pelanggan dari Klang banyak menghantar Perodua Axia, Toyota Vios, dan Proton Saga — kereta harian yang paling biasa di kawasan bandar Klang.', faq: [{ q: 'Ada bengkel gearbox di Klang?', a: 'Ya, OneX Transmission terletak di Kg Jawa, Klang — hanya 5 minit dari pusat bandar. Kami pakar dalam servis gearbox CVT, AT, dan DCT.' }, { q: 'Berapa harga overhaul gearbox di Klang?', a: 'Harga overhaul bermula RM 2,500 hingga RM 8,000 bergantung kepada jenis gearbox dan tahap kerosakan. Hubungi kami untuk quotation tepat.' }] },
  { slug: 'petaling-jaya', name: 'Petaling Jaya', distance: '25 minit', description: 'Bengkel gearbox pakar berdekatan Petaling Jaya. Data-driven diagnosis menggunakan OBD-II untuk gearbox CVT, AT, DCT. 25 minit dari PJ melalui NKVE.', directions: 'Dari Petaling Jaya, gunakan NKVE atau Federal Highway menuju Klang. Perjalanan sekitar 25 minit bergantung trafik.', highways: 'NKVE (Exit Setia Alam), Federal Highway', landmarks: 'Ikut NKVE dari arah Damansara atau PJ, ambil exit Setia Alam, kemudian ikut arah Klang selama 10 minit.', popularCars: 'Pelanggan dari PJ sering menghantar Honda Civic, Honda CR-V, dan Mazda CX-5 — kereta segmen lebih tinggi yang biasa di kawasan PJ.', faq: [{ q: 'Ada bengkel gearbox berdekatan PJ?', a: 'OneX Transmission di Klang adalah bengkel gearbox pakar terdekat, hanya 25 minit dari PJ melalui NKVE. Kami menerima ramai pelanggan dari kawasan PJ.' }, { q: 'Macam mana nak ke bengkel dari PJ?', a: 'Gunakan NKVE, ambil exit Setia Alam, kemudian ikut arah Klang. Atau melalui Federal Highway terus ke Klang. Anggaran 25 minit.' }] },
  { slug: 'subang-jaya', name: 'Subang Jaya', distance: '20 minit', description: 'Servis gearbox pakar berdekatan Subang Jaya. Overhaul, repair, dan diagnostic untuk semua jenama kereta. 20 minit dari Subang melalui Federal Highway.', directions: 'Dari Subang Jaya, ikut Federal Highway menuju Klang. Bengkel kami mudah diakses, sekitar 20 minit perjalanan.', highways: 'Federal Highway, KESAS', landmarks: 'Ikut Federal Highway dari Subang ke arah Klang. Lepas Batu Tiga, ikut papan tanda Kg Jawa.', popularCars: 'Dari Subang Jaya, kami banyak terima Toyota Camry, Nissan X-Trail, dan Honda HR-V untuk servis gearbox.', faq: [{ q: 'Bengkel gearbox mana terdekat dari Subang Jaya?', a: 'OneX Transmission di Klang, hanya 20 minit dari Subang Jaya melalui Federal Highway. Kami pakar dalam semua jenis gearbox automatik.' }, { q: 'Boleh buat appointment untuk servis?', a: 'Ya, WhatsApp kami di +60 11-3105 1677 untuk buat temujanji. Ini membolehkan kami sediakan alat ganti terlebih dahulu.' }] },
  { slug: 'puchong', name: 'Puchong', distance: '30 minit', description: 'Bengkel gearbox pakar berdekatan Puchong. Pakar CVT dan automatic transmission untuk semua kereta Malaysia. 30 minit melalui LDP atau KESAS.', directions: 'Dari Puchong, gunakan LDP atau KESAS menuju Klang. Anggaran 30 minit perjalanan.', highways: 'LDP, KESAS', landmarks: 'Dari Puchong, masuk KESAS dan exit di Klang. Atau guna LDP ke Shah Alam, kemudian Federal Route 2 ke Klang.', popularCars: 'Pelanggan dari Puchong banyak menghantar Perodua Alza, Proton Exora, dan Toyota Fortuner — MPV dan SUV yang popular untuk keluarga.', faq: [{ q: 'Berapa jauh bengkel dari Puchong?', a: 'Sekitar 30 minit melalui lebuh raya KESAS atau LDP. Jarak sebenar lebih kurang 25 km.' }, { q: 'Ada servis tow ke bengkel?', a: 'Jika kereta tidak boleh jalan, hubungi kami dan kami boleh bantu arrange tow truck ke bengkel. Kos tow bergantung kepada jarak.' }] },
  { slug: 'selangor', name: 'Selangor', distance: '', description: 'Pakar gearbox #1 di Selangor. Servis gearbox CVT, AT, DCT untuk semua kereta Malaysia. Terletak di Klang, mudah diakses dari seluruh negeri Selangor.', directions: 'Bengkel kami terletak di Klang, Selangor — mudah diakses dari seluruh negeri melalui rangkaian lebuh raya NKVE, KESAS, Federal Highway, dan LATAR.', highways: 'NKVE, KESAS, Federal Highway, LATAR, ELITE', landmarks: 'Di tengah-tengah Selangor, di Klang. Mudah diakses dari mana-mana bahagian negeri melalui rangkaian lebuh raya yang menyeluruh.', popularCars: 'Kami servis semua jenama popular di Selangor termasuk Perodua, Proton, Toyota, Honda, Nissan, Hyundai, Kia, Mazda, dan banyak lagi.', faq: [{ q: 'Bengkel gearbox mana terbaik di Selangor?', a: 'OneX Transmission di Klang adalah antara bengkel gearbox pakar terkemuka di Selangor, dengan pengalaman lebih 2,400 unit gearbox yang telah dibaiki dan menggunakan teknologi diagnosis OBD-II.' }, { q: 'Berapa harga servis gearbox di Selangor?', a: 'Harga bergantung kepada jenis servis: diagnostic RM 50–150, tukar minyak RM 150–500, repair valve body RM 800–2,500, overhaul RM 2,500–8,000.' }] },
  { slug: 'lembah-klang', name: 'Lembah Klang', distance: '', description: 'Bengkel gearbox Lembah Klang. Pakar overhaul gearbox CVT, AT, DCT. Terletak di Klang, di tengah-tengah Lembah Klang untuk kemudahan semua pelanggan.', directions: 'Terletak di tengah-tengah Lembah Klang di Klang, kami mudah diakses dari Shah Alam, PJ, Subang, Puchong, dan kawasan sekitar.', highways: 'NKVE, KESAS, Federal Highway, LDP, LATAR', landmarks: 'Lokasi strategik di Klang membolehkan kami meliputi seluruh Lembah Klang. Dari mana-mana kawasan utama, perjalanan tidak melebihi 30 minit.', popularCars: 'Kami meliputi semua kereta popular di Lembah Klang — dari Perodua Myvi dan Proton Saga hingga Honda Civic dan Toyota Fortuner.', faq: [{ q: 'Bengkel gearbox mana terdekat di Lembah Klang?', a: 'OneX Transmission di Klang terletak di tengah-tengah Lembah Klang, mudah diakses dalam masa 30 minit dari mana-mana kawasan utama.' }, { q: 'Kereta apa yang paling banyak masalah gearbox di Lembah Klang?', a: 'Berdasarkan pengalaman kami, Perodua Myvi (4AT), Honda City (CVT), dan Proton X50 (DCT) adalah antara kereta yang paling kerap memerlukan servis gearbox di Lembah Klang.' }] },
  { slug: 'cyberjaya', name: 'Cyberjaya', distance: '35 minit', description: 'Bengkel gearbox pakar berdekatan Cyberjaya. Servis overhaul, repair, diagnostic gearbox CVT, AT, DCT. 35 minit dari Cyberjaya melalui ELITE atau KESAS.', directions: 'Dari Cyberjaya, gunakan ELITE Highway ke arah Klang atau melalui KESAS. Anggaran 35 minit bergantung trafik.', highways: 'ELITE, KESAS, MEX', landmarks: 'Dari Cyberjaya, lalu Putrajaya dan masuk ELITE ke arah Klang. Atau guna MEX ke KESAS, kemudian exit Klang.', popularCars: 'Penduduk Cyberjaya ramai guna kereta segmen pertengahan — Honda City, Proton X50, dan Toyota Vios antara yang paling kerap kami terima dari kawasan ini.', faq: [{ q: 'Berapa jauh bengkel dari Cyberjaya?', a: 'Sekitar 35 minit melalui ELITE Highway atau KESAS. Jarak lebih kurang 30 km.' }, { q: 'Ada bengkel gearbox pakar berdekatan Cyberjaya?', a: 'OneX Transmission di Klang adalah bengkel gearbox pakar terdekat dari Cyberjaya, dengan pengalaman lebih 2,400 unit gearbox dan diagnosis OBD-II profesional.' }] },
  { slug: 'putrajaya', name: 'Putrajaya', distance: '35 minit', description: 'Bengkel gearbox berdekatan Putrajaya. Pakar transmisi CVT, AT, DCT untuk semua jenama kereta. 35 minit dari Putrajaya.', directions: 'Dari Putrajaya, gunakan ELITE Highway terus ke arah Klang. Atau melalui KESAS. Perjalanan sekitar 35 minit.', highways: 'ELITE, KESAS, MEX', landmarks: 'Ikut ELITE dari Putrajaya ke arah Klang/Shah Alam. Exit di persimpangan Klang dan ikut papan tanda Kg Jawa.', popularCars: 'Pelanggan dari Putrajaya sering menghantar Honda Civic, Toyota Camry, dan Proton X70 — kereta segmen lebih tinggi yang popular di kalangan kakitangan kerajaan.', faq: [{ q: 'Bengkel gearbox mana terdekat dari Putrajaya?', a: 'OneX Transmission di Klang, sekitar 35 minit dari Putrajaya melalui ELITE Highway.' }, { q: 'Boleh servis gearbox kereta kerajaan?', a: 'Ya, kami servis semua jenama dan model kereta termasuk kereta kerajaan. Hubungi kami untuk quotation.' }] },
  { slug: 'ampang', name: 'Ampang', distance: '40 minit', description: 'Servis gearbox pakar untuk penduduk Ampang. Overhaul, repair, diagnostic gearbox CVT, AT, DCT. 40 minit dari Ampang.', directions: 'Dari Ampang, gunakan MRR2 ke arah PJ, kemudian NKVE atau Federal Highway ke Klang. Anggaran 40 minit.', highways: 'MRR2, AKLEH, NKVE, Federal Highway', landmarks: 'Dari Ampang Point, ikut MRR2 ke arah PJ/Subang, kemudian sambung NKVE exit Setia Alam ke Klang.', popularCars: 'Dari Ampang, kami banyak terima Perodua Myvi, Honda HR-V, dan Mazda CX-5 untuk servis gearbox.', faq: [{ q: 'Berapa jauh bengkel dari Ampang?', a: 'Sekitar 40 minit melalui MRR2 dan NKVE. Jarak lebih kurang 35 km.' }, { q: 'Boleh arrange tow dari Ampang?', a: 'Ya, hubungi kami dan kami boleh bantu arrange tow truck. Kos tow bergantung kepada jarak.' }] },
  { slug: 'cheras', name: 'Cheras', distance: '40 minit', description: 'Bengkel gearbox pakar berdekatan Cheras. Servis gearbox CVT, AT, DCT untuk Perodua, Proton, Honda dan semua jenama. 40 minit dari Cheras.', directions: 'Dari Cheras, gunakan Grand Saga atau SILK ke arah Kajang, kemudian ELITE atau SKVE ke Klang. Atau melalui MRR2 ke KESAS.', highways: 'SILK, Grand Saga, KESAS, ELITE', landmarks: 'Dari Cheras Leisure Mall, masuk SILK ke arah Kajang/Putrajaya, kemudian ELITE ke Klang. Atau guna KESAS terus ke Klang.', popularCars: 'Penduduk Cheras ramai menghantar Perodua Bezza, Proton Saga, dan Toyota Vios — kereta popular untuk kegunaan harian dan e-hailing.', faq: [{ q: 'Bengkel gearbox berdekatan Cheras?', a: 'OneX Transmission di Klang, sekitar 40 minit dari Cheras melalui KESAS atau ELITE Highway. Kami pakar dalam semua jenis gearbox.' }, { q: 'Vios Grab dari Cheras boleh servis?', a: 'Ya, kami banyak terima kereta Grab/e-hailing. Diagnosis cepat dan servis berkualiti untuk minimumkan downtime anda.' }] },
  { slug: 'kuala-lumpur', name: 'Kuala Lumpur', distance: '30 minit', description: 'Bengkel gearbox pakar berdekatan Kuala Lumpur. Servis gearbox CVT, AT, DCT untuk semua jenama. 30 minit dari KL melalui Federal Highway.', directions: 'Dari pusat KL, gunakan Federal Highway terus ke arah Klang. Atau NKVE dari Damansara. Anggaran 30 minit di luar waktu puncak.', highways: 'Federal Highway, NKVE, Sprint, KESAS', landmarks: 'Dari KL Sentral atau Mid Valley, ikut Federal Highway ke arah Klang. Dari Bangsar/Damansara, guna NKVE exit Setia Alam.', popularCars: 'Dari KL, kami terima pelbagai jenama termasuk Honda Civic, Mazda 3, Hyundai Tucson, dan kereta premium lain yang biasa di KL.', faq: [{ q: 'Bengkel gearbox terbaik berdekatan KL?', a: 'OneX Transmission di Klang, hanya 30 minit dari KL melalui Federal Highway. Kami pakar gearbox dengan pengalaman 2,400+ unit.' }, { q: 'Berapa jauh dari KL Sentral?', a: 'Sekitar 30 minit melalui Federal Highway pada waktu biasa. Lebih lama waktu puncak pagi.' }] },
  { slug: 'kajang', name: 'Kajang', distance: '45 minit', description: 'Servis gearbox untuk penduduk Kajang dan Bangi. Pakar overhaul gearbox CVT, AT, DCT. 45 minit dari Kajang.', directions: 'Dari Kajang, gunakan SILK ke arah Putrajaya, kemudian ELITE Highway ke Klang. Atau melalui PLUS/ELITE terus ke Klang.', highways: 'SILK, ELITE, PLUS', landmarks: 'Dari Kajang MRT, ikut SILK ke Putrajaya kemudian ELITE ke arah Klang. Perjalanan sekitar 45 minit.', popularCars: 'Pelanggan dari Kajang dan Bangi sering menghantar Perodua Alza, Proton Exora, dan Toyota Innova — MPV keluarga yang popular di kawasan ini.', faq: [{ q: 'Berapa jauh bengkel dari Kajang?', a: 'Sekitar 45 minit melalui SILK dan ELITE Highway. Jarak lebih kurang 40 km.' }, { q: 'Ada bengkel gearbox pakar di Kajang?', a: 'Bengkel gearbox pakar di kawasan Kajang terhad. OneX Transmission di Klang menawarkan kepakaran khusus gearbox dengan diagnosis OBD-II — berbaloi perjalanan 45 minit.' }] },
  { slug: 'rawang', name: 'Rawang', distance: '50 minit', description: 'Bengkel gearbox berdekatan Rawang. Servis gearbox CVT, AT, DCT untuk semua kereta. 50 minit dari Rawang melalui LATAR.', directions: 'Dari Rawang, gunakan LATAR Highway terus ke arah Klang. Ini laluan paling cepat, mengelakkan trafik bandar.', highways: 'LATAR, Guthrie Corridor', landmarks: 'Ikut LATAR dari Rawang terus ke arah Klang. LATAR adalah cara paling cepat — elakkan lalu pusat KL.', popularCars: 'Dari Rawang, kami kerap terima Perodua Aruz, Proton Exora, dan Toyota Avanza — SUV dan MPV yang biasa di kawasan utara Selangor.', faq: [{ q: 'Berapa jauh bengkel dari Rawang?', a: 'Sekitar 50 minit melalui LATAR Highway. Jarak lebih kurang 45 km.' }, { q: 'Jalan mana paling cepat dari Rawang?', a: 'LATAR Highway adalah laluan paling cepat — terus dari Rawang ke Klang tanpa perlu masuk bandar.' }] },
  { slug: 'seremban', name: 'Seremban', distance: '55 minit', description: 'Bengkel gearbox pakar untuk penduduk Seremban. Servis gearbox CVT, AT, DCT. 55 minit dari Seremban melalui PLUS Highway.', directions: 'Dari Seremban, gunakan PLUS Highway ke arah KL, kemudian exit di Klang/Shah Alam. Atau melalui ELITE Highway.', highways: 'PLUS, ELITE', landmarks: 'Ikut PLUS dari Seremban ke arah KL. Ambil exit Shah Alam/Klang dan ikut Federal Route 2 ke Kg Jawa.', popularCars: 'Pelanggan dari Seremban sering menghantar Proton Persona, Perodua Myvi, dan Nissan Almera untuk servis gearbox.', faq: [{ q: 'Ada bengkel gearbox pakar di Seremban?', a: 'Bengkel gearbox pakar di Seremban terhad. OneX Transmission di Klang (55 minit dari Seremban via PLUS) menawarkan diagnosis dan repair gearbox khusus.' }, { q: 'Berbaloi ke jauh-jauh dari Seremban?', a: 'Untuk masalah gearbox yang serius, ya — bengkel pakar gearbox dapat diagnose dengan tepat dan elakkan anda habis wang pada repair yang tidak perlu.' }] },
];

// --- Service pages ---
export const servicePages = [
  {
    slug: 'overhaul-gearbox',
    title: 'Overhaul Gearbox',
    description: 'Servis overhaul gearbox lengkap di Shah Alam. Valve body, solenoid, seal, dan bearing — semua diperiksa dan dibaiki. Harga bermula RM 2,500.',
    content: 'Overhaul gearbox melibatkan pembukaan penuh unit transmisi, pemeriksaan setiap komponen, dan penggantian bahagian yang rosak. Ini termasuk valve body, solenoid, seal, bearing, dan clutch pack.',
    priceRange: 'RM 2,500 – 8,000',
    steps: [
      'Diagnostic OBD-II untuk kenal pasti fault code dan punca masalah',
      'Keluarkan unit gearbox dari kenderaan',
      'Buka dan bersihkan semua komponen dalaman',
      'Periksa valve body, solenoid, seal, bearing, clutch pack, dan drum',
      'Gantikan semua bahagian yang haus atau rosak dengan alat ganti OEM/setaraf',
      'Pasang semula gearbox dengan torque spec yang betul',
      'Isi minyak gearbox baru mengikut spesifikasi OEM',
      'Test drive dan semak parameter dengan OBD-II scanner',
    ],
    details: 'Overhaul gearbox adalah servis paling menyeluruh untuk gearbox yang bermasalah. Berbeza dengan "repair" yang hanya fokus pada satu komponen, overhaul melibatkan pemeriksaan dan penggantian semua bahagian yang haus — memastikan gearbox anda kembali berfungsi seperti baru. Proses ini biasanya mengambil masa 3–5 hari bergantung kepada tahap kerosakan. Kami mengesyorkan overhaul apabila gearbox menunjukkan pelbagai simptom serentak seperti gear tersentak, bunyi bising, dan slip — petanda bahawa kerosakan telah merebak ke beberapa komponen. Semua kerja overhaul kami dilindungi oleh waranti.',
    whoNeeds: 'Pemilik kereta yang mengalami masalah gearbox serius seperti gear tersentak teruk, gear slip yang kerap, bunyi bising yang kuat dari gearbox, atau gearbox yang masuk limp mode. Juga sesuai untuk kereta yang telah melebihi 150,000 km tanpa pernah di-overhaul.',
    faq: [
      { q: 'Berapa lama masa overhaul gearbox?', a: 'Biasanya 3–5 hari bergantung kepada tahap kerosakan dan ketersediaan alat ganti.' },
      { q: 'Adakah overhaul gearbox ada waranti?', a: 'Ya, semua kerja overhaul kami dilindungi oleh waranti. Tempoh waranti bergantung kepada jenis servis dan alat ganti yang digunakan.' },
      { q: 'Apa beza overhaul dan tukar gearbox?', a: 'Overhaul memperbaiki gearbox sedia ada dengan mengganti bahagian rosak. Tukar gearbox menggantikan keseluruhan unit. Overhaul biasanya lebih murah dan diutamakan jika gearbox masih boleh diselamatkan.' },
      { q: 'Kereta apa yang paling kerap perlu overhaul?', a: 'Perodua dengan gearbox 4AT (Myvi, Alza, Bezza) dan Honda dengan CVT (City, HR-V, Civic) adalah antara yang paling kerap memerlukan overhaul di Malaysia.' },
      { q: 'Boleh saya tunggu semasa overhaul dibuat?', a: 'Overhaul memerlukan 3–5 hari, jadi kereta perlu ditinggalkan di bengkel. Kami akan update progress melalui WhatsApp.' },
    ],
  },
  {
    slug: 'tukar-minyak-gearbox',
    title: 'Tukar Minyak Gearbox',
    description: 'Servis tukar minyak gearbox di Shah Alam dengan fluid OEM yang betul. CVT fluid, ATF, DCT fluid untuk semua jenama. Harga bermula RM 150.',
    content: 'Minyak gearbox yang betul adalah nyawa gearbox anda. Setiap jenis gearbox (CVT, AT, DCT) perlukan fluid yang berbeza. Guna minyak yang salah boleh rosakkan gearbox dalam masa beberapa minggu.',
    priceRange: 'RM 150 – 500',
    steps: [
      'Semak jenis gearbox dan spesifikasi minyak OEM kenderaan anda',
      'Angkat kenderaan dan keluarkan plug drain',
      'Keluarkan minyak lama sepenuhnya',
      'Bersihkan magnet drain plug dari serpihan logam',
      'Isi minyak gearbox baru mengikut kapasiti dan jenis OEM',
      'Semak paras minyak pada suhu operasi',
      'Test drive untuk pastikan tukar gear lancar',
    ],
    details: 'Tukar minyak gearbox adalah penyelenggaraan pencegahan yang paling penting untuk gearbox anda. Minyak gearbox berfungsi sebagai pelincir, penyejuk, dan medium hidraulik — ia menjaga semua komponen dalaman supaya bergerak lancar. Seiring masa, minyak gearbox akan tercemar dengan serpihan logam halus dan kehilangan sifat pelinciran. Untuk CVT, kami mengesyorkan tukar setiap 40,000 km. Untuk AT konvensional, setiap 60,000 km. Yang paling kritikal: setiap jenama kereta memerlukan jenis fluid yang berbeza. Honda CVT mesti guna HCF-2, Nissan CVT mesti guna NS-3, dan guna fluid yang salah boleh merosakkan gearbox dalam masa yang singkat.',
    whoNeeds: 'Semua pemilik kereta automatik perlu tukar minyak gearbox secara berkala. Terutamanya jika kereta anda sudah melebihi 40,000 km sejak tukar minyak terakhir, atau jika minyak gearbox kelihatan hitam atau berbau hangit.',
    faq: [
      { q: 'Berapa kerap perlu tukar minyak gearbox?', a: 'CVT: setiap 40,000 km. AT: setiap 60,000 km. DCT: setiap 40,000–60,000 km. Rujuk manual kenderaan untuk jadual tepat.' },
      { q: 'Bolehkah saya guna minyak gearbox universal?', a: 'Tidak digalakkan. Setiap jenis gearbox memerlukan fluid khusus. CVT fluid, ATF, dan DCT fluid adalah berbeza. Guna fluid yang salah boleh rosakkan gearbox.' },
      { q: 'Apa tanda minyak gearbox perlu ditukar?', a: 'Minyak gearbox yang perlu ditukar biasanya berwarna hitam atau coklat gelap (sepatutnya merah/merah jambu), berbau hangit, atau gear terasa tidak lancar semasa tukar.' },
      { q: 'Berapa lama masa tukar minyak gearbox?', a: 'Biasanya 30–60 minit sahaja. Anda boleh tunggu di bengkel.' },
    ],
  },
  {
    slug: 'repair-valve-body',
    title: 'Repair Valve Body',
    description: 'Servis repair valve body gearbox di Shah Alam. Penyelesaian untuk gear tersentak, gear lambat tukar, dan solenoid rosak. Harga bermula RM 800.',
    content: 'Valve body adalah "otak" gearbox automatik anda. Ia mengawal aliran fluid untuk menukar gear. Valve body yang rosak menyebabkan gear tersentak, lambat tukar, atau tak masuk.',
    priceRange: 'RM 800 – 2,500',
    steps: [
      'Diagnostic OBD-II untuk baca fault code berkaitan shift solenoid dan valve body',
      'Keluarkan transmission oil pan',
      'Keluarkan valve body dari unit gearbox',
      'Bersih dan periksa setiap saluran, valve, dan solenoid',
      'Gantikan solenoid atau valve yang rosak',
      'Pasang semula dengan gasket baru',
      'Isi minyak gearbox baru',
      'Calibrate dan test drive',
    ],
    details: 'Valve body adalah komponen paling kompleks dalam gearbox automatik. Ia terdiri daripada labirin saluran hidraulik kecil, valve, dan solenoid elektrik yang mengawal aliran fluid ke clutch pack dan band — inilah yang menentukan gear mana yang digunakan. Apabila valve body rosak, gejala yang paling biasa ialah gear tersentak semasa tukar, gear lambat engage, atau gearbox masuk limp mode (hanya boleh guna gear 3). Repair valve body biasanya mengambil masa 1–2 hari dan jauh lebih murah daripada overhaul penuh.',
    whoNeeds: 'Pemilik kereta yang mengalami gear tersentak semasa tukar gear, terutamanya dari gear 1 ke 2 atau 2 ke 3. Juga untuk kereta yang masuk limp mode atau menunjukkan fault code berkaitan shift solenoid.',
    faq: [
      { q: 'Apa tanda valve body rosak?', a: 'Gear tersentak semasa tukar, gear lambat masuk, gearbox masuk limp mode, atau fault code berkaitan shift solenoid (P0750–P0770).' },
      { q: 'Bolehkah valve body dibaiki tanpa keluarkan gearbox?', a: 'Ya, dalam kebanyakan kes valve body boleh diakses dengan keluarkan oil pan tanpa perlu keluarkan keseluruhan gearbox. Ini menjadikan repair lebih cepat dan murah.' },
      { q: 'Berapa lama masa repair valve body?', a: 'Biasanya 1–2 hari. Lebih cepat jika solenoid sahaja yang perlu ditukar.' },
    ],
  },
  {
    slug: 'tukar-gearbox',
    title: 'Tukar Gearbox',
    description: 'Servis tukar gearbox penuh di Shah Alam. Pilihan recon atau baru untuk kes di mana overhaul tidak ekonomikal. Harga bermula RM 3,000.',
    content: 'Dalam sesetengah kes, gearbox sudah terlalu rosak untuk di-overhaul dengan ekonomikal. Pilihan termasuk gearbox recon (rebuilt) atau gearbox baru.',
    priceRange: 'RM 3,000 – 12,000',
    steps: [
      'Diagnostic penuh untuk sahkan gearbox perlu ditukar',
      'Cari unit gearbox recon atau baru yang sesuai',
      'Keluarkan gearbox lama dari kenderaan',
      'Pasang gearbox gantian dengan mounting dan wiring yang betul',
      'Isi minyak gearbox baru mengikut spec OEM',
      'Calibrate TCM (Transmission Control Module) jika perlu',
      'Test drive komprehensif untuk pastikan semua gear berfungsi',
    ],
    details: 'Tukar gearbox adalah pilihan terakhir apabila kerosakan terlalu teruk untuk di-overhaul secara ekonomikal — contohnya apabila housing retak, gear set utama rosak, atau kerosakan melibatkan lebih dari 70% komponen dalaman. Kami menawarkan dua pilihan: gearbox recon (rebuilt, lebih murah) dan gearbox baru (dari pengeluar, lebih mahal tapi dilindungi waranti pengeluar). Sebelum mengesyorkan tukar gearbox, kami sentiasa lakukan diagnostic penuh untuk memastikan tiada alternatif repair yang lebih murah.',
    whoNeeds: 'Pemilik kereta yang gearboxnya telah didiagnosis sebagai rosak teruk dan tidak ekonomikal untuk di-overhaul. Juga untuk kereta yang telah melalui overhaul sebelum ini tetapi masalah berulang.',
    faq: [
      { q: 'Apa beza gearbox recon dan baru?', a: 'Gearbox recon (rebuilt) adalah unit gearbox yang telah dibuka, diperiksa, dan semua bahagian rosak diganti. Gearbox baru dari pengeluar. Recon lebih murah (RM 3,000–8,000) manakala baru lebih mahal (RM 8,000–12,000+).' },
      { q: 'Berapa lama masa tukar gearbox?', a: 'Biasanya 2–3 hari termasuk masa untuk mendapatkan unit gantian dan calibration.' },
      { q: 'Adakah tukar gearbox termasuk waranti?', a: 'Ya, gearbox recon dan baru kedua-duanya ada waranti. Tempoh bergantung kepada pembekal dan jenis unit.' },
    ],
  },
  {
    slug: 'diagnostic-gearbox',
    title: 'Diagnostic Gearbox',
    description: 'Servis diagnostik gearbox di Shah Alam menggunakan OBD-II scanner. Kenal pasti masalah sebenar sebelum baiki. Bermula RM 50.',
    content: 'Kami menggunakan alat diagnostik OBD-II untuk membaca fault code, memantau suhu transmisi, RPM, dan parameter lain secara real-time. Ini membolehkan kami kenal pasti punca sebenar tanpa meneka.',
    priceRange: 'RM 50 – 150',
    steps: [
      'Sambungkan alat OBD-II ke port diagnostik kenderaan',
      'Baca dan analisis semua fault code (DTC) berkaitan transmisi',
      'Monitor live data: suhu gearbox, RPM input vs output, tekanan fluid',
      'Test drive dengan data logging untuk tangkap masalah intermittent',
      'Analisis keputusan dan bandingkan dengan baseline data kami',
      'Berikan laporan dan cadangan repair yang tepat',
    ],
    details: 'Diagnostic gearbox adalah langkah pertama yang paling penting sebelum sebarang repair. Tanpa diagnostic yang betul, bengkel hanya meneka — dan tekaan yang salah bermakna wang dan masa yang terbuang. Kami menggunakan alat OBD-II profesional yang mampu membaca bukan sahaja fault code, tetapi juga data masa nyata seperti suhu fluid transmisi, tekanan hidraulik, RPM shaft input dan output, dan status solenoid. Data ini dibandingkan dengan baseline yang kami simpan dalam database untuk lebih dari 60 profil transmisi — membolehkan kami kenal pasti masalah dengan tepat sebelum mula baiki.',
    whoNeeds: 'Sesiapa yang mengalami masalah gearbox dan belum pasti punca sebenar. Diagnostic adalah langkah pertama yang penting sebelum membelanjakan wang untuk repair. Juga berguna sebagai pemeriksaan pencegahan untuk kereta yang melebihi 100,000 km.',
    faq: [
      { q: 'Apa itu fault code gearbox?', a: 'Fault code (DTC) adalah kod yang disimpan oleh komputer kereta apabila mengesan masalah. Contoh: P0700 (masalah umum transmisi), P0730 (incorrect gear ratio), P0750 (shift solenoid A). Kod ini membantu mengenal pasti punca masalah.' },
      { q: 'Berapa lama masa diagnostic?', a: 'Diagnostic asas mengambil 15–30 minit. Jika memerlukan test drive dengan data logging, boleh mengambil masa 30–60 minit.' },
      { q: 'Adakah bayaran diagnostic tolak dari kos repair?', a: 'Ya, bayaran diagnostic akan ditolak daripada kos repair jika anda meneruskan servis di bengkel kami.' },
    ],
  },
  {
    slug: 'tukar-torque-converter',
    title: 'Tukar Torque Converter',
    description: 'Servis tukar torque converter di Shah Alam. Penyelesaian untuk kereta bergetar pada 40-60 km/j. Harga bermula RM 1,500.',
    content: 'Torque converter adalah komponen yang memindahkan kuasa dari enjin ke gearbox. Lockup clutch yang haus menyebabkan getaran pada kelajuan 40-60 km/j — masalah biasa pada Perodua 4AT.',
    priceRange: 'RM 1,500 – 3,000',
    steps: [
      'Diagnostic untuk sahkan torque converter sebagai punca getaran',
      'Keluarkan gearbox dari kenderaan untuk akses torque converter',
      'Keluarkan torque converter lama',
      'Pasang torque converter baru/recon',
      'Pasang semula gearbox',
      'Isi minyak gearbox baru',
      'Test drive untuk sahkan getaran telah hilang',
    ],
    details: 'Torque converter adalah komponen bulat antara enjin dan gearbox yang memindahkan kuasa menggunakan fluid. Di dalamnya ada lockup clutch yang "mengunci" pada kelajuan tertentu untuk mengurangkan slip dan jimat minyak. Apabila lockup clutch ini haus, ia menyebabkan getaran yang jelas terasa pada kelajuan 40–60 km/j — kerana clutch tidak dapat mengunci dengan sempurna dan mula "bergetar" antara posisi lock dan unlock. Masalah ini sangat biasa pada Perodua dengan gearbox 4AT (Myvi, Alza, Bezza, Axia) dan biasanya berlaku selepas 80,000–120,000 km.',
    whoNeeds: 'Pemilik kereta yang merasakan getaran pada kelajuan 40–60 km/j, terutamanya pemilik Perodua Myvi, Alza, Bezza, dan Axia dengan gearbox 4AT. Juga untuk kereta yang menunjukkan fault code berkaitan torque converter clutch.',
    faq: [
      { q: 'Apa tanda torque converter rosak?', a: 'Getaran pada kelajuan 40–60 km/j adalah tanda paling biasa. Lain-lain termasuk RPM naik tanpa pecutan (torque converter slip), bunyi berdengung pada kelajuan rendah, dan gearbox panas.' },
      { q: 'Kenapa Perodua selalu kena masalah torque converter?', a: 'Gearbox 4AT Perodua (Jatco JF405E) mempunyai torque converter dengan lockup clutch yang cenderung haus lebih awal, terutamanya dalam keadaan trafik bandar Malaysia yang banyak stop-and-go.' },
      { q: 'Berapa lama masa tukar torque converter?', a: 'Biasanya 1–2 hari kerana gearbox perlu dikeluarkan untuk akses torque converter.' },
    ],
  },
];
