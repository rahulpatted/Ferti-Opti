/**
 * Frontend input validation for farm data
 * Mirrors backend validation ranges
 */

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// Validation ranges (must match backend)
export const VALIDATION_RANGES = {
  soil_n: { min: 0, max: 500, unit: 'kg/acre' },
  soil_p: { min: 0, max: 200, unit: 'kg/acre' },
  soil_k: { min: 0, max: 500, unit: 'kg/acre' },
  soil_ph: { min: 3.0, max: 9.5, unit: '' },
  rainfall: { min: 0, max: 5000, unit: 'mm' },
  temperature: { min: -10, max: 60, unit: '°C' },
  humidity: { min: 0, max: 100, unit: '%' },
  area_hectares: { min: 0.1, max: 1000, unit: 'ha' },
  soil_zn: { min: 0, max: 100, unit: 'mg/kg' },
  soil_fe: { min: 0, max: 100, unit: 'mg/kg' },
  soil_mn: { min: 0, max: 100, unit: 'mg/kg' },
  organic_carbon: { min: 0, max: 5, unit: '%' },
} as const;

export const VALID_VALUES = {
  seasons: ['kharif', 'rabi', 'annual'],
  soil_types: ['black', 'loamy', 'red', 'sandy', 'clayey'],
  languages: ['en', 'hi', 'kn'],
  irrigation_types: ['borewell', 'farm_pond', 'drip_irrigation', 'sprinkler', 'canal', 'electric_pump', 'diesel_pump'],
} as const;

/**
 * Validate a single numeric field
 */
export function validateNumericField(
  value: number | string,
  field: string
): ValidationError | null {
  const fieldKey = field as keyof typeof VALIDATION_RANGES;
  const range = VALIDATION_RANGES[fieldKey];

  if (!range) {
    return null; // Field not in ranges, skip
  }

  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return {
      field,
      message: `${field} must be a number`,
    };
  }

  if (numValue < range.min || numValue > range.max) {
    return {
      field,
      message: `${field} must be between ${range.min}-${range.max} ${range.unit}`,
    };
  }

  return null;
}

/**
 * Validate a select field
 */
export function validateSelectField(
  value: string,
  field: string,
  validOptions: readonly string[]
): ValidationError | null {
  if (!validOptions.includes(value.toLowerCase())) {
    return {
      field,
      message: `${field} must be one of: ${validOptions.join(', ')}`,
    };
  }

  return null;
}

/**
 * Validate all farm inputs
 */
export function validateFarmInputs(inputs: {
  n?: number | string;
  p?: number | string;
  k?: number | string;
  ph?: number | string;
  rainfall?: number | string;
  season?: string;
  soilType?: string;
  temperature?: number | string;
  humidity?: number | string;
  acres?: number | string;
  district?: string;
}): ValidationResult {
  const errors: ValidationError[] = [];

  // Numeric fields
  const numericFields: (keyof typeof inputs)[] = [
    'n',
    'p',
    'k',
    'ph',
    'rainfall',
    'temperature',
    'humidity',
    'acres',
  ];

  for (const field of numericFields) {
    if (inputs[field] !== undefined) {
      const error = validateNumericField(inputs[field]!, field);
      if (error) errors.push(error);
    }
  }

  // Select fields
  if (inputs.season) {
    const error = validateSelectField(inputs.season, 'season', VALID_VALUES.seasons);
    if (error) errors.push(error);
  }

  if (inputs.soilType) {
    const error = validateSelectField(inputs.soilType, 'soilType', VALID_VALUES.soil_types);
    if (error) errors.push(error);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get validation error message for UI
 */
export function getValidationErrorMessage(errors: ValidationError[]): string {
  if (errors.length === 0) return '';
  if (errors.length === 1) return errors[0].message;
  return `Multiple validation errors:\n${errors.map(e => `• ${e.message}`).join('\n')}`;
}

/**
 * Sanitize and parse numeric input
 */
export function parseNumericInput(value: string | number): number | null {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return isNaN(num) ? null : num;
}
