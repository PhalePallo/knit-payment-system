import { useState, useCallback } from "react";

export type ValidationRule<T> = {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
  validate?: (value: T) => string | undefined;
};

export type ValidationRules<T extends Record<string, unknown>> = {
  [K in keyof T]?: ValidationRule<T[K]>;
};

export type FormErrors<T extends Record<string, unknown>> = {
  [K in keyof T]?: string;
};

export type TouchedFields<T extends Record<string, unknown>> = {
  [K in keyof T]?: boolean;
};

function validateField<T>(
  value: T,
  rules?: ValidationRule<T>,
): string | undefined {
  if (!rules) return undefined;

  if (rules.required) {
    if (value === undefined || value === null || value === "") {
      return "This field is required";
    }
  }

  if (typeof value === "string") {
    if (rules.minLength && value.length < rules.minLength) {
      return `Must be at least ${rules.minLength} characters`;
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      return `Must be at most ${rules.maxLength} characters`;
    }
    if (rules.pattern && value && !rules.pattern.test(value)) {
      return rules.patternMessage || "Invalid format";
    }
  }

  if (rules.validate) {
    return rules.validate(value);
  }

  return undefined;
}

export function useFormValidation<T extends Record<string, unknown>>(
  initialValues: T,
  rules: ValidationRules<T>,
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [touched, setTouched] = useState<TouchedFields<T>>({});
  const [submitted, setSubmitted] = useState(false);

  const setValue = useCallback(
    (key: keyof T, value: T[keyof T]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      if (touched[key] || submitted) {
        const error = validateField(value, rules[key]);
        setErrors((prev) => ({ ...prev, [key]: error }));
      }
    },
    [rules, touched, submitted],
  );

  const handleBlur = useCallback(
    (key: keyof T) => {
      setTouched((prev) => ({ ...prev, [key]: true }));
      const error = validateField(values[key], rules[key]);
      setErrors((prev) => ({ ...prev, [key]: error }));
    },
    [rules, values],
  );

  const validateAll = useCallback((): boolean => {
    const newErrors: FormErrors<T> = {};
    let valid = true;
    for (const key of Object.keys(rules) as (keyof T)[]) {
      const error = validateField(values[key], rules[key]);
      if (error) {
        newErrors[key] = error;
        valid = false;
      }
    }
    setErrors(newErrors);
    setSubmitted(true);
    return valid;
  }, [rules, values]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setSubmitted(false);
  }, [initialValues]);

  const getError = (key: keyof T): string | undefined => {
    if (touched[key] || submitted) return errors[key];
    return undefined;
  };

  const hasError = (key: keyof T): boolean => {
    return !!(touched[key] || submitted) && !!errors[key];
  };

  return {
    values,
    errors,
    touched,
    submitted,
    setValue,
    handleBlur,
    validateAll,
    reset,
    getError,
    hasError,
  };
}
