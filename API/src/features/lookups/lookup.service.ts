
/**
Author: Caleb Overmyer
Filename: lookup.service.ts
Created: 2024-07-10
Last Modified: 2027-01-01

Description:
Centralized in-memory registry for static lookup tables.
Lookup data is initialized from the database and maintained
through refresh methods whenever lookup records are modified.

Lookup text is normalized to Title Case when loaded.
Lookup comparisons are case-insensitive and ignore surrounding whitespace.
Role names and state abbreviations retain their uppercase format.
*/

import * as userRoleCodeService from "../users/user-role-codes/user-role-code.service";
import * as stateCodeService from "../vehicles/state-codes/state-code.service";
import * as permitStatusCodeService from "../permits/permit-status-codes/permit-status-code.service";
import * as appealStatusCodeService from "../appeals/appeal-status-codes/appeal-status-code.service";
import * as colorCodeService from "../vehicles/color-codes/color-code.service";
import * as citationOffenseCodeService from "../citations/citation-offense-codes/citation-offense-code.service";
import * as citationStatusCodeService from "../citations/citation-status-codes/citation-status-code.service";
import * as vehicleMakeCodeService from "../vehicles/vehicle-make-codes/vehicle-make-code.service";
import * as permitRequestStatusCodeService from "../permits/permit-request-status-codes/permit-request-status-code.service";

import { CitationOffenseCode } from "../citations/citation-offense-codes/citation-offense-code.model";

/**
 * Normalize text for case-insensitive comparisons.
 */
const normalizeComparisonText = (value: string): string => {
    return value.trim().toLowerCase();
};

/**
 * Convert database text to Title Case while preserving spaces.
 *
 * Examples:
 * "ACTIVE"       -> "Active"
 * "active"       -> "Active"
 * "NEW YORK"     -> "New York"
 * "new York"     -> "New York"
 * "DARK BLUE"    -> "Dark Blue"
 */
const toTitleCase = (value: string): string => {
    return value
        .trim()
        .toLowerCase()
        .replace(/\b\p{L}/gu, character => character.toUpperCase());
};

/**
 * Find a lookup ID by comparing normalized text values.
 */
const findIdByMessage = (
    lookup: Map<number, string>,
    searchValue: string
): number | undefined => {
    const normalizedSearch = normalizeComparisonText(searchValue);

    for (const [id, value] of lookup) {
        if (
            normalizeComparisonText(value) === normalizedSearch
        ) {
            return id;
        }
    }

    return undefined;
};

/**
 * Centralized in-memory registry for database lookup tables.
 */
class LookupService {
    // User role lookup table
    // Role names remain uppercase because they are authorization identifiers.
    private userRoles = new Map<number, string>();

    // Permit lookup tables
    private permitRequestStatusCodes = new Map<number, string>();
    private permitStatusCodes = new Map<number, string>();

    // Appeal lookup table
    private appealStatusCodes = new Map<number, string>();

    // Vehicle lookup tables
    private stateCodes = new Map<number, string[]>();
    private colorCodes = new Map<number, string>();
    private makeCodes = new Map<number, string>();

    // Citation lookup tables
    private citationOffenseCodes = new Map<number, CitationOffenseCode>();
    private citationStatusCodes = new Map<number, string>();

    // =====================================================
    // NORMALIZATION
    // =====================================================

    /**
     * Normalize lookup text to Title Case.
     */
    private normalizeLookupText(value: string): string {
        return toTitleCase(value);
    }

    /**
     * Normalize status lookup records.
     */
    private normalizeStatusRecords<T>(
        records: T[],
        getId: (record: T) => number,
        getMessage: (record: T) => string
    ): Map<number, string> {
        return new Map(
            records.map(record => [
                getId(record),
                this.normalizeLookupText(getMessage(record))
            ])
        );
    }

    // =====================================================
    // INITIALIZATION AND REFRESH
    // =====================================================

    /**
     * Initializes all in-memory lookup tables.
     */
    async initialize(): Promise<void> {
        try {
            await this.refreshAll();

            console.log(
                "[lookup.service][initialize][Success]: All lookup tables initialized."
            );

        } catch (error) {
            console.error(
                "[lookup.service][initialize][Error]:",
                error
            );

            throw error;
        }
    }

