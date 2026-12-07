
import React, { useMemo, useState } from 'react';

import {
    Button,
    Input,
    FormField,
    Select,
    TextArea,
    Checkbox,
    CheckboxGroup,
    RadioGroup,
    MultiSelect,
    PasswordInput,
    Modal,
    ConfirmDialog,
    StatusBadge,
    ContentCard,
    LoadingState,
    EmptyState,
    ErrorState,
    DataTable,
    Pagination,
    SearchInput,
    FilterBar,
    DatePicker,
    DateRangePicker,
} from '../components/common';

// --------------------------------------------------
// Types
// --------------------------------------------------

interface Vehicle {
    vehicleId: number;
    plateNumber: string;
    make: string;
    color: string;
    status: 'Active' | 'Inactive' | 'Pending';
    year: number;
}

// --------------------------------------------------
// Mock Data
// --------------------------------------------------

const mockVehicles: Vehicle[] = [
    {
        vehicleId: 1,
        plateNumber: 'ABC1234',
        make: 'Toyota Camry',
        color: 'White',
        status: 'Active',
        year: 2024,
    },
    {
        vehicleId: 2,
        plateNumber: 'XYZ5678',
        make: 'Honda Accord',
        color: 'Black',
        status: 'Inactive',
        year: 2022,
    },
    {
        vehicleId: 3,
        plateNumber: 'GCU2026',
        make: 'Ford F-150',
        color: 'Blue',
        status: 'Active',
        year: 2025,
    },
    {
        vehicleId: 4,
        plateNumber: 'POMS100',
        make: 'Chevrolet Malibu',
        color: 'Gray',
        status: 'Pending',
        year: 2023,
    },
    {
        vehicleId: 5,
        plateNumber: 'TEST999',
        make: 'Nissan Altima',
        color: 'Red',
        status: 'Active',
        year: 2021,
    },
    {
        vehicleId: 6,
        plateNumber: 'AZ12345',
        make: 'Jeep Wrangler',
        color: 'Green',
        status: 'Active',
        year: 2024,
    },
    {
        vehicleId: 7,
        plateNumber: 'CAR7788',
        make: 'Hyundai Sonata',
        color: 'Silver',
        status: 'Inactive',
        year: 2020,
    },
    {
        vehicleId: 8,
        plateNumber: 'PARK123',
        make: 'Kia Sportage',
        color: 'White',
        status: 'Pending',
        year: 2025,
    },
];

// --------------------------------------------------
// Component
// --------------------------------------------------

