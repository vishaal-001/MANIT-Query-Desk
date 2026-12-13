import { useState } from "react";
import Modal from "./Modal";

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  destructive = false,
  pending = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      title={title}
      labelledBy="confirm-dialog-title"
      onClose={pending ? () => {} : onClose}
    >
      <p className="mqd-dialog-copy">{message}</p>
      <div className="mqd-dialog-actions">
        <button
          type="button"
          className="mqd-button mqd-button--secondary"
          disabled={pending}
          onClick={onClose}
        >
          Cancel
        </button>
        <button
          type="button"
          className={
            "mqd-button " +
            (destructive ? "mqd-button--danger" : "mqd-button--primary")
          }
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function TextInputDialog({
  title,
  label,
  placeholder,
  confirmLabel = "Save",
  pending = false,
  onConfirm,
  onClose,
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (!value.trim()) return setError("This field is required.");
    onConfirm(value.trim());
  };
  return (
    <Modal
      title={title}
      labelledBy="text-dialog-title"
      onClose={pending ? () => {} : onClose}
    >
      <form onSubmit={submit}>
        <div className="mqd-form-field">
          <label htmlFor="dialog-input">{label}</label>
          <input
            id="dialog-input"
            autoFocus
            placeholder={placeholder}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setError("");
            }}
          />
          {error && <small className="mqd-field-error">{error}</small>}
        </div>
        <div className="mqd-dialog-actions">
          <button
            type="button"
            className="mqd-button mqd-button--secondary"
            disabled={pending}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="mqd-button mqd-button--primary" disabled={pending}>
            {pending ? "Working…" : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
