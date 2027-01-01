
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

import './PrivacyPolicyPage.css';

const PrivacyPolicyPage: React.FC = () => {
    const location = useLocation();

    const returnPath =
        location.state?.from === '/register' ? '/register' : '/login';

    return (
        <main className="poms-privacy">
            <div className="poms-privacy__container">
                <Link
                    to={returnPath}
                    className="poms-privacy__back"
                >
                    &larr; Back
                </Link>

                <header className="poms-privacy__header">
                    <h1>Privacy Policy</h1>
                    <p className="poms-privacy__effective">
                        Effective Date: January 1, 2027
                    </p>
                </header>

                <section className="poms-privacy__section">
                    <h2>1. Introduction</h2>
                    <p>
                        This Privacy Policy explains how the Parking
                        Operations Management System (POMS) collects, uses,
                        stores, and protects information provided through
                        the application.
                    </p>
                    <p>
                        POMS is an academic capstone project developed for
                        educational and demonstration purposes. It is not
                        intended to operate as a commercial parking
                        management service.
                    </p>
                </section>

                <section className="poms-privacy__section">
                    <h2>2. Information We Collect</h2>
                    <p>
                        POMS may collect and store the following categories
                        of information:
                    </p>
                    <ul>
                        <li>
                            <strong>Account information:</strong> First and
                            last name, username, email address, phone
                            number, password credentials, and assigned
                            account role.
                        </li>
                        <li>
                            <strong>Vehicle information:</strong> Vehicle
                            details associated with an account, including
                            license plate information and other identifying
                            vehicle details.
                        </li>
                        <li>
                            <strong>Parking information:</strong> Parking
                            permits, permit assignments, citations, appeals,
                            and related administrative records.
                        </li>
                        <li>
                            <strong>System information:</strong> IP
                            addresses, login activity, timestamps, and
                            other information generated through normal
                            application use.
                        </li>
                    </ul>
                </section>

                <section className="poms-privacy__section">
                    <h2>3. How Information Is Used</h2>
                    <p>
                        Information collected by POMS is used to support
                        the application's parking management functionality,
                        including:
                    </p>
                    <ul>
                        <li>Creating and managing user accounts.</li>
                        <li>Maintaining vehicle records.</li>
                        <li>Managing parking permits and assignments.</li>
                        <li>Creating and managing parking citations.</li>
                        <li>Processing citation appeals and responses.</li>
                        <li>Maintaining system security and audit records.</li>
                        <li>Supporting application testing and demonstrations.</li>
                    </ul>
                </section>

                <section className="poms-privacy__section">
                    <h2>4. Data Storage and Security</h2>
                    <p>
                        Information submitted to POMS is stored in the
                        application's database and supporting systems.
                        Reasonable measures are implemented to help protect
                        stored information against unauthorized access,
                        modification, or disclosure.
                    </p>
                    <p>
                        Access to application information is controlled
                        through user authentication and role-based
                        permissions. However, no electronic system can
                        guarantee absolute security.
                    </p>
                    <p>
                        Users are responsible for maintaining the
                        confidentiality of their login credentials and
                        should not share their passwords with others.
                    </p>
                </section>

                <section className="poms-privacy__section">
                    <h2>5. Information Sharing</h2>
                    <p>
                        POMS does not sell personal information. Information
                        may be accessible to authorized application
                        administrators and personnel when necessary to
                        perform administrative, operational, security, or
                        testing functions.
                    </p>
                    <p>
                        Information may also be viewed during academic
                        evaluation, project demonstrations, or troubleshooting
                        activities associated with the development of POMS.
                    </p>
                </section>

                <section className="poms-privacy__section">
                    <h2>6. Data Retention and Deletion Requests</h2>
                    <p>
                        Information may be retained for as long as necessary
                        to support application functionality, maintain
                        administrative records, preserve system integrity,
                        and support project requirements.
                    </p>
                    <p>
                        <strong>
                            All requests for account or data deletion must
                            be submitted in writing to an authorized
                            application administrator.
                        </strong>
                        {' '}Verbal requests or requests made through
                        informal channels will not be considered official
                        deletion requests.
                    </p>
                    <p>
                        Deletion requests are subject to administrative
                        review. Certain records may need to be retained for
                        operational, administrative, or audit purposes.
                        Submitting a deletion request does not guarantee
                        that all associated information will be deleted.
                    </p>
                </section>

                <section className="poms-privacy__section">
                    <h2>7. User Responsibilities</h2>
                    <p>
                        Users are expected to provide accurate information
                        when creating and maintaining their accounts. Users
                        should promptly report suspected unauthorized access
                        or other security concerns to an authorized
                        application administrator.
                    </p>
                    <p>
                        Users must not attempt to access information or
                        functionality beyond the permissions assigned to
                        their accounts.
                    </p>
                </section>

                <section className="poms-privacy__section">
                    <h2>8. Changes to This Policy</h2>
                    <p>
                        This Privacy Policy may be updated as the POMS
                        application changes during development. Updated
                        versions will be made available through the
                        application.
                    </p>
                </section>

                <section className="poms-privacy__section">
                    <h2>9. Contact Information</h2>
                    <p>
                        Questions or concerns regarding this Privacy Policy,
                        the information maintained by POMS, or data deletion
                        requests should be submitted in writing to an
                        authorized application administrator.
                    </p>
                </section>

                <footer className="poms-privacy__footer">
                    <p>
                        Parking Operations Management System (POMS)
                    </p>
                    <p>
                        Academic Capstone Project
                    </p>
                </footer>
            </div>
        </main>
    );
};

export default PrivacyPolicyPage;
