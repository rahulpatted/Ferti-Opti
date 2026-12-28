/**
 * Safe localStorage utilities with error handling and validation
 */

interface StorageOptions {
  validate?: (data: any) => boolean;
  fallback?: any;
}

/**
 * Safely get item from localStorage
 * @param key Storage key
 * @param options Validation and fallback options
 * @returns Parsed value or fallback/null
 */
export function getStorageItem<T>(
  key: string,
  options: StorageOptions = {}
): T | null {
  try {
    const item = localStorage.getItem(key);
    
    if (!item) {
      return options.fallback ?? null;
    }

    const parsed = JSON.parse(item);

    // Validate if validator provided
    if (options.validate && !options.validate(parsed)) {
      console.warn(`Validation failed for localStorage key: ${key}`);
      localStorage.removeItem(key);
      return options.fallback ?? null;
    }

    return parsed as T;
  } catch (error) {
    console.error(`Failed to get storage item "${key}":`, error);
    // Try to remove corrupted data
    try {
      localStorage.removeItem(key);
    } catch (removeError) {
      console.error(`Failed to remove corrupted item "${key}":`, removeError);
    }
    return options.fallback ?? null;
  }
}

/**
 * Safely set item to localStorage
 * @param key Storage key
 * @param value Value to store
 * @returns Success status
 */
export function setStorageItem(key: string, value: any): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to set storage item "${key}":`, error);
    
    // If quota exceeded, clear old items and try again
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      try {
        // Remove oldest entry (heuristic: first key alphabetically)
        const keys = Object.keys(localStorage);
        if (keys.length > 0) {
          localStorage.removeItem(keys[0]);
          return setStorageItem(key, value); // Retry
        }
      } catch (clearError) {
        console.error('Failed to clear storage:', clearError);
      }
    }
    
    return false;
  }
}

/**
 * Remove item from localStorage safely
 * @param key Storage key
 * @returns Success status
 */
export function removeStorageItem(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Failed to remove storage item "${key}":`, error);
    return false;
  }
}

/**
 * Clear all storage items (use with caution)
 * @returns Success status
 */
export function clearStorage(): boolean {
  try {
    localStorage.clear();
    return true;
  } catch (error) {
    console.error('Failed to clear storage:', error);
    return false;
  }
}

/**
 * Check if localStorage is available
 * @returns Availability status
 */
export function isStorageAvailable(): boolean {
  try {
    const test = '__test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

// Validators for common data structures
export const validators = {
  formValues: (data: any) => {
    return (
      typeof data === 'object' &&
      data !== null &&
      'n' in data &&
      'p' in data &&
      'k' in data &&
      'ph' in data
    );
  },

  runResults: (data: any) => {
    return (
      typeof data === 'object' &&
      data !== null &&
      'cropResult' in data &&
      'fertPlan' in data &&
      'profitResult' in data
    );
  },

  companionState: (data: any) => {
    return (
      typeof data === 'object' &&
      data !== null &&
      ('currentDay' in data || 'selectedCrop' in data)
    );
  },
};

// Key constants
export const STORAGE_KEYS = {
  FORM_VALUES: 'last_form_values',
  RUN_RESULTS: 'last_run_results',
  COMPANION_STATE: 'companion_state',
  SELECTED_CROP: 'selected_crop',
} as const;
