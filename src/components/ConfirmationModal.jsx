function ConfirmationModal({ 
  title, 
  message, 
  onConfirm, 
  onCancel, 
  loading = false,
  requireReason = false,
  reason = '',
  onReasonChange
}) {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{title}</h2>
        <p>{message}</p>
        
        {requireReason && (
          <div>
            <label htmlFor="reason">Reason (required):</label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Enter reason for this action..."
              rows={4}
              disabled={loading}
            />
          </div>
        )}

        <div className="modal-actions">
          <button onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            disabled={loading || (requireReason && !reason.trim())}
            className="primary"
          >
            {loading ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal
