// ===================================================
// NovaForm - Form Design & Validation Engine
// Phase 1: Structure (HTML) - already done in index.html
// Phase 2: Shield (JS) - preventDefault + listeners
// Phase 3: Scan (Regex) - pattern validation
// Phase 4: Communicate (UI/ARIA) - dynamic feedback
// ===================================================

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('signupForm');
  const formStatus = document.getElementById('formStatus');

  // Regex patterns (the "Logic Gates")
  const PATTERNS = {
    // General-purpose email syntax check (text@domain.tld)
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    // Strict password: uppercase, lowercase, digit, special char, 8+ chars
    password: /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}/,
    // Name: letters, spaces, hyphens, apostrophes, 2+ chars
    name: /^[A-Za-z][A-Za-z'-]*(?:\s+[A-Za-z][A-Za-z'-]*)+$/
  };

  // Maps field id -> validation function returning an error string ('' if valid)
  const validators = {
    fullName: (value) => {
      const trimmed = value.trim();
      if (trimmed === '') return 'Full name is required.';
      if (!PATTERNS.name.test(trimmed)) {
        return 'Enter your first and last name using letters only.';
      }
      return '';
    },

    email: (value) => {
      const trimmed = value.trim();
      if (trimmed === '') return 'Email address is required.';
      if (!PATTERNS.email.test(trimmed)) {
        return 'Enter a valid email address (e.g. name@example.com).';
      }
      return '';
    },

    password: (value) => {
      if (value === '') return 'Password is required.';
      if (!PATTERNS.password.test(value)) {
        return 'Password needs 8+ characters, including uppercase, lowercase, a number, and a special character (#?!@$%^&*-).';
      }
      return '';
    },

    confirmPassword: (value) => {
      const password = document.getElementById('password').value;
      if (value === '') return 'Please confirm your password.';
      if (value !== password) return 'Passwords do not match.';
      return '';
    },

    terms: (checked) => {
      if (!checked) return 'You must agree to the Terms & Privacy Policy.';
      return '';
    }
  };

  // ---------------------------------------------------
  // Phase 4: Communicate - apply error/success state to a field
  // ---------------------------------------------------
  function setFieldState(fieldId, errorMessage) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (errorMessage) {
      input.setAttribute('aria-invalid', 'true');
      input.classList.remove('is-valid');
      errorEl.textContent = errorMessage;
    } else {
      input.setAttribute('aria-invalid', 'false');
      errorEl.textContent = '';
      // Only show "valid" styling for text/email/password inputs, not checkbox
      if (input.type !== 'checkbox') {
        input.classList.add('is-valid');
      }
    }
  }

  // ---------------------------------------------------
  // Validate a single field by id
  // ---------------------------------------------------
  function validateField(fieldId) {
    const input = document.getElementById(fieldId);
    const value = input.type === 'checkbox' ? input.checked : input.value;
    const errorMessage = validators[fieldId](value);
    setFieldState(fieldId, errorMessage);
    return errorMessage === '';
  }

  // ---------------------------------------------------
  // Live validation: validate on blur, clear errors on input
  // (Polite live regions avoid announcing on every keystroke)
  // ---------------------------------------------------
  Object.keys(validators).forEach((fieldId) => {
    const input = document.getElementById(fieldId);

    input.addEventListener('blur', () => validateField(fieldId));

    input.addEventListener('input', () => {
      // If the field currently shows an error, re-check live so the
      // error clears as soon as the user fixes it.
      if (input.getAttribute('aria-invalid') === 'true') {
        validateField(fieldId);
      }
      // Re-check confirm password whenever password changes
      if (fieldId === 'password') {
        const confirmInput = document.getElementById('confirmPassword');
        if (confirmInput.getAttribute('aria-invalid') === 'true') {
          validateField('confirmPassword');
        }
      }
    });

    input.addEventListener('change', () => {
      if (input.type === 'checkbox') validateField(fieldId);
    });
  });

  // ---------------------------------------------------
  // Phase 2 + 3 + 4: Submit handler
  // ---------------------------------------------------
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // Stop the memory wipe / page refresh

    let isFormValid = true;

    Object.keys(validators).forEach((fieldId) => {
      const fieldIsValid = validateField(fieldId);
      if (!fieldIsValid) isFormValid = false;
    });

    if (!isFormValid) {
      formStatus.textContent = 'Please fix the highlighted errors above and try again.';
      formStatus.className = 'form-status error';

      // Focus the first invalid field for keyboard/screen-reader users
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();

      return;
    }

    // All checks passed: package the payload (Phase 4 - Approved Payload)
    const payload = {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value
    };

    console.log('Validated payload ready for backend API:', payload);

    formStatus.textContent = `Account created successfully! Welcome, ${payload.fullName}.`;
    formStatus.className = 'form-status success';

    form.reset();
    // Clear "valid" styling after reset
    Object.keys(validators).forEach((fieldId) => {
      document.getElementById(fieldId).classList.remove('is-valid');
      document.getElementById(fieldId).setAttribute('aria-invalid', 'false');
    });
  });
});