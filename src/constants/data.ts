import type { SiteData } from "../types/portfolio";

export const DATA: SiteData = {
  profile: {
    name: "Imam Nur Arifin",
    location: "Jakarta, Indonesia",
    phone: "081310363949",
    wa: "6281310363949",
    email: "imam.12ra.kkpi@gmail.com",
    linkedin: "https://linkedin.com/in/imamnura21",
    github: "https://github.com/imamnura",
    githubUsername: "imamnura",
    website: "https://imamnura.online",
    cvUrl: "#",
    careerStart: "2019-01",
    summary: {
      id: "Frontend Engineer dengan pengalaman 5+ tahun yang berspesialisasi dalam React/Next.js dan performa UI. Berpengalaman dalam memberikan landing page dengan traffic tinggi, dashboard B2B, dan sistem konten dengan SEO, aksesibilitas, dan keandalan yang kuat. Tersertifikasi dalam Agile (Scrum) dan DevSecOps, mahir memimpin sprint, menegakkan gerbang kualitas, dan berkolaborasi lintas desain, produk, dan backend untuk memberikan hasil yang terukur.",
      en: "Frontend Engineer with 5+ years of experience specializing in React/Next.js and UI performance. Experienced in delivering high-traffic landing pages, B2B dashboards, and content systems with strong SEO, accessibility, and reliability. Certified in Agile (Scrum) and DevSecOps, adept at leading sprints, enforcing quality gates, and collaborating across design, product, and backend to deliver measurable outcomes.",
    },
  },
  skills: {
    Frontend: [
      "React",
      "Next.js",
      "Vue",
      "TypeScript",
      "JavaScript",
      "HTML 5",
      "CSS 3",
      "Vite",
      "TanStack Query",
      "Micro Frontends",
    ],
    Backend: ["Node JS", "Express", "PHP"],
    "UI & Styling": [
      "Material UI",
      "Tailwind",
      "Ant Design",
      "SCSS",
      "BEM Methodology",
      "Accessibility",
    ],
    "State Management": ["Context", "Redux", "Zustand"],
    "Testing & Docs": [
      "Jest",
      "Enzyme",
      "Storybook",
      "React Testing Library",
      "Vitest",
      "MSW",
      "SonarQube",
    ],
    "Security & Auth": ["OAuth 2.0 / OIDC (PKCE)", "RBAC"],
    "Performance & SEO": [
      "Lighthouse",
      "Image Optimization",
      "Code Splitting",
      "Google Analytics",
      "Sitemaps",
    ],
    "DevOps & Quality": [
      "Git",
      "Docker",
      "Jenkins",
      "CI/CD",
      "SonarQube",
      "Kubernetes",
      "ArgoCD",
      "Nx",
      "Biome",
    ],
    Tools: ["Agile Scrum", "Jira", "Figma", "MySQL", "Firebase"],
  },
  experiences: [
    {
      id: "bluebird",
      current: true,
      company: "Bluebird Group",
      location: "Indonesia",
      role: "Frontend Engineer",
      periodId: "Jan 2026 - Sekarang",
      periodEn: "Jan 2026 - Present",
      summary: {
        id: "Membangun dan memelihara aplikasi internal maupun publik berskala enterprise untuk perusahaan transportasi terbesar di Indonesia: platform manajemen area berbasis peta, suite IAM/RBAC, web reservasi pelanggan, modul keuangan, dan modul operasional armada.",
        en: "Building and maintaining internal and customer-facing web applications for Indonesia's largest taxi and transportation group: Area Management (maps), IAM/RBAC, Reservation Web, Finance, Fleet Operations (Vehicle Care & Claims), and release automation.",
      },
      stack: [
        "React",
        "TypeScript",
        "Next.js",
        "Vite",
        "TanStack Query",
        "Tailwind CSS",
        "OAuth 2.0 / PKCE",
        "RBAC",
        "Leaflet",
        "Vitest",
        "SonarQube",
        "Jenkins",
        "Docker",
        "Kubernetes",
      ],
      highlightsId: [
        "Fokus pada arsitektur micro-frontend berbasis library npm yang dipublikasikan ke registry internal.",
        "Mengimplementasikan autentikasi OAuth 2.0 / OIDC dengan PKCE dan RBAC multi-lapis.",
        "Menjaga kualitas kode lewat unit/integration test, SonarQube, dan Biome.",
        "Mengotomasi proses rilis dan CI/CD yang mengurangi pekerjaan manual tim.",
      ],
      highlightsEn: [
        "Focus on micro-frontend architecture delivered as versioned npm libraries on the internal registry.",
        "Implemented OAuth 2.0 / OIDC authentication with PKCE and multi-layer RBAC.",
        "Kept code quality high with unit and integration tests, SonarQube, and Biome.",
        "Automated release and CI/CD processes that remove repetitive work from the team.",
      ],
      missions: [
        {
          id: "area-management",
          title: "Area Management (BB-One)",
          summary: {
            id: "Platform manajemen area geografis (polygon, titik, radius) dan landmark di atas peta interaktif. Arsitektur micro-frontend berbasis npm library (parent, am-component, landmark) yang dipakai lintas aplikasi (bb-one, golden, etimesheet).",
            en: "A map-based platform for managing geographic areas (polygon, point, radius) and landmarks, architected as a micro-frontend of published npm libraries (parent, am-component, landmark) shared across several Bluebird applications (bb-one, golden, etimesheet).",
          },
          highlights: {
            id: [
              "Autentikasi & RBAC di aplikasi parent: login OIDC Authorization Code + PKCE + state, token exchange, silent refresh lewat axios interceptor, serta routing dan sidebar dinamis dari data RBAC.",
              "Fitur peta: pembuatan area berbasis strategy engine untuk polygon, titik, dan radius; reference marker dan wizard navigation point; filter, edit, aktif/nonaktif, dan sinkronisasi data.",
              "Bulk upload Excel dengan validasi (maks. 5 MB / 50 baris) dan laporan baris gagal beserta opsi unggah ulang.",
              "Landmark: CRUD dengan polygon drawing dan subplace, serta pencarian.",
              "Responsif mobile: drawer sidebar dan layout modal/mobile.",
              "Kualitas & CI/CD: 380 file test di tiga repo (Vitest + React Testing Library, plus integration test), threshold coverage 80%, SonarQube quality gate, pipeline Jenkins → Docker → Kubernetes (ArgoCD), dan Kitbird Monitoring.",
              "Dokumentasi bilingual (ID/EN): arsitektur, API, flow, risk analysis, tech debt, dan impact analysis.",
            ],
            en: [
              "Authentication & RBAC in the shell: OIDC Authorization Code flow with PKCE and state, token exchange, silent refresh via axios interceptors, and routes/sidebar generated dynamically from RBAC permissions.",
              "Map features: a strategy-engine-based creation flow for polygon, point and radius areas; reference markers and a navigation-point wizard; filtering, editing, activation/deactivation and data sync.",
              "Bulk Excel upload with validation (5 MB / 50-row limits) and a failed-row report with re-upload.",
              "Landmarks: full CRUD with polygon drawing, sub-places and search.",
              "Mobile experience: drawer navigation and responsive modals/layout.",
              "Quality & delivery: 380 test files across the repos (Vitest + React Testing Library, plus integration tests), an 80% coverage threshold, SonarQube quality gate in CI, Jenkins → Docker → Kubernetes (ArgoCD) pipelines, and Kitbird Monitoring.",
              "Bilingual (ID/EN) architecture, API, flow, risk and impact-analysis docs.",
            ],
          },
          stack: [
            "React 19",
            "TypeScript",
            "Vite",
            "TanStack Query",
            "react-router",
            "Leaflet",
            "Geoman",
            "react-hook-form",
            "styled-components",
            "Vitest",
            "SonarQube",
            "Jenkins",
            "Docker",
            "Kubernetes",
          ],
          scale: {
            id: "601 commit pribadi · ±770 file source di am-component · 14 komponen terekspor · 22 tag rilis",
            en: "601 commits · ~770 source files in am-component · 14 exported components · 22 release tags",
          },
        },
        {
          id: "iam-rbac",
          title: "IAM / RBAC Suite",
          summary: {
            id: "Suite admin untuk mengelola siapa boleh mengakses apa di seluruh aplikasi Bluebird. Lima repo membentuk satu produk: parent-dashboard sebagai shell, serta role-module, user-module, tenant-module, dan client-module sebagai paket npm terpisah (@iam/*) yang di-lazy-load oleh shell.",
            en: "An admin suite that controls who can access what across Bluebird applications. Five repositories form one product: parent-dashboard (shell) and four lazy-loaded packages (@iam/role-module, user-module, tenant-module, client-module).",
          },
          highlights: {
            id: [
              "Kontributor utama modul Role (161 commit) dan User (96 commit); juga tenant-module (45), client-module (47), dan parent-dashboard (33).",
              "Autentikasi & RBAC: login SSO PKCE, rute dan sidebar berbasis hak akses dari backend, dan pola yang saya standarkan lalu porting ke modul lain agar konsisten.",
              "Tooling modern: migrasi dari ESLint/Prettier ke Biome (233 aturan ESLint: 142 dipetakan ke Biome, 56 ditangani formatter, 32 tidak dapat diimplementasikan).",
              "Kualitas: ±470 file test; dokumentasi mencatat coverage 100% untuk core/common di role-module dan ±99,8% untuk shell parent-dashboard.",
              "Dokumentasi fitur lengkap (PRD, design, architecture, API, flow, testing, risk analysis, impact analysis) dan skenario QA, misalnya 19 dokumen untuk fitur Organization.",
              "CI/CD: Jenkins (testing & SonarQube, build, deploy) ke Huawei Cloud Kubernetes dengan strategi branch develop → staging → production.",
            ],
            en: [
              "Main contributor to the Role (161 commits) and User (96 commits) modules; also tenant-module (45), client-module (47) and parent-dashboard (33).",
              "Auth & RBAC: PKCE SSO login and permission-driven routing/sidebar. I standardized the pattern and ported it across modules for consistency.",
              "Modern tooling: migrated linting from ESLint/Prettier to Biome: of 233 ESLint rules, 142 were mapped directly, 56 were covered by the formatter and 32 could not be implemented.",
              "Quality: ~470 test files; repo docs record 100% coverage for role-module's core/common and ~99.8% for the shell.",
              "Full feature docs (PRD, design, architecture, API, flow, testing, risk and impact analysis) plus QA scenarios, e.g. 19 documents for the Organization feature.",
              "CI/CD: Jenkins (tests, SonarQube, build, deploy) to Huawei Cloud Kubernetes with a develop → staging → production branch strategy.",
            ],
          },
          stack: [
            "React 19",
            "TypeScript",
            "Vite",
            "Nx",
            "TanStack Query",
            "react-router",
            "react-hook-form + yup",
            "styled-components",
            "axios",
            "Vitest + RTL + MSW",
            "Biome",
            "Jenkins",
            "Docker",
            "Kubernetes",
          ],
          scale: {
            id: "5 repo · 382 commit pribadi · ±1.300 file TS/TSX · ±470 file test",
            en: "5 repositories · 382 commits · ~1,300 TS/TSX files · ~470 test files",
          },
        },
        {
          id: "reservation-web",
          title: "MyBlueBird Reservation Web",
          url: "https://reservation.bluebirdgroup.com/id/car-rental",
          summary: {
            id: "Frontend layanan pemesanan transportasi online Bluebird Group untuk Airport Transfer dan Car Rental (Next.js 16, React 19, bilingual ID/EN) yang melayani pelanggan B2C, korporat, dan wisatawan. Aplikasi ini adalah presentation layer; seluruh logika bisnis ada di reservation API lewat proxy internal Next.js.",
            en: "The customer-facing front end of Bluebird's online transport booking for Car Rental and Airport Transfer (Next.js 16, React 19, bilingual ID/EN), serving consumers, corporate users and tourists. It is a presentation layer; business logic lives in the reservation API, reached through an internal Next.js proxy.",
          },
          highlights: {
            id: [
              "Alur Car Rental & Airport Transfer: pencarian area/paket (harian/per jam), daftar armada, detail pesanan, dialog bisnis, pilihan promo, dan alur pembayaran.",
              "Analytics e-commerce (Google Tag Manager): event view_item_list, select_item, view_item, add_to_cart, begin_checkout, add_payment_info, select_promotion, dan sukses pembayaran untuk kedua layanan.",
              "SEO & aksesibilitas: meta SEO halaman beranda dan layanan, serta audit aksesibilitas untuk Car Rental dan Airport Transfer.",
              "Keamanan: perbaikan celah manipulasi HMAC pada daftar armada dan detail booking Airport Transfer, serta perbaikan ReDoS regex dan security hotspot SonarQube.",
              "Kualitas kode: sekitar 75 dari 137 commit ada di inisiatif unit test dan tech debt; suite test naik dari 56 menjadi 464 file (4.458 test lulus).",
              "Pengalaman mobile: search bar dan map drawer khusus mobile.",
              "Operasional: endpoint healthcheck dan pipeline Jenkins → Docker → Kubernetes (Develop/Staging/Production).",
            ],
            en: [
              "Booking flows: search by area and package (daily/hourly), fleet lists, order detail, business-rule dialogs, promo selection and payment.",
              "E-commerce analytics (Google Tag Manager): view_item_list, select_item, view_item, add_to_cart, begin_checkout, add_payment_info, select_promotion and payment-success events for both services.",
              "SEO & accessibility: homepage and service meta tags, and accessibility audits for both products.",
              "Security: fixed an HMAC-tampering weakness in the Airport Transfer fleet list and booking detail, plus ReDoS regex fixes and SonarQube security-hotspot remediation.",
              "Code quality: about 75 of 137 commits belong to a unit-test and tech-debt initiative; the suite grew from 56 to 464 test files (4,458 passing tests).",
              "Mobile: dedicated mobile search bar and map drawer.",
              "Operations: health-check endpoint and Jenkins → Docker → Kubernetes pipeline (Develop/Staging/Production).",
            ],
          },
          stack: [
            "Next.js 16 (App Router)",
            "React 19",
            "TypeScript 5",
            "Tailwind CSS 4",
            "shadcn/ui",
            "next-intl",
            "react-hook-form + zod",
            "Google Maps + Leaflet",
            "Redis",
            "Vitest + RTL + MSW",
            "SonarQube",
            "Jenkins",
            "Docker",
            "Kubernetes",
          ],
          scale: {
            id: "137 commit pribadi dari 328 total (Mei–Sep 2026) · 2 layanan utama · 2 bahasa",
            en: "137 commits of 328 total (May–Sep 2026) · 2 core services · 2 languages",
          },
        },
        {
          id: "finance",
          title: "Finance: Hutang Subcon & Finance Dashboard",
          summary: {
            id: "Finance Dashboard adalah shell untuk suite keuangan Bluebird (SSO, sidebar, routing berbasis RBAC) yang memuat @finance/hutang-subcon sebagai modul. Modul ini mengelola utang ke subkontraktor vehicle-care (vendor cuci dan perawatan armada) yang klaimnya berasal dari sistem Personalia.",
            en: "Finance Dashboard is the shell for Bluebird's finance suite (SSO, sidebar, RBAC routing) and loads @finance/hutang-subcon as a module. The module manages money owed to vehicle-care subcontractors (washing and maintenance vendors) whose claims originate in the Personalia system.",
          },
          highlights: {
            id: [
              "Konfirmasi Klaim: daftar klaim pending dengan filter, multi-select, dan bulk approve.",
              "Hutang Subcon Aktif: baris expandable, aksi cicilan/pelunasan dan edit angsuran; setelah cicilan sukses, Bon tampil sebagai pratinjau PDF terautentikasi.",
              "Laporan Hutang Subcon: laporan berbasis API dengan filter, sort server-side, infinite scroll, ekspor PDF, dan drill-down mutasi saldo; Master Subcon dengan pencarian dan infinite scroll.",
              "Finance Dashboard (shell): SSO Authorization Code + PKCE (Keycloak/IAM) dan RBAC menu dengan tujuh lapisan kontrol (rute, sidebar, feature flag, route guard, halaman NoAccess, redirect awal, header Role-Id/App-Id untuk validasi ulang di backend).",
              "Debugging: memperbaiki redirect OIDC yang macet di loading dan bug pencocokan rute berjudul sama.",
              "Keamanan & dependency: perbaikan ReDoS pada helper PKCE, 11+ temuan SonarQube, upgrade Vite 5→8 dan Vitest 2→5 yang menghilangkan 3 CVE kritis di toolchain dev, dan log auth yang tidak lagi membocorkan code_verifier.",
              "CI/CD: Jenkins + SonarQube + Trivy, deploy ke Huawei Cloud Kubernetes (ArgoCD), nginx dengan CSP per environment.",
            ],
            en: [
              "Claim confirmation: pending claims with filters, multi-select and bulk approve.",
              "Active payables: expandable rows with installment/settlement and installment editing; after a payment, the receipt opens as an authenticated PDF preview.",
              "Payables report: API-backed report with server-side sort, infinite scroll, PDF export and a balance-movement drill-down; searchable subcontractor master with infinite scroll.",
              "Finance Dashboard shell: SSO via Authorization Code + PKCE (Keycloak/IAM) and a seven-layer RBAC model (routes, sidebar, feature flags, route guard, no-access gate, home redirect, Role-Id/App-Id headers for backend re-validation).",
              "Debugging: resolved an OIDC redirect that hung on the loading screen and a route-matching bug for routes sharing a title.",
              "Security & dependencies: ReDoS fix in the PKCE helper, 11+ SonarQube findings, Vite 5 → 8 / Vitest 2 → 5 upgrades that removed 3 critical dev-toolchain CVEs, and auth logs that no longer expose the code_verifier.",
              "CI/CD: Jenkins + SonarQube + Trivy, Huawei Cloud Kubernetes (ArgoCD), per-environment nginx CSP.",
            ],
          },
          stack: [
            "React 19",
            "TypeScript",
            "Vite",
            "Nx",
            "TanStack Query",
            "react-router",
            "axios",
            "Tailwind CSS 4",
            "Vitest + RTL",
            "SonarQube",
            "Jenkins",
            "Docker",
            "Kubernetes",
            "ArgoCD",
          ],
          scale: {
            id: "107 commit pribadi (48 hutang-subcon + 59 finance-dashboard) · 2 rilis production v1.0.0 (Oktober 2026) · 64 + 31 file test · coverage 94–100% (menurut dokumentasi repo)",
            en: "107 commits · production v1.0.0 releases in October 2026 · 64 + 31 test files · 94–100% coverage (per repo docs)",
          },
        },
        {
          id: "personalia",
          title: "Personalia BB-One: Vehicle Care & Claims",
          summary: {
            id: "Modul operasional armada pada aplikasi internal BB-One Personalia: Cuci Kendaraan (pencatatan cuci armada harian, laporan tagihan ke subkontraktor, angsuran hutang subcon) dan Klaim kerusakan kendaraan non-pengemudi yang ditagihkan ke subkontraktor.",
            en: "Fleet-operations modules in Bluebird's internal BB-One Personalia app: Vehicle Care (daily vehicle-wash recording, subcontractor billing reports, debt-installment tracking) and Claims (non-driver vehicle damage claims billed to subcontractors).",
          },
          highlights: {
            id: [
              "List Cuci Armada: pilih layanan (Meter, Golden Bird, Big Bird) dan tanggal; periode otomatis; penandaan Cuci / Cuci Full / Cuci Bengkel per kendaraan dan penugasan subcon; bulk update; alur status DRAFT → TERSIMPAN → SELESAI; simpan hanya baris yang berubah.",
              "Laporan Cuci Armada: tagihan per bulan/periode/layanan, ringkasan jumlah cuci per kelas dengan nilai tagihan dan potongan angsuran, pagination server-side dengan prefetch, unduh PDF dan siklus Bon (cetak, cetak ulang, batalkan).",
              "Angsuran Hutang Subcon: laporan read-only per periode dengan filter server-side; menggantikan 34 baris mock dengan integrasi API nyata.",
              "Klaim: daftar dengan pencarian dan filter, pembuatan lewat modal dengan simpan/lanjut/hapus draft, upload foto tervalidasi (maks. 2 MB per file, maks. 5 foto) dengan lightbox, detail dengan edit status bengkel dan ekspor laporan.",
              "Alur Standard/Laka (kesalahan pengemudi) sudah dibangun sebagai scaffolding (±1.960 baris produksi + ±1.470 baris test) menunggu dukungan backend.",
              "44 dokumen teknis berbahasa Indonesia (33 vehicle-care, 11 klaim); docs mencatat 1.124 test untuk kedua modul.",
            ],
            en: [
              "Daily wash list: choose service (Meter, Golden Bird, Big Bird) and date; billing period derived automatically; per-vehicle wash type and subcontractor assignment; bulk update; DRAFT → SAVED → FINAL status flow; save only changed rows.",
              "Wash report: per month/period/service billing, wash counts by class with billed amounts and installment deductions, server-side pagination with next-page prefetch, PDF download and receipt cycle (print, reprint, cancel).",
              "Subcontractor installment report: server-side filtered report; replaced 34 hard-coded mock rows with live API integration.",
              "Claims: list with search and filters, creation via modal with draft save, resume and delete, validated photo upload (2 MB per file, up to 5 photos) with a lightbox, and a detail page with workshop-status editing and report export.",
              "Built the full Standard/Laka (driver-fault) flow as scaffolding (~1,960 production and ~1,470 test lines), ready for when the backend supports it.",
              "44 technical documents in Indonesian (33 Vehicle Care, 11 Claims); docs record 1,124 tests across both modules.",
            ],
          },
          stack: [
            "React 18",
            "TypeScript",
            "TanStack Query",
            "react-hook-form + yup",
            "styled-components",
            "axios",
            "Jest + Testing Library",
            "RBAC",
          ],
          scale: {
            id: "±88 commit pada dua fitur · ±17 + 5 grup endpoint API · 44 dokumen · 137 file test",
            en: "~88 commits · 44 docs · 137 test files",
          },
        },
        {
          id: "automate-deploy",
          title: "Automate Deploy (fe-deploy)",
          summary: {
            id: "CLI internal (TypeScript/Node) yang mengotomasi pemicu dan pemantauan build Jenkins frontend, termasuk pengisian token npm dan urutan build modul → parent. Menghilangkan proses manual copy-paste token dan pengecekan versi, dibangun dalam ±2 minggu dengan test suite yang tidak menyentuh server asli.",
            en: "An internal TypeScript/Node CLI that automates triggering and monitoring Jenkins frontend builds, including npm-token entry and module → parent build sequencing, replacing manual copy-paste and version checks. Built in about two weeks with a test suite that never touches real servers.",
          },
          highlights: {
            id: [
              "Masalah: pipeline Jenkins berhenti di input token npm dengan timeout 30–60 detik, sehingga developer menyalin token dari Verdaccio dev dan prod secara manual untuk setiap build.",
              "Satu perintah yang mengklasifikasi otomatis modul, parent, atau standalone dari konfigurasi Jenkins dan package.json, tanpa file konfigurasi manual.",
              "Memicu build (atau menempel ke build yang sudah antre/berjalan), mengirim token lewat REST, dan membangun modul berurutan; modul berikutnya hanya jalan jika sebelumnya sukses.",
              "Sebelum parent dibangun, memverifikasi versi: parent harus memasang versi modul yang baru terbit (@latest, @staging, versi pin, dan range).",
              "Pengaman: validasi peran, pemblokiran parent dengan versi usang, retry untuk error jaringan sementara, pemisahan environment, dan token tidak pernah tampil di log.",
              "±2.900 baris source dan ±3.400 baris test dengan fake Jenkins dan fake Verdaccio; dokumentasi mencakup README, USAGE, ARCHITECTURE, TROUBLESHOOTING, dan daftar tech debt (18 item).",
            ],
            en: [
              "Problem: Jenkins pipelines paused at an npm-token input step with a 30–60 second timeout, so developers copied tokens from the dev and prod Verdaccio registries by hand for every build.",
              "One command that auto-classifies each package as module, parent or standalone from Jenkins and package.json, with no manual config file.",
              "Triggers the build (or attaches to one already queued or running), submits tokens over REST, and builds modules sequentially, continuing only if the previous build succeeded.",
              "Before the parent builds, verifies versions: the parent must install the module version just published (@latest, @staging, pinned versions and ranges).",
              "Safeguards: role validation, blocking of parents pinned to stale versions, retries on transient network errors, per-environment behavior, and masked tokens in logs.",
              "~2,900 lines of source and ~3,400 lines of tests using a fake Jenkins and fake Verdaccio; docs include README, usage guide, architecture, troubleshooting and an 18-item tech-debt register.",
            ],
          },
          stack: [
            "TypeScript",
            "Node.js 20+",
            "tsx",
            "node:test",
            "Biome",
            "Jenkins REST API",
            "Verdaccio",
            "Playwright",
          ],
          scale: {
            id: "22 commit pribadi dari 23 (9–24 Nov 2026) · 16 file source · 11 file test",
            en: "22 of 23 commits (Nov 9–24, 2026) · 16 source files · 11 test files",
          },
        },
      ],
    },
    {
      company: "Telkom Indonesia",
      location: "Jakarta, Indonesia",
      role: "Frontend Developer",
      periodId: "Nov 2020 - Okt 2025",
      periodEn: "Nov 2020 - Oct 2025",
      highlightsId: [
        "Membangun UI tingkat lanjut (drag-and-drop boards, lead/broadcast, offer/PO), menghasilkan pengurangan waktu pemrosesan end-to-end sebesar 25%.",
        "Membangun tagihan & pembayaran terintegrasi, mengurangi waktu pemrosesan 30-40%.",
        "Meningkatkan kualitas dengan Jest/Enzyme dan komponen Storybook, mengurangi >80% cacat UI.",
        "Mengotomatiskan rilis dengan Jenkins CI/CD, Docker, dan SonarQube.",
      ],
      highlightsEn: [
        "Built advanced UI (drag-and-drop boards, lead/broadcast, offer/PO), resulting in a 25% reduction in end-to-end processing time.",
        "Built integrated billing & payments, reducing processing time 30-40%.",
        "Enhanced quality with Jest/Enzyme tests and Storybook, leading to >80% reduction in UI defects.",
        "Automated releases with Jenkins CI/CD, Docker, and SonarQube quality gates.",
      ],
    },
    {
      company: "Blanja.com",
      location: "Jakarta, Indonesia",
      role: "Frontend Developer",
      periodId: "Sept 2019 - Okt 2020",
      periodEn: "Sept 2019 - Oct 2020",
      highlightsId: [
        "Mengoptimalkan frontend Vue/SCSS, memangkas waktu muat halaman sebesar 25-35% (Lighthouse).",
        "Mengirimkan komponen berbasis sistem desain yang dapat digunakan kembali, mempercepat fitur 20%.",
        "Mengoordinasikan tim lintas fungsi (UI/UX, Backend, QA) melalui komunikasi yang efektif.",
      ],
      highlightsEn: [
        "Optimized Vue/SCSS frontend, cutting page load time by 25-35% (Lighthouse).",
        "Shipped reusable, design system-based components, accelerating feature delivery by 20%.",
        "Coordinated cross-functional teams (UI/UX, Backend, QA) through effective communication.",
      ],
    },
    {
      company: "SALT Indonesia",
      location: "Jakarta, Indonesia",
      role: "Frontend Developer",
      periodId: "Jan 2019 - Sept 2019",
      periodEn: "Jan 2019 - Sept 2019",
      highlightsId: [
        "Menyampaikan landing page & PDP dengan traffic tinggi (Nutriclub, Bebelac, SGM) dengan skor Lighthouse naik 15-25 poin.",
        "Membangun Kalkulator Tarif BTPN dengan validasi yang kuat, meningkatkan penyelesaian 10-20%.",
        "Menyusun SCSS dan menerapkan metodologi BEM untuk CSS modular, mempercepat iterasi 20%.",
      ],
      highlightsEn: [
        "Delivered high-traffic landing pages & PDPs (Nutriclub, Bebelac, SGM) with Lighthouse scores up 15-25 pts.",
        "Built BTPN Tariff Calculator with robust validation, increasing completion by 10-20%.",
        "Structured SCSS and implemented BEM methodology for modular CSS, accelerating iteration by 20%.",
      ],
    },
  ],
  projects: [
    {
      title: "MyCarrier Platform",
      descId:
        "Proyek web untuk Divisi Layanan Wholesale Telkom dengan landing page dan dashboard manajemen. Platform ini dirancang untuk menangani transaksi B2B dalam skala besar dengan antarmuka yang ramah pengguna. Fitur-fitur utama mencakup manajemen lead, drag-and-drop board untuk pelacakan penjualan, dan integrasi penawaran harga. Seluruh sistem telah dioptimalkan untuk memberikan performa muat halaman (page load) yang cepat dan aksesibilitas tingkat lanjut, memastikan operasional perusahaan berjalan mulus tanpa kendala teknis berarti.",
      descEn:
        "Web projects for Telkom's Wholesale Service Division with landing page and management dashboard. The platform is designed to handle large-scale B2B transactions with a user-friendly interface. Key features include lead management, drag-and-drop boards for sales tracking, and quotation integration. The entire system has been optimized for fast page load performance and advanced accessibility, ensuring smooth company operations without significant technical hurdles.",
      tags: ["React", "Dashboard", "Tailwind CSS", "Redux", "Corporate API"],
      gradient: "from-red-600 to-rose-900",
      shadow: "shadow-red-900/20",
      demoUrl: "https://mycarrier.telkom.co.id",
      images: [
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=2070&auto=format&fit=crop",
      ],
    },
    {
      title: "MoLea Wiz LMS",
      descId:
        "Platform pembelajaran (Onboarding) untuk karyawan memahami kebijakan dan pedoman perusahaan. Sistem ini menyajikan materi edukasi interaktif yang mencakup kuis, video pembelajaran, dan progres penyelesaian modul. WebView disematkan secara responsif agar karyawan dapat belajar melalui aplikasi mobile perusahaan, dengan dashboard komprehensif untuk HR guna memantau skor dan keterlibatan staf baru secara real-time.",
      descEn:
        "Learning platform (Onboarding) for employees to understand company policies and guidelines. The system presents interactive educational materials including quizzes, instructional videos, and module completion progress. WebViews are embedded responsively so employees can learn via the company's mobile app, with a comprehensive dashboard for HR to monitor scores and engagement of new staff in real-time.",
      tags: ["React", "WebView", "LMS", "Context API", "SCSS"],
      gradient: "from-blue-500 to-cyan-600",
      shadow: "shadow-blue-900/20",
      demoUrl: "#",
      images: [
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop",
      ],
    },
    {
      title: "STANBRAIN",
      descId:
        "Platform pendidikan interaktif dan materi latihan untuk persiapan ujian akademik PKN STAN dan CPNS. Menyediakan ribuan bank soal TryOut berskala nasional secara bersamaan dengan sistem penilaian real-time yang akurat. Dibuat menggunakan Next.js untuk mendapatkan SEO dan kecepatan render halaman yang luar biasa, memastikan ribuan siswa dapat mengaksesnya secara bersamaan tanpa degradasi performa server.",
      descEn:
        "Interactive educational platform and practice materials for academic exam preparation (PKN STAN and CPNS). Provides thousands of nationwide TryOut question banks concurrently with an accurate real-time grading system. Built using Next.js to achieve outstanding SEO and page rendering speed, ensuring thousands of students can access it simultaneously without server performance degradation.",
      tags: ["Next.js", "EdTech", "Tailwind CSS", "Zustand", "Node.js"],
      gradient: "from-amber-500 to-orange-600",
      shadow: "shadow-orange-900/20",
      demoUrl: "https://stanbrain.com",
      images: [
        "https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=2074&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=1974&auto=format&fit=crop",
      ],
    },
    {
      title: "Blanja.com",
      descId:
        "Sistem e-commerce nasional yang dikembangkan bersama Telkom & eBay untuk jutaan pengguna. Membantu ribuan UMKM lokal berjualan dan menembus pasar internasional. Mengutamakan optimasi front-end yang kompleks, mengingat jumlah traffic yang sangat tinggi setiap harinya. Melibatkan refactoring arsitektur komponen Vue dan SCSS untuk menekan waktu muat dan menjamin antarmuka pengguna bebas lag di berbagai perangkat genggam.",
      descEn:
        "National e-commerce system co-developed by Telkom & eBay for millions of users. Helping thousands of local SMEs sell and penetrate international markets. Prioritizes complex front-end optimization, considering the extremely high daily traffic volume. Involved refactoring Vue component architecture and SCSS to reduce load times and ensure lag-free user interfaces across various handheld devices.",
      tags: ["Vue.js", "E-Commerce", "SCSS", "Vuex", "High Traffic"],
      gradient: "from-orange-600 to-red-600",
      shadow: "shadow-red-900/20",
      demoUrl: "#",
      images: [
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070&auto=format&fit=crop",
      ],
    },
    {
      title: "Aetra Workforce System",
      descId:
        "Sistem berbasis web PHP & Laravel untuk memfasilitasi tugas administratif dan pemantauan pekerjaan harian di PT Aetra Air Jakarta. Diciptakan untuk mempermudah mandor dan pekerja lapangan dalam melacak inventaris alat, absensi, hingga laporan tugas. Dilengkapi dengan manajemen role dan izin yang kompleks, serta integrasi pelaporan berbasis grafik agar manajemen atas dapat melakukan audit dengan mudah setiap akhir bulan.",
      descEn:
        "PHP & Laravel web-based system to facilitate administrative tasks and monitoring of daily work at PT Aetra Air Jakarta. Created to simplify the process for foremen and field workers in tracking tool inventory, attendance, and task reports. Equipped with complex role and permission management, as well as graphic-based reporting integration so top management can easily perform audits at the end of each month.",
      tags: ["PHP", "Laravel", "Management System", "Bootstrap", "MySQL"],
      gradient: "from-sky-500 to-blue-700",
      shadow: "shadow-sky-900/20",
      demoUrl: "#",
      images: [
        "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?q=80&w=2076&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2070&auto=format&fit=crop",
      ],
    },
    {
      title: "Corporate Landing Pages",
      descId:
        "Pembuatan dan optimasi landing page korporat untuk merek terkemuka seperti Bebelac, Nutriclub, dan SGM. Target utama proyek ini adalah mencapai skor Lighthouse maksimal (>95) guna memastikan halaman muncul di halaman pertama mesin pencari. Diimplementasikan menggunakan pendekatan 'Mobile First', kompresi aset gambar (WebP), lazy loading ekstensif, serta penyematan tag meta yang presisi untuk kebutuhan analitik pemasaran.",
      descEn:
        "Creation and optimization of corporate landing pages for leading brands like Bebelac, Nutriclub, and SGM. The primary goal of these projects is achieving maximum Lighthouse scores (>95) to ensure the pages appear on the first page of search engines. Implemented using a 'Mobile First' approach, image asset compression (WebP), extensive lazy loading, and precise meta tag embedding for marketing analytic needs.",
      tags: ["HTML5/CSS3", "JavaScript", "SEO", "Performance", "WebP"],
      gradient: "from-purple-600 to-indigo-800",
      shadow: "shadow-purple-900/20",
      demoUrl: "#",
      images: [
        "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?q=80&w=2069&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=2070&auto=format&fit=crop",
      ],
    },
  ],
  certifications: [
    {
      title: "Ai For React Developers",
      issuer: "LinkedIn Learning",
      descId:
        "Pelatihan komprehensif tentang penerapan AI dan tools terkini dalam pengembangan ekosistem React.",
      descEn:
        "Comprehensive training on implementing AI and modern tools within the React ecosystem.",
    },
    {
      title: "React Server Side Rendering",
      issuer: "Linkedin Learning",
      descId:
        "Pemahaman mendalam tentang optimasi performa dan SEO menggunakan Server Side Rendering di React.",
      descEn:
        "In-depth understanding of performance optimization and SEO using Server Side Rendering in React.",
    },
    {
      title: "Next.js 15 & React",
      issuer: "Udemy",
      descId:
        "Menguasai framework Next.js 15, React versi terbaru, App Router, dan arsitektur aplikasi modern.",
      descEn:
        "Mastering Next.js 15 framework, latest React versions, App Router, and modern app architecture.",
    },
    {
      title: "Building Progressive Web Apps (PWAs)",
      issuer: "LinkedIn Learning",
      descId: "Teknik merubah web menjadi aplikasi layaknya native dengan fitur offline dan PWA.",
      descEn:
        "Techniques to transform web apps into native-like experiences with offline capabilities and PWA features.",
    },
    {
      title: "Cloud Powered Apps with Firebase",
      issuer: "LinkedIn Learning",
      descId:
        "Integrasi layanan Cloud (Firebase) untuk backend serverless, autentikasi, dan database real-time.",
      descEn:
        "Integrating Cloud services (Firebase) for serverless backend, authentication, and real-time database.",
    },
    {
      title: "Google IT Support Professional",
      issuer: "Coursera",
      descId:
        "Sertifikasi fundamental IT dari Google yang mencakup troubleshooting, sistem operasi, dan networking.",
      descEn:
        "Fundamental IT certification from Google covering troubleshooting, OS, and networking.",
    },
    {
      title: "Dasar-dasar Desain UX",
      issuer: "Google",
      descId: "Konsep dasar User Experience (UX), empati pengguna, dan desain yang human-centric.",
      descEn:
        "Fundamental concepts of User Experience (UX), user empathy, and human-centric design.",
    },
    {
      title: "Indonesia Scrum Product Owner",
      issuer: "myDigilearn",
      descId:
        "Sertifikasi Product Owner berfokus pada manajemen backlog dan penciptaan nilai dalam Agile/Scrum.",
      descEn:
        "Product Owner certification focusing on backlog management and value creation in Agile/Scrum.",
    },
    {
      title: "DevSecOps Overview & Tools",
      issuer: "myDigilearn",
      descId:
        "Penerapan siklus DevSecOps, keamanan aplikasi, dan otomatisasi menggunakan berbagai tools terkini.",
      descEn:
        "Implementation of the DevSecOps lifecycle, application security, and automation using modern tools.",
    },
  ],
};
