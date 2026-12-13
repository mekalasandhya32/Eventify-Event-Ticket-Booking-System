import Modal from "./Modal";

/** Friendly replacement for window.confirm(). */
export default function ConfirmModal({ title, message, confirmLabel = "Confirm", danger = false, busy = false, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-ink/70">{message}</p>
      <div className="mt-6 flex gap-3">
        <button onClick={onClose} className="flex-1 rounded-full border border-ink/20 py-2.5 font-bold hover:bg-paper">Keep it</button>
        <button
          onClick={onConfirm} disabled={busy}
          className={`flex-1 rounded-full py-2.5 font-bold text-white disabled:opacity-60 ${danger ? "bg-flare hover:brightness-110" : "bg-stub hover:bg-stub-dark"}`}
        >
          {busy ? "Please wait…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
