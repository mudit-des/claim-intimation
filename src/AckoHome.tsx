/* acko.com homepage, mobile layout, rebuilt for the prototype's starting point.
   Sizes are measured on acko.com at 375px wide and scale with the width of the
   page (or phone) they sit in, the same way the real site does. Only "Claims"
   leads anywhere; it opens the sign-in page, as on acko.com. */
import { useState, type ReactNode } from "react";
import {
  Ambulance,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Fastag,
  HealthEvaluation,
  Identity,
  PollutionCentre,
  TrafficFines,
  Translate1,
} from "@acko/icons";
import { useDemo } from "./store";

const CMS = "https://acko-cms.ackoassets.com/";
const IMG = {
  logo: "https://acko-brand.ackoassets.com/brand/vector-svg/gradient/gradient-horizontal.svg",
  leaves: "https://acko-cms-dev.s3.ap-south-1.amazonaws.com/olive_Leaves_e9844beef8.svg",
  car: CMS + "car_home_primary_1_d8eb451ffd.webp",
  health: CMS + "Health_Homepage_Enhancement_V2_d9db8d1067_26d76d2661_96f9131054.webp",
  life: CMS + "Life_home_card_9_fb9ea9015b.webp",
  bike: CMS + "Bike_Homepage_Enhancement_V2_a17b8941e9_8760ef6048.webp",
  travel: CMS + "Travel_Homepage_Enhancement_V2_c270f586d8_4d9b3a96cb_b2a93358f0.webp",
  airpass: CMS + "Airpass_homepage_ce7e25ce7e.webp",
  claimVideo: CMS + "Claim_video_31d8c924a9.webm",
  showroomBg: CMS + "Image_N3_mobile_61d1a001cc.webp",
  platform: CMS + "Ellipse_1_e243297f2d.webp",
  seltos: CMS + "Kia_Seltos_ab54c34667.webp",
  ackoDrive: CMS + "ACKO_Drive_wide_0f43e08c1c.svg",
  serviceCar: CMS + "car_image_0bf84d18c9.webp",
  serviceAmbulance: CMS + "ambulance_image_5bc4f52335.webp",
  appPhone: CMS + "Challan_1_1884af3e97.webp",
  stores: CMS + "App_play_store_logo_7e0e16ef9d.svg",
  logoWhite: CMS + "White_Acko_logo_f520681d98.svg",
};

/* ---------------- header ---------------- */
function Nav() {
  const { act } = useDemo();
  return (
    <nav className="ah-nav">
      <div className="ah-nav-bar">
        <img src={IMG.logo} alt="ACKO" className="ah-nav-logo" />
        <div className="ah-nav-right">
          <button type="button" className="ah-claims" onClick={() => act.go("entry")}>
            Claims
          </button>
          <span className="ah-lang" aria-label="Language">
            <Translate1 aria-hidden="true" />
            <span className="ah-lang-chev">
              <ChevronDown aria-hidden="true" />
            </span>
          </span>
          <span className="ah-menu" aria-label="Menu">
            <i />
            <i />
          </span>
        </div>
      </div>
    </nav>
  );
}

/* ---------------- hero + products ---------------- */
function Award({ children }: { children: ReactNode }) {
  return (
    <div className="ah-award">
      <img src={IMG.leaves} alt="" />
      <span>{children}</span>
      <img src={IMG.leaves} alt="" className="ah-flip" />
    </div>
  );
}

function Product({
  area,
  title,
  children,
  tag,
  img,
  alt,
}: {
  area: string;
  title: string;
  children: ReactNode;
  tag?: string;
  img: string;
  alt: string;
}) {
  return (
    <div className={`ah-card ah-${area}`}>
      <h3 className="ah-card-title">{title}</h3>
      <p className="ah-card-desc">{children}</p>
      {tag && <span className="ah-tag">{tag}</span>}
      <span className="ah-card-img">
        <img src={img} alt={alt} />
      </span>
      <span className="ah-go" aria-hidden="true">
        <ArrowRight />
      </span>
    </div>
  );
}