const Test: React.FC = () => {
    // ----------------------------------------------
    // Form State
    // ----------------------------------------------

    const [textInput, setTextInput] = useState('');
    const [emailInput, setEmailInput] = useState('');
    const [vehicleType, setVehicleType] = useState('');
    const [description, setDescription] = useState('');
    const [password, setPassword] = useState('');

    const [checkboxValue, setCheckboxValue] = useState(false);
    const [checkboxIndeterminate, setCheckboxIndeterminate] =
        useState(true);

    const [permissions, setPermissions] = useState<string[]>([
        'view',
    ]);

    const [radioValue, setRadioValue] = useState('student');

    const [departments, setDepartments] = useState<string[]>([
        'safety',
    ]);

    // ----------------------------------------------
    // Date State
    // ----------------------------------------------

    const [expirationDate, setExpirationDate] = useState('');

    const [dateRange, setDateRange] = useState({
        startDate: '',
        endDate: '',
    });

    // ----------------------------------------------
    // Search / Filter State
    // ----------------------------------------------

    const [search, setSearch] = useState('');
    const [tableSearch, setTableSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    // ----------------------------------------------
    // Modal State
    // ----------------------------------------------

    const [modalOpen, setModalOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    // ----------------------------------------------
    // Feedback State
    // ----------------------------------------------

    const [loading, setLoading] = useState(false);
    const [showError, setShowError] = useState(false);
    const [showEmpty, setShowEmpty] = useState(false);

    // ----------------------------------------------
    // Table State
    // ----------------------------------------------

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const [sort, setSort] = useState<{
        key: string;
        direction: 'asc' | 'desc';
    } | undefined>(undefined);

    // ----------------------------------------------
    // Filtered and Sorted Vehicles
    // ----------------------------------------------

    const filteredVehicles = useMemo(() => {
        const normalizedSearch = tableSearch.toLowerCase();

        let results = mockVehicles.filter((vehicle) => {
            const matchesSearch =
                vehicle.plateNumber
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                vehicle.make
                    .toLowerCase()
                    .includes(normalizedSearch) ||
                vehicle.color
                    .toLowerCase()
                    .includes(normalizedSearch);

            const matchesStatus =
                !statusFilter || vehicle.status === statusFilter;

            return matchesSearch && matchesStatus;
        });

        if (sort) {
            results = [...results].sort((a, b) => {
                const aValue = a[sort.key as keyof Vehicle];
                const bValue = b[sort.key as keyof Vehicle];

                const comparison = String(aValue).localeCompare(
                    String(bValue),
                    undefined,
                    { numeric: true },
                );

                return sort.direction === 'asc'
                    ? comparison
                    : -comparison;
            });
        }

        return results;
    }, [tableSearch, statusFilter, sort]);

    const paginatedVehicles = filteredVehicles.slice(
        (page - 1) * pageSize,
        page * pageSize,
    );

    // ----------------------------------------------
    // Handlers
    // ----------------------------------------------

    const handleLoadingTest = () => {
        setLoading(true);

        window.setTimeout(() => {
            setLoading(false);
        }, 2000);
    };

    const handleConfirm = async () => {
        await new Promise((resolve) =>
            window.setTimeout(resolve, 1000),
        );

        setConfirmOpen(false);
    };

    const handleClearFilters = () => {
        setTableSearch('');
        setStatusFilter('');
        setPage(1);
    };

    const handleSortChange = (nextSort: {
        key: string;
        direction: 'asc' | 'desc';
    }) => {
        setSort(nextSort);
    };

    // ----------------------------------------------
    // Table Columns
    // ----------------------------------------------

    const columns = [
        {
            key: 'plateNumber',
            header: 'License Plate',
            sortable: true,
        },
        {
            key: 'make',
            header: 'Vehicle',
            sortable: true,
        },
        {
            key: 'year',
            header: 'Year',
            sortable: true,
            align: 'center' as const,
        },
        {
            key: 'color',
            header: 'Color',
        },
        {
            key: 'status',
            header: 'Status',
            render: (vehicle: Vehicle) => (
                <StatusBadge
                    label={vehicle.status}
                    variant={
                        vehicle.status === 'Active'
                            ? 'success'
                            : vehicle.status === 'Inactive'
                              ? 'danger'
                              : 'warning'
                    }
                    dot
                />
            ),
        },
    ];

    // ----------------------------------------------
    // Render
    // ----------------------------------------------

    return (
        <div
            style={{
                width: '100%',
                maxWidth: '1400px',
                margin: '0 auto',
                padding: '32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
            }}
        >
            {/* PAGE HEADER */}

            <div>
                <h1 style={{ marginBottom: '6px' }}>
                    POMS Component Library
                </h1>

                <p style={{ color: '#64748B', margin: 0 }}>
                    Interactive component testing and visual reference.
                </p>
            </div>

            {/* ================================================== */}
            {/* BUTTONS */}
            {/* ================================================== */}

            <ContentCard
                title="Buttons"
                description="Button variants, sizes, and states."
            >
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '12px',
                    }}
                >
                    <Button>Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="danger">Danger</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button size="sm">Small</Button>
                    <Button size="md">Medium</Button>
                    <Button size="lg">Large</Button>
                    <Button loading>Loading</Button>
                    <Button disabled>Disabled</Button>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* INPUTS */}
            {/* ================================================== */}

            <ContentCard
                title="Inputs"
                description="Text inputs, sizes, and validation."
            >
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns:
                            'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '20px',
                    }}
                >
                    <FormField
                        id="textInput"
                        label="Text Input"
                        required
                        description="Standard text input."
                    >
                        <Input
                            id="textInput"
                            value={textInput}
                            onChange={(event) =>
                                setTextInput(event.target.value)
                            }
                            placeholder="Enter text..."
                            fullWidth
                        />
                    </FormField>

                    <FormField
                        id="emailInput"
                        label="Email Address"
                    >
                        <Input
                            id="emailInput"
                            type="email"
                            value={emailInput}
                            onChange={(event) =>
                                setEmailInput(event.target.value)
                            }
                            placeholder="name@example.com"
                            fullWidth
                        />
                    </FormField>

                    <FormField
                        id="vehicleType"
                        label="Vehicle Type"
                        required
                    >
                        <Select
                            id="vehicleType"
                            value={vehicleType}
                            onChange={(event) =>
                                setVehicleType(event.target.value)
                            }
                            placeholder="Select vehicle type"
                            fullWidth
                            options={[
                                { label: 'Car', value: 'car' },
                                { label: 'Truck', value: 'truck' },
                                { label: 'Motorcycle', value: 'motorcycle' },
                                { label: 'Other', value: 'other' },
                            ]}
                        />
                    </FormField>

                    <FormField
                        id="description"
                        label="Text Area"
                        description="Additional information."
                    >
                        <TextArea
                            id="description"
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="Enter additional details..."
                            rows={4}
                            fullWidth
                        />
                    </FormField>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* PASSWORD INPUT */}
            {/* ================================================== */}

            <ContentCard
                title="Password Input"
                description="Password visibility toggle and validation."
            >
                <div style={{ maxWidth: '400px' }}>
                    <FormField
                        id="password"
                        label="Password"
                        required
                        description="Click the eye icon to reveal or hide the password."
                    >
                        <PasswordInput
                            id="password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            placeholder="Enter password..."
                            fullWidth
                        />
                    </FormField>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* CHECKBOXES */}
            {/* ================================================== */}

            <ContentCard
                title="Checkboxes"
                description="Individual checkbox controls and states."
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px',
                    }}
                >
                    <Checkbox
                        label="Vehicle registration verified"
                        description="Registration information has been verified."
                        checked={checkboxValue}
                        onChange={(event) =>
                            setCheckboxValue(event.target.checked)
                        }
                    />

                    <Checkbox
                        label="Indeterminate checkbox"
                        indeterminate={checkboxIndeterminate}
                        onChange={() =>
                            setCheckboxIndeterminate((previous) => !previous)
                        }
                    />

                    <Checkbox
                        label="Disabled checkbox"
                        disabled
                        defaultChecked
                    />

                    <Checkbox
                        label="Invalid checkbox"
                        invalid
                    />

                    <div style={{ display: 'flex', gap: '20px' }}>
                        <Checkbox size="sm" label="Small" />
                        <Checkbox size="md" label="Medium" />
                        <Checkbox size="lg" label="Large" />
                    </div>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* CHECKBOX GROUP */}
            {/* ================================================== */}

            <ContentCard
                title="Checkbox Group"
                description="Multiple selections with select-all functionality."
            >
                <div style={{ maxWidth: '500px' }}>
                    <CheckboxGroup
                        label="User Permissions"
                        description="Select the permissions assigned to this user."
                        options={[
                            {
                                label: 'View Records',
                                value: 'view',
                            },
                            {
                                label: 'Create Records',
                                value: 'create',
                            },
                            {
                                label: 'Edit Records',
                                value: 'edit',
                            },
                            {
                                label: 'Delete Records',
                                value: 'delete',
                            },
                            {
                                label: 'Manage Users',
                                value: 'users',
                                disabled: true,
                            },
                        ]}
                        value={permissions}
                        onChange={setPermissions}
                        showSelectAll
                    />

                    <p style={{ color: '#64748B', fontSize: '13px' }}>
                        Selected: {permissions.join(', ') || 'None'}
                    </p>
                </div>

                <div style={{ marginTop: '24px' }}>
                    <CheckboxGroup
                        label="Horizontal Group"
                        orientation="horizontal"
                        options={[
                            { label: 'Parking', value: 'parking' },
                            { label: 'Safety', value: 'safety' },
                            { label: 'Facilities', value: 'facilities' },
                        ]}
                        defaultValue={['parking']}
                    />
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* RADIO GROUP */}
            {/* ================================================== */}

            <ContentCard
                title="Radio Group"
                description="Single-selection controls."
            >
                <RadioGroup
                    options={[
                        { label: 'Student', value: 'student' },
                        { label: 'Faculty', value: 'faculty' },
                        { label: 'Staff', value: 'staff' },
                    ]}
                    value={radioValue}
                    onChange={setRadioValue}
                    orientation="horizontal"
                />

                <p style={{ color: '#64748B', fontSize: '13px' }}>
                    Selected: {radioValue}
                </p>
            </ContentCard>

            {/* ================================================== */}
            {/* MULTISELECT */}
            {/* ================================================== */}

            <ContentCard
                title="MultiSelect"
                description="Searchable multiple-selection dropdown."
            >
                <div style={{ maxWidth: '500px' }}>
                    <FormField
                        id="departments"
                        label="Departments"
                        description="Select one or more departments."
                    >
                        <MultiSelect
                            options={[
                                { label: 'Campus Safety', value: 'safety' },
                                { label: 'Parking Services', value: 'parking' },
                                { label: 'IT Services', value: 'it' },
                                { label: 'Administration', value: 'admin' },
                                { label: 'Facilities', value: 'facilities' },
                                { label: 'Human Resources', value: 'hr' },
                            ]}
                            value={departments}
                            onChange={setDepartments}
                            placeholder="Select departments..."
                            searchPlaceholder="Search departments..."
                            searchable
                            clearable
                            fullWidth
                        />
                    </FormField>

                    <p style={{ color: '#64748B', fontSize: '13px' }}>
                        Selected: {departments.join(', ') || 'None'}
                    </p>

                    <div style={{ marginTop: '20px' }}>
                        <FormField id="limitedSelection" label="Limited Selection">
                            <MultiSelect
                                options={[
                                    { label: 'Option A', value: 'a' },
                                    { label: 'Option B', value: 'b' },
                                    { label: 'Option C', value: 'c' },
                                    { label: 'Option D', value: 'd' },
                                ]}
                                maxSelections={2}
                                placeholder="Select up to two..."
                                fullWidth
                            />
                        </FormField>
                    </div>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* DATE COMPONENTS */}
            {/* ================================================== */}

            <ContentCard
                title="Date Components"
                description="Date selection and date range selection."
            >
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns:
                            'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: '24px',
                    }}
                >
                    <FormField
                        id="expirationDate"
                        label="Expiration Date"
                    >
                        <DatePicker
                            value={expirationDate}
                            onChange={setExpirationDate}
                            fullWidth
                        />
                    </FormField>

                    <div>
                        <DateRangePicker
                            value={dateRange}
                            onChange={setDateRange}
                            startLabel="Start Date"
                            endLabel="End Date"
                            fullWidth
                        />
                    </div>
                </div>

                <div style={{ marginTop: '16px', color: '#64748B', fontSize: '13px' }}>
                    <p>Expiration: {expirationDate || 'Not selected'}</p>
                    <p>
                        Date Range: {dateRange.startDate || 'Not selected'} to{' '}
                        {dateRange.endDate || 'Not selected'}
                    </p>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* SEARCH INPUT */}
            {/* ================================================== */}

            <ContentCard
                title="Search Input"
                description="Debounced search input with clear functionality."
            >
                <div style={{ maxWidth: '500px' }}>
                    <SearchInput
                        value={search}
                        onChange={setSearch}
                        onSearch={(value) =>
                            console.log('Debounced search:', value)
                        }
                        placeholder="Search component library..."
                        fullWidth
                    />

                    <p style={{ color: '#64748B', fontSize: '13px' }}>
                        Current value: {search || 'Empty'}
                    </p>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* FILTER BAR */}
            {/* ================================================== */}

            <ContentCard
                title="Filter Bar"
                description="Combined search, filtering, and action controls."
            >
                <FilterBar
                    search={
                        <SearchInput
                            value={tableSearch}
                            onChange={(value) => {
                                setTableSearch(value);
                                setPage(1);
                            }}
                            placeholder="Search vehicles..."
                            fullWidth
                        />
                    }
                    activeFilterCount={statusFilter ? 1 : 0}
                    onClearFilters={handleClearFilters}
                    actions={
                        <Button onClick={() => setModalOpen(true)}>
                            Add Vehicle
                        </Button>
                    }
                >
                    <Select
                        value={statusFilter}
                        onChange={(event) => {
                            setStatusFilter(event.target.value);
                            setPage(1);
                        }}
                        placeholder="All statuses"
                        options={[
                            { label: 'Active', value: 'Active' },
                            { label: 'Inactive', value: 'Inactive' },
                            { label: 'Pending', value: 'Pending' },
                        ]}
                    />
                </FilterBar>
            </ContentCard>

            {/* ================================================== */}
            {/* STATUS BADGES */}
            {/* ================================================== */}

            <ContentCard
                title="Status Badges"
                description="Status and information indicators."
            >
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px',
                        alignItems: 'center',
                    }}
                >
                    <StatusBadge label="Active" variant="success" dot />
                    <StatusBadge label="Pending" variant="warning" dot />
                    <StatusBadge label="Inactive" variant="danger" dot />
                    <StatusBadge label="Information" variant="info" />
                    <StatusBadge label="Unknown" variant="neutral" />
                    <StatusBadge label="Small Badge" size="sm" />
                    <StatusBadge label="Medium Badge" size="md" />
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* DATA TABLE */}
            {/* ================================================== */}

            <ContentCard
                title="Data Table"
                description="Sortable, searchable, and paginated vehicle records."
            >
                <DataTable<Vehicle>
                    columns={columns}
                    data={paginatedVehicles}
                    rowKey="vehicleId"
                    sort={sort}
                    onSortChange={handleSortChange}
                    emptyMessage="No vehicles found."
                    onRowClick={(vehicle) =>
                        window.alert(`Selected ${vehicle.plateNumber}`)
                    }
                />

                <div style={{ marginTop: '20px' }}>
                    <Pagination
                        page={page}
                        pageSize={pageSize}
                        totalItems={filteredVehicles.length}
                        onPageChange={setPage}
                        onPageSizeChange={(size) => {
                            setPageSize(size);
                            setPage(1);
                        }}
                        pageSizeOptions={[5, 10, 25]}
                        showPageSize
                    />
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* LOADING STATE */}
            {/* ================================================== */}

            <ContentCard
                title="Loading State"
                description="Loading indicators and variants."
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px',
                    }}
                >
                    <LoadingState
                        message="Loading vehicle records..."
                        size="md"
                        variant="block"
                    />

                    <Button
                        onClick={handleLoadingTest}
                        disabled={loading}
                    >
                        Simulate Loading
                    </Button>

                    {loading && (
                        <LoadingState
                            message="Simulating API request..."
                            size="sm"
                            variant="inline"
                        />
                    )}
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* EMPTY STATE */}
            {/* ================================================== */}

            <ContentCard
                title="Empty State"
                description="No data and empty result presentation."
            >
                <EmptyState
                    title="No vehicles found"
                    description="There are currently no vehicles matching your criteria."
                    action={
                        <Button onClick={() => setShowEmpty(!showEmpty)}>
                            Toggle Empty Example
                        </Button>
                    }
                />

                {showEmpty && (
                    <EmptyState
                        title="No records available"
                        description="Try changing your search criteria."
                        compact
                    />
                )}
            </ContentCard>

            {/* ================================================== */}
            {/* ERROR STATE */}
            {/* ================================================== */}

            <ContentCard
                title="Error State"
                description="Error messages and retry actions."
            >
                <ErrorState
                    title="Unable to load vehicles"
                    message="Something went wrong while retrieving vehicle records."
                    retryAction={
                        <Button
                            variant="outline"
                            onClick={() => setShowError(false)}
                        >
                            Retry
                        </Button>
                    }
                />

                <div style={{ marginTop: '16px' }}>
                    <Button
                        onClick={() => setShowError(!showError)}
                    >
                        Toggle Error Example
                    </Button>
                </div>

                {showError && (
                    <div style={{ marginTop: '16px' }}>
                        <ErrorState
                            title="API Connection Failed"
                            message="The server could not be reached."
                            compact
                        />
                    </div>
                )}
            </ContentCard>

            {/* ================================================== */}
            {/* MODAL */}
            {/* ================================================== */}

            <ContentCard
                title="Modal"
                description="Modal dialog with custom footer actions."
            >
                <Button onClick={() => setModalOpen(true)}>
                    Open Modal
                </Button>
            </ContentCard>

            {/* ================================================== */}
            {/* CONFIRM DIALOG */}
            {/* ================================================== */}

            <ContentCard
                title="Confirm Dialog"
                description="Confirmation dialogs for destructive actions."
            >
                <div style={{ display: 'flex', gap: '12px' }}>
                    <Button
                        variant="danger"
                        onClick={() => setConfirmOpen(true)}
                    >
                        Test Confirmation
                    </Button>
                </div>
            </ContentCard>

            {/* ================================================== */}
            {/* MODAL INSTANCE */}
            {/* ================================================== */}

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Add Vehicle"
                size="md"
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={() => setModalOpen(false)}
                        >
                            Cancel
                        </Button>

                        <Button onClick={() => setModalOpen(false)}>
                            Save Vehicle
                        </Button>
                    </>
                }
            >
                <div style={{ display: 'grid', gap: '16px' }}>
                    <p>
                        This is a test of the reusable Modal component.
                    </p>

                    <FormField id="licensePlate" label="License Plate">
                        <Input placeholder="Enter license plate..." fullWidth />
                    </FormField>

                    <FormField id="vehicleMake" label="Vehicle Make">
                        <Input placeholder="Enter vehicle make..." fullWidth />
                    </FormField>
                </div>
            </Modal>

            {/* ================================================== */}
            {/* CONFIRM DIALOG INSTANCE */}
            {/* ================================================== */}

            <ConfirmDialog
                isOpen={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleConfirm}
                title="Delete Vehicle"
                message="Are you sure you want to delete this vehicle?"
                warning="This action cannot be undone."
                confirmText="Delete Vehicle"
                cancelText="Cancel"
                variant="danger"
            />
        </div>
    );
};

export default Test;
