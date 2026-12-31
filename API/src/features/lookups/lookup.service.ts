/**

Author: Caleb Overmyer

Filename: lookup.service.ts

Created: 2024-07-10

Last Modified: 2026-12-30



Description:

Centralized in-memory registry for static lookup tables.

Lookup data is initialized from the database and maintained

through refresh methods whenever lookup records are modified.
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

Acts as a registry of all lookup tables to eliminate repeated

database queries and excessive connection pool usage.
*/
class LookupService {
    // User role lookup table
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
    // INITIALIZATION AND REFRESH
    // =====================================================

    /**
    
    Initializes all in-memory lookup tables.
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
    
    Refreshes every lookup table from the database.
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
    
    Refreshes user role lookup data.
    */
    async refreshUserRoles(): Promise<void> {
        const roles = await userRoleCodeService.getUserRoles();

        this.userRoles = new Map(
            roles.map(role => [
                role.role_id,
                role.role_name
            ])
        );
    }

    /**
    
    Refreshes permit assignment status lookup data.
    */
    async refreshPermitStatusCodes(): Promise<void> {
        const statuses = await permitStatusCodeService.getPermitStatusCodes();

        this.permitStatusCodes = new Map(
            statuses.map(status => [
                status.status_code,
                status.status_message
            ])
        );
    }

    /**
    
    Refreshes permit request status lookup data.
    */
    async refreshPermitRequestStatusCodes(): Promise<void> {
        const statuses =
            await permitRequestStatusCodeService.getPermitRequestStatusCodes();

        this.permitRequestStatusCodes = new Map(
            statuses.map(status => [
                status.status_code,
                status.status_message
            ])
        );
    }

    /**
    
    Refreshes appeal status lookup data.
    */
    async refreshAppealStatusCodes(): Promise<void> {
        const statuses = await appealStatusCodeService.getAppealStatusCodes();

        this.appealStatusCodes = new Map(
            statuses.map(status => [
                status.appeal_status_code,
                status.status_message
            ])
        );
    }

    /**
    
    Refreshes vehicle state lookup data.
    */
    async refreshStateCodes(): Promise<void> {
        const states = await stateCodeService.getAllStateCodes();

        this.stateCodes = new Map(
            states.map(state => [
                state.state_id,
                [state.state_name, state.state_abbreviation]
            ])
        );
    }

    /**
    
    Refreshes vehicle color lookup data.
    */
    async refreshColorCodes(): Promise<void> {
        const colors = await colorCodeService.getColorCodes();

        this.colorCodes = new Map(
            colors.map(color => [
                color.color_id,
                color.color_name
            ])
        );
    }

    /**
    
    Refreshes vehicle make lookup data.
    */
    async refreshMakeCodes(): Promise<void> {
        const makes = await vehicleMakeCodeService.getVehicleMakeCodes();

        this.makeCodes = new Map(
            makes.map(make => [
                make.vehicle_make_id,
                make.make_name
            ])
        );
    }

    /**
    
    Refreshes citation offense lookup data.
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
    
    Refreshes citation status lookup data.
    */
    async refreshCitationStatusCodes(): Promise<void> {
        const statuses =
            await citationStatusCodeService.getCitationStatusCodes();

        this.citationStatusCodes = new Map(
            statuses.map(status => [
                status.status_code,
                status.status_message
            ])
        );
    }

    // =====================================================
    // USER ROLE CODES
    // =====================================================

    getRole(id: number): string | undefined {
        return this.userRoles.get(id);
    }

    getRoleId(searchValue: string): number {
        for (const [id, value] of this.userRoles) {
            if (value === searchValue) return id;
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
        for (const [id, value] of this.stateCodes) {
            if (
                value[0].toLowerCase() === stateCode.toLowerCase() ||
                value[1].toLowerCase() === stateCode.toLowerCase()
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
        for (const [id, value] of this.colorCodes) {
            if (value.toLowerCase() === colorName.toLowerCase()) {
                return id;
            }
        }

        return undefined;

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
        for (const [id, value] of this.makeCodes) {
            if (value.toLowerCase() === makeName.toLowerCase()) {
                return id;
            }
        }

        return undefined;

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

    getCitationOffenseCode(id: number): CitationOffenseCode | undefined {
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

    getPermitRequestStatusCodeIdByMessage(statusMessage: string): number {
        for (const [id, value] of this.permitRequestStatusCodes) {
            if (value === statusMessage) return id;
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

    getPermitStatusCodeIdByMessage(statusMessage: string): number {
        for (const [id, value] of this.permitStatusCodes) {
            if (value === statusMessage) return id;
        }

        throw new Error(
            `[lookup.service][getPermitStatusCodeIdByMessage][Error] Unknown permit status: ${statusMessage}`
        );

    }
}

export default new LookupService();