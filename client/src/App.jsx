import { useState } from 'react'
import './App.css'

const initialPassenger = {
  pclass: '3',
  sex: 'female',
  age: '',
  sibsp: '0',
  parch: '0',
  fare: '',
  embarked: '',
}

function App() {
  const [passenger, setPassenger] = useState(initialPassenger)
  const [prediction, setPrediction] = useState(null)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updatePassenger(event) {
    const { name, value } = event.target
    setPassenger((currentPassenger) => ({ ...currentPassenger, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setPrediction(null)
    setIsSubmitting(true)

    const payload = {
      pclass: Number(passenger.pclass),
      sex: passenger.sex,
      age: passenger.age === '' ? null : Number(passenger.age),
      sibsp: Number(passenger.sibsp),
      parch: Number(passenger.parch),
      fare: Number(passenger.fare),
      embarked: passenger.embarked || null,
    }

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      let body
      try {
        body = await response.json()
      } catch {
        if (!response.ok) {
          throw new Error(`The prediction service returned an error (${response.status}). Make sure the API is running, then try again.`)
        }
        throw new Error('The prediction service returned an unreadable response.')
      }

      if (!response.ok) {
        const detail =
          body && typeof body === 'object' && typeof body.detail === 'string'
            ? body.detail
            : 'The prediction request could not be completed.'
        throw new Error(detail)
      }

      if (
        !body ||
        typeof body.survived !== 'boolean' ||
        typeof body.survival_probability !== 'number'
      ) {
        throw new Error('The prediction service returned an unexpected response.')
      }

      setPrediction(body)
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not reach the prediction service. Make sure the API is running, then try again.'
          : requestError.message,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function resetForm() {
    setPassenger(initialPassenger)
    setPrediction(null)
    setError('')
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Titanic, back to top">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span className="brand-name">THE PASSENGER<br />LEDGER</span>
        </a>
        <div className="topbar-meta">
          <span className="topbar-date">A HISTORICAL LENS</span>
          <a className="topbar-link" href="#predictor">Explore the model <span aria-hidden="true">↘</span></a>
        </div>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="intro-copy">
          <p className="eyebrow"><span className="eyebrow-rule" /> TITANIC · SURVIVAL PREDICTOR</p>
          <h1 id="page-title">One voyage.<br />A thousand <span>stories.</span></h1>
          <p className="intro-description">
            Explore how a passenger’s circumstances shaped their chance of survival aboard the RMS Titanic.
            Enter a profile to see what the model predicts.
          </p>
          <a className="scroll-cue" href="#predictor">
            <span className="scroll-icon" aria-hidden="true">↓</span>
            BUILD A PASSENGER PROFILE
          </a>
        </div>

        <aside className="voyage-card" aria-label="Titanic voyage information">
          <div className="voyage-card-top">
            <span>ATLANTIC CROSSING</span>
            <span>NO. 001</span>
          </div>
          <div className="ship-illustration" aria-hidden="true">
            <svg viewBox="0 0 520 230" role="presentation">
              <path className="ship-smoke" d="M168 92V45h26v47M222 92V34h28v58M279 92V48h25v44" />
              <path className="ship-deck" d="M93 112h302l-28 47H126z" />
              <path className="ship-detail" d="M132 112V96h36v16m13 0V82h39v30m18 0V91h38v21m18 0V99h32v13" />
              <path className="ship-hull" d="M82 160h325l-39 33H132z" />
              <path className="ship-water" d="M57 202c34-12 57 12 91 0s57 12 91 0 57 12 91 0 57 12 91 0" />
              <path className="ship-water" d="M115 218c25-9 42 9 67 0s42 9 67 0 42 9 67 0 42 9 67 0" />
              <circle className="ship-window" cx="158" cy="174" r="3" />
              <circle className="ship-window" cx="186" cy="174" r="3" />
              <circle className="ship-window" cx="214" cy="174" r="3" />
              <circle className="ship-window" cx="242" cy="174" r="3" />
              <circle className="ship-window" cx="270" cy="174" r="3" />
              <circle className="ship-window" cx="298" cy="174" r="3" />
              <circle className="ship-window" cx="326" cy="174" r="3" />
            </svg>
          </div>
          <div className="voyage-card-bottom">
            <div>
              <span className="voyage-label">DEPARTURE</span>
              <strong>Southampton</strong>
            </div>
            <span className="route-line" aria-hidden="true"><i /></span>
            <div className="voyage-destination">
              <span className="voyage-label">DESTINATION</span>
              <strong>New York</strong>
            </div>
          </div>
          <div className="voyage-date">10 APRIL 1912 <span>·</span> NORTH ATLANTIC</div>
        </aside>
      </section>

      <section className="predictor-section" id="predictor" aria-labelledby="form-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-rule" /> THE PROFILE</p>
            <h2 id="form-title">Build a passenger profile</h2>
          </div>
          <p className="section-note">A few details are all it takes to begin.</p>
        </div>

        <div className="form-layout">
          <form className="passenger-form" onSubmit={handleSubmit}>
            <fieldset className="field-group">
              <legend>01 <span>Passenger details</span></legend>
              <div className="form-grid">
                <label className="field">
                  <span className="field-label">Passenger class</span>
                  <select name="pclass" value={passenger.pclass} onChange={updatePassenger}>
                    <option value="1">First class</option>
                    <option value="2">Second class</option>
                    <option value="3">Third class</option>
                  </select>
                </label>

                <label className="field">
                  <span className="field-label">Age <span className="optional">(optional)</span></span>
                  <span className="input-with-suffix">
                    <input name="age" type="number" min="0" max="120" step="1" value={passenger.age} onChange={updatePassenger} placeholder="e.g. 28" />
                    <span>YEARS</span>
                  </span>
                </label>

                <fieldset className="field sex-field">
                  <legend className="field-label">Sex</legend>
                  <div className="choice-row">
                    {['female', 'male'].map((sex) => (
                      <label className={`choice-card${passenger.sex === sex ? ' is-selected' : ''}`} key={sex}>
                        <input type="radio" name="sex" value={sex} checked={passenger.sex === sex} onChange={updatePassenger} />
                        <span className="choice-symbol" aria-hidden="true">{sex === 'female' ? 'F' : 'M'}</span>
                        <span>{sex === 'female' ? 'Female' : 'Male'}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="field">
                  <span className="field-label">Fare paid</span>
                  <span className="input-with-prefix">
                    <span>£</span>
                    <input name="fare" type="number" min="0" step="0.01" value={passenger.fare} onChange={updatePassenger} placeholder="e.g. 32.50" required />
                  </span>
                </label>
              </div>
            </fieldset>

            <fieldset className="field-group family-group">
              <legend>02 <span>Travel companions</span></legend>
              <div className="form-grid">
                <label className="field">
                  <span className="field-label">Siblings / spouse aboard</span>
                  <input name="sibsp" type="number" min="0" step="1" value={passenger.sibsp} onChange={updatePassenger} required />
                </label>
                <label className="field">
                  <span className="field-label">Parents / children aboard</span>
                  <input name="parch" type="number" min="0" step="1" value={passenger.parch} onChange={updatePassenger} required />
                </label>
                <label className="field">
                  <span className="field-label">Port of embarkation <span className="optional">(optional)</span></span>
                  <select name="embarked" value={passenger.embarked} onChange={updatePassenger}>
                    <option value="">Not specified</option>
                    <option value="S">Southampton</option>
                    <option value="C">Cherbourg</option>
                    <option value="Q">Queenstown</option>
                  </select>
                </label>
              </div>
            </fieldset>

            <div className="form-actions">
              <button className="submit-button" type="submit" disabled={isSubmitting}>
                <span>{isSubmitting ? 'Reading the profile…' : 'See the prediction'}</span>
                <span className="button-arrow" aria-hidden="true">↗</span>
              </button>
              <button className="reset-button" type="button" onClick={resetForm}>Clear profile</button>
            </div>
          </form>

          <aside className="result-panel" aria-live="polite" aria-busy={isSubmitting}>
            {prediction ? (
              <div className={`result-content${prediction.survived ? ' result-positive' : ''}`}>
                <p className="result-kicker">{prediction.survived ? 'THE MODEL SUGGESTS' : 'MODEL OUTLOOK'}</p>
                <div className="result-stamp" aria-hidden="true">{prediction.survived ? '↑' : '—'}</div>
                <h3>{prediction.survived ? 'Survival is predicted.' : 'Survival is not predicted.'}</h3>
                <p className="result-description">
                  This is a statistical estimate based on the details entered, not a certainty about any individual.
                </p>
                <div className="probability">
                  <div className="probability-heading">
                    <span>Survival probability</span>
                    <strong>{Math.round(prediction.survival_probability * 100)}%</strong>
                  </div>
                  <div className="probability-track">
                    <span style={{ width: `${Math.max(0, Math.min(100, prediction.survival_probability * 100))}%` }} />
                  </div>
                </div>
                <p className="result-footnote">A MODEL-BASED ESTIMATE · NOT A HISTORICAL RECORD</p>
              </div>
            ) : error ? (
              <div className="empty-result error-result" role="alert">
                <span className="result-mark" aria-hidden="true">!</span>
                <p className="result-kicker">UNABLE TO PREDICT</p>
                <h3>We couldn’t reach the model.</h3>
                <p>{error}</p>
              </div>
            ) : (
              <div className="empty-result">
                <span className="result-mark" aria-hidden="true">✳</span>
                <p className="result-kicker">YOUR RESULT WILL APPEAR HERE</p>
                <h3>Your passenger story starts here.</h3>
                <p>Complete the passenger profile and let the model explore the odds.</p>
                <span className="empty-result-index">01 — 02</span>
              </div>
            )}
          </aside>
        </div>
      </section>

      <footer className="footer">
        <span>THE PASSENGER LEDGER</span>
        <span>HISTORICAL DATA · STATISTICAL ESTIMATES</span>
        <a href="#page-title">BACK TO TOP ↑</a>
      </footer>
    </main>
  )
}

export default App