    /**
     * Refreshes every lookup table from the database.
     */
    async refreshAll(): Promise<void> {
        await Promise.all([
            this.refreshUserRoles(),
            this.refreshPermitStatusCodes(),
            this.refreshPermitRequestStatusCodes(),
            this.refreshAppealStatusCodes(),
            this.refreshStateCodes(),
            this.refreshColorCodes(),
            this.refreshMakeCodes(),
            this.refreshCitationOffenseCodes(),
            this.refreshCitationStatusCodes()
        ]);
    }

    /**
     * Refreshes user role lookup data.
     *
     * Role names intentionally remain uppercase.
     */
    async refreshUserRoles(): Promise<void> {
        const roles = await userRoleCodeService.getUserRoles();

        this.userRoles = new Map(
            roles.map(role => [
                role.role_id,
                role.role_name.trim().toUpperCase()
            ])
        );
    }

    /**
     * Refreshes permit assignment status lookup data.
     */
    async refreshPermitStatusCodes(): Promise<void> {
        const statuses =
            await permitStatusCodeService.getPermitStatusCodes();

        this.permitStatusCodes = this.normalizeStatusRecords(
            statuses,
            status => status.status_code,
            status => status.status_message
        );
    }

    /**
     * Refreshes permit request status lookup data.
     */
    async refreshPermitRequestStatusCodes(): Promise<void> {
        const statuses =
            await permitRequestStatusCodeService.getPermitRequestStatusCodes();

        this.permitRequestStatusCodes = this.normalizeStatusRecords(
            statuses,
            status => status.status_code,
            status => status.status_message
        );
    }

    /**
     * Refreshes appeal status lookup data.
     */
    async refreshAppealStatusCodes(): Promise<void> {
        const statuses = await appealStatusCodeService.getAppealStatusCodes();

        this.appealStatusCodes = this.normalizeStatusRecords(
            statuses,
            status => status.appeal_status_code,
            status => status.status_message
        );
    }

    /**
     * Refreshes vehicle state lookup data.
     *
     * State names use Title Case.
     * State abbreviations remain uppercase.
     */
    async refreshStateCodes(): Promise<void> {
        const states = await stateCodeService.getAllStateCodes();

        this.stateCodes = new Map(
            states.map(state => [
                state.state_id,
                [
                    this.normalizeLookupText(state.state_name),
                    state.state_abbreviation.trim().toUpperCase()
                ]
            ])
        );
    }

    /**
     * Refreshes vehicle color lookup data.
     */
    async refreshColorCodes(): Promise<void> {
        const colors = await colorCodeService.getColorCodes();

        this.colorCodes = new Map(
            colors.map(color => [
                color.color_id,
                this.normalizeLookupText(color.color_name)
            ])
        );
    }

    /**
     * Refreshes vehicle make lookup data.
     */
    async refreshMakeCodes(): Promise<void> {
        const makes = await vehicleMakeCodeService.getVehicleMakeCodes();

        this.makeCodes = new Map(
            makes.map(make => [
                make.vehicle_make_id,
                this.normalizeLookupText(make.make_name)
            ])
        );
    }

    /**
     * Refreshes citation offense lookup data.
     *
     * Offense records are retained in their original model format.
     */
    async refreshCitationOffenseCodes(): Promise<void> {
        const offenses =
            await citationOffenseCodeService.getCitationOffenseCodes();

        this.citationOffenseCodes = new Map(
            offenses.map(offense => [
                offense.offense_code_id,
                offense as CitationOffenseCode
            ])
        );
    }

    /**
     * Refreshes citation status lookup data.
     */
    async refreshCitationStatusCodes(): Promise<void> {
        const statuses =
            await citationStatusCodeService.getCitationStatusCodes();

        this.citationStatusCodes = this.normalizeStatusRecords(
            statuses,
            status => status.status_code,
            status => status.status_message
        );
    }

    // =====================================================
    // USER ROLE CODES
    // =====================================================

    getRole(id: number): string | undefined {
        return this.userRoles.get(id);
    }

    getRoleId(searchValue: string): number {
        const id = findIdByMessage(
            this.userRoles,
            searchValue
        );

        if (id !== undefined) {
            return id;
        }

        throw new Error(
            `[lookup.service][getRoleId][Error] Unknown role: ${searchValue}`
        );
    }

