
import { useEffect, useState, FormEvent } from 'react';

import './CitationSearch.css';

import lookupService from '../../../services/lookup.service';

import {
    CitationOffenseLookup,
    LookupRecord
} from '../../../models/lookup.model';

import {
    Button,
    Input,
    Select
} from '../../common';

export interface CitationSearchFilters {
    search: string;
    offense_code_id?: number;
    citation_status_code?: number;
}

interface CitationSearchProps {
    onSearch: (filters: CitationSearchFilters) => void;
    loading?: boolean;
}

const CitationSearch = ({
    onSearch,
    loading = false
}: CitationSearchProps) => {
    const [search, setSearch] = useState('');
    const [offenseCodeId, setOffenseCodeId] = useState('');
    const [citationStatusCode, setCitationStatusCode] = useState('');

    const [offenseOptions, setOffenseOptions] = useState<
        CitationOffenseLookup[]
    >([]);

    const [statusOptions, setStatusOptions] = useState<LookupRecord[]>([]);

    const [isLoadingLookups, setIsLoadingLookups] = useState(true);
    const [lookupError, setLookupError] = useState<string | null>(null);

    // Load offense and citation status lookup data.
    useEffect(() => {
        let isMounted = true;

        const loadLookups = async () => {
            setIsLoadingLookups(true);
            setLookupError(null);

            const [offensesResult, statusesResult] =
                await Promise.allSettled([
                    lookupService.getCitationOffenses(),
                    lookupService.getCitationStatuses()
                ]);

            if (!isMounted) {
                return;
            }

            const errors: string[] = [];

            if (offensesResult.status === 'fulfilled') {
                setOffenseOptions(offensesResult.value);
            } else {
                errors.push('Unable to load citation offenses.');
            }

            if (statusesResult.status === 'fulfilled') {
                setStatusOptions(statusesResult.value);
            } else {
                errors.push('Unable to load citation statuses.');
            }

            if (errors.length > 0) {
                setLookupError(errors.join(' '));
            }

            setIsLoadingLookups(false);
        };

        loadLookups();

        return () => {
            isMounted = false;
        };
    }, []);

    // Submit search filters.
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        onSearch({
            search: search.trim(),
            offense_code_id: offenseCodeId
                ? Number(offenseCodeId)
                : undefined,
            citation_status_code: citationStatusCode
                ? Number(citationStatusCode)
                : undefined
        });
    };

    // Reset search filters.
    const handleReset = () => {
        setSearch('');
        setOffenseCodeId('');
        setCitationStatusCode('');

        onSearch({
            search: ''
        });
    };

    return (
        <form className="citation-search" onSubmit={handleSubmit}>
            <div className="citation-search__header">
                <div>
                    <h2>Citation Search</h2>
                    <p>Find and review parking citations.</p>
                </div>
            </div>

            <div className="citation-search__fields">

                {/* Search Input */}
                <div className="citation-search__field citation-search__field--search">
                    <label htmlFor="citation-search-input">
                        Search
                    </label>

                    <Input
                        id="citation-search-input"
                        type="text"
                        placeholder="Citation ID, barcode, or keyword..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        disabled={loading}
                    />
                </div>

                {/* Offense Filter */}
                <div className="citation-search__field">
                    <label htmlFor="citation-offense-filter">
                        Offense
                    </label>

                    <Select
                        id="citation-offense-filter"
                        value={offenseCodeId}
                        onChange={(event) =>
                            setOffenseCodeId(event.target.value)
                        }
                        disabled={isLoadingLookups || loading}
                        options={offenseOptions.map(offense => ({
                            value: String(offense.offense_code_id),
                            label: `${offense.offense_code} - ${offense.offense_name}`
                        }))}
                    >
                        <option value="">All offenses</option>
                    </Select>
                </div>

                {/* Citation Status Filter */}
                <div className="citation-search__field">
                    <label htmlFor="citation-status-filter">
                        Citation Status
                    </label>

                    <Select
                        id="citation-status-filter"
                        value={citationStatusCode}
                        onChange={(event) =>
                            setCitationStatusCode(event.target.value)
                        }
                        disabled={isLoadingLookups || loading}
                        options={statusOptions.map(status => ({
                            value: String(status.id),
                            label: status.name
                        }))}
                    >
                        <option value="">All statuses</option>
                    </Select>
                </div>
            </div>

            {/* Lookup Error */}
            {lookupError && (
                <p
                    className="citation-search__error"
                    role="alert"
                >
                    {lookupError}
                </p>
            )}

            {/* Search Actions */}
            <div className="citation-search__actions">
                <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={handleReset}
                    disabled={loading}
                >
                    Reset
                </Button>

                <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    loading={loading}
                    disabled={isLoadingLookups}
                >
                    Search Citations
                </Button>
            </div>
        </form>
    );
};

export default CitationSearch;