function Hero() {
  return (
    <section className="ah-hero">
      <div className="ah-hero-head">
        <h1 className="ah-h1">
          Have an award-winning
          <br />
          insurer by your side
        </h1>
        <div className="ah-awards">
          <Award>
            India's #1*
            <br />
            insurance app
          </Award>
          <Award>
            Best direct
            <br />
            insurer 2025*
          </Award>
        </div>
      </div>
      <div className="ah-grid">
        <Product area="car" title="Car insurance" tag="Starting at just ₹2094*" img={IMG.car} alt="Car">
          <strong>Simple prices. Fast claims.</strong>
          <br />
          That's our promise.
        </Product>
        <Product area="health" title="Health insurance" tag="From ₹657/month" img={IMG.health} alt="Health">
          <strong>100% hospital bill payments.</strong>
          <br />
          No deductions.
        </Product>
        <Product area="life" title="Term life insurance" tag="Pure life cover" img={IMG.life} alt="Term Life">
          Coverage from <strong>₹25 L to ₹100 Cr</strong>
        </Product>
        <Product area="bike" title="Bike insurance" tag="Starting at just ₹457*" img={IMG.bike} alt="Bike">
          <strong>Insure your bike</strong> or scooter
          <br />
          in just 1 minute
        </Product>
        <Product area="travel" title="Travel insurance" img={IMG.travel} alt="Travel">
          <strong>Emergency medical coverage</strong> in 150+ countries
        </Product>
        <Product area="air" title="Flying domestic?" img={IMG.airpass} alt="AirPass">
          <strong>ACKO AirPass</strong> pays you back for delayed,
          <br />
          cancelled and missed flights
        </Product>
      </div>
      <p className="ah-fine">UID: 6484 | ARN: L0110 | T&amp;C apply</p>
    </section>
  );
}

/* ---------------- trust ---------------- */
function Trust() {
  const stats: [string, ReactNode][] = [
    ["7 mins", <>Fastest claim<br />settlement</>],
    ["94.3%", <>Claims settled in<br />1 week</>],
    ["24x7", <>Instant customer<br />support</>],
  ];
  return (
    <section className="ah-trust">
      <h2 className="ah-h2">
        Your trust isn’t assumed,
        <br />
        its earned
      </h2>
      <div className="ah-stats">
        {stats.map(([v, l]) => (
          <div key={v} className="ah-stat">
            <span className="ah-stat-value">{v}</span>
            <span className="ah-stat-label">{l}</span>
          </div>
        ))}
      </div>
      <p className="ah-fine">UID: 7993 | T&amp;Cs Apply*</p>
      <div className="ah-panel ah-claims-panel">
        <h3 className="ah-h3">Claims shouldn't be hard</h3>
        <div className="ah-video-frame">
          <video src={IMG.claimVideo} autoPlay muted loop playsInline aria-label="Filing a claim on the ACKO app" />
        </div>
      </div>
      <Reviews />
    </section>
  );
}

const REVIEWS: [string, string, string, number][] = [
  [
    "I recently switched to ACKO Insurance and I'm thoroughly impressed! Their app is incredibly user-friendly, making it easy to purchase and manage policies. The claims process is also seamless and hassle-free.",
    "Sahil Roy",
    "ACKO customer",
    0.8,
  ],
  [
    "Having claimed insurance with other providers in the past, I can confidently say that none of those experiences even come close to what ACKO has delivered. The entire process was smooth, efficient, and stress-free.",
    "Dheeraj Jha",
    "ACKO car insurance",
    1,
  ],
  [
    "After my mom was diagnosed with cancer suddenly, the situation was overwhelming, but ACKO health insurance support team made it smooth and easy. Most of our hospital bills were covered, and the claims process was hassle-free.",
    "Pruthvi R",
    "ACKO health insurance",
    1,
  ],
  [
    "My wife underwent an emergency C-section, and we visited a hospital outside ACKO's network, so we couldn't use their cashless service. After discharge, I applied for a reimbursement claim, and within one day, the funds were credited to my account.",
    "Sabik Edavanna",
    "ACKO health insurance",
    0.8,
  ],
];

