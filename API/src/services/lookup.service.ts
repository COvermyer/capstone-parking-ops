/**
 * Author: Caleb Overmyer
 * Filename: lookup.service.ts
 * Created: 2024-07-10
 * Last Modified: 2024-07-10
 * 
 * Description: 
 * This file contains the LookupService class, which is responsible for managing static lookup tables in memory.
 * The LookupService class provides methods to initialize and access lookup data, such as user roles.
 * This service is used throughout the application to provide consistent and efficient access to lookup data.
 * The initialize method populates the lookup tables with predefined values, ensuring that the application has access to necessary reference data at runtime.
 * This file is part of the service layer of the application and serves as a centralized point for managing lookup data.
 */
import * as userRoleCodeService from '../features/users/user-role-codes/user-role-code.service';
import * as stateCodeService from '../features/vehicles/state-codes/state-code.service';
import * as permitStatusCodeService from '../features/permits/permit-status-codes/permit-status-code.service';
import * as appealStatusCodeService from '../features/appeals/appeal-status-codes/appeal-status-code.service';
import * as colorCodeService from '../features/vehicles/color-codes/color-code.service';
import * as citationOffenseCodeService from '../features/citations/citation-offense-codes/citation-offense-code.service';
import { CitationOffenseCode } from '../features/citations/citation-offense-codes/citation-offense-code.model';
import * as citationStatusCodeService from '../features/citations/citation-status-codes/citation-status-code.service';
import * as vehicleMakeCodeService from '../features/vehicles/vehicle-make-codes/vehicle-make-code.service';
import * as permitRequestStatusCodeService from '../features/permits/permit-request-status-codes/permit-request-status-code.service';

/**
 * Acts as a registry of all lookup tables to eliminate repeated database queries/excessive pool usage for static data
 */
class LookupService {
    // Static lookup tables stored in memory

    // User Role lookup table
    private userRoles: Map<number, string> = new Map<number, string>();
    
    // Permit lookup tables
    private permitRequestStatusCodes: Map<number, string> = new Map<number, string>();
    private permitStatusCodes: Map<number, string> = new Map<number, string>();
    
    // Appeal lookup table
    private appealStatusCodes: Map<number, string> = new Map<number, string>();

    // Vehicle lookup tables
    private stateCodes: Map<number, string[]> = new Map<number, string[]>();
    private colorCodes: Map<number, string> = new Map<number, string>();
    private makeCodes: Map<number, string> = new Map<number, string>();

    // Citation lookup tables
    private citationOffenseCodes: Map<number, CitationOffenseCode> = new Map<number, CitationOffenseCode>();
    private citationStatusCodes: Map<number, string> = new Map<number, string>();

    async initialize() {
        // Use lookup table DAOs to populate static lookup tables in memory
        try {
            // User Role Codes
            let userRoleEntities = await userRoleCodeService.getUserRoles();
            userRoleEntities.forEach(role => {
                this.userRoles.set(role.role_id, role.role_name);
            });

            // Permit Status Codes
            let permitStatusCodeEntities = await permitStatusCodeService.getPermitStatusCodes();
            permitStatusCodeEntities.forEach(status => {
                this.permitStatusCodes.set(status.status_code, status.status_message);
            });

            // Permit Request Status Codes
            const permitRequestStatusCodeEntities = await permitRequestStatusCodeService.getPermitRequestStatusCodes();
            permitRequestStatusCodeEntities.forEach(status => {
                this.permitRequestStatusCodes.set(
                    status.status_code,
                    status.status_message
                );
            });
            
            // appeal status codes
            let appealStatusCodeEntities = await appealStatusCodeService.getAppealStatusCodes();
            appealStatusCodeEntities.forEach(status => {
                this.appealStatusCodes.set(status.appeal_status_code, status.status_message);
            });
            
            // State Codes
            let stateCodeEntities = await stateCodeService.getAllStateCodes();
            stateCodeEntities.forEach(state => {
                this.stateCodes.set(state.state_id, [state.state_name, state.state_abbreviation]);
            });

            // color codes
            let colorCodeEntities = await colorCodeService.getColorCodes();
            colorCodeEntities.forEach(color => {
                this.colorCodes.set(color.color_id, color.color_name);
            });

            // vehicle make codes
            let vehicleMakeCodeEntities = await vehicleMakeCodeService.getVehicleMakeCodes();
            vehicleMakeCodeEntities.forEach(make => {
                this.makeCodes.set(make.vehicle_make_id, make.make_name);
            });

            // Citation Offense codes
            let citationOffenseCodeEntities = await citationOffenseCodeService.getCitationOffenseCodes();
            citationOffenseCodeEntities.forEach(offenseCode => {
                this.citationOffenseCodes.set(offenseCode.offense_code_id, offenseCode as CitationOffenseCode);
            });

            // Citation Status Codes
            let citationStatusCodeEntities = await citationStatusCodeService.getCitationStatusCodes();
            citationStatusCodeEntities.forEach(statusCode => {
                this.citationStatusCodes.set(statusCode.status_code, statusCode.status_message);
            })


            // Log the number of entries in each lookup table
            console.log(`[lookup.service][initialize][Success]: Initialized userRoles lookup table with ${this.userRoles.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized permitStatusCodes lookup table with ${this.permitStatusCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized permitRequestStatusCodes lookup table with ${this.permitRequestStatusCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized appealStatusCodes lookup table with ${this.appealStatusCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized stateCodes lookup table with ${this.stateCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized colorCodes lookup table with ${this.colorCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized vehicleMakeCodes lookup table with ${this.makeCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized citationOffenseCodes lookup table with ${this.citationOffenseCodes.size} entries`);
            console.log(`[lookup.service][initialize][Success]: Initialized citationStatusCodes lookup table with ${this.citationStatusCodes.size} entries`);
            // console.log('[lookup.service][initialize][Success]: Lookup tables initialized');
        } catch (error) {
            console.error('[lookup.service][initialize][Error]:', error);
        }
    }

