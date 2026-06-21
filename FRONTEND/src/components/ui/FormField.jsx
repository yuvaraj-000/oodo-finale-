export default function FormField({ label, required, error, hint, children }) {
  return (
    <div className={`form-field-wrap ${error ? 'field-error' : ''}`}>
      {label && (
        <label className="form-field-label">
          {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{hint}</span>
      )}
      {error && (
        <span className="field-error-msg">
          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>error</span>
          {error}
        </span>
      )}
    </div>
  )
}