function Stars({ last, color = "#F4D926" }: { last: number; color?: string }) {
  return (
    <span className="ah-stars" aria-hidden="true">
      {[1, 1, 1, 1, last].map((f, i) => (
        <span key={i} className="ah-star" style={{ background: `linear-gradient(to right, ${color} ${f * 100}%, #EEEEEE ${f * 100}%)` }} />
      ))}
    </span>
  );
}

function Reviews() {
  const [i, setI] = useState(0);
  const [text, name, sub, last] = REVIEWS[i];
  const step = (d: number) => setI((i + d + REVIEWS.length) % REVIEWS.length);
  return (
    <div className="ah-panel ah-reviews">
      <h3 className="ah-h3">Promises made. Promises kept.</h3>
      <Stars last={last} />
      <div className="ah-review-row">
        <button type="button" className="ah-round" aria-label="Previous review" onClick={() => step(-1)}>
          <ArrowLeft aria-hidden="true" />
        </button>
        <p className="ah-quote">{text}</p>
        <button type="button" className="ah-round" aria-label="Next review" onClick={() => step(1)}>
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <div className="ah-person">
        <span className="ah-avatar">{name[0]}</span>
        <span className="ah-person-text">
          <span>{name}</span>
          <span className="ah-muted">{sub}</span>
        </span>
      </div>
      <span className="ah-black-btn">View more</span>
    </div>
  );
}

/* ---------------- digital showroom ---------------- */
function Showroom() {
  return (
    <section className="ah-showroom" style={{ backgroundImage: `url("${IMG.showroomBg}")` }}>
      <h2 className="ah-h2 ah-black">Save as much as ₹80,000 on top-selling cars</h2>
      <p className="ah-showroom-sub">
        Explore, compare, and book your brand new car
        <br />
        from our digital showroom
      </p>
      <div className="ah-stage">
        <img src={IMG.platform} alt="" className="ah-platform" />
        <img src={IMG.seltos} alt="KIA Seltos" className="ah-stage-car" />
      </div>
      <div className="ah-price-card">
        <span className="ah-outline-round" aria-hidden="true">
          <ArrowLeft />
        </span>
        <div className="ah-price-body">
          <span className="ah-price-name">KIA Seltos</span>
          <span className="ah-small ah-muted">Price starts from</span>
          <span className="ah-price-line">
            <span className="ah-price">₹12.5 Lakhs</span>
            <s className="ah-strike">₹12.7 Lakhs</s>
          </span>
          <span className="ah-save">You save ₹26,519</span>
        </div>
        <span className="ah-outline-round" aria-hidden="true">
          <ArrowRight />
        </span>
      </div>
      <span className="ah-black-btn ah-showroom-btn">Visit our digital showroom</span>
      <p className="ah-powered">
        Powered by <img src={IMG.ackoDrive} alt="ACKO DRIVE" />
      </p>
    </section>
  );
}

