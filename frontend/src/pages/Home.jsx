import { Link } from 'react-router-dom'
import { DogCluster, CatCluster } from '../components/HomeIllustrations'
import '../styles/home.css'

const STEPS = [
  {
    title: 'Browse pets',
    text: 'Search dogs, cats and more from verified shelters and rescuers near you.',
    fragment: (
      <div className="frag">
        <div className="frag-search">Dog · Cebu City</div>
        <div className="frag-row">
          <span className="frag-avatar frag-blue" />
          <span className="frag-lines"><b>Mocha</b><small>Aspin · 2 yrs</small></span>
          <span className="frag-pill frag-pill-green">Available</span>
        </div>
        <div className="frag-row">
          <span className="frag-avatar frag-orange" />
          <span className="frag-lines"><b>Pepper</b><small>Puspin · 8 mos</small></span>
          <span className="frag-pill frag-pill-green">Available</span>
        </div>
      </div>
    ),
  },
  {
    title: 'Apply online',
    text: 'Tell the shelter about your home in one short form. No paperwork runs.',
    fragment: (
      <div className="frag">
        <div className="frag-label">Type of home</div>
        <div className="frag-input">House with a fenced yard</div>
        <div className="frag-check"><span className="frag-box">✓</span> Everyone at home agrees</div>
        <div className="frag-btn">Send application</div>
      </div>
    ),
  },
  {
    title: 'Meet your pet',
    text: 'Follow each status update, then visit the shelter once you are approved.',
    fragment: (
      <div className="frag">
        <div className="frag-step is-done"><span className="frag-dot" />Submitted</div>
        <div className="frag-step is-done"><span className="frag-dot" />Under review</div>
        <div className="frag-step is-now">
          <span className="frag-dot" />Approved
          <span className="frag-pill frag-pill-green">Visit on Sat</span>
        </div>
      </div>
    ),
  },
]

export default function Home() {
  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <DogCluster className="home-art home-art-left" />
        <CatCluster className="home-art home-art-right" />

        <div className="home-hero-text">
          <h1 id="home-title">
            <span>Your next best friend</span> <span>is waiting.</span>
          </h1>
          <p className="home-lead">
            PetHaven gathers pets from verified shelters and rescuers in one place,
            so you can find a match, apply online and follow every step to adoption day.
          </p>
          <div className="home-ctas">
            <Link to="/pets" className="btn">Find a pet</Link>
            <Link to="/register" className="btn btn-secondary">Register a shelter</Link>
          </div>
        </div>
      </section>

      <section className="home-steps" aria-labelledby="how-title">
        <h2 id="how-title">How it works</h2>
        <ol className="home-step-list">
          {STEPS.map((step, i) => (
            <li key={step.title} className="home-step">
              <div className="home-step-ui" aria-hidden="true">{step.fragment}</div>
              <p className="home-step-num">Step {i + 1}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-band" aria-labelledby="band-title">
        <h2 id="band-title">Someone is ready to go home with you.</h2>
        <p>New pets are listed by shelters every week.</p>
        <Link to="/pets" className="home-band-link">Browse pets <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  )
}
