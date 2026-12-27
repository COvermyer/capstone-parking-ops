export const citationOffenseQueries = {
    // Create
    createCitationOffense: `
        INSERT INTO citation_offenses (citation_id, offense_code_id)
        VALUES (?, ?);
    `,

    // Read
    getAllCitationOffenses: `
        SELECT * FROM citation_offenses;
    `,

    getCitationOffenseById: `
        SELECT * FROM citation_offenses WHERE offense_id = ?;
    `,

    getCitationOffensesByCitationId: `
        SELECT * FROM citation_offenses WHERE citation_id = ?;
    `,

    // Update
    updateCitationOffense: `
        UPDATE citation_offenses
        SET citation_id = ?, offense_code_id = ?
        WHERE offense_id = ?;
    `,

    // Delete
    deleteCitationOffense: `
        DELETE FROM citation_offenses WHERE offense_id = ?;
    `
};