    // Getters for UserRoleCode
    getRole(id: number): string | undefined {
        return this.userRoles.get(id);
    }

    getRoleId(searchValue: string) : number {
        for (const [key, value] of this.userRoles) {
            if (value === searchValue) return key;
        }
        throw new Error(`[lookup.service][getRoleId][Error] Unknown role: ${searchValue}`);
    }

    getAllRoles(): Map<number, string> {
        return this.userRoles;
    }



    // Getters for StateCode
    getStateCode(id: number): string[] | undefined {
        return this.stateCodes.get(id);
    }
    getAllStateCodes(): Map<number, string[]> {
        return this.stateCodes;
    }
    getStateIdByCode(stateCode: string): number | undefined {
        for (const [key, value] of this.stateCodes) {
            if (value[0] === stateCode) return key;
        }
        return undefined;
    }

    
    // Getters for ColorCode
    getColorById(id: number): string | undefined {
        return this.colorCodes.get(id);
    }
    getColorIdByName(colorName: string): number | undefined {
        for (const [key, value] of this.colorCodes) {
            if (value === colorName) return key;
        }
        return undefined;
    }
    getAllColorCodes(): Map<number, string> {
        return this.colorCodes;
    }

    
    // Getters for Make
    getMakeById(id: number): string | undefined {
        // Placeholder for future implementation
        return this.makeCodes.get(id);
    }
    getMakeIdByName(makeName: string): number | undefined {
        for (const [key, value] of this.makeCodes) {
            if (value === makeName) return key;
        }
        return undefined;
    }
    getAllMakeCodes(): Map<number, string> {
        return this.makeCodes;
    }

    // =============================
    //       APPEAL STATUS CODES
    // =============================
    getAppealStatusCode(id: number): string | undefined {
        return this.appealStatusCodes.get(id);
    }

    getAllAppealStatusCodes(): Map<number, string> {
        return this.appealStatusCodes;
    }

    // =============================
    //     CITATION OFFENSE CODES
    // =============================
    getCitationOffenseCode(id: number): CitationOffenseCode | undefined {
        return this.citationOffenseCodes.get(id);
    }

    getAllCitationOffenseCodes(): Map<number, CitationOffenseCode> {
        return this.citationOffenseCodes;
    }

    // =============================
    //     CITATION STATUS CODES
    // =============================
    getCitationStatusCode(id: number): string | undefined {
        return this.citationStatusCodes.get(id);
    }

    getAllCitationStatusCodes(): Map<number, string> {
        return this.citationStatusCodes;
    }

    // =============================
    //   PERMIT REQUEST STATUS CODES
    // =============================

    getPermitRequestStatusCode(id: number): string | undefined {
        return this.permitRequestStatusCodes.get(id);
    }

    getAllPermitRequestStatusCodes(): Map<number, string> {
        return this.permitRequestStatusCodes;
    }

    getPermitRequestStatusCodeIdByMessage(statusMessage: string): number {
        for (const [key, value] of this.permitRequestStatusCodes) {
            if (value === statusMessage) return key;
        }

        throw new Error(
            `[lookup.service][getPermitRequestStatusCodeIdByMessage][Error] Unknown permit request status: ${statusMessage}`
        );
    }

    // =============================
    //  PERMIT ASSIGNMENT STATUS CODES
    // =============================
    
    /**
     * Retrieves a permit assignment status message by ID.
     */
    getPermitStatusCode(id: number): string | undefined {
        return this.permitStatusCodes.get(id);
    }
    
    /**
     * Retrieves all permit assignment status codes.
     */
    getAllPermitStatusCodes(): Map<number, string> {
        return this.permitStatusCodes;
    }
    
    /**
     * Retrieves a permit assignment status ID by its message.
     */
    getPermitStatusCodeIdByMessage(statusMessage: string): number {
        for (const [key, value] of this.permitStatusCodes) {
            if (value === statusMessage) {
                return key;
            }
        }
    
        throw new Error(
            `[lookup.service][getPermitStatusCodeIdByMessage][Error] Unknown permit status: ${statusMessage}`
        );
    }

    
}

export default new LookupService();