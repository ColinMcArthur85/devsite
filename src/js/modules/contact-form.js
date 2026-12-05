(function (global) {
  const SELECTORS = {
    form: "[data-contact-form]",
    submit: "[data-contact-submit]",
    status: "[data-contact-status]",
  };

  const CLASSNAMES = {
    busy: "is-busy",
    success: "is-success",
    error: "is-error",
  };

  const LABELS = {
    busy: "Sending…",
    success: "Message sent!",
    error: "Something went wrong",
  };

  function pickLabel(button, fallback) {
    if (!button) return fallback;
    const { busyLabel, successLabel, errorLabel } = button.dataset;
    switch (fallback) {
      case LABELS.busy:
        return busyLabel || fallback;
      case LABELS.success:
        return successLabel || fallback;
      case LABELS.error:
        return errorLabel || fallback;
      default:
        return fallback;
    }
  }

  function ContactFormView(form) {
    const submitButton = form.querySelector(SELECTORS.submit);
    const statusEl = form.querySelector(SELECTORS.status);
    const originalLabel = submitButton ? submitButton.textContent.trim() : "";

    const updateStatus = (message, stateClass) => {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.remove(CLASSNAMES.success, CLASSNAMES.error);
      if (stateClass) {
        statusEl.classList.add(stateClass);
      }
    };

    return {
      getSubmitButton() {
        return submitButton;
      },
      reset() {
        form.reset();
        if (statusEl) {
          statusEl.textContent = "";
          statusEl.classList.remove(CLASSNAMES.success, CLASSNAMES.error);
        }
        if (submitButton) {
          submitButton.textContent = originalLabel;
          submitButton.classList.remove(CLASSNAMES.busy, CLASSNAMES.success, CLASSNAMES.error);
          submitButton.disabled = false;
        }
      },
      setBusy() {
        if (!submitButton) return;
        submitButton.disabled = true;
        submitButton.classList.remove(CLASSNAMES.success, CLASSNAMES.error);
        submitButton.classList.add(CLASSNAMES.busy);
        submitButton.textContent = pickLabel(submitButton, LABELS.busy);
        updateStatus("", null);
      },
      showSuccess(message) {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.classList.remove(CLASSNAMES.busy, CLASSNAMES.error);
          submitButton.classList.add(CLASSNAMES.success);
          submitButton.textContent = pickLabel(submitButton, LABELS.success);
        }
        updateStatus(message, CLASSNAMES.success);
      },
      showError(message) {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.classList.remove(CLASSNAMES.busy, CLASSNAMES.success);
          submitButton.classList.add(CLASSNAMES.error);
          submitButton.textContent = pickLabel(submitButton, LABELS.error);
        }
        updateStatus(message, CLASSNAMES.error);
      },
    };
  }

  const ContactFormService = {
    // Time-trap token from GET /api/contact. A failure resolves to null so
    // the message still sends (the server only labels it, never drops it).
    fetchToken(action) {
      if (!action || action.trim() === "" || action === window.location.href) {
        return Promise.resolve(null);
      }
      return fetch(action, { method: "GET", headers: { Accept: "application/json" }, cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => (data && data.token) || null)
        .catch(() => null);
    },

    send(formData, action) {
      if (action && action.trim() !== "" && action !== window.location.href) {
        return fetch(action, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }).then((response) => {
          if (!response.ok) throw new Error("Network response was not ok");
          return response.json();
        });
      }

      // Fallback: In a static build we fake sending the message but return a promise-like API
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ ok: true, data: formData });
        }, 800);
      });
    },
  };

  function initContactForm() {
    const forms = document.querySelectorAll(SELECTORS.form);
    if (!forms.length) return;

    forms.forEach(form => {
      const view = ContactFormView(form);
      const action = form.getAttribute("action");
      let tokenPromise = ContactFormService.fetchToken(action);

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const submitButton = view.getSubmitButton();
        if (!submitButton) return;

        const formData = Object.fromEntries(new FormData(form).entries());
        view.setBusy();

        tokenPromise
          .then((token) => ContactFormService.send({ ...formData, token }, action))
          .then(() => {
            tokenPromise = ContactFormService.fetchToken(action);
            view.showSuccess("Thanks for reaching out! I'll respond within one business day.");
            form.reset();
            setTimeout(() => {
              view.reset();
            }, 3200);
          })
          .catch((error) => {
            console.error("Form submission error:", error);
            view.showError("Couldn't send your message. Please email hello@colinmcarthur.com instead.");
          });
      });
    });
  }

  global.SiteFeatureModules = global.SiteFeatureModules || [];
  global.SiteFeatureModules.push({ name: "contactForm", init: initContactForm });
})(window);