    getAllRoles(): Map<number, string> {
        return new Map(this.userRoles);
    }

    // =====================================================
    // STATE CODES
    // =====================================================

    getStateCode(id: number): string[] | undefined {
        const state = this.stateCodes.get(id);

        return state ? [...state] : undefined;
    }

    getAllStateCodes(): Map<number, string[]> {
        return new Map(
            [...this.stateCodes].map(([id, state]) => [
                id,
                [...state]
            ])
        );
    }

    getStateIdByCode(stateCode: string): number | undefined {
        const normalizedSearch =
            normalizeComparisonText(stateCode);

        for (const [id, value] of this.stateCodes) {
            if (
                normalizeComparisonText(value[0]) === normalizedSearch ||
                normalizeComparisonText(value[1]) === normalizedSearch
            ) {
                return id;
            }
        }

        return undefined;
    }

    // =====================================================
    // COLOR CODES
    // =====================================================

    getColorById(id: number): string | undefined {
        return this.colorCodes.get(id);
    }

    getColorIdByName(colorName: string): number | undefined {
        return findIdByMessage(
            this.colorCodes,
            colorName
        );
    }

    getAllColorCodes(): Map<number, string> {
        return new Map(this.colorCodes);
    }

    // =====================================================
    // VEHICLE MAKE CODES
    // =====================================================

    getMakeById(id: number): string | undefined {
        return this.makeCodes.get(id);
    }

    getMakeIdByName(makeName: string): number | undefined {
        return findIdByMessage(
            this.makeCodes,
            makeName
        );
    }

    getAllMakeCodes(): Map<number, string> {
        return new Map(this.makeCodes);
    }

    // =====================================================
    // APPEAL STATUS CODES
    // =====================================================

    getAppealStatusCode(id: number): string | undefined {
        return this.appealStatusCodes.get(id);
    }

    getAllAppealStatusCodes(): Map<number, string> {
        return new Map(this.appealStatusCodes);
    }

    // =====================================================
    // CITATION OFFENSE CODES
    // =====================================================

    getCitationOffenseCode(
        id: number
    ): CitationOffenseCode | undefined {
        return this.citationOffenseCodes.get(id);
    }

    getAllCitationOffenseCodes(): Map<number, CitationOffenseCode> {
        return new Map(this.citationOffenseCodes);
    }

    // =====================================================
    // CITATION STATUS CODES
    // =====================================================

    getCitationStatusCode(id: number): string | undefined {
        return this.citationStatusCodes.get(id);
    }

    getAllCitationStatusCodes(): Map<number, string> {
        return new Map(this.citationStatusCodes);
    }

    // =====================================================
    // PERMIT REQUEST STATUS CODES
    // =====================================================

    getPermitRequestStatusCode(id: number): string | undefined {
        return this.permitRequestStatusCodes.get(id);
    }

    getAllPermitRequestStatusCodes(): Map<number, string> {
        return new Map(this.permitRequestStatusCodes);
    }

    getPermitRequestStatusCodeIdByMessage(
        statusMessage: string
    ): number {
        const id = findIdByMessage(
            this.permitRequestStatusCodes,
            statusMessage
        );

        if (id !== undefined) {
            return id;
        }

        throw new Error(
            `[lookup.service][getPermitRequestStatusCodeIdByMessage][Error] Unknown permit request status: ${statusMessage}`
        );
    }

    // =====================================================
    // PERMIT ASSIGNMENT STATUS CODES
    // =====================================================

    getPermitStatusCode(id: number): string | undefined {
        return this.permitStatusCodes.get(id);
    }

    getAllPermitStatusCodes(): Map<number, string> {
        return new Map(this.permitStatusCodes);
    }

    getPermitStatusCodeIdByMessage(
        statusMessage: string
    ): number {
        const id = findIdByMessage(
            this.permitStatusCodes,
            statusMessage
        );

        if (id !== undefined) {
            return id;
        }

        throw new Error(
            `[lookup.service][getPermitStatusCodeIdByMessage][Error] Unknown permit status: ${statusMessage}`
        );
    }
}

export default new LookupService();
