
import React, { useState } from 'react';
import './PageLayoutTest.css';

import {
    PageContainer,
    PageHeader,
    PageSection,
} from '../components/layout';

import {
    Button,
    ContentCard,
    DataTable,
    Input,
    Select,
    StatusBadge,
} from '../components/common';

interface VehicleRecord {
    id: number;
    plate: string;
    owner: string;
    vehicle: string;
    status: 'Active' | 'Pending' | 'Inactive';
}

const initialVehicles: VehicleRecord[] = [
    {
        id: 1,
        plate: 'ABC1234',
        owner: 'John Smith',
        vehicle: '2024 Toyota Camry',
        status: 'Active',
    },
    {
        id: 2,
        plate: 'XYZ5678',
        owner: 'Sarah Johnson',
        vehicle: '2023 Honda Accord',
        status: 'Pending',
    },
    {
        id: 3,
        plate: 'GCU2026',
        owner: 'Michael Brown',
        vehicle: '2025 Ford F-150',
        status: 'Active',
    },
    {
        id: 4,
        plate: 'TEST987',
        owner: 'Emily Davis',
        vehicle: '2022 Chevrolet Malibu',
        status: 'Inactive',
    },
    {
        id: 5,
        plate: 'PARK001',
        owner: 'David Wilson',
        vehicle: '2024 Hyundai Elantra',
        status: 'Active',
    },
];

const PageLayoutTest: React.FC = () => {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredVehicles = initialVehicles.filter((vehicle) => {
        const searchMatch = [
            vehicle.plate,
            vehicle.owner,
            vehicle.vehicle,
        ]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase());

        const statusMatch =
            statusFilter === 'all' ||
            vehicle.status.toLowerCase() === statusFilter;

        return searchMatch && statusMatch;
    });

    const getStatusVariant = (
        status: VehicleRecord['status'],
    ) => {
        switch (status) {
            case 'Active':
                return 'success';
            case 'Pending':
                return 'warning';
            case 'Inactive':
                return 'danger';
            default:
                return 'neutral';
        }
    };

    const columns = [
    {
        key: 'plate',
        header: 'License Plate',
    },
    {
        key: 'owner',
        header: 'Registered Owner',
    },
    {
        key: 'vehicle',
        header: 'Vehicle',
    },
    {
        key: 'status',
        header: 'Status',
        render: (row: VehicleRecord) => (
            <StatusBadge
                variant={getStatusVariant(row.status)}
                label={row.status}
            />
        ),
    },
];

    return (
        <PageContainer
            maxWidth="wide"
            spacing="comfortable"
        >
            {/* Page Header */}
            <PageHeader
                eyebrow="Layout Component Testing"
                title="Vehicle Management"
                description="A demonstration of the POMS page layout components, including page headers, sections, actions, and responsive content."
                breadcrumbs={
                    <span>
                        Home / Operations / Vehicles
                    </span>
                }
                actions={
                    <>
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setSearch('');
                                setStatusFilter('all');
                            }}
                        >
                            Reset Filters
                        </Button>

                        <Button
                            onClick={() => alert('Register Vehicle clicked')}
                        >
                            Register Vehicle
                        </Button>
                    </>
                }
            />

            {/* Search Section */}
            <PageSection
                title="Vehicle Search"
                description="Use the filters below to find registered vehicles."
                divider
            >
                <ContentCard>
                    <div className="poms-page-test__filters">
                        <div className="poms-page-test__search">
                            <Input
                                placeholder="Search plate, owner, or vehicle..."
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                }}
                            />
                        </div>

                        <div className="poms-page-test__status-filter">
                            <Select
                                value={statusFilter}
                                onChange={(event) => {
                                    setStatusFilter(event.target.value);
                                }}
                                options={[
                                    {
                                        label: 'All Statuses',
                                        value: 'all',
                                    },
                                    {
                                        label: 'Active',
                                        value: 'active',
                                    },
                                    {
                                        label: 'Pending',
                                        value: 'pending',
                                    },
                                    {
                                        label: 'Inactive',
                                        value: 'inactive',
                                    },
                                ]}
                            />
                        </div>

                        <div className="poms-page-test__filter-action">
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    setSearch('');
                                    setStatusFilter('all');
                                }}
                            >
                                Clear
                            </Button>
                        </div>
                    </div>
                </ContentCard>
            </PageSection>

            {/* Vehicle Table Section */}
            <PageSection
                title="Registered Vehicles"
                description={`${filteredVehicles.length} vehicle records found.`}
                actions={
                    <>
                        <Button
                            variant="secondary"
                            onClick={() => alert('Export clicked')}
                        >
                            Export
                        </Button>

                        <Button
                            variant="secondary"
                            onClick={() => alert('Refresh clicked')}
                        >
                            Refresh
                        </Button>
                    </>
                }
            >
                <ContentCard padding="none">
                    <DataTable
                        columns={columns}
                        data={filteredVehicles}
                        rowKey="id"
                    />
                </ContentCard>
            </PageSection>

            {/* Section Without Header */}
            <PageSection>
                <ContentCard>
                    <div className="poms-page-test__notice">
                        <div>
                            <h3>Headerless PageSection</h3>
                            <p>
                                This section demonstrates that PageSection
                                can also be used without a title, description,
                                or actions.
                            </p>
                        </div>

                        <StatusBadge
                            variant="success"
                            label="Components Loaded"
                        />
                    </div>
                </ContentCard>
            </PageSection>

            {/* Multiple Section Examples */}
            <PageSection
                title="Additional Component Examples"
                description="Additional examples of section configuration."
                headingLevel="h2"
            >
                <div className="poms-page-test__example-grid">
                    <ContentCard>
                        <div className="poms-page-test__example">
                            <span className="poms-page-test__example-label">
                                Section Heading
                            </span>

                            <h3>Heading Level Three</h3>

                            <p>
                                This example uses the PageSection
                                headingLevel property to render an h3.
                            </p>
                        </div>
                    </ContentCard>

                    <ContentCard>
                        <div className="poms-page-test__example">
                            <span className="poms-page-test__example-label">
                                Compact Content
                            </span>

                            <h3>Nested Content</h3>

                            <p>
                                PageSection can contain any combination
                                of common components and custom content.
                            </p>

                            <Button
                                variant="secondary"
                                size="sm"
                            >
                                Example Action
                            </Button>
                        </div>
                    </ContentCard>
                </div>
            </PageSection>

            {/* Narrow Container Example */}
            <PageSection
                title="Component Behavior"
                description="This section demonstrates how the page layout behaves with nested content."
                divider
            >
                <ContentCard>
                    <div className="poms-page-test__behavior">
                        <div>
                            <strong>PageContainer</strong>
                            <p>
                                Controls the page width and vertical spacing.
                            </p>
                        </div>

                        <div>
                            <strong>PageHeader</strong>
                            <p>
                                Provides consistent page titles and actions.
                            </p>
                        </div>

                        <div>
                            <strong>PageSection</strong>
                            <p>
                                Organizes related content into meaningful groups.
                            </p>
                        </div>
                    </div>
                </ContentCard>
            </PageSection>
        </PageContainer>
    );
};

export default PageLayoutTest;
