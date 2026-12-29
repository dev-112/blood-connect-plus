import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Droplet,
  Users,
  Hospital,
  LayoutDashboard,
  ArrowRight,
  HeartPulse,
  ChartNoAxesCombined,
  Bell,
  MapPin,
  ShieldCheck,
  GitMerge
} from 'lucide-react'
import './Landing.css'

const portals = [
  {
    title: 'Donor Portal',
    description: 'Explore donor profiles, availability and donation opportunities.',
    icon: Users,
    path: '/portal/donor'
  },
  {
    title: 'Hospital Portal',
    description: 'Explore blood requests and compatible donor records.',
    icon: Hospital,
    path: '/portal/hospital'
  },
  {
    title: 'Administrator Portal',
    description: 'Monitor demand, system activity and predictive analytics.',
    icon: LayoutDashboard,
    path: '/portal/admin'
  }
]

const features = [
  {
    title: 'Compatibility Matching',
    description: 'Rule-based matching using blood group compatibility and donor availability.',
    icon: GitMerge
  },
  {
    title: 'Location-Based Search',
    description: 'Filter donor records using state and city information.',
    icon: MapPin
  },
  {
    title: 'Predictive Analytics',
    description: 'Machine learning-based forecasting of future blood demand.',
    icon: ChartNoAxesCombined
  },
  {
    title: 'Smart Notifications',
    description: 'Simulated notifications connecting requests with compatible donor records.',
    icon: Bell
  },
  {
    title: 'Consent-Based Screening',
    description: 'Optional health screening with explicit consent controls.',
    icon: ShieldCheck
  },
  {
    title: 'Centralized Management',
    description: 'A unified platform for managing donor records, requests and analytics.',
    icon: HeartPulse
  }
]

export default function Landing() {
  const {hash}=useLocation()
  useEffect(()=>{
    if(hash) document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'})
    else window.scrollTo(0,0)
  },[hash])
  return (
    <div className="landing">
      <nav className="landing-nav">
        <Link to="/" className="landing-brand">
          <Droplet size={28} />
          <span>Blood Connect<span className="landing-accent">+</span></span>
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/dashboard" className="landing-nav-button">
            Open Dashboard
            <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <main>
        <section className="landing-hero">
          <div className="landing-glow" />

          <div className="landing-eyebrow">
            <HeartPulse size={16} />
            INTELLIGENT BLOOD DONATION MANAGEMENT
          </div>

          <h1>
            Connecting people.
            <br />
            <span>Supporting healthcare.</span>
          </h1>

          <p className="landing-hero-description">
            A unified platform bringing donor management,
            compatibility matching, location-based search
            and machine learning together to address
            blood availability challenges.
          </p>

          <div className="landing-hero-actions">
            <a href="#portals" className="landing-primary">
              Explore the Platform
              <ArrowRight size={19} />
            </a>

            <a href="#features" className="landing-secondary">
              Learn More
            </a>
          </div>

          <p className="landing-demo-note">
            Academic prototype · Synthetic data
          </p>
        </section>

        <section id="portals" className="landing-section">
          <div className="landing-section-heading">
            <span className="landing-kicker">GET STARTED</span>
            <h2>Choose your experience</h2>
            <p>
              Explore the platform from different perspectives.
            </p>
          </div>

          <div className="landing-portal-grid">
            {portals.map(({ title, description, icon: Icon, path }) => (
              <Link
                key={title}
                to={path}
                className="landing-portal-card"
              >
                <div className="landing-card-icon">
                  <Icon size={27} />
                </div>

                <h3>{title}</h3>
                <p>{description}</p>

                <span className="landing-card-link">
                  Explore Demo
                  <ArrowRight size={17} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section id="features" className="landing-section">
          <div className="landing-section-heading">
            <span className="landing-kicker">OUR CAPABILITIES</span>
            <h2>Technology with a purpose</h2>
            <p>
              Bringing data, accessibility and intelligent
              management into a single platform.
            </p>
          </div>

          <div className="landing-feature-grid">
            {features.map(({ title, description, icon: Icon }) => (
              <div key={title} className="landing-feature-card">
                <Icon size={24} />
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="landing-section">
          <div className="landing-about">
            <span className="landing-kicker">OUR VISION</span>

            <h2>Bridging the gap between availability and demand.</h2>

            <p>
              Blood Connect+ is an academic initiative designed
              to explore how modern web technologies, centralized
              databases and machine learning can improve the
              coordination of blood donation management.
            </p>

            <p>
              Our long-term vision includes verified healthcare
              integrations, real-time communication and
              authorized organ donation referral services.
            </p>

            <Link to="/dashboard" className="landing-primary">
              View Dashboard
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-brand">
          <Droplet size={22} />
          Blood Connect+
        </div>

        <p>
          Engineering Design and Innovation · VIT Pune
        </p>

        <p className="landing-footer-note">
          Academic demonstration using synthetic data.
          Not intended for clinical decisions or emergency use.
        </p>
      </footer>
    </div>
  )
}