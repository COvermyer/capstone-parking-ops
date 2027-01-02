
import React, {
    forwardRef,
    useEffect,
    useRef,
    useState,
} from 'react';

import './SearchInput.css';
import { SearchInputProps } from './SearchInput.types';

const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
    (
        {
            value,
            defaultValue = '',
            onChange,
            onSearch,
            size = 'md',
            debounceMs = 300,
            label,
            placeholder = 'Search...',
            ariaLabel = 'Search',
            showClearButton = true,
            fullWidth = false,
            className = '',
            disabled = false,
            id,
            ...rest
        },
        forwardedRef,
    ) => {
        const [internalValue, setInternalValue] = useState(defaultValue);

        const inputRef = useRef<HTMLInputElement | null>(null);
        const onSearchRef = useRef(onSearch);

        const isControlled = value !== undefined;
        const currentValue = isControlled ? value : internalValue;

        // Keep the latest search callback without restarting the debounce.
        useEffect(() => {
            onSearchRef.current = onSearch;
        }, [onSearch]);

        // Track the previous value to avoid searching on initial mount.
        const previousValue = useRef(currentValue);

        useEffect(() => {
            if (Object.is(previousValue.current, currentValue)) {
                return;
            }

            previousValue.current = currentValue;

            const timeout = window.setTimeout(() => {
                onSearchRef.current?.(currentValue);
            }, debounceMs);

            return () => window.clearTimeout(timeout);
        }, [currentValue, debounceMs]);

        // Merge internal and forwarded refs.
        const setInputRef = (element: HTMLInputElement | null) => {
            inputRef.current = element;

            if (typeof forwardedRef === 'function') {
                forwardedRef(element);
            } else if (forwardedRef) {
                forwardedRef.current = element;
            }
        };

        const handleChange = (
            event: React.ChangeEvent<HTMLInputElement>,
        ) => {
            const nextValue = event.target.value;

            if (!isControlled) {
                setInternalValue(nextValue);
            }

            onChange?.(nextValue);
        };

        const handleClear = () => {
            if (!isControlled) {
                setInternalValue('');
            }

            onChange?.('');
            inputRef.current?.focus();
        };

        const classes = [
            'poms-search-input',
            `poms-search-input--${size}`,
            fullWidth ? 'poms-search-input--full-width' : '',
            disabled ? 'poms-search-input--disabled' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ');

        return (
            <div className="poms-search-input-wrapper">
                {label && (
                    <label
                        htmlFor={id}
                        className="poms-search-input__label"
                    >
                        {label}
                    </label>
                )}

                <div className={classes}>
                    <span
                        className="poms-search-input__icon"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                    </span>

                    <input
                        {...rest}
                        id={id}
                        ref={setInputRef}
                        type="search"
                        className="poms-search-input__field"
                        value={currentValue}
                        onChange={handleChange}
                        placeholder={placeholder}
                        aria-label={label ? undefined : ariaLabel}
                        disabled={disabled}
                    />

                    {showClearButton &&
                        currentValue.length > 0 &&
                        !disabled && (
                            <button
                                type="button"
                                className="poms-search-input__clear"
                                onClick={handleClear}
                                aria-label="Clear search"
                            >
                                <span aria-hidden="true">&times;</span>
                            </button>
                        )}
                </div>
            </div>
        );
    },
);

SearchInput.displayName = 'SearchInput';

export default SearchInput;
