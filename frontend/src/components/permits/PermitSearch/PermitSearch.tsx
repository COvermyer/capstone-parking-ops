
import { useEffect, useState, FormEvent } from 'react';

import './PermitSearch.css';

import lookupService from '../../../services/lookup.service';
import lotService from '../../../services/lot.service';

import { LookupRecord } from '../../../models/lookup.model';
import { Lot } from '../../../models/lot.model';

import {
    Button,
    SearchInput,
    Select,
} from '../../common';

export interface PermitSearchFilters {
    search: string;
    permit_status_code?: number;
    lot_id?: number;
}

interface PermitSearchProps {
    onSearch: (filters: PermitSearchFilters) => void;
    loading?: boolean;
}

const PermitSearch = ({
    onSearch,
    loading = false
}: PermitSearchProps) => {
    const [search, setSearch] = useState('');
    const [permitStatusCode, setPermitStatusCode] = useState('');
    const [lotId, setLotId] = useState('');

    const [statusOptions, setStatusOptions] = useState<LookupRecord[]>([]);
    const [lotOptions, setLotOptions] = useState<Lot[]>([]);

    const [isLoadingLookups, setIsLoadingLookups] = useState(true);
    const [lookupError, setLookupError] = useState<string | null>(null);

    // Load permit status and parking lot lookup data.
    useEffect(() => {
        let isMounted = true;

        const loadLookups = async () => {
            setIsLoadingLookups(true);
            setLookupError(null);

            const [statusesResult, lotsResult] =
                await Promise.allSettled([
                    lookupService.getPermitStatuses(),
                    lotService.getAllLots()
                ]);

            if (!isMounted) {
                return;
            }

            const errors: string[] = [];

            if (statusesResult.status === 'fulfilled') {
                setStatusOptions(statusesResult.value);
            } else {
                errors.push('Unable to load permit statuses.');
            }

            if (lotsResult.status === 'fulfilled') {
                setLotOptions(lotsResult.value);
            } else {
                errors.push('Unable to load parking lots.');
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
            permit_status_code: permitStatusCode
                ? Number(permitStatusCode)
                : undefined,
            lot_id: lotId
                ? Number(lotId)
                : undefined
        });
    };

    // Reset search filters.
    const handleReset = () => {
        setSearch('');
        setPermitStatusCode('');
        setLotId('');

        onSearch({
            search: ''
        });
    };

    return (
        <form className="permit-search" onSubmit={handleSubmit}>
            <div className="permit-search__header">
                <div>
                    <h2>Permit Search</h2>
                    <p>Find and review issued parking permits.</p>
                </div>
            </div>

            <div className="permit-search__fields">

                {/* Search Input */}
                <div className="permit-search__field permit-search__field--search">
                    <SearchInput
                        id="permit-search-input"
                        label="Search"
                        placeholder="Barcode, plate number, or permit holder..."
                        value={search}
                        onChange={setSearch}
                        disabled={loading}
                        showClearButton
                        fullWidth
                    />
                </div>

                {/* Permit Status Filter */}
                <div className="permit-search__field">
                    <label htmlFor="permit-status-filter">
                        Permit Status
                    </label>

                    <Select
                        id="permit-status-filter"
                        value={permitStatusCode}
                        onChange={(event) =>
                            setPermitStatusCode(event.target.value)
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

                {/* Parking Lot Filter */}
                <div className="permit-search__field">
                    <label htmlFor="permit-lot-filter">
                        Parking Lot
                    </label>

                    <Select
                        id="permit-lot-filter"
                        value={lotId}
                        onChange={(event) =>
                            setLotId(event.target.value)
                        }
                        disabled={isLoadingLookups || loading}
                        options={lotOptions.map(lot => ({
                            value: String(lot.lot_id),
                            label: `${lot.lot_code} - ${lot.lot_name}`
                        }))}
                    >
                        <option value="">All parking lots</option>
                    </Select>
                </div>
            </div>

            {/* Lookup Error */}
            {lookupError && (
                <p
                    className="permit-search__error"
                    role="alert"
                >
                    {lookupError}
                </p>
            )}

            {/* Search Actions */}
            <div className="permit-search__actions">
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
                    Search Permits
                </Button>
            </div>
        </form>
    );
};

export default PermitSearch;
