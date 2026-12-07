
import React, {
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';

import './MultiSelect.css';

import { SelectOption } from '../Select/Select.types';
import { MultiSelectProps } from './MultiSelect.types';

const MultiSelect: React.FC<MultiSelectProps> = ({
    options,
    value,
    defaultValue = [],
    onChange,
    placeholder = 'Select options...',
    searchPlaceholder = 'Search options...',
    noOptionsMessage = 'No options found.',
    size = 'md',
    disabled = false,
    invalid = false,
    fullWidth = false,
    searchable = true,
    clearable = true,
    maxSelections,
    name,
    className = '',
    ...rest
}) => {
    const generatedId = useId();
    const listboxId = `${generatedId}-listbox`;

    const containerRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const [internalValue, setInternalValue] = useState<string[]>(defaultValue);
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    const isControlled = value !== undefined;
    const selectedValues = isControlled ? value : internalValue;

    const selectedOptions = options.filter((option) =>
        selectedValues.includes(option.value),
    );

    const filteredOptions = options.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase()),
    );

    const updateValue = (nextValue: string[]) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }

        onChange?.(nextValue);
    };

    const handleToggle = (option: SelectOption) => {
        if (option.disabled || disabled) {
            return;
        }

        const isSelected = selectedValues.includes(option.value);

        if (isSelected) {
            updateValue(
                selectedValues.filter((item) => item !== option.value),
            );
            return;
        }

        if (
            maxSelections !== undefined &&
            selectedValues.length >= maxSelections
        ) {
            return;
        }

        updateValue([...selectedValues, option.value]);
    };

    const handleClear = () => {
        updateValue([]);
        setSearch('');
    };

    const handleClose = () => {
        setIsOpen(false);
        setSearch('');
    };

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                handleClose();
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                handleClose();
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && searchable) {
            searchRef.current?.focus();
        }
    }, [isOpen, searchable]);

    const classes = [
        'poms-multi-select',
        `poms-multi-select--${size}`,
        fullWidth ? 'poms-multi-select--full-width' : '',
        disabled ? 'poms-multi-select--disabled' : '',
        invalid ? 'poms-multi-select--invalid' : '',
        isOpen ? 'poms-multi-select--open' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const displayValue =
        selectedOptions.length === 0
            ? placeholder
            : selectedOptions.map((option) => option.label).join(', ');

    return (
        <div
            ref={containerRef}
            className={classes}
            {...rest}
        >
            <button
                type="button"
                className="poms-multi-select__trigger"
                onClick={() => setIsOpen((previous) => !previous)}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-controls={listboxId}
            >
                <span
                    className={[
                        'poms-multi-select__value',
                        selectedOptions.length === 0
                            ? 'poms-multi-select__placeholder'
                            : '',
                    ].join(' ')}
                >
                    {displayValue}
                </span>

                <span className="poms-multi-select__trigger-actions">
                    {clearable && selectedValues.length > 0 && !disabled && (
                        <span
                            className="poms-multi-select__clear"
                            role="presentation"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleClear();
                            }}
                            aria-label="Clear selections"
                        >
                            &times;
                        </span>
                    )}

                    <svg
                        className="poms-multi-select__chevron"
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M5 7.5L10 12.5L15 7.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </span>
            </button>

            {isOpen && (
                <div
                    className="poms-multi-select__dropdown"
                    id={listboxId}
                >
                    {searchable && (
                        <div className="poms-multi-select__search">
                            <input
                                ref={searchRef}
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder={searchPlaceholder}
                                aria-label="Search options"
                            />
                        </div>
                    )}

                    <div
                        className="poms-multi-select__options"
                        role="listbox"
                        aria-multiselectable="true"
                    >
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => {
                                const selected = selectedValues.includes(
                                    option.value,
                                );

                                const limitReached =
                                    maxSelections !== undefined &&
                                    selectedValues.length >= maxSelections;

                                const optionDisabled =
                                    option.disabled ||
                                    (limitReached && !selected);

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="option"
                                        aria-selected={selected}
                                        className={[
                                            'poms-multi-select__option',
                                            selected
                                                ? 'poms-multi-select__option--selected'
                                                : '',
                                            optionDisabled
                                                ? 'poms-multi-select__option--disabled'
                                                : '',
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                        disabled={optionDisabled}
                                        onClick={() => handleToggle(option)}
                                    >
                                        <span className="poms-multi-select__option-check">
                                            {selected ? '✓' : ''}
                                        </span>

                                        <span>{option.label}</span>
                                    </button>
                                );
                            })
                        ) : (
                            <div className="poms-multi-select__empty">
                                {noOptionsMessage}
                            </div>
                        )}
                    </div>

                    {maxSelections !== undefined && (
                        <div className="poms-multi-select__footer">
                            {selectedValues.length} of {maxSelections} selected
                        </div>
                    )}
                </div>
            )}

            {name &&
                selectedValues.map((selectedValue) => (
                    <input
                        key={selectedValue}
                        type="hidden"
                        name={name}
                        value={selectedValue}
                    />
                ))}
        </div>
    );
};

export default MultiSelect;
