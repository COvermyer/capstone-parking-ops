
import { useState } from 'react';
import './CitationSearch.css';

export interface CitationSearchFilters {
    search: string;
    offense_code_id?: number;
    citation_status_code?: number;
}

interface CitationSearchProps {
    onSearch: (filters: CitationSearchFilters) => void;
    offenseOptions: {
        offense_code_id: number;
        offense_code: string;
        offense_name: string;
    }[];
    statusOptions: {
        citation_status_code: number;
        citation_status: string;
    }[];
    loading?: boolean;
}

const CitationSearch = ({
    onSearch,
    offenseOptions,
    statusOptions,
    loading = false
}: CitationSearchProps) => {
    const [search, setSearch] = useState('');
    const [offenseCodeId, setOffenseCodeId] = useState('');
    const [citationStatusCode, setCitationStatusCode] = useState('');

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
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
                <div className="citation-search__field citation-search__field--search">
                    <label htmlFor="citation-search-input">
                        Search
                    </label>

                    <input
                        id="citation-search-input"
                        type="text"
                        placeholder="Citation ID, barcode, or keyword..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <div className="citation-search__field">
                    <label htmlFor="citation-offense-filter">
                        Offense
                    </label>

                    <select
                        id="citation-offense-filter"
                        value={offenseCodeId}
                        onChange={(event) =>
                            setOffenseCodeId(event.target.value)
                        }
                    >
                        <option value="">All offenses</option>

                        {offenseOptions.map((offense) => (
                            <option
                                key={offense.offense_code_id}
                                value={offense.offense_code_id}
                            >
                                {offense.offense_code} - {offense.offense_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="citation-search__field">
                    <label htmlFor="citation-status-filter">
                        Citation Status
                    </label>

                    <select
                        id="citation-status-filter"
                        value={citationStatusCode}
                        onChange={(event) =>
                            setCitationStatusCode(event.target.value)
                        }
                    >
                        <option value="">All statuses</option>

                        {statusOptions.map((status) => (
                            <option
                                key={status.citation_status_code}
                                value={status.citation_status_code}
                            >
                                {status.citation_status}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="citation-search__actions">
                <button
                    type="button"
                    className="citation-search__reset"
                    onClick={handleReset}
                    disabled={loading}
                >
                    Reset
                </button>

                <button
                    type="submit"
                    className="citation-search__submit"
                    disabled={loading}
                >
                    {loading ? 'Searching...' : 'Search Citations'}
                </button>
            </div>
        </form>
    );
};

export default CitationSearch;