/* ---------------- free services + app ---------------- */
function Service({
  title,
  img,
  glow,
  items,
}: {
  title: ReactNode;
  img: string;
  glow: string;
  items: [ReactNode, ReactNode][];
}) {
  return (
    <div className="ah-service">
      <span className="ah-glow" style={{ background: glow }} aria-hidden="true" />
      <img src={img} alt="" className="ah-service-img" />
      <h3 className="ah-service-title">{title}</h3>
      <div className="ah-service-items">
        {items.map(([icon, label], i) => (
          <div key={i} className="ah-service-item">
            <span className="ah-service-icon">{icon}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AppServices() {
  return (
    <section className="ah-services">
      <h2 className="ah-h2">
        Explore FREE helpful
        <br />
        services on our app
      </h2>
      <p className="ah-services-sub">Even if you are not our customer</p>
      <Service
        title={<>Real-time insights<br />for your vehicles</>}
        img={IMG.serviceCar}
        glow="rgba(236, 72, 153, 0.32)"
        items={[
          [<TrafficFines aria-hidden="true" />, <>Check and pay<br />traffic fines</>],
          [<Fastag aria-hidden="true" />, <>FASTag low<br />balance alerts</>],
          [<PollutionCentre aria-hidden="true" />, <>PUCC expiry<br />reminders</>],
        ]}
      />
      <Service
        title={<>Stay prepared for<br />health emergencies</>}
        img={IMG.serviceAmbulance}
        glow="rgba(74, 222, 128, 0.32)"
        items={[
          [<Ambulance aria-hidden="true" />, <>Emergency<br />services</>],
          [<Identity aria-hidden="true" />, <>Create<br />ABHA cards</>],
          [<HealthEvaluation aria-hidden="true" />, <>Analyse<br />health policy</>],
        ]}
      />
      <div className="ah-app-phone">
        <img src={IMG.appPhone} alt="" />
      </div>
      <span className="ah-download">
        <img src={IMG.stores} alt="App Store Play Store" />
        Download the app
      </span>
      <div className="ah-ratings">
        <Stars last={0.6} color="#F0B501" />
        <span className="ah-rating">
          <b>4.6</b>
          <span>Play Store</span>
        </span>
        <span className="ah-rating">
          <b>4.8</b>
          <span>App Store</span>
        </span>
      </div>
    </section>
  );
}

/* ---------------- footer ---------------- */
type Group = [string, string[]];
const FOOTER: [string, string[] | Group[]][] = [
  ["Products", ["Car insurance", "Bike insurance", "Health insurance", "Life insurance", "Travel insurance", "Enterprise solutions"]],
  ["Company", ["About us", "Careers", "Contact us", "Board of directors"]],
  ["Brand Hub", ["All resources", "Customer stories", "Media Kit", "Articles", "E-books"]],
  ["Legal", ["Financials & disclosures", "Privacy policy", "Terms & conditions"]],
  [
    "Auto products and services",
    [
      ["Car Insurance", ["Car Insurance", "Vehicle Insurance", "Third party Car Insurance", "IDV Calculator", "Comprehensive Car Insurance", "Zero Depreciation Car Insurance", "Car Insurance Calculator", "Car Insurance Check", "Own Damage Insurance", "Best Car Insurance in India"]],
      ["Bike Insurance", ["Bike Insurance", "Own Damage Bike Insurance", "Third Party Bike Insurance", "Bike Insurance Calculator", "Bike Insurance Check", "Scooter Insurance", "Used Bike Insurance", "Comprehensive Bike Insurance", "EV Bike Insurance"]],
      ["Vehicle Services and More", ["Challan Check", "Check Vehicle Details", "Check RTO", "Check Vehicle PUC Status", "Recharge FASTag", "Check RC Status", "HSRP Number Plate", "Acko DriveCam"]],
    ],
  ],
  [
    "Health, life, and other services",
    [
      ["Health Insurance", ["Health Insurance", "Health insurance Plans for Family", "Cashless Health Insurance", "Health Insurance for Parents", "Health Insurance Premium Calculator", "Zero Waiting Period Health Insurance", "Critical Illness Insurance", "Family Floater Health Insurance", "Super Top Up Health Insurance"]],
      ["Life Insurance", ["Life Insurance", "Term Insurance", "1 Crore Term Insurance", "Term Insurance Calculator"]],
      ["Group Health Insurance", ["Group Health Insurance", "Group Personal Accident Insurance"]],
      ["Other Services", ["ABHA Card", "Ayushman Card", "HLV Calculator", "Will Creation Service", "Health Insurance Policy Analyser", "ACKO Clinic"]],
    ],
  ],
  ["Travel", ["Travel insurance", "International travel insurance", "Schengen travel insurance", "Travel insurance for Dubai", "Travel insurance for Thailand", "Travel insurance for USA"]],
  ["Enterprise", ["Health Insurance for Gig Workers", "Loan Protection for Fintechs", "Group Travel Insurance", "Electronic Device Insurance", "Group Health Insurance for Corporates"]],
];

const SOCIAL: [string, ReactNode][] = [
  ["Instagram", <path key="i" d="M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.5a1 1 0 100 2 1 1 0 000-2z" />],
  ["LinkedIn", <path key="l" d="M5 9h3v11H5zM6.5 4a1.75 1.75 0 110 3.5 1.75 1.75 0 010-3.5zM10 9h3v1.6c.5-.9 1.7-1.8 3.4-1.8 3 0 3.6 2 3.6 4.5V20h-3v-5.8c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V20h-3z" />],
  ["X", <path key="x" d="M4 4h4.5l4 5.5L17 4h3l-6 7.2L20.5 20H16l-4.3-5.9L6.6 20H3.5l6.7-8z" />],
  ["YouTube", <path key="y" d="M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5.2 3z" />],
  ["Facebook", <path key="f" d="M14 8h3V4h-3a4 4 0 00-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z" />],
];

function Footer() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <footer className="ah-footer">
      {FOOTER.map(([title, list]) => {
        const isOpen = open === title;
        return (
          <div key={title} className="ah-acc">
            <button type="button" className="ah-acc-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : title)}>
              {title}
              <span className="ah-acc-chev">
                <ChevronDown aria-hidden="true" />
              </span>
            </button>
            {isOpen && (
              <div className="ah-acc-body">
                {typeof list[0] === "string"
                  ? (list as string[]).map((l) => <span key={l}>{l}</span>)
                  : (list as Group[]).map(([g, items]) => (
                      <div key={g} className="ah-acc-group">
                        <span className="ah-acc-group-title">{g}</span>
                        {items.map((l) => (
                          <span key={l} className="ah-acc-sub">
                            {l}
                          </span>
                        ))}
                      </div>
                    ))}
              </div>
            )}
          </div>
        );
      })}
      <div className="ah-foot-brand">
        <img src={IMG.logoWhite} alt="Acko Logo" className="ah-foot-logo" />
        <p className="ah-foot-company">Acko Technology and Services Limited (formerly known as Acko Technology and Services Private Limited)</p>
        <div className="ah-social">
          {SOCIAL.map(([label, path]) => (
            <span key={label} className="ah-social-icon" aria-label={label}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {path}
              </svg>
            </span>
          ))}
        </div>
        <div className="ah-foot-notes">
          <p>CIN: U74110KA2016PLC120161</p>
          <p>*Listed #1 for “insurance” on the Apple App Store</p>
          <p>*Awarded “Direct Insurer of the Year - India” at the Insurance Asia Awards 2025.</p>
          <p>The use of images and brands are only for the purpose of indication and illustration.</p>
          <p>
            Acko Technology &amp; Services Ltd. ("Acko Tech") is the holding company of Acko General Insurance Ltd. and Acko Life Insurance Ltd. and is not
            registered as an insurance intermediary. Any insurance-related information, advertisements or promotional content displayed on this page pertains
            to the respective insurance company and should not be construed as solicitation, distribution or sale by Acko Tech. Acko Tech does not solicit,
            distribute, sell or service insurance products and has no responsibility or liability regarding any insurance-related services. All such
            activities and responsibilities rest solely with the respective insurance company.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function AckoHome() {
  return (
    <div className="acko-home">
      <div className="ah">
        <Nav />
        <Hero />
        <Trust />
        <Showroom />
        <AppServices />
        <Footer />
      </div>
    </div>
  );
}
