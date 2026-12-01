// Lightweight event-bus helper for toast notifications (keeps React Context strictly for Auth only)
export const showToast = (message, type = "info") => {
  window.dispatchEvent(
    new CustomEvent("seatlock:toast", {
      detail: { id: `${Date.now()}-${Math.random()}`, message, type },
    })
  );
};
