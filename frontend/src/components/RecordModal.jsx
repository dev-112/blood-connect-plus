import { useState, useEffect, useRef } from 'react'
import { X, LoaderCircle, CheckCircle } from 'lucide-react'
import { donorsApi, requestsApi, locationsApi } from '../services/api'
import { BLOOD_GROUPS } from './ui'

const screeningFields = [
  ['diabetes', 'Diabetes'],
  ['hypertension', 'Hypertension'],
  ['heartCondition', 'Heart condition'],
  ['currentMedication', 'Current medication'],
  ['recentIllness', 'Recent illness'],
  ['recentSurgery', 'Recent surgery']
]

const initialScreening = {
  consentToShare: false,
  ...Object.fromEntries(
    screeningFields.map(([key]) => [key, null])
  )
}

export default function RecordModal({
  kind,
  onClose,
  onSuccess,
  simulation = true
}) {
  const donor = kind === 'donor'
  const ref = useRef(null)

  const [form, setForm] = useState(
    donor
      ? {
          name: simulation ? 'Demo Example Donor' : 'Demo ',
          age: '',
          bloodGroup: '',
          city: '',
          state: '',
          available: false
        }
      : {
          requesterName: simulation ? 'Demo Example Patient' : 'Demo ',
          hospital: simulation ? 'Demo Hospital' : 'Demo ',
          bloodGroup: '',
          units: '',
          city: '',
          state: '',
          urgency: 'Normal'
        }
  )

  const [screening, setScreening] = useState(initialScreening)
  const [states, setStates] = useState([])
  const [cities, setCities] = useState([])
  const [locationError, setLocationError] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [loadingCities, setLoadingCities] = useState(false)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()

    locationsApi.getStates(ctrl.signal)
      .then(values => {
        if (!ctrl.signal.aborted) {
          setStates(values)
        }
      })
      .catch(e => {
        if (!ctrl.signal.aborted) {
          setLocationError(e.message)
        }
      })

    return () => ctrl.abort()
  }, [])

  useEffect(() => {
    if (!form.state) return

    const ctrl = new AbortController()

    locationsApi.getCities(form.state, ctrl.signal)
      .then(values => {
        if (!ctrl.signal.aborted) {
          setCities(values)
        }
      })
      .catch(e => {
        if (!ctrl.signal.aborted) {
          setLocationError(e.message)
        }
      })
      .finally(() => {
        if (!ctrl.signal.aborted) {
          setLoadingCities(false)
        }
      })

    return () => ctrl.abort()
  }, [form.state])

  function update(key, value) {
    setForm(v => ({ ...v, [key]: value }))
  }

  function selectState(value) {
    setLocationError('')
    setCities([])
    setLoadingCities(Boolean(value))

    setForm(v => ({
      ...v,
      state: value,
      city: ''
    }))
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)

    try {
      if (simulation) {
        setCompleted(true)
        return
      }

      const payload = donor
        ? {
            ...form,
            name: form.name.trim(),
            age: Number(form.age),
            screening: screening.consentToShare
              ? screening
              : null
          }
        : {
            ...form,
            requesterName: form.requesterName.trim(),
            hospital: form.hospital.trim(),
            units: Number(form.units)
          }

      await (donor ? donorsApi : requestsApi).create(payload)

      onSuccess?.()

    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const textField = (key, label, options = {}) => (
    <label className="form-field">
      {label}

      <input
        className="input"
        required
        value={form[key]}
        onChange={e => update(key, e.target.value)}
        {...options}
      />
    </label>
  )

  const selectField = (key, label, values, options = {}) => (
    <label className="form-field">
      {label}

      <select
        className="input"
        required
        value={form[key]}
        onChange={e => update(key, e.target.value)}
        {...options}
      >
        <option value="">
          Select {label.toLowerCase()}
        </option>

        {values.map(v => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={e => {
        e.preventDefault()
        if (!busy) onClose()
      }}
    >
      <header className="modal-header">

        <div>
          <h2 id="modal-title">
            {donor
              ? 'Register demo donor'
              : 'Create demo blood request'}
          </h2>

          <p className="text-muted">
            Use fictional information only.
          </p>
        </div>

        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close"
        >
          <X size={20} />
        </button>

      </header>

      {completed ? (
        <>
          <div
            className="modal-body"
            role="status"
            style={{
              textAlign: 'center',
              padding: '32px'
            }}
          >
            <CheckCircle
              size={56}
              style={{
                color: 'var(--success)',
                marginBottom: '16px'
              }}
            />

            <h2>Simulation successful</h2>

            <p className="text-muted">
              The {donor
                ? 'donor registration'
                : 'blood request'}
              {' '}workflow has been completed.
            </p>

            <div
              className="card"
              style={{
                padding: '20px',
                marginTop: '20px',
                textAlign: 'left'
              }}
            >
              <h3>Simulated record</h3>

              <p>
                <strong>Name:</strong>
                {' '}{donor
                  ? form.name
                  : form.requesterName}
              </p>

              <p>
                <strong>Blood group:</strong>
                {' '}{form.bloodGroup}
              </p>

              <p>
                <strong>Location:</strong>
                {' '}{form.city}, {form.state}
              </p>

              {donor ? (
                <>
                  <p>
                    <strong>Fictional age:</strong>
                    {' '}{form.age}
                  </p>

                  <p>
                    <strong>Demo availability:</strong>
                    {' '}{form.available
                      ? 'Available'
                      : 'Unavailable'}
                  </p>

                  <div
                    style={{
                      borderTop: '1px solid var(--border)',
                      marginTop: '20px',
                      paddingTop: '20px'
                    }}
                  >
                    <h3>Basic health screening</h3>

                    {screening.consentToShare ? (
                      <>
                        {screeningFields.map(([key, label]) => (
                          <div
                            key={key}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '10px 0',
                              borderBottom:
                                '1px solid var(--border)'
                            }}
                          >
                            <span>{label}</span>

                            <strong>
                              {screening[key] === null
                                ? 'Not disclosed'
                                : screening[key]
                                  ? 'Yes'
                                  : 'No'}
                            </strong>
                          </div>
                        ))}

                        <p
                          className="text-muted"
                          style={{ marginTop: '16px' }}
                        >
                          Fictional screening responses only.
                          No medical eligibility assessment
                          has been performed.
                        </p>
                      </>
                    ) : (
                      <p className="text-muted">
                        Optional screening information
                        was not included.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p>
                    <strong>Hospital:</strong>
                    {' '}{form.hospital}
                  </p>

                  <p>
                    <strong>Units:</strong>
                    {' '}{form.units}
                  </p>

                  <p>
                    <strong>Urgency:</strong>
                    {' '}{form.urgency}
                  </p>
                </>
              )}
            </div>

            <div
              className="notice"
              style={{ marginTop: '20px' }}
            >
              This is a temporary academic simulation.
              No database record was created and no
              real donation or request was initiated.
            </div>
          </div>

          <footer className="modal-footer">
            <button
              className="button button-primary"
              onClick={onClose}
            >
              Done
            </button>
          </footer>
        </>
      ) : (
        <form onSubmit={submit}>

          <div className="modal-body">

            {simulation && (
              <div
                className="notice"
                style={{ marginBottom: '16px' }}
              >
                Academic simulation using fictional selections.
                Registration and screening answers are not
                submitted to the database.
              </div>
            )}

            <fieldset
              disabled={busy}
              className="registration-fields"
            >

              {simulation ? (
                donor ? (
                  textField(
                    'name',
                    'Fictional donor name',
                    { readOnly: true }
                  )
                ) : (
                  <>
                    {textField(
                      'requesterName',
                      'Fictional requester',
                      { readOnly: true }
                    )}

                    {textField(
                      'hospital',
                      'Fictional hospital',
                      { readOnly: true }
                    )}
                  </>
                )
              ) : donor ? (
                textField(
                  'name',
                  'Fictional donor name',
                  {
                    minLength: 6,
                    maxLength: 100
                  }
                )
              ) : (
                <>
                  {textField(
                    'requesterName',
                    'Fictional requester name',
                    {
                      minLength: 6,
                      maxLength: 100
                    }
                  )}

                  {textField(
                    'hospital',
                    'Fictional hospital name',
                    {
                      minLength: 6,
                      maxLength: 100
                    }
                  )}
                </>
              )}

              <div className="form-grid">

                {donor
                  ? simulation
                    ? selectField(
                        'age',
                        'Fictional age',
                        [
                          '20',
                          '25',
                          '30',
                          '35',
                          '40',
                          '45',
                          '50'
                        ]
                      )
                    : textField(
                        'age',
                        'Fictional age',
                        {
                          type: 'number',
                          min: 18,
                          max: 100
                        }
                      )
                  : textField(
                      'units',
                      'Units requested',
                      {
                        type: 'number',
                        min: 1,
                        max: 100
                      }
                    )
                }

                {selectField(
                  'bloodGroup',
                  'Blood group',
                  BLOOD_GROUPS
                )}

                {selectField(
                  'state',
                  'State',
                  states,
                  {
                    onChange: e =>
                      selectState(e.target.value),

                    disabled: !states.length
                  }
                )}

                {selectField(
                  'city',
                  'City',
                  cities,
                  {
                    disabled:
                      !form.state ||
                      loadingCities ||
                      !cities.length
                  }
                )}

              </div>

              {donor ? (
                <>
                  <label className="checkbox-field">

                    <input
                      type="checkbox"
                      checked={form.available}
                      onChange={e => update(
                        'available',
                        e.target.checked
                      )}
                    />

                    Mark demo record as available

                  </label>

                  <section
                    className="screening-section"
                    style={{ marginTop: '20px' }}
                  >
                    <div
                      style={{
                        padding: '16px',
                        borderBottom: '1px solid var(--border)'
                      }}
                    >
                      <h3>Basic health screening</h3>

                      <p
                        className="text-muted"
                        style={{ marginTop: '6px' }}
                      >
                        Optional screening questionnaire
                      </p>
                    </div>

                    <div className="screening-content">

                      <p className="text-muted">
                        Select fictional answers for the
                        example donor. Do not enter your own
                        medical information. Screening is
                        optional and does not determine
                        medical eligibility.
                      </p>

                      <label
                        className="checkbox-field"
                        style={{ margin: '16px 0' }}
                      >
                        <input
                          type="checkbox"
                          checked={screening.consentToShare}
                          onChange={e => setScreening({
                            ...initialScreening,
                            consentToShare: e.target.checked
                          })}
                        />

                        Include fictional health screening
                        information

                      </label>

                      {screening.consentToShare && (
                        <>
                          {screeningFields.map(([key, label]) => (
                            <label
                              key={key}
                              className="screening-question"
                            >
                              {label}

                              <select
                                className="input"
                                value={String(screening[key])}
                                onChange={e => setScreening(s => ({
                                  ...s,

                                  [key]:
                                    e.target.value === 'null'
                                      ? null
                                      : e.target.value === 'true'
                                }))}
                              >
                                <option value="null">
                                  Prefer not to disclose
                                </option>

                                <option value="true">
                                  Yes
                                </option>

                                <option value="false">
                                  No
                                </option>
                              </select>

                            </label>
                          ))}

                          <div
                            className="notice"
                            style={{ marginTop: '16px' }}
                          >
                            Screening responses are illustrative
                            and do not establish donor eligibility.
                            Actual eligibility requires assessment
                            by qualified healthcare professionals.
                          </div>
                        </>
                      )}

                      {!screening.consentToShare && (
                        <p className="text-muted">
                          You may skip this section and continue
                          with the registration demonstration.
                        </p>
                      )}

                    </div>
                  </section>
                </>
              ) : (
                selectField(
                  'urgency',
                  'Urgency',
                  [
                    'Normal',
                    'Urgent',
                    'Critical'
                  ]
                )
              )}

            </fieldset>

            {(error || locationError) && (
              <div
                role="alert"
                className="form-error"
              >
                {error || locationError}
              </div>
            )}

          </div>

          <footer className="modal-footer">

            <button
              className="button button-secondary"
              type="button"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </button>

            <button
              className="button button-primary"
              type="submit"
              disabled={
                busy ||
                !form.city ||
                loadingCities ||
                Boolean(locationError)
              }
            >
              {busy && (
                <LoaderCircle
                  size={16}
                  className="loading-spinner"
                />
              )}

              {busy
                ? 'Saving...'
                : simulation
                  ? 'Complete simulation'
                  : donor
                    ? 'Register donor'
                    : 'Create request'}

            </button>

          </footer>

        </form>
      )}

    </dialog>
  )
